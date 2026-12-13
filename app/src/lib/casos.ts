import { doc, collection, GeoPoint, serverTimestamp, writeBatch } from 'firebase/firestore';
import { geohashForLocation } from 'geofire-common';

import { entrarNaFila, reenviarFila, sairDaFila } from '@/lib/fila-casos';
import { db } from '@/lib/firebase';
import type { Local } from '@/lib/localizacao';

export const ESPECIES = ['Cachorro', 'Gato', 'Outro'] as const;
export type Especie = (typeof ESPECIES)[number];

export const SITUACOES = ['Machucado', 'Filhote', 'Parece perdido', 'Com filhotes', 'Assustado'] as const;
export type Situacao = (typeof SITUACOES)[number];

export const URGENCIAS = ['alta', 'media', 'baixa'] as const;
export type Urgencia = (typeof URGENCIAS)[number];

/** Status em que o animal ainda precisa de ajuda (os outros saem do mapa). */
export const STATUS_ATIVOS = ['avistado', 'a_caminho'] as const;
export type StatusAtivo = (typeof STATUS_ATIVOS)[number];

export const ROTULO_STATUS: Record<StatusAtivo, string> = {
  avistado: 'Avistado',
  a_caminho: 'Alguém a caminho',
};

export type NovoCaso = {
  local: Local;
  especie: Especie;
  situacao: Situacao[];
  urgencia: Urgencia;
  anonimo: boolean;
  descricao?: string;
  /** Foto no aparelho. Só vai para a nuvem quando o Firebase Storage for ativado (plano Blaze). */
  fotoLocal: string;
};

export type ResultadoPublicacao = { id: string; pendente: boolean };

/**
 * Grava o caso com um id já definido. O autor fica numa coleção separada (casos_autores),
 * visível só para administradores: assim o caso pode ser anônimo de verdade (RF03).
 */
function gravarCaso(id: string, caso: NovoCaso, autorId: string) {
  const ref = doc(db, 'casos', id);
  const { latitude, longitude, endereco } = caso.local;
  const lote = writeBatch(db);

  lote.set(ref, {
    foto: null, // URL da foto: preenchida quando o Storage estiver ativo
    fotoPendente: true,
    localizacao: new GeoPoint(latitude, longitude),
    geohash: geohashForLocation([latitude, longitude]),
    endereco: endereco ?? null,
    especie: caso.especie,
    situacao: caso.situacao,
    urgencia: caso.urgencia,
    descricao: caso.descricao?.trim() || null,
    anonimo: caso.anonimo,
    status: 'avistado',
    criadoEm: serverTimestamp(),
    atualizadoEm: serverTimestamp(),
  });
  lote.set(doc(db, 'casos_autores', ref.id), { autorId, criadoEm: serverTimestamp() });
  return lote.commit();
}

/**
 * Publica o caso (RF02). Sem internet (RNF05), o caso fica na fila salva no aparelho
 * e é reenviado mesmo se o app for fechado (ver fila-casos.ts).
 */
export async function publicarCaso(caso: NovoCaso, autorId: string): Promise<ResultadoPublicacao> {
  const id = doc(collection(db, 'casos')).id;
  await entrarNaFila({ id, autorId, dados: caso, salvoEm: Date.now() });

  const envio = gravarCaso(id, caso, autorId).then(
    async () => {
      await sairDaFila(id);
      return false;
    },
    async (e) => {
      // Recusado pelas regras: não adianta reenviar. Outros erros: fica na fila.
      if ((e as { code?: string })?.code === 'permission-denied') await sairDaFila(id);
      throw e;
    },
  );
  // Não deixamos a pessoa presa esperando: após 10 s, consideramos "na fila".
  const espera = new Promise<boolean>((resolve) => setTimeout(() => resolve(true), 10_000));
  // Evita aviso de promessa rejeitada sem tratamento quando o erro chega depois dos 10 s.
  envio.catch(() => {});
  const pendente = await Promise.race([envio, espera]);
  return { id, pendente };
}

/** Reenvia casos que ficaram na fila de aberturas anteriores do app. */
export function reenviarCasosPendentes(autorId: string) {
  return reenviarFila<NovoCaso>(autorId, (item) => gravarCaso(item.id, item.dados, item.autorId));
}
