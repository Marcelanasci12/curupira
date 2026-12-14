import {
  collection,
  endAt,
  GeoPoint,
  onSnapshot,
  orderBy,
  query,
  startAt,
  type Timestamp,
} from 'firebase/firestore';
import { distanceBetween, geohashQueryBounds } from 'geofire-common';

import { ESPECIES, STATUS_ATIVOS, type Especie, type Situacao, type Urgencia } from '@/lib/casos';
import { db } from '@/lib/firebase';

export type Caso = {
  id: string;
  latitude: number;
  longitude: number;
  endereco: string | null;
  /** Casos de antes do campo existir ficam sem espécie. */
  especie: Especie | null;
  situacao: Situacao[];
  urgencia: Urgencia;
  descricao: string | null;
  foto: string | null;
  /** Status já considerando a expiração do "Estou indo" (RN07). */
  status: string;
  /** Quem marcou "Estou indo" e até quando vale. Nulo se ninguém ou se expirou. */
  indo: { uid: string; ate: Date } | null;
  criadoEm: Date | null;
  /** Última vez que alguém mexeu no caso ou confirmou que o animal ainda estava lá (RN06). */
  ultimaAtualizacao: Date | null;
  /** RN06: 7 dias sem atualização → pergunta "Ainda está aqui?". */
  pedeConfirmacao: boolean;
  /** Alguém disse que não encontrou o animal depois da última atualização. */
  naoEncontradoEm: Date | null;
  /** Distância até você, em metros. */
  distancia: number;
};

const PESO_URGENCIA: Record<Urgencia, number> = { alta: 0, media: 1, baixa: 2 };

/** RN07: o "Estou indo" vale por 3 horas. A mesma conta está em firestore.rules. */
export const PRAZO_INDO_MS = 3 * 60 * 60 * 1000;

/**
 * Lê a marcação "Estou indo". Sem Cloud Function, ninguém limpa o documento quando
 * passam as 3 h: a expiração é calculada aqui (e as regras liberam outra pessoa a marcar).
 */
export function lerIndo(d: Record<string, unknown>, agora = new Date()) {
  const uid = d.indoUid;
  const em = (d.indoEm as Timestamp | null | undefined)?.toDate?.();
  if (typeof uid !== 'string' || !em) return null;
  const ate = new Date(em.getTime() + PRAZO_INDO_MS);
  return ate > agora ? { uid, ate } : null;
}

/** RN06: com 7 dias sem atualização o caso pede confirmação; com mais 7, expira. */
export const DIAS_PEDIR_CONFIRMACAO = 7;
export const DIAS_EXPIRAR = 14;
const DIA_MS = 24 * 60 * 60 * 1000;

const data = (v: unknown) => (v as Timestamp | null | undefined)?.toDate?.() ?? null;

/**
 * RN06 sem Cloud Function: ninguém precisa encerrar o caso no banco. A validade é
 * calculada a partir da data mais recente entre criação, atualização e confirmação.
 */
export function lerValidade(d: Record<string, unknown>, agora = new Date()) {
  const datas = [data(d.criadoEm), data(d.atualizadoEm), data(d.confirmadoEm)].filter((x): x is Date => !!x);
  const ultima = datas.length ? new Date(Math.max(...datas.map((x) => x.getTime()))) : null;
  const dias = ultima ? (agora.getTime() - ultima.getTime()) / DIA_MS : 0;
  const naoEncontrado = data(d.naoEncontradoEm);
  return {
    ultimaAtualizacao: ultima,
    pedeConfirmacao: dias >= DIAS_PEDIR_CONFIRMACAO && dias < DIAS_EXPIRAR,
    expirado: dias >= DIAS_EXPIRAR,
    naoEncontradoEm: naoEncontrado && (!ultima || naoEncontrado > ultima) ? naoEncontrado : null,
  };
}

export type Centro = { latitude: number; longitude: number };

