import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Nunito_700Bold } from '@expo-google-fonts/nunito/700Bold';
import { Nunito_800ExtraBold } from '@expo-google-fonts/nunito/800ExtraBold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { Cores } from '@/constants/theme';
import { ConfiguracaoFaltando } from '@/components/configuracao-faltando';
import { AuthProvider, useAuth } from '@/contexts/auth';
import { CasosProximosProvider } from '@/hooks/use-casos-proximos';
import { configuracaoOk } from '@/lib/firebase';

// Mantém a tela de abertura até as fontes e o login salvo carregarem.
SplashScreen.preventAutoHideAsync();

function Navegacao() {
  const { carregando, logado } = useAuth();

  useEffect(() => {
    if (!carregando) SplashScreen.hideAsync();
  }, [carregando]);

  // Não decide para onde ir antes de saber se há login salvo.
  if (carregando) return null;

  return (
    // Casos próximos ficam aqui em cima para o mapa, a lista e o detalhe do caso compartilharem.
    <CasosProximosProvider ligado={logado}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Cores.fundoApp } }}>
        {/* Só para quem entrou com uma conta */}
        <Stack.Protected guard={logado} redirectTo="(entrada)">
          <Stack.Screen name="(abas)" />
          <Stack.Screen name="reportar" options={{ presentation: 'modal' }} />
          <Stack.Screen name="caso/[id]" />
        </Stack.Protected>

        {/* Só para quem ainda não entrou */}
        <Stack.Protected guard={!logado}>
          <Stack.Screen name="(entrada)" />
        </Stack.Protected>

        {/* Sempre disponível: denúncia anônima não exige conta */}
        <Stack.Screen name="denuncia" options={{ presentation: 'modal' }} />
      </Stack>
    </CasosProximosProvider>
  );
}

export default function RootLayout() {
  const [fontesProntas, erroFontes] = useFonts({
    Nunito_700Bold,
    Nunito_800ExtraBold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });

  if (!fontesProntas && !erroFontes) return null;

  if (!configuracaoOk) return <ConfiguracaoFaltando />;

  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <Navegacao />
    </AuthProvider>
  );
}
