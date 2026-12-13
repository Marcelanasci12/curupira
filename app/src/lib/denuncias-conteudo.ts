import { doc, serverTimestamp, setDoc } from 'firebase/firestore';

import { db } from '@/lib/firebase';

/** Motivos de denúncia (os mesmos estão em firestore.rules). */
export const MOTIVOS_DENUNCIA = [
  'Informação falsa ou enganosa',
  'Ofensivo ou discurso de ódio',
  'Golpe ou pedido de dinheiro',
  'Expõe dados pessoais',
  'Spam',
  'Outro',
] as const;
export type MotivoDenuncia = (typeof MOTIVOS_DENUNCIA)[number];

export const MAX_DETALHES_DENUNCIA = 300;

export type AlvoDenuncia = { tipo: 'caso'; casoId: string } | { tipo: 'comentario'; casoId: string; comentarioId: string };

/**
 * Denuncia um caso ou comentário (RF11). Vai para denuncias_conteudo, que só administradores leem.
 * O id junta alvo + quem denunciou: cada pessoa denuncia cada conteúdo uma vez só
 * (as regras não deixam sobrescrever). Funciona sem internet.
 */
export function denunciarConteudo(alvo: AlvoDenuncia, uid: string, motivo: MotivoDenuncia, detalhes: string) {
  const id =
    alvo.tipo === 'caso'
      ? `caso_${alvo.casoId}_${uid}`
      : `comentario_${alvo.casoId}_${alvo.comentarioId}_${uid}`;
  return setDoc(doc(db, 'denuncias_conteudo', id), {
    tipo: alvo.tipo,
    casoId: alvo.casoId,
    comentarioId: alvo.tipo === 'comentario' ? alvo.comentarioId : null,
    motivo,
    detalhes: detalhes.trim().slice(0, MAX_DETALHES_DENUNCIA) || null,
    denuncianteId: uid,
    criadoEm: serverTimestamp(),
  });
}
