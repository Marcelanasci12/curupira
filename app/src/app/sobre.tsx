import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icone } from '@/components/icone';
import { Texto } from '@/components/texto';
import { Cores, Espaco, Fontes, Raio } from '@/constants/theme';
import { HOMENAGEM } from '@/constants/homenagem';

/** Sobre o Curupira, com a homenagem à Camila Regina (issue #48). */
export default function TelaSobre() {
  return (
    <SafeAreaView style={styles.tela}>
      <ScrollView contentContainerStyle={styles.conteudo}>
        <View style={styles.topo}>
          <Pressable accessibilityRole="button" accessibilityLabel="Voltar" onPress={() => router.back()} hitSlop={12}>
            <Icone nome="voltar" />
          </Pressable>
          <Texto estilo="secao">Sobre o Curupira</Texto>
        </View>

        <View style={styles.memoria}>
          <Image
            source={HOMENAGEM.foto}
            style={styles.foto}
            contentFit="cover"
            accessibilityLabel={`Foto da ${HOMENAGEM.nome}`}
          />
          <Texto estilo="legenda" cor={Cores.fundoDestaqueSuave} style={styles.rotulo}>
            EM MEMÓRIA DE
          </Texto>
          <Texto estilo="display" cor={Cores.textoSobreCor} style={styles.centro}>
            {HOMENAGEM.nome}
          </Texto>
          <Texto estilo="pequeno" cor={Cores.textoSobreCor} style={styles.centro}>
            {HOMENAGEM.subtitulo}
          </Texto>
        </View>

        {HOMENAGEM.historia.map((p) => (
          <Texto key={p.slice(0, 20)}>{p}</Texto>
        ))}

        <View style={styles.porQue}>
          <Texto estilo="card">Por que Curupira?</Texto>
          <Texto cor={Cores.textoSecundario}>{HOMENAGEM.porQueCurupira}</Texto>
        </View>

        <View style={styles.rodape}>
          <Icone nome="ajudar" cor={Cores.urgenciaAlta} tamanho={16} />
          <Texto estilo="legenda" cor={Cores.textoSecundario}>
            Feito em Maceió por Marcela Lima
          </Texto>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: Cores.fundoApp },
  conteudo: { padding: Espaco.xl, gap: Espaco.lg, flexGrow: 1 },
  topo: { flexDirection: 'row', alignItems: 'center', gap: Espaco.md },
  centro: { textAlign: 'center' },
  memoria: {
    alignItems: 'center',
    gap: Espaco.xs,
    backgroundColor: Cores.fundoPrimarioForte,
    borderRadius: Raio.lg,
    padding: Espaco.xl,
  },
  foto: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 4,
    borderColor: Cores.fundoDecorativo,
    marginBottom: Espaco.md,
  },
  rotulo: { fontFamily: Fontes.textoForte, letterSpacing: 1.5 },
  porQue: {
    gap: Espaco.sm,
    backgroundColor: Cores.fundoSuperficie,
    borderRadius: Raio.lg,
    borderWidth: 1,
    borderColor: Cores.bordaDivisor,
    padding: Espaco.lg,
  },
  rodape: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: 'auto', paddingTop: Espaco.xl },
});
