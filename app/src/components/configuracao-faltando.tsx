import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icone } from '@/components/icone';
import { Texto } from '@/components/texto';
import { Cores, Espaco, Fontes, Raio } from '@/constants/theme';

/** Mostrada só em desenvolvimento, quando o app/.env não foi preenchido. */
export function ConfiguracaoFaltando() {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  const passos = [
    'Copie o arquivo app/.env.example para app/.env',
    'Preencha com os valores do Firebase (Configurações do projeto → Seus apps → curupira-app)',
    'Pare o Expo (Ctrl + C) e rode: npx expo start --tunnel --clear',
  ];

  return (
    <SafeAreaView style={styles.tela}>
      <ScrollView contentContainerStyle={styles.conteudo}>
        <View style={styles.icone}>
          <Icone nome="alerta" cor={Cores.textoDestaque} tamanho={32} />
        </View>
        <Texto estilo="secao">Falta a configuração do Firebase</Texto>
        <Texto cor={Cores.textoSecundario}>
          O app não encontrou o arquivo .env com a chave do Firebase. Para resolver:
        </Texto>
        {passos.map((p, i) => (
          <View key={p} style={styles.passo}>
            <View style={styles.numero}>
              <Texto estilo="legenda" cor={Cores.textoSobreCor} style={styles.forte}>
                {i + 1}
              </Texto>
            </View>
            <Texto estilo="pequeno" style={styles.flex}>
              {p}
            </Texto>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: Cores.fundoApp },
  conteudo: { padding: Espaco.xl, gap: Espaco.md, paddingTop: Espaco.xxxl },
  icone: { width: 64, height: 64, borderRadius: 32, backgroundColor: Cores.fundoDestaqueSuave, alignItems: 'center', justifyContent: 'center' },
  passo: { flexDirection: 'row', gap: Espaco.md, alignItems: 'flex-start', backgroundColor: Cores.fundoSuperficie, borderRadius: Raio.md, padding: Espaco.md, borderWidth: 1, borderColor: Cores.bordaDivisor },
  numero: { width: 24, height: 24, borderRadius: 12, backgroundColor: Cores.fundoDestaque, alignItems: 'center', justifyContent: 'center' },
  forte: { fontFamily: Fontes.textoForte },
  flex: { flex: 1 },
});
