import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Texto } from '@/components/texto';
import { Cores, Espaco, Fontes, Raio } from '@/constants/theme';
import { HOMENAGEM } from '@/constants/homenagem';

/** Card "Em memória" que aparece ao tocar na estrela da Camila no mapa. */
export function CardHomenagem() {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Em memória de ${HOMENAGEM.nome}. ${HOMENAGEM.resumo} Conhecer a história.`}
      onPress={() => router.push('/sobre')}
      style={({ pressed }) => [styles.card, pressed && styles.pressionado]}>
      <Image source={HOMENAGEM.foto} style={styles.foto} contentFit="cover" />
      <View style={styles.info}>
        {/* fogo100 sobre verde900: contraste 10,4:1 (o laranja 500 não passa no AA em texto pequeno) */}
        <Texto estilo="legenda" cor={Cores.fundoDestaqueSuave} style={styles.rotulo}>
          EM MEMÓRIA
        </Texto>
        <Texto estilo="card" cor={Cores.textoSobreCor}>
          {HOMENAGEM.nome}
        </Texto>
        <Texto estilo="legenda" cor={Cores.textoSobreCor}>
          {HOMENAGEM.resumo}
        </Texto>
        <Texto estilo="pequeno" cor={Cores.textoSobreCor} style={styles.forte}>
          Conhecer a história ›
        </Texto>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Espaco.md,
    padding: Espaco.lg,
    backgroundColor: Cores.fundoPrimarioForte,
    borderRadius: Raio.lg,
  },
  pressionado: { opacity: 0.9 },
  foto: { width: 72, height: 72, borderRadius: 36, borderWidth: 3, borderColor: Cores.fundoDecorativo },
  info: { flex: 1, gap: 2 },
  rotulo: { fontFamily: Fontes.textoForte, letterSpacing: 1 },
  forte: { fontFamily: Fontes.textoForte, marginTop: 4 },
});
