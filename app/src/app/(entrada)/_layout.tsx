import { Stack } from 'expo-router';

import { Cores } from '@/constants/theme';

// A primeira tela de quem ainda não entrou é Boas-vindas.
export const unstable_settings = { initialRouteName: 'boas-vindas' };

export default function LayoutEntrada() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Cores.fundoApp } }}>
      <Stack.Screen name="boas-vindas" />
      <Stack.Screen name="entrar" />
      <Stack.Screen name="criar-conta" />
      <Stack.Screen name="esqueci-senha" />
    </Stack>
  );
}
