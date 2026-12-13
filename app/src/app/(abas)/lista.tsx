import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Botao } from '@/components/botao';
import { BotaoFiltros } from '@/components/botao-filtros';
import { CardCaso } from '@/components/card-caso';
import { PainelFiltros } from '@/components/painel-filtros';
import { Texto } from '@/components/texto';
import { Cores, Espaco, Fontes, Raio } from '@/constants/theme';
import { RAIO_KM, useCasosProximos } from '@/hooks/use-casos-proximos';
import { contarFiltros, SEM_FILTROS } from '@/lib/filtros-casos';

/** Lista de casos (RF04, RF05): os mesmos do mapa, com os mesmos filtros, do mais perto para o mais longe. */
export default function TelaLista() {
  const { estado, recarregar, filtros, setFiltros, filtrados } = useCasosProximos();
  const [painelAberto, setPainelAberto] = useState(false);
  const total = estado.tipo === 'ok' ? estado.casos.length : 0;
  const filtrando = contarFiltros(filtros) > 0;
  const escondidosPeloFiltro = filtrando && total > 0;

  return (
    <SafeAreaView style={styles.tela} edges={['top']}>
      <View style={styles.cabecalho}>
        <Texto estilo="secao">Casos perto de você</Texto>
        <View style={styles.alternar}>
          <Pressable accessibilityRole="button" accessibilityLabel="Voltar ao mapa" onPress={() => router.back()} style={styles.opcao}>
            <Texto estilo="pequeno" cor={Cores.textoSecundario} style={styles.forte}>
              Mapa
            </Texto>
          </Pressable>
          <View accessibilityState={{ selected: true }} style={[styles.opcao, styles.opcaoAtiva]}>
            <Texto estilo="pequeno" cor={Cores.textoPrimario} style={styles.forte}>
              Lista
            </Texto>
          </View>
        </View>
        <View style={styles.linhaFiltros}>
          <BotaoFiltros onPress={() => setPainelAberto(true)} />
          {escondidosPeloFiltro ? (
            <Texto estilo="legenda" cor={Cores.textoSecundario} style={styles.flex}>
              {filtrados.length} de {total} casos
            </Texto>
          ) : null}
        </View>
      </View>

      {estado.tipo === 'carregando' ? (
        <View style={styles.estado}>
          <ActivityIndicator color={Cores.textoPrimario} />
        </View>
      ) : estado.tipo === 'erro' ? (
        <View style={styles.estado}>
          <Texto estilo="pequeno" cor={Cores.textoSecundario} style={styles.centro}>
            {estado.mensagem}
          </Texto>
          <Botao rotulo="Tentar de novo" estilo="contorno" onPress={recarregar} />
        </View>
      ) : (
        <FlatList
          data={filtrados}
          keyExtractor={(c) => c.id}
          renderItem={({ item }) => (
            <CardCaso caso={item} onPress={() => router.push({ pathname: '/caso/[id]', params: { id: item.id } })} />
          )}
          contentContainerStyle={styles.lista}
          refreshControl={<RefreshControl refreshing={false} onRefresh={recarregar} tintColor={Cores.textoPrimario} />}
          ListEmptyComponent={
            escondidosPeloFiltro ? (
              <View style={styles.vazio}>
                <Texto estilo="card" style={styles.centro}>
                  Nenhum caso com esses filtros
                </Texto>
                <Botao rotulo="Limpar filtros" estilo="contorno" onPress={() => setFiltros(SEM_FILTROS)} />
              </View>
            ) : (
            <View style={styles.vazio}>
              <Texto estilo="card" style={styles.centro}>
                Nenhum caso num raio de {RAIO_KM} km
              </Texto>
              <Texto estilo="pequeno" cor={Cores.textoSecundario} style={styles.centro}>
                Viu algum animal precisando de ajuda? Toque no + para avisar.
              </Texto>
            </View>
            )
          }
          ListFooterComponent={
            !estado.usandoMeuLocal ? (
              <Texto estilo="legenda" cor={Cores.textoSecundario} style={styles.centro}>
                Sem acesso à sua localização: mostrando casos perto do centro de Maceió.
              </Texto>
            ) : undefined
          }
        />
      )}

      <PainelFiltros visivel={painelAberto} aoFechar={() => setPainelAberto(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: Cores.fundoApp },
  cabecalho: { paddingHorizontal: Espaco.xl, paddingTop: Espaco.sm, gap: Espaco.md, paddingBottom: Espaco.md },
  forte: { fontFamily: Fontes.textoForte },
  flex: { flex: 1 },
  linhaFiltros: { flexDirection: 'row', alignItems: 'center', gap: Espaco.md },
  centro: { textAlign: 'center' },
  alternar: { flexDirection: 'row', backgroundColor: Cores.fundoPrimarioSuave, borderRadius: Raio.md, padding: 4 },
  opcao: { flex: 1, alignItems: 'center', paddingVertical: Espaco.sm, borderRadius: 9 },
  opcaoAtiva: { backgroundColor: Cores.fundoSuperficie },
  lista: { paddingHorizontal: Espaco.xl, paddingBottom: Espaco.xl, gap: Espaco.md },
  estado: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Espaco.md, padding: Espaco.xxl },
  vazio: {
    gap: Espaco.sm,
    padding: Espaco.xxl,
    backgroundColor: Cores.fundoSuperficie,
    borderRadius: Raio.lg,
    borderWidth: 1,
    borderColor: Cores.bordaDivisor,
  },
});
