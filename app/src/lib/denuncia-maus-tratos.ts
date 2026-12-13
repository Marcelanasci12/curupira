import { getRandomBytesAsync } from 'expo-crypto';
import { signInAnonymously } from 'firebase/auth';
import { doc, getDoc, GeoPoint, serverTimestamp, writeBatch, type Timestamp } from 'firebase/firestore';

import { auth, db } from '@/lib/firebase';

/**
 * Denúncia anônima de maus-tratos (RF27, RF28, RN12), sem Cloud Function.
 *
 * - Não guarda quem denunciou: nem uid, nem nome, nem e-mail, nem aparelho.
 * - Quem não tem conta entra como "anônimo" do Firebase só para o banco aceitar o envio.
 * - O protocolo é o id da denúncia. A denúncia completa só administradores leem;
 *   em `protocolos` fica apenas o status, que qualquer pessoa com o número consulta.
 */

export const TIPOS_MAUS_TRATOS = [
  'Agressão',
  'Abandono',
  'Sem água ou comida',
  'Preso ou acorrentado',
  'Envenenamento',
  'Outro',
] as const;
export type TipoMausTratos = (typeof TIPOS_MAUS_TRATOS)[number];

export const QUANDO = ['Agora', 'Hoje', 'Ontem', 'Nesta semana', 'Há mais tempo'] as const;
export type Quando = (typeof QUANDO)[number];

export const LIMITES = { endereco: 200, descricaoMin: 10, descricao: 1000 };

export type NovaDenuncia = {
  tipos: TipoMausTratos[];
  quando: Quando;
  endereco: string;
  coordenadas: { latitude: number; longitude: number } | null;
  descricao: string;
};

export type StatusDenuncia = 'recebida' | 'em_analise' | 'encaminhada' | 'concluida' | 'nao_confirmada';

/** Texto de cada status, para a tela de acompanhamento. */
export const STATUS_DENUNCIA: Record<StatusDenuncia, { titulo: string; explicacao: string }> = {
  recebida: { titulo: 'Recebida', explicacao: 'Sua denúncia chegou e está na fila para análise.' },
  em_analise: { titulo: 'Em análise', explicacao: 'A equipe do Curupira está verificando as informações.' },
  encaminhada: {
    titulo: 'Encaminhada',
    explicacao: 'A denúncia foi enviada aos órgãos responsáveis ou a uma ONG da região.',
  },
  concluida: { titulo: 'Concluída', explicacao: 'O caso foi encerrado. Obrigada por proteger os animais.' },
  nao_confirmada: {
    titulo: 'Não confirmada',
    explicacao: 'Não foi possível confirmar as informações. Se ainda estiver acontecendo, denuncie de novo.',
  },
};

// Sem I, O, 0 e 1 (fáceis de confundir). 32 letras: cada byte vira uma letra sem viés.
const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const FORMATO_PROTOCOLO = /^CUR-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/;

/** "CUR-7K4M-9QX2": 8 letras sorteadas com gerador seguro (~1 trilhão de combinações). */
export async function gerarProtocolo() {
  const bytes = await getRandomBytesAsync(8);
  const letras = Array.from(bytes, (b) => ALFABETO[b & 31]).join('');
  return `CUR-${letras.slice(0, 4)}-${letras.slice(4)}`;
}

/** Aceita o protocolo digitado com espaço, minúscula, sem "CUR-" ou sem traços. */
export function normalizarProtocolo(texto: string) {
  const limpo = texto.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^CUR/, '');
  if (limpo.length !== 8) return null;
  const codigo = `CUR-${limpo.slice(0, 4)}-${limpo.slice(4)}`;
  return FORMATO_PROTOCOLO.test(codigo) ? codigo : null;
}

/** Garante uma sessão (conta real ou anônima) sem pedir nada à pessoa. */
async function garantirSessao() {
  if (!auth.currentUser) await signInAnonymously(auth);
}

export class ErroDenuncia extends Error {}

/**
 * Envia a denúncia. Precisa de internet: o protocolo só é mostrado depois que o servidor
 * confirma, para a pessoa nunca anotar um número que não existe.
 */
export async function enviarDenuncia(d: NovaDenuncia): Promise<string> {
  try {
    await garantirSessao();
  } catch {
    throw new ErroDenuncia('Sem internet. Conecte-se e tente de novo: nada foi enviado.');
  }

  const protocolo = await gerarProtocolo();
  const lote = writeBatch(db);
  lote.set(doc(db, 'denuncias_maus_tratos', protocolo), {
    tipos: d.tipos,
    quando: d.quando,
    endereco: d.endereco.trim(),
    localizacao: d.coordenadas ? new GeoPoint(d.coordenadas.latitude, d.coordenadas.longitude) : null,
    descricao: d.descricao.trim(),
    status: 'recebida',
    criadoEm: serverTimestamp(),
  });
  lote.set(doc(db, 'protocolos', protocolo), {
    status: 'recebida',
    criadoEm: serverTimestamp(),
    atualizadoEm: serverTimestamp(),
  });

  // Sem resposta em 15 s, avisamos. O Firestore pode concluir depois, mas a pessoa
  // não recebe protocolo de algo que talvez não chegue.
  const tempo = new Promise<never>((_, rejeitar) =>
    setTimeout(() => rejeitar(new ErroDenuncia('tempo')), 15_000),
  );
  try {
    await Promise.race([lote.commit(), tempo]);
  } catch (e) {
    if (e instanceof ErroDenuncia) {
      throw new ErroDenuncia('A internet está fraca e o envio não foi confirmado. Tente de novo em instantes.');
    }
    throw new ErroDenuncia('Não foi possível enviar agora. Tente de novo em instantes.');
  }
  return protocolo;
}

export type SituacaoProtocolo = {
  status: StatusDenuncia;
  atualizadoEm: Date | null;
  /** Recado opcional da equipe para quem denunciou. */
  mensagem: string | null;
};

/** Consulta o status pelo protocolo. Retorna null se o número não existe. */
export async function consultarProtocolo(protocolo: string): Promise<SituacaoProtocolo | null> {
  const snap = await getDoc(doc(db, 'protocolos', protocolo));
  if (!snap.exists()) return null;
  const d = snap.data();
  const status = (d.status in STATUS_DENUNCIA ? d.status : 'recebida') as StatusDenuncia;
  return {
    status,
    atualizadoEm: (d.atualizadoEm as Timestamp | null)?.toDate?.() ?? null,
    mensagem: typeof d.mensagem === 'string' ? d.mensagem : null,
  };
}
