import { Redirect } from 'expo-router';

/**
 * A aba central não tem tela própria: o botão "Reportar" abre /reportar como modal.
 * Este arquivo existe só para o Expo Router criar a aba.
 */
export default function AbaReportar() {
  return <Redirect href="/reportar" />;
}
