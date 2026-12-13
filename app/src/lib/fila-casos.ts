import AsyncStorage from '@react-native-async-storage/async-storage';
import { doc, getDocFromServer } from 'firebase/firestore';

import { db } from '@/lib/firebase';

/**
 * Fila de casos ainda não confirmados pelo servidor (RNF05), salva no aparelho.
 *
 * No celular, o Firestore guarda escritas pendentes só na memória: se a pessoa reporta
 * sem internet e fecha o app, o caso se perderia. Aqui o caso fica salvo até o servidor
 * confirmar, e é reenviado quando o app volta a abrir.
 */

const CHAVE = 'curupira:fila-casos:v1';

/** Tudo que é preciso para gravar o caso de novo, com o mesmo id. */
export type ItemFila<T> = { id: string; autorId: string; dados: T; salvoEm: number };

/** Ids sendo enviados nesta sessão do app (o Firestore já está tentando sozinho). */
const emEnvio = new Set<string>();

async function ler<T>(): Promise<ItemFila<T>[]> {
  try {
    const bruto = await AsyncStorage.getItem(CHAVE);
    const lista = bruto ? JSON.parse(bruto) : [];
    return Array.isArray(lista) ? lista : [];
  } catch {
    return [];
  }
}

async function gravar<T>(lista: ItemFila<T>[]) {
  try {
    await AsyncStorage.setItem(CHAVE, JSON.stringify(lista));
  } catch {
    // Sem espaço ou armazenamento bloqueado: segue só com a tentativa do Firestore.
  }
}

export async function entrarNaFila<T>(item: ItemFila<T>) {
  emEnvio.add(item.id);
  const lista = await ler<T>();
  await gravar([...lista.filter((i) => i.id !== item.id), item]);
}

export async function sairDaFila(id: string) {
  emEnvio.delete(id);
  const lista = await ler();
  await gravar(lista.filter((i) => i.id !== id));
}

/** Quantos casos desta pessoa ainda esperam envio. */
export async function pendentesNaFila(uid: string) {
  return (await ler()).filter((i) => i.autorId === uid).length;
}

/**
 * Reenvia o que ficou na fila (de sessões anteriores do app).
 * Antes de reenviar, pergunta ao servidor se o caso já chegou, para não duplicar.
 */
export async function reenviarFila<T>(uid: string, enviar: (item: ItemFila<T>) => Promise<void>) {
  for (const item of await ler<T>()) {
    if (item.autorId !== uid || emEnvio.has(item.id)) continue;
    emEnvio.add(item.id);
    try {
      const jaChegou = (await getDocFromServer(doc(db, 'casos', item.id))).exists();
      if (!jaChegou) await enviar(item);
      await sairDaFila(item.id);
    } catch (e) {
      const codigo = (e as { code?: string })?.code;
      // Recusado pelas regras: tentar de novo não adianta, sai da fila.
      if (codigo === 'permission-denied' || codigo === 'invalid-argument') {
        console.warn('[Curupira] Caso da fila recusado pelo servidor e descartado:', item.id, e);
        await sairDaFila(item.id);
      } else {
        emEnvio.delete(item.id); // sem internet: tenta na próxima vez
      }
    }
  }
}
