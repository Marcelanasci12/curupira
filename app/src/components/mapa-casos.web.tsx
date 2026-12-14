import { StyleSheet, View } from 'react-native';

import { Icone } from '@/components/icone';
import { Texto } from '@/components/texto';
import { Cores, Espaco } from '@/constants/theme';
import type { Caso, Centro } from '@/lib/casos-proximos';

type Props = {
  casos: Caso[];
  centro: Centro;
  selecionadoId?: string;
  aoSelecionar: (caso: Caso) => void;
  homenagemAtiva?: boolean;
  aoSelecionarHomenagem?: () => void;
};

/** Na web o mapa nativo não existe: mostramos um aviso e a pessoa usa a lista. */
export function MapaCasos({ casos }: Props) {
  return (
    <View style={styles.fundo}>
      <Icone nome="mapa" cor={Cores.textoPrimario} tamanho={40} />
      <Texto estilo="card" cor={Cores.textoPrimario}>
        O mapa aparece no app do celular
      </Texto>
      <Texto estilo="pequeno" cor={Cores.textoSecundario} style={styles.centro}>
        {casos.length ? 'Toque em "Ver lista" para ver os casos.' : 'Nenhum caso perto por enquanto.'}
      </Texto>
    </View>
  );
}

const styles = StyleSheet.create({
  fundo: {
    ...StyleSheet.absoluteFill,
    backgroundColor: Cores.fundoPrimarioSuave,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Espaco.sm,
    padding: Espaco.xxl,
  },
  centro: { textAlign: 'center' },
});
