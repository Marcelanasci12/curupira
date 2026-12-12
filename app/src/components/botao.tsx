import { ActivityIndicator, Pressable, StyleSheet, type ViewStyle } from 'react-native';

import { Texto } from '@/components/texto';
import { Cores, Raio } from '@/constants/theme';

type Estilo = 'fogo' | 'verde' | 'contorno' | 'vermelho' | 'contornoVermelho';

const visual: Record<Estilo, { fundo: string; texto: string; borda?: string }> = {
  fogo: { fundo: Cores.fundoDestaque, texto: Cores.textoSobreCor },
  verde: { fundo: Cores.fundoPrimario, texto: Cores.textoSobreCor },
  contorno: { fundo: Cores.fundoSuperficie, texto: Cores.textoPrimario, borda: Cores.fundoPrimario },
  vermelho: { fundo: Cores.urgenciaAlta, texto: Cores.textoSobreCor },
  contornoVermelho: { fundo: 'transparent', texto: Cores.urgenciaAlta, borda: Cores.urgenciaAlta },
};

type Props = {
  rotulo: string;
  onPress: () => void;
  estilo?: Estilo;
  carregando?: boolean;
  desabilitado?: boolean;
  style?: ViewStyle;
};

/** Botão do Curupira (mesmas variantes do componente "Botão" do Figma). */
export function Botao({ rotulo, onPress, estilo = 'fogo', carregando, desabilitado, style }: Props) {
  const v = visual[estilo];
  const inativo = desabilitado || carregando;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!inativo, busy: !!carregando }}
      disabled={inativo}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: v.fundo, borderColor: v.borda ?? v.fundo, opacity: pressed || inativo ? 0.8 : 1 },
        style,
      ]}>
      {carregando ? (
        <ActivityIndicator color={v.texto} />
      ) : (
        <Texto estilo="botao" cor={v.texto}>
          {rotulo}
        </Texto>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    borderRadius: Raio.md + 2,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
});
