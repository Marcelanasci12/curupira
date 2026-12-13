import { doc, collection, GeoPoint, serverTimestamp, writeBatch } from 'firebase/firestore';
import { geohashForLocation } from 'geofire-common';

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
 * Publica o caso. O autor fica numa coleção separada (casos_autores), visível só para
 * administradores: assim o caso pode ser anônimo de verdade (RF03, RN de anonimato).
 */
export async function publicarCaso(caso: NovoCaso, autorId: string): Promise<ResultadoPublicacao> {
  const ref = doc(collection(db, 'casos'));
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

  // Sem internet, o Firestore guarda e envia sozinho depois (RNF05).
  // Não deixamos a pessoa presa esperando: após 10 s, consideramos "na fila".
  const envio = lote.commit().then(() => false);
  const espera = new Promise<boolean>((resolve) => setTimeout(() => resolve(true), 10_000));
  const pendente = await Promise.race([envio, espera]);
  return { id: ref.id, pendente };
}
