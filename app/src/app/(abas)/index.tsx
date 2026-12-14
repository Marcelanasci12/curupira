import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Botao } from '@/components/botao';
import { BotaoFiltros } from '@/components/botao-filtros';
import { CardCaso } from '@/components/card-caso';
import { CardHomenagem } from '@/components/card-homenagem';
import { Icone } from '@/components/icone';
import { MapaCasos } from '@/components/mapa-casos';
import { PainelFiltros } from '@/components/painel-filtros';
import { Texto } from '@/components/texto';
import { Cores, Espaco, Fontes, Raio } from '@/constants/theme';
import { useAuth } from '@/contexts/auth';
import { RAIO_KM, useCasosProximos } from '@/hooks/use-casos-proximos';
import type { Caso } from '@/lib/casos-proximos';
import { contarFiltros, soUrgentes } from '@/lib/filtros-casos';

function resumo(qtd: number) {
  if (qtd === 0) return `Nenhum animal precisando de ajuda num raio de ${RAIO_KM} km`;
  if (qtd === 1) return '1 animal precisa de ajuda perto de você';
  return `${qtd} animais precisam de ajuda perto de você`;
}

/** Início (RF04): mapa com os casos próximos em tempo real. */
export default function TelaMapa() {
  const { usuario } = useAuth();
  const { estado, recarregar, filtros, setFiltros, filtrados: casos } = useCasosProximos();
  const [painelAberto, setPainelAberto] = useState(false);
  const [selecionado, setSelecionado] = useState<Caso | null>(null);
  const [homenagem, setHomenagem] = useState(false);

  const primeiroNome = usuario?.displayName?.split(' ')[0];
  const todos = estado.tipo === 'ok' ? estado.casos : [];
  const urgentes = soUrgentes(filtros);
  const filtrando = contarFiltros(filtros) > 0;
  // O card mostra o caso tocado no mapa; se nenhum, o mais próximo.
  const emDestaque = (selecionado && casos.find((c) => c.id === selecionado.id)) || casos[0];

  return (
    <SafeAreaView style={styles.tela} edges={['top']}>
      <View style={styles.topo}>
        <View style={styles.linha}>
          <Texto estilo="secao" style={styles.flex}>
            Olá{primeiroNome ? `, ${primeiroNome}` : ''}!
          </Texto>
          <Icone nome="sino" />
        </View>
        <Texto cor={Cores.textoSecundario}>
          {estado.tipo !== 'ok'
            ? 'Buscando casos perto de você…'
            : filtrando && todos.length > 0
              ? `Mostrando ${casos.length} de ${todos.length} casos perto de você`
              : resumo(todos.length)}
        </Texto>
      </View>

      <View style={styles.mapa}>
        {estado.tipo === 'ok' ? (
          <MapaCasos casos={casos} centro={estado.centro} selecionadoId={emDestaque?.id} aoSelecionar={(c) => {
              setHomenagem(false);
              setSelecionado(c);
            }}
            homenagemAtiva={homenagem}
            aoSelecionarHomenagem={() => setHomenagem((h) => !h)}
          />
        ) : estado.tipo === 'carregando' ? (
          <View style={styles.estado}>
            <ActivityIndicator color={Cores.textoPrimario} />
          </View>
        ) : (
          <View style={styles.estado}>
            <Texto estilo="pequeno" cor={Cores.textoSecundario} style={styles.textoCentro}>
              {estado.mensagem}
            </Texto>
            <Botao rotulo="Tentar de novo" estilo="contorno" onPress={recarregar} />
          </View>
        )}

        <View style={styles.sobreTopo} pointerEvents="box-none">
          <View style={styles.linha}>
            <BotaoFiltros onPress={() => setPainelAberto(true)} />
            {/* Atalho: só urgência alta, mantendo os outros filtros */}
            <Pressable
              accessibilityRole="switch"
              accessibilityState={{ checked: urgentes }}
              onPress={() => setFiltros({ ...filtros, urgencia: urgentes ? [] : ['alta'] })}
              style={[styles.pilula, urgentes && styles.pilulaUrgente]}>
              <Texto estilo="pequeno" cor={urgentes ? Cores.textoSobreCor : Cores.textoPrincipal}>
                Urgentes
              </Texto>
            </Pressable>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Denunciar maus-tratos"
            onPress={() => router.push('/denuncia')}
            style={[styles.pilula, styles.denuncia]}>
            <Icone nome="alerta" cor={Cores.textoDestaque} tamanho={16} />
            <Texto estilo="pequeno" cor={Cores.textoDestaque} style={styles.forte}>
              Denunciar
            </Texto>
          </Pressable>
        </View>

        <View style={styles.sobreBaixo} pointerEvents="box-none">
          <Pressable accessibilityRole="button" onPress={() => router.push('/lista')} style={[styles.pilula, styles.verLista]}>
            <Icone nome="lista" cor={Cores.textoPrimario} tamanho={18} />
            <Texto estilo="pequeno" cor={Cores.textoPrimario} style={styles.forte}>
              Ver lista
            </Texto>
          </Pressable>
          {homenagem ? (
            <CardHomenagem />
          ) : emDestaque ? (
            <CardCaso
              caso={emDestaque}
              onPress={() => router.push({ pathname: '/caso/[id]', params: { id: emDestaque.id } })}
            />
          ) : estado.tipo === 'ok' ? (
            <View style={styles.vazio}>
              <Texto estilo="pequeno" cor={Cores.textoSecundario} style={styles.textoCentro}>
                {filtrando && todos.length > 0
                  ? urgentes && contarFiltros(filtros) === 1
                    ? 'Nenhum caso urgente agora.'
                    : 'Nenhum caso com esses filtros.'
                  : 'Viu algum animal precisando de ajuda? Toque no + para avisar.'}
              </Texto>
              {filtrando && todos.length > 0 ? (
                <Pressable accessibilityRole="button" onPress={() => setPainelAberto(true)} style={styles.linkVazio}>
                  <Texto estilo="pequeno" cor={Cores.textoPrimario} style={styles.forte}>
                    Mudar filtros
                  </Texto>
                </Pressable>
              ) : null}
            </View>
          ) : null}
        </View>
      </View>

      <PainelFiltros visivel={painelAberto} aoFechar={() => setPainelAberto(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: Cores.fundoApp },
  topo: { paddingHorizontal: Espaco.xl, paddingTop: Espaco.sm, paddingBottom: Espaco.md, gap: 4 },
  linha: { flexDirection: 'row', alignItems: 'center', gap: Espaco.sm },
  flex: { flex: 1 },
  forte: { fontFamily: Fontes.textoForte },
  textoCentro: { textAlign: 'center' },
  mapa: { flex: 1, backgroundColor: Cores.bordaDivisor, overflow: 'hidden' },
  estado: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Espaco.md, padding: Espaco.xxl },
  sobreTopo: {
    position: 'absolute',
    top: Espaco.md,
    left: Espaco.lg,
    right: Espaco.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sobreBaixo: { position: 'absolute', left: Espaco.xl, right: Espaco.xl, bottom: Espaco.lg, gap: Espaco.md },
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
  pilulaUrgente: { backgroundColor: Cores.urgenciaAlta, borderColor: Cores.urgenciaAlta },
  linkVazio: { alignSelf: 'center', marginTop: Espaco.sm },
  denuncia: { borderColor: Cores.fundoDestaqueSuave, backgroundColor: Cores.fundoDestaqueSuave },
  verLista: { alignSelf: 'flex-end', borderColor: Cores.bordaDivisor },
  vazio: {
    backgroundColor: Cores.fundoSuperficie,
    borderRadius: Raio.lg,
    padding: Espaco.lg,
    borderWidth: 1,
    borderColor: Cores.bordaDivisor,
  },
});
