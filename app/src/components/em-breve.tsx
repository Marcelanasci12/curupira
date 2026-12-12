import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icone, type NomeIcone } from '@/components/icone';
import { Texto } from '@/components/texto';
import { Cores, Espaco, Raio } from '@/constants/theme';

type Props = {
  titulo: string;
  descricao: string;
  icone: NomeIcone;
  fase: string;
};

/** Tela provisória enquanto a funcionalidade não é construída. */
export function EmBreve({ titulo, descricao, icone, fase }: Props) {
  return (
    <SafeAreaView style={styles.tela} edges={['top']}>
      <Texto estilo="secao">{titulo}</Texto>
      <View style={styles.cartao}>
        <View style={styles.circulo}>
          <Icone nome={icone} cor={Cores.textoPrimario} tamanho={32} />
        </View>
        <Texto estilo="card" style={styles.centro}>
          Em construção
        </Texto>
        <Texto estilo="pequeno" cor={Cores.textoSecundario} style={styles.centro}>
          {descricao}
        </Texto>
        <View style={styles.selo}>
          <Texto estilo="legenda" cor={Cores.textoPrimario}>
            {fase}
          </Texto>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: Cores.fundoApp,
    paddingHorizontal: Espaco.xl,
    paddingTop: Espaco.sm,
    gap: Espaco.lg,
  },
  cartao: {
    backgroundColor: Cores.fundoSuperficie,
    borderColor: Cores.bordaDivisor,
    borderWidth: 1,
    borderRadius: Raio.lg,
    padding: Espaco.xxl,
    alignItems: 'center',
    gap: Espaco.sm,
  },
  circulo: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Cores.fundoPrimarioSuave,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Espaco.xs,
  },
  centro: { textAlign: 'center' },
  selo: {
    backgroundColor: Cores.fundoPrimarioSuave,
    borderRadius: Raio.pilula,
    paddingHorizontal: Espaco.md,
    paddingVertical: Espaco.xs,
    marginTop: Espaco.xs,
  },
});