/** Transforma um documento do Firestore em Caso, calculando a distância. Ignora dados quebrados. */
export function paraCaso(id: string, d: Record<string, unknown>, centro: Centro, agora = new Date()): Caso | null {
  const geo = d.localizacao as GeoPoint | undefined;
  if (!geo || typeof geo.latitude !== 'number') return null;
  const urgencia = d.urgencia as Urgencia;
  if (!(urgencia in PESO_URGENCIA)) return null;
  const km = distanceBetween([geo.latitude, geo.longitude], [centro.latitude, centro.longitude]);
  const indo = lerIndo(d, agora);
  let status = (d.status as string) ?? 'avistado';
  // "A caminho" vencido volta a ser "Avistado".
  if (status === 'a_caminho' && !indo) status = 'avistado';
  const validade = lerValidade(d, agora);
  // Ativo sem confirmação há 14 dias: expirado (sai do mapa e da lista).
  if (validade.expirado && (STATUS_ATIVOS as readonly string[]).includes(status)) status = 'expirado';
  return {
    id,
    latitude: geo.latitude,
    longitude: geo.longitude,
    endereco: (d.endereco as string) ?? null,
    especie: ESPECIES.includes(d.especie as Especie) ? (d.especie as Especie) : null,
    situacao: Array.isArray(d.situacao) ? (d.situacao as Situacao[]) : [],
    urgencia,
    descricao: (d.descricao as string) ?? null,
    foto: (d.foto as string) ?? null,
    status,
    indo,
    criadoEm: data(d.criadoEm),
    ultimaAtualizacao: validade.ultimaAtualizacao,
    pedeConfirmacao: validade.pedeConfirmacao && status !== 'expirado',
    naoEncontradoEm: validade.naoEncontradoEm,
    distancia: Math.round(km * 1000),
  };
}

/** Ordena do mais perto para o mais longe; empate → o mais urgente primeiro. */
export function ordenar(casos: Caso[]) {
  return [...casos].sort(
    (a, b) => a.distancia - b.distancia || PESO_URGENCIA[a.urgencia] - PESO_URGENCIA[b.urgencia],
  );
}

/**
 * Escuta em tempo real os casos ativos num raio (km) ao redor do centro.
 * Usa geohash: o Firestore busca por "faixas" do mapa e aqui filtramos pela distância exata.
 * Retorna a função para parar de escutar.
 */
export function ouvirCasosProximos(
  centro: Centro,
  raioKm: number,
  aoMudar: (casos: Caso[]) => void,
  aoErrar: (erro: Error) => void,
) {
  const faixas = geohashQueryBounds([centro.latitude, centro.longitude], raioKm * 1000);
  const porFaixa = new Map<number, Caso[]>();

  const cancelar = faixas.map(([inicio, fim], i) =>
    onSnapshot(
      query(collection(db, 'casos'), orderBy('geohash'), startAt(inicio), endAt(fim)),
      (snap) => {
        const lista: Caso[] = [];
        snap.forEach((doc) => {
          const c = paraCaso(doc.id, doc.data(), centro);
          if (c && c.distancia <= raioKm * 1000 && (STATUS_ATIVOS as readonly string[]).includes(c.status)) lista.push(c);
        });
        porFaixa.set(i, lista);
        aoMudar(ordenar([...porFaixa.values()].flat()));
      },
      aoErrar,
    ),
  );

  return () => cancelar.forEach((parar) => parar());
}

/** "a 450 m" · "a 1,2 km" */
export function formatarDistancia(metros: number) {
  if (metros < 1000) return `a ${Math.max(10, Math.round(metros / 10) * 10)} m`;
  return `a ${(metros / 1000).toFixed(1).replace('.', ',')} km`;
}

/** "agora" · "há 12 min" · "há 2 h" · "há 3 dias" */
export function formatarTempo(data: Date | null, agora = new Date()) {
  if (!data) return 'agora';
  const min = Math.floor((agora.getTime() - data.getTime()) / 60000);
  if (min < 1) return 'agora';
  if (min < 60) return `há ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `há ${h} h`;
  const dias = Math.floor(h / 24);
  return `há ${dias} ${dias === 1 ? 'dia' : 'dias'}`;
}

/** Título do card a partir da situação: "Machucado · Assustado". */
export function tituloDoCaso(caso: Pick<Caso, 'situacao'>) {
  return caso.situacao.length ? caso.situacao.join(' · ') : 'Animal precisando de ajuda';
}
