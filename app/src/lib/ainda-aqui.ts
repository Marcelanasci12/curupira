import { doc, serverTimestamp, updateDoc } from 'firebase/firestore';

import { db } from '@/lib/firebase';

/**
 * RF08 / RN06: "Ainda está aqui?". Sem Cloud Function: a pessoa grava só a data,
 * e a validade do caso é calculada no app (ver lerValidade). As regras do Firestore
 * só deixam mexer nesses campos.
 */

/** "Sim, ainda está aqui": renova o caso por mais 7 dias (e reabre um caso expirado). */
export function confirmarAindaAqui(casoId: string) {
  return updateDoc(doc(db, 'casos', casoId), {
    confirmadoEm: serverTimestamp(),
    atualizadoEm: serverTimestamp(),
  });
}

/** "Não encontrei": avisa os outros, sem renovar o caso. */
export function marcarNaoEncontrado(casoId: string) {
  return updateDoc(doc(db, 'casos', casoId), { naoEncontradoEm: serverTimestamp() });
}
