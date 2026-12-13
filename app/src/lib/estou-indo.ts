import { doc, runTransaction, serverTimestamp } from 'firebase/firestore';

import { STATUS_ATIVOS } from '@/lib/casos';
import { lerIndo } from '@/lib/casos-proximos';
import { db } from '@/lib/firebase';

/** Motivos de recusa, já com a mensagem para mostrar na tela. */
export class ErroEstouIndo extends Error {}

function falha(erro: unknown): never {
  if (erro instanceof ErroEstouIndo) throw erro;
  const codigo = (erro as { code?: string })?.code;
  if (codigo === 'unavailable' || codigo === 'failed-precondition') {
    throw new ErroEstouIndo('Sem internet. O "Estou indo" precisa de conexão para garantir que só uma pessoa vá por vez.');
  }
  if (codigo === 'permission-denied') {
    throw new ErroEstouIndo('Outra pessoa acabou de marcar que está indo.');
  }
  throw new ErroEstouIndo('Não foi possível agora. Tente de novo em instantes.');
}

/**
 * RF06 / RN07: marca "Estou indo" por 3 horas. Só uma pessoa por vez;
 * quem já está indo pode marcar de novo para renovar o prazo.
 * A transação lê o caso no servidor; as regras do Firestore conferem tudo de novo.
 */
export async function marcarEstouIndo(casoId: string, uid: string) {
  const ref = doc(db, 'casos', casoId);
  try {
    await runTransaction(db, async (t) => {
      const snap = await t.get(ref);
      if (!snap.exists()) throw new ErroEstouIndo('Este caso não existe mais.');
      const d = snap.data();
      if (!(STATUS_ATIVOS as readonly string[]).includes(d.status)) {
        throw new ErroEstouIndo('Este caso já foi atualizado e não precisa mais de alguém a caminho.');
      }
      const indo = lerIndo(d);
      if (indo && indo.uid !== uid) throw new ErroEstouIndo('Outra pessoa já está a caminho deste animal.');
      t.update(ref, {
        status: 'a_caminho',
        indoUid: uid,
        indoEm: serverTimestamp(),
        atualizadoEm: serverTimestamp(),
      });
    });
  } catch (erro) {
    falha(erro);
  }
}

/** Desfaz o "Estou indo": o caso volta a "Avistado" para outra pessoa poder ir. */
export async function desistirEstouIndo(casoId: string, uid: string) {
  const ref = doc(db, 'casos', casoId);
  try {
    await runTransaction(db, async (t) => {
      const snap = await t.get(ref);
      // Nada a desfazer se a marcação não é sua ou o caso já mudou de status.
      if (!snap.exists() || snap.data().indoUid !== uid || snap.data().status !== 'a_caminho') return;
      t.update(ref, { status: 'avistado', indoUid: null, indoEm: null, atualizadoEm: serverTimestamp() });
    });
  } catch (erro) {
    falha(erro);
  }
}
