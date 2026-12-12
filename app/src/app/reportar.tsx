import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icone } from '@/components/icone';
import { Texto } from '@/components/texto';
import { Cores, Espaco, Raio } from '@/constants/theme';

/** Reportar animal (RF02/RF03): câmera, GPS e formulário entram na próxima issue. */
export default function TelaReportar() {
  return (
    <SafeAreaView style={styles.tela}>
      <View style={styles.topo}>
        <Pressable accessibilityRole="button" accessibilityLabel="Voltar" onPress={() => router.back()}>
          <Icone nome="voltar" />
        </Pressable>
        <Texto estilo="secao">Reportar animal</Texto>
      </View>

      <View style={styles.foto}>
        <Icone nome="camera" cor={Cores.textoSobreCor} tamanho={36} />
        <Texto estilo="card" cor={Cores.textoSobreCor}>
          Toque para tirar a foto
        </Texto>
        <Texto estilo="legenda" cor={Cores.fundoPrimarioSuave}>
          A câmera e a localização chegam na próxima etapa
        </Texto>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: Cores.fundoApp, padding: Espaco.xl, gap: Espaco.lg },
  topo: { flexDirection: 'row', alignItems: 'center', gap: Espaco.md },
  foto: {
    height: 200,
    borderRadius: Raio.lg,
    backgroundColor: Cores.fundoPrimarioForte,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Espaco.sm,
  },
});
