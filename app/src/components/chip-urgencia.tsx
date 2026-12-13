import { StyleSheet, View } from 'react-native';

import { Texto } from '@/components/texto';
import { Cores, Raio } from '@/constants/theme';
import type { Urgencia } from '@/lib/casos';

export const COR_URGENCIA: Record<Urgencia, string> = {
  alta: Cores.urgenciaAlta,
  media: Cores.urgenciaMedia,
  baixa: Cores.urgenciaBaixa,
};

const ROTULO: Record<Urgencia, string> = {
  alta: 'Urgência alta',
  media: 'Urgência média',
  baixa: 'Urgência baixa',
};

export function ChipUrgencia({ nivel }: { nivel: Urgencia }) {
  return (
    <View style={[styles.chip, { backgroundColor: COR_URGENCIA[nivel] }]}>
      <Texto estilo="legenda" cor={Cores.textoSobreCor}>
        {ROTULO[nivel]}
      </Texto>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: { alignSelf: 'flex-start', borderRadius: Raio.pilula, paddingHorizontal: 10, paddingVertical: 3 },
});
