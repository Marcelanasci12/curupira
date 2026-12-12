import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import { Icone } from '@/components/icone';
import { Texto } from '@/components/texto';
import { Cores, Espaco, Raio } from '@/constants/theme';
import { useAuth } from '@/contexts/auth';

/** Início: o mapa de casos entra nas próximas issues (RF04 e RF05). */
export default function TelaMapa() {
  const { usuario } = useAuth();
  return (
    <SafeAreaView style={styles.tela} edges={['top']}>
      <View style={styles.topo}>
        <Texto estilo="secao" style={styles.flex}>
          Olá{usuario?.displayName ? `, ${usuario.displayName.split(' ')[0]}` : ''}!
        </Texto>
        <Icone nome="sino" />
      </View>
      <Texto cor={Cores.textoSecundario}>Veja os animais que precisam de ajuda perto de você.</Texto>

      <View style={styles.mapa}>
        <Icone nome="mapa" cor={Cores.textoPrimario} tamanho={40} />
        <Texto estilo="card" cor={Cores.textoPrimario}>
          O mapa de casos chega em breve
        </Texto>
        <Texto estilo="pequeno" cor={Cores.textoSecundario} style={styles.centro}>
          Enquanto isso, você já pode testar os botões de reportar e de denúncia.
        </Texto>
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={() => router.push('/denuncia')}
        style={styles.denuncia}>
        <Icone nome="alerta" cor={Cores.textoDestaque} />
        <Texto estilo="pequeno" style={[styles.flex, styles.forte]}>
          Viu maus-tratos? Denuncie de forma anônima
        </Texto>
        <View style={styles.seta}>
          <Icone nome="voltar" cor={Cores.textoSecundario} tamanho={20} />
        </View>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: Cores.fundoApp,
    paddingHorizontal: Espaco.xl,
    paddingTop: Espaco.sm,
    gap: Espaco.sm,
  },
  topo: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
  forte: { fontFamily: 'Inter_600SemiBold' },
  centro: { textAlign: 'center' },
  seta: { transform: [{ rotate: '180deg' }] },
  mapa: {
    flex: 1,
    marginVertical: Espaco.lg,
    borderRadius: Raio.lg,
    backgroundColor: Cores.fundoPrimarioSuave,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Espaco.sm,
    padding: Espaco.xxl,
  },
  denuncia: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Espaco.md,
    backgroundColor: Cores.fundoDestaqueSuave,
    borderRadius: Raio.md,
    padding: Espaco.lg,
    marginBottom: Espaco.lg,
  },
});
