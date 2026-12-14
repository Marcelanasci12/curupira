import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import { ChipUrgencia } from '@/components/chip-urgencia';
import { Icone } from '@/components/icone';
import { Texto } from '@/components/texto';
import { Cores, Espaco, Raio } from '@/constants/theme';
import { formatarDistancia, formatarTempo, tituloDoCaso, type Caso } from '@/lib/casos-proximos';

type Props = { caso: Caso; onPress?: () => void };

/** Card de caso (igual ao componente "Card de caso" do Figma). */
export function CardCaso({ caso, onPress }: Props) {
  const bairro = caso.endereco?.split(' · ').pop();
  const meta = [bairro, formatarDistancia(caso.distancia), formatarTempo(caso.criadoEm)].filter(Boolean).join(' · ');
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={`${tituloDoCaso(caso)}, ${meta}${caso.indo ? ', alguém a caminho' : caso.pedeConfirmacao ? ', precisa confirmar se ainda está aqui' : ''}`}
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressionado]}>
      <View style={styles.foto}>
        {caso.foto ? (
          <Image source={{ uri: caso.foto }} style={StyleSheet.absoluteFill} contentFit="cover" />
        ) : (
          <Icone nome="camera" cor={Cores.textoPrimario} />
        )}
      </View>
      <View style={styles.info}>
        <ChipUrgencia nivel={caso.urgencia} />
        <Texto estilo="card" numberOfLines={2}>
          {tituloDoCaso(caso)}
        </Texto>
        <Texto estilo="legenda" cor={Cores.textoSecundario} numberOfLines={1}>
          {meta}
        </Texto>
        {caso.indo ? (
          <Texto estilo="legenda" cor={Cores.textoPrimario}>
            Alguém a caminho
          </Texto>
        ) : caso.pedeConfirmacao ? (
          <Texto estilo="legenda" cor={Cores.textoDestaque}>
            Ainda está aqui? Confirme se passar por lá
          </Texto>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Espaco.md,
    padding: Espaco.md,
    backgroundColor: Cores.fundoSuperficie,
    borderRadius: Raio.lg,
    borderWidth: 1,
    borderColor: Cores.bordaDivisor,
  },
  pressionado: { opacity: 0.85 },
  foto: {
    width: 76,
    height: 76,
    borderRadius: Raio.md,
    backgroundColor: Cores.fundoPrimarioSuave,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  info: { flex: 1, gap: 4 },
});
