import { Pressable, StyleSheet, View } from 'react-native';

import { Icone } from '@/components/icone';
import { Texto } from '@/components/texto';
import { Cores, Fontes, Raio, Espaco } from '@/constants/theme';
import { useCasosProximos } from '@/hooks/use-casos-proximos';
import { contarFiltros } from '@/lib/filtros-casos';

/** Pílula "Filtros" com selo de quantos grupos estão filtrando. */
export function BotaoFiltros({ onPress }: { onPress: () => void }) {
  const { filtros } = useCasosProximos();
  const qtd = contarFiltros(filtros);
  const ativo = qtd > 0;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={ativo ? `Filtros, ${qtd} ${qtd === 1 ? 'ativo' : 'ativos'}` : 'Filtros'}
      onPress={onPress}
      style={[styles.pilula, ativo && styles.ativa]}>
      <Icone nome="filtro" cor={ativo ? Cores.textoSobreCor : Cores.textoPrincipal} tamanho={16} />
      <Texto estilo="pequeno" cor={ativo ? Cores.textoSobreCor : Cores.textoPrincipal}>
        Filtros
      </Texto>
      {ativo ? (
        <View style={styles.selo}>
          <Texto estilo="legenda" cor={Cores.textoPrimario} style={styles.forte}>
            {qtd}
          </Texto>
        </View>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pilula: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: Espaco.sm,
    borderRadius: Raio.pilula,
    borderWidth: 1,
    borderColor: Cores.bordaPadrao,
    backgroundColor: Cores.fundoSuperficie,
  },
  ativa: { backgroundColor: Cores.fundoPrimario, borderColor: Cores.fundoPrimario },
  selo: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Cores.fundoSuperficie,
  },
  forte: { fontFamily: Fontes.textoForte },
});
