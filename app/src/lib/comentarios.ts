import {
  collection,
  deleteDoc,
  doc,
  limitToLast,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  type Timestamp,
  writeBatch,
} from 'firebase/firestore';

import { db } from '@/lib/firebase';

/** Limite de caracteres de um comentário (o mesmo está em firestore.rules). */
export const MAX_COMENTARIO = 500;

/** Quantos comentários mais recentes mostramos por caso. */
const LIMITE = 100;

export type Comentario = {
  id: string;
  /** Nulo nos comentários sem nome. */
  autorId: string | null;
  /** Primeiro nome, ou nulo se a pessoa comentou sem mostrar o nome. */
  autorNome: string | null;
  texto: string;
  criadoEm: Date | null;
  /** Ainda não chegou ao servidor (ex.: sem internet). */
  enviando: boolean;
};

/** Escuta os comentários de um caso, do mais antigo para o mais novo. Retorna a função para parar. */
export function ouvirComentarios(
  casoId: string,
  aoMudar: (comentarios: Comentario[]) => void,
  aoErrar: (erro: Error) => void,
) {
  const q = query(collection(db, 'casos', casoId, 'comentarios'), orderBy('criadoEm'), limitToLast(LIMITE));
  return onSnapshot(
    q,
    { includeMetadataChanges: true },
    (snap) => {
      aoMudar(
        snap.docs.map((d) => {
          // Enquanto não chega ao servidor, usa a hora estimada (senão viria nula).
          const dados = d.data({ serverTimestamps: 'estimate' });
          return {
            id: d.id,
            autorId: typeof dados.autorId === 'string' ? dados.autorId : null,
            autorNome: typeof dados.autorNome === 'string' ? dados.autorNome : null,
            texto: String(dados.texto ?? ''),
            criadoEm: (dados.criadoEm as Timestamp | null)?.toDate?.() ?? null,
            enviando: d.metadata.hasPendingWrites,
          };
        }),
      );
    },
    aoErrar,
  );
}

/**
 * Publica um comentário (RF09). Funciona sem internet: o Firestore guarda e envia depois,
 * por isso quem chama não deve esperar a confirmação do servidor.
 *
 * Sem mostrar o nome, o comentário também não guarda o autorId (senão daria para ligá-lo
 * aos outros comentários da pessoa). O autor fica em comentarios_autores, que só
 * administradores leem, para moderação. Nesse caso, só um administrador pode apagar.
 */
export function comentar(casoId: string, autor: { uid: string; nome: string | null }, texto: string, mostrarNome: boolean) {
  const limpo = texto.trim().slice(0, MAX_COMENTARIO);
  const primeiroNome = autor.nome?.trim().split(/\s+/)[0]?.slice(0, 40) || null;
  const ref = doc(collection(db, 'casos', casoId, 'comentarios'));
  const lote = writeBatch(db);
  lote.set(ref, {
    autorId: mostrarNome ? autor.uid : null,
    autorNome: mostrarNome ? primeiroNome : null,
    texto: limpo,
    criadoEm: serverTimestamp(),
  });
  lote.set(doc(db, 'comentarios_autores', `${casoId}_${ref.id}`), {
    casoId,
    comentarioId: ref.id,
    autorId: autor.uid,
    criadoEm: serverTimestamp(),
  });
  return lote.commit();
}

export function apagarComentario(casoId: string, comentarioId: string) {
  return deleteDoc(doc(db, 'casos', casoId, 'comentarios', comentarioId));
}
