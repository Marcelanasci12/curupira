import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Botao } from '@/components/botao';
import { Logo } from '@/components/logo';
import { Texto } from '@/components/texto';
import { Cores, Espaco, Fontes } from '@/constants/theme';

/** Tela 01 do Figma: primeira tela de quem ainda não entrou. */
export default function BoasVindas() {
  return (
    <SafeAreaView style={styles.tela}>
      <StatusBar style="light" />
      <View style={styles.centro}>
        <Logo />
        <Texto estilo="display" cor={Cores.textoSobreCor} style={styles.nome}>
          Curupira
        </Texto>
        <Texto cor={Cores.fundoDestaqueSuave} style={styles.forte}>
          Proteção Animal
        </Texto>
        <Texto cor={Cores.fundoPrimarioSuave} style={styles.descricao}>
          Viu um animal precisando de ajuda? Tire uma foto, marque o local e avise quem está por perto.
        </Texto>
      </View>

      <View style={styles.acoes}>
        <Botao rotulo="Criar conta com e-mail" onPress={() => router.push('/criar-conta')} />
        <Botao rotulo="Já tenho conta" estilo="contorno" onPress={() => router.push('/entrar')} />
        <Pressable accessibilityRole="link" onPress={() => router.push('/denuncia')} style={styles.link}>
          <Texto estilo="pequeno" cor={Cores.fundoDestaqueSuave} style={[styles.forte, styles.sublinhado]}>
            Denunciar maus-tratos sem conta
          </Texto>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: Cores.fundoPrimarioForte, padding: Espaco.xl },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Espaco.sm },
  nome: { fontSize: 40, lineHeight: 48 },
  forte: { fontFamily: Fontes.textoForte },
  descricao: { textAlign: 'center', marginTop: Espaco.sm },
  acoes: { gap: Espaco.md, paddingBottom: Espaco.sm },
  link: { alignItems: 'center', paddingVertical: Espaco.sm },
  sublinhado: { textDecorationLine: 'underline' },
});
