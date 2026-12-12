import { FirebaseError } from 'firebase/app';

/** Traduz os erros do Firebase Auth para mensagens amigáveis em português. */
export function mensagemDeErro(erro: unknown): string {
  const codigo = erro instanceof FirebaseError ? erro.code : '';
  switch (codigo) {
    case 'auth/invalid-email':
      return 'Esse e-mail não parece válido. Confira se digitou certinho.';
    case 'auth/missing-password':
      return 'Digite sua senha.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'E-mail ou senha incorretos.';
    case 'auth/email-already-in-use':
      return 'Já existe uma conta com esse e-mail. Tente entrar.';
    case 'auth/weak-password':
      return 'A senha precisa ter pelo menos 6 caracteres.';
    case 'auth/too-many-requests':
      return 'Muitas tentativas. Espere alguns minutos e tente de novo.';
    case 'auth/network-request-failed':
      return 'Sem conexão com a internet. Verifique e tente de novo.';
    default:
      return 'Algo deu errado. Tente de novo em instantes.';
  }
}
