import { Linking, Pressable, StyleSheet, View } from 'react-native';

import { Icone } from '@/components/icone';
import { Texto } from '@/components/texto';
import { Cores, Espaco, Fontes, Raio } from '@/constants/theme';

/** RF29: atalho para ligar 190. Em flagrante, fica em destaque. */
export function Aviso190({ destaque = false }: { destaque?: boolean }) {
  return (
    <View style={[styles.caixa, destaque && styles.destaque]}>
      <Icone nome="alerta" cor={destaque ? Cores.textoSobreCor : Cores.textoDestaque} />
      <View style={styles.flex}>
        <Texto estilo="pequeno" cor={destaque ? Cores.textoSobreCor : undefined} style={styles.forte}>
          {destaque ? 'É flagrante? Ligue 190 agora.' : 'Está acontecendo agora?'}
        </Texto>
        <Texto estilo="legenda" cor={destaque ? Cores.textoSobreCor : Cores.textoSecundario}>
          {destaque
            ? 'A polícia pode agir na hora. Depois, se puder, envie a denúncia aqui.'
            : 'Em flagrante, ligue para a polícia.'}
        </Texto>
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Ligar 190"
        onPress={() => Linking.openURL('tel:190')}
        style={[styles.ligar, destaque && styles.ligarDestaque]}>
        <Icone nome="telefone" cor={destaque ? Cores.urgenciaAlta : Cores.textoSobreCor} tamanho={16} />
        <Texto estilo="pequeno" cor={destaque ? Cores.urgenciaAlta : Cores.textoSobreCor} style={styles.forte}>
          Ligar 190
        </Texto>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  caixa: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Espaco.md,
    backgroundColor: Cores.fundoDestaqueSuave,
    borderRadius: Raio.lg,
    padding: Espaco.md,
  },
  destaque: { backgroundColor: Cores.urgenciaAlta },
  flex: { flex: 1 },
  forte: { fontFamily: Fontes.textoForte },
  ligar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Cores.urgenciaAlta,
    borderRadius: 10,
    paddingHorizontal: Espaco.md,
    paddingVertical: Espaco.sm,
  },
  ligarDestaque: { backgroundColor: Cores.fundoSuperficie },
});
