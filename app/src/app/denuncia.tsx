import { router } from 'expo-router';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icone } from '@/components/icone';
import { Texto } from '@/components/texto';
import { Cores, Espaco, Fontes, Raio } from '@/constants/theme';

/** Denúncia anônima de maus-tratos (RF27–RF29): o formulário entra numa próxima issue. */
export default function TelaDenuncia() {
  return (
    <SafeAreaView style={styles.tela}>
      <View style={styles.topo}>
        <Pressable accessibilityRole="button" accessibilityLabel="Voltar" onPress={() => router.back()}>
          <Icone nome="voltar" />
        </Pressable>
        <Texto estilo="secao">Denunciar maus-tratos</Texto>
      </View>

      <View style={styles.flagrante}>
        <Icone nome="alerta" cor={Cores.textoDestaque} />
        <View style={styles.flex}>
          <Texto estilo="pequeno" style={styles.forte}>
            Está acontecendo agora?
          </Texto>
          <Texto estilo="legenda" cor={Cores.textoSecundario}>
            Em flagrante, ligue para a polícia.
          </Texto>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Ligar 190"
          onPress={() => Linking.openURL('tel:190')}
          style={styles.ligar}>
          <Icone nome="telefone" cor={Cores.textoSobreCor} tamanho={16} />
          <Texto estilo="pequeno" cor={Cores.textoSobreCor} style={styles.forte}>
            Ligar 190
          </Texto>
        </Pressable>
      </View>

      <View style={styles.anonimo}>
        <Icone nome="escudo" cor={Cores.textoPrimario} />
        <Texto estilo="legenda" style={[styles.flex, styles.forte]}>
          Denúncia anônima: não pedimos login, nome nem CPF.
        </Texto>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: Cores.fundoApp, padding: Espaco.xl, gap: Espaco.md },
  topo: { flexDirection: 'row', alignItems: 'center', gap: Espaco.md },
  flex: { flex: 1 },
  forte: { fontFamily: Fontes.textoForte },
  flagrante: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Espaco.md,
    backgroundColor: Cores.fundoDestaqueSuave,
    borderRadius: Raio.lg,
    padding: Espaco.md,
  },
  ligar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Cores.urgenciaAlta,
    borderRadius: 10,
    paddingHorizontal: Espaco.md,
    paddingVertical: Espaco.sm,
  },
  anonimo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Espaco.md,
    backgroundColor: Cores.fundoPrimarioSuave,
    borderRadius: Raio.lg,
    padding: Espaco.md,
  },
});
