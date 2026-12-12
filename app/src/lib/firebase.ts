import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApp, getApps, initializeApp } from 'firebase/app';
import {
  connectAuthEmulator,
  getReactNativePersistence,
  initializeAuth,
  type Auth,
} from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore';

/**
 * Configuração vinda do arquivo app/.env (veja app/.env.example).
 * Variáveis com prefixo EXPO_PUBLIC_ ficam disponíveis no app.
 */
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

if (!firebaseConfig.apiKey) {
  console.warn('[Curupira] Arquivo .env não encontrado: copie app/.env.example para app/.env e preencha.');
}

/** false quando o app/.env não existe ou está sem a chave: o app mostra uma tela de ajuda. */
export const configuracaoOk = !!firebaseConfig.apiKey;

export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

// Mantém o login salvo entre aberturas do app.
export const auth: Auth = configuracaoOk
  ? initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) })
  : (null as unknown as Auth);

export const db = getFirestore(app);

// Testes locais: EXPO_PUBLIC_USAR_EMULADOR=1 usa os emuladores do Firebase (firebase emulators:start).
if (configuracaoOk && process.env.EXPO_PUBLIC_USAR_EMULADOR === '1') {
  connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, 'localhost', 8080);
}
