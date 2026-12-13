import { getApp, getApps, initializeApp } from 'firebase/app';
import { connectAuthEmulator, getAuth, type Auth } from 'firebase/auth';
import {
  connectFirestoreEmulator,
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  type Firestore,
} from 'firebase/firestore';

/** Versão web (expo start --web): o navegador já guarda o login sozinho. */
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

/** false quando o app/.env não existe ou está sem a chave: o app mostra uma tela de ajuda. */
export const configuracaoOk = !!firebaseConfig.apiKey;

export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const auth = configuracaoOk ? getAuth(app) : (null as unknown as Auth);
/**
 * RNF05 no navegador: o Firestore guarda dados e envios pendentes no IndexedDB,
 * então nada se perde se a aba for fechada sem internet.
 * (No celular isso não existe no SDK web; lá quem cuida é a fila de fila-casos.ts.)
 */
function iniciarFirestore(): Firestore {
  try {
    return initializeFirestore(app, {
      localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
    });
  } catch {
    // Já iniciado (recarga rápida em desenvolvimento) ou navegador sem IndexedDB.
    return getFirestore(app);
  }
}

export const db = iniciarFirestore();

// Testes locais: EXPO_PUBLIC_USAR_EMULADOR=1 usa os emuladores do Firebase (firebase emulators:start).
if (configuracaoOk && process.env.EXPO_PUBLIC_USAR_EMULADOR === '1') {
  connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, 'localhost', 8080);
}
