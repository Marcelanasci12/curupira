import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Botao } from '@/components/botao';
import { COR_URGENCIA } from '@/components/chip-urgencia';
import { Texto } from '@/components/texto';
import { Cores, Espaco, Fontes, Raio } from '@/constants/theme';
import { useCasosProximos } from '@/hooks/use-casos-proximos';
import { ESPECIES, ROTULO_STATUS, SITUACOES, STATUS_ATIVOS, URGENCIAS, type Urgencia } from '@/lib/casos';
import { alternar, contarFiltros, filtrarCasos, SEM_FILTROS, type FiltrosCasos } from '@/lib/filtros-casos';

const ROTULO_URGENCIA: Record<Urgencia, string> = { alta: 'Alta', media: 'Média', baixa: 'Baixa' };

type Opcao = { valor: string; rotulo: string; cor?: string };

function Grupo({
  titulo,
  opcoes,
  marcados,
  aoAlternar,
}: {
  titulo: string;
  opcoes: Opcao[];
  marcados: string[];
  aoAlternar: (valor: string) => void;
}) {
  return (
    <View style={styles.grupo}>
      <Texto estilo="pequeno" style={styles.forte}>
        {titulo}
      </Texto>
      <View style={styles.pilulas}>
        {opcoes.map((o) => {
          const ativo = marcados.includes(o.valor);
          const corAtiva = o.cor ?? Cores.fundoPrimario;
          return (
            <Pressable
              key={o.valor}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: ativo }}
              onPress={() => aoAlternar(o.valor)}
              style={[styles.pilula, ativo && { backgroundColor: corAtiva, borderColor: corAtiva }]}>
              <Texto estilo="pequeno" cor={ativo ? Cores.textoSobreCor : Cores.textoPrincipal}>
                {o.rotulo}
              </Texto>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

/**
 * Painel de filtros (RF05): espécie, situação, urgência e status.
 * As escolhas só valem ao tocar em "Ver casos"; fechar sem confirmar descarta.
 */
export function PainelFiltros({ visivel, aoFechar }: { visivel: boolean; aoFechar: () => void }) {
  const { estado, filtros, setFiltros } = useCasosProximos();
  const [rascunho, setRascunho] = useState<FiltrosCasos>(filtros);
  const [estavaVisivel, setEstavaVisivel] = useState(visivel);
  const insets = useSafeAreaInsets();

  // Sempre abre mostrando os filtros que estão valendo.
  if (visivel !== estavaVisivel) {
    setEstavaVisivel(visivel);
    if (visivel) setRascunho(filtros);
  }

  const total = estado.tipo === 'ok' ? filtrarCasos(estado.casos, rascunho).length : null;
  const rotuloVer =
    total === null ? 'Ver casos' : total === 0 ? 'Nenhum caso' : total === 1 ? 'Ver 1 caso' : `Ver ${total} casos`;

  function mudar<K extends keyof FiltrosCasos>(grupo: K, valor: string) {
    setRascunho((r) => ({ ...r, [grupo]: alternar(r[grupo] as string[], valor) }));
  }

  function aplicar() {
    setFiltros(rascunho);
    aoFechar();
  }

  return (
    <Modal visible={visivel} transparent animationType="slide" onRequestClose={aoFechar} statusBarTranslucent>
      <View style={styles.fundo}>
        <Pressable style={StyleSheet.absoluteFill} accessibilityLabel="Fechar filtros" onPress={aoFechar} />
        <View style={[styles.folha, { paddingBottom: insets.bottom + Espaco.lg }]}>
          <View style={styles.alca} />
          <View style={styles.topo}>
            <Texto estilo="secao" style={styles.flex}>
              Filtros
            </Texto>
            {contarFiltros(rascunho) > 0 ? (
              <Pressable accessibilityRole="button" onPress={() => setRascunho(SEM_FILTROS)} hitSlop={8}>
                <Texto estilo="pequeno" cor={Cores.textoPrimario} style={styles.forte}>
                  Limpar tudo
                </Texto>
              </Pressable>
            ) : null}
          </View>

          <ScrollView contentContainerStyle={styles.conteudo}>
            <Grupo
              titulo="Espécie"
              opcoes={ESPECIES.map((e) => ({ valor: e, rotulo: e }))}
              marcados={rascunho.especie}
              aoAlternar={(v) => mudar('especie', v)}
            />
            <Grupo
              titulo="Situação"
              opcoes={SITUACOES.map((s) => ({ valor: s, rotulo: s }))}
              marcados={rascunho.situacao}
              aoAlternar={(v) => mudar('situacao', v)}
            />
            <Grupo
              titulo="Urgência"
              opcoes={URGENCIAS.map((u) => ({ valor: u, rotulo: ROTULO_URGENCIA[u], cor: COR_URGENCIA[u] }))}
              marcados={rascunho.urgencia}
              aoAlternar={(v) => mudar('urgencia', v)}
            />
            <Grupo
              titulo="Status"
              opcoes={STATUS_ATIVOS.map((s) => ({ valor: s, rotulo: ROTULO_STATUS[s] }))}
              marcados={rascunho.status}
              aoAlternar={(v) => mudar('status', v)}
            />
            <Texto estilo="legenda" cor={Cores.textoSecundario}>
              Sem nada marcado num grupo, mostramos todas as opções dele.
            </Texto>
          </ScrollView>

          <Botao rotulo={rotuloVer} estilo="verde" onPress={aplicar} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fundo: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(27, 38, 32, 0.45)' },
  folha: {
    maxHeight: '85%',
    backgroundColor: Cores.fundoApp,
    borderTopLeftRadius: Raio.lg,
    borderTopRightRadius: Raio.lg,
    paddingHorizontal: Espaco.xl,
    paddingTop: Espaco.sm,
    gap: Espaco.md,
  },
  alca: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: Cores.bordaDivisor },
  topo: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
  forte: { fontFamily: Fontes.textoForte },
  conteudo: { gap: Espaco.lg, paddingBottom: Espaco.sm },
  grupo: { gap: Espaco.sm },
  pilulas: { flexDirection: 'row', flexWrap: 'wrap', gap: Espaco.sm },
  pilula: {
    paddingHorizontal: 14,
    paddingVertical: Espaco.sm,
    borderRadius: Raio.pilula,
    borderWidth: 1,
    borderColor: Cores.bordaPadrao,
    backgroundColor: Cores.fundoSuperficie,
  },
});
