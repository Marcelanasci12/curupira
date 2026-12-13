import { router, Tabs } from 'expo-router';
import { Pressable, StyleSheet, View, type ColorValue } from 'react-native';

import { Icone, type NomeIcone } from '@/components/icone';
import { Texto } from '@/components/texto';
import { Cores, Fontes } from '@/constants/theme';
import { CasosProximosProvider } from '@/hooks/use-casos-proximos';

function icone(nome: NomeIcone) {
  return function IconeDaAba({ color }: { color: ColorValue }) {
    return <Icone nome={nome} cor={String(color)} />;
  };
}

/** Botão laranja central "Reportar": abre o fluxo de reportar como modal. */
function BotaoReportar() {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Reportar animal"
      onPress={() => router.push('/reportar')}
      style={styles.reportarArea}>
      <View style={styles.reportarCirculo}>
        <Icone nome="mais" cor={Cores.textoSobreCor} />
      </View>
      <Texto estilo="legenda" cor={Cores.textoDestaque}>
        Reportar
      </Texto>
    </Pressable>
  );
}

export default function LayoutAbas() {
  return (
    <CasosProximosProvider>
      <Tabs
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: Cores.textoPrimario,
          tabBarInactiveTintColor: Cores.textoSecundario,
          tabBarLabelStyle: { fontFamily: Fontes.textoMedio, fontSize: 12 },
          tabBarStyle: {
            backgroundColor: Cores.fundoSuperficie,
            borderTopColor: Cores.bordaDivisor,
            height: 84,
            paddingTop: 8,
          },
          sceneStyle: { backgroundColor: Cores.fundoApp },
        }}>
        <Tabs.Screen name="index" options={{ title: 'Mapa', tabBarIcon: icone('mapa') }} />
        <Tabs.Screen name="adocao" options={{ title: 'Adoção', tabBarIcon: icone('adocao') }} />
        <Tabs.Screen name="novo" options={{ title: 'Reportar', tabBarButton: () => <BotaoReportar /> }} />
        <Tabs.Screen name="ajudar" options={{ title: 'Ajudar', tabBarIcon: icone('ajudar') }} />
        <Tabs.Screen name="perfil" options={{ title: 'Perfil', tabBarIcon: icone('perfil') }} />
        {/* Lista de casos: aberta pelo botão "Ver lista" do mapa, sem aba própria */}
        <Tabs.Screen name="lista" options={{ href: null }} />
      </Tabs>
    </CasosProximosProvider>
  );
}

const styles = StyleSheet.create({
  reportarArea: { flex: 1, alignItems: 'center', gap: 2, marginTop: -18 },
  reportarCirculo: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: Cores.fundoDestaque,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
