import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { auth, db } from '@/lib/firebase';

type ContextoAuth = {
  /** Usuário do Firebase (pode ser anônimo, no caso da denúncia). */
  usuario: User | null;
  /** true enquanto o Firebase ainda verifica se há login salvo. */
  carregando: boolean;
  /** true só para contas de verdade (e-mail ou Google), nunca para o login anônimo. */
  logado: boolean;
  entrar: (email: string, senha: string) => Promise<void>;
  criarConta: (nome: string, email: string, senha: string) => Promise<void>;
  recuperarSenha: (email: string) => Promise<void>;
  sair: () => Promise<void>;
};

const Contexto = createContext<ContextoAuth | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<User | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [, setVersao] = useState(0);

  useEffect(() => {
    return onAuthStateChanged(auth, (u) => {
      setUsuario(u);
      setCarregando(false);
    });
  }, []);

  const valor: ContextoAuth = {
    usuario,
    carregando,
    logado: !!usuario && !usuario.isAnonymous,

    async entrar(email, senha) {
      await signInWithEmailAndPassword(auth, email.trim(), senha);
    },

    async criarConta(nome, email, senha) {
      const { user } = await createUserWithEmailAndPassword(auth, email.trim(), senha);
      await updateProfile(user, { displayName: nome.trim() });
      // Perfil no Firestore (regras: só o próprio usuário cria/lê o seu).
      // Sem await: se a internet oscilar, o Firestore guarda e envia depois, sem travar o cadastro.
      setDoc(doc(db, 'usuarios', user.uid), {
        nome: nome.trim(),
        email: user.email,
        raioNotificacaoKm: 3,
        criadoEm: serverTimestamp(),
      }).catch((e) => console.warn('[Curupira] Perfil não salvo agora, nova tentativa automática:', e));
      // O Firebase atualiza o objeto do usuário no lugar: força a tela a mostrar o nome novo.
      setVersao((v) => v + 1);
    },

    async recuperarSenha(email) {
      await sendPasswordResetEmail(auth, email.trim());
    },

    async sair() {
      await signOut(auth);
    },
  };

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useAuth() {
  const ctx = useContext(Contexto);
  if (!ctx) throw new Error('useAuth precisa estar dentro de <AuthProvider>');
  return ctx;
}
