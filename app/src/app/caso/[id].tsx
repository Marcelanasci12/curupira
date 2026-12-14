import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { doc, onSnapshot } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Botao } from '@/components/botao';
import { ChipUrgencia } from '@/components/chip-urgencia';
import { ComentariosCaso } from '@/components/comentarios-caso';
import { PainelDenunciar } from '@/components/painel-denunciar';
import { Icone } from '@/components/icone';
import { Texto } from '@/components/texto';
import { Cores, Espaco, Fontes, Raio } from '@/constants/theme';
import { useAuth } from '@/contexts/auth';
import { AindaAqui } from '@/components/ainda-aqui';
import { useCasosProximos } from '@/hooks/use-casos-proximos';
import { ROTULO_STATUS, STATUS_ATIVOS, type StatusAtivo } from '@/lib/casos';
import { formatarDistancia, formatarTempo, paraCaso, tituloDoCaso, type Caso } from '@/lib/casos-proximos';
import type { AlvoDenuncia } from '@/lib/denuncias-conteudo';
import { desistirEstouIndo, ErroEstouIndo, marcarEstouIndo } from '@/lib/estou-indo';
import { db } from '@/lib/firebase';

type EstadoTela =
  { tipo: 'carregando' } | { tipo: 'ok'; dados: Record<string, unknown> } | { tipo: 'sumiu' } | { tipo: 'erro' };

/** "15:40" */
function hora(d: Date) {
  return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function ehAtivo(status: string): status is StatusAtivo {
  return (STATUS_ATIVOS as readonly string[]).includes(status);
}

/** Detalhe do caso, com o "Estou indo" (RF06 / RN07). Linha do tempo e comentários vêm com RF07 e RF09. */
export default function TelaCaso() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { usuario } = useAuth();
  const { estado: estadoCasos } = useCasosProximos();
  const [estado, setEstado] = useState<EstadoTela>({ tipo: 'carregando' });
  const [agora, setAgora] = useState(() => new Date());
  const [enviando, setEnviando] = useState<'indo' | 'desistir' | null>(null);
  const [erro, setErro] = useState('');
  const [alvoDenuncia, setAlvoDenuncia] = useState<AlvoDenuncia | null>(null);

  // O caso em tempo real: se outra pessoa marcar "Estou indo", a tela muda na hora.
  useEffect(() => {
    if (!id) return;
    return onSnapshot(
      doc(db, 'casos', id),
      (snap) => {
        setAgora(new Date());
        setEstado(snap.exists() ? { tipo: 'ok', dados: snap.data() } : { tipo: 'sumiu' });
      },
      () => setEstado({ tipo: 'erro' }),
    );
  }, [id]);

  const centro = estadoCasos.tipo === 'ok' ? estadoCasos.centro : null;
  const caso: Caso | null =
    estado.tipo === 'ok' ? paraCaso(id, estado.dados, centro ?? { latitude: 0, longitude: 0 }, agora) : null;

  // Quando o prazo de 3 h vence com a tela aberta, atualiza sozinha.
  const venceEm = caso?.indo?.ate.getTime();
  useEffect(() => {
    if (!venceEm) return;
    const t = setTimeout(() => setAgora(new Date()), Math.max(0, venceEm - Date.now()) + 500);
    return () => clearTimeout(t);
  }, [venceEm]);

  async function executar(acao: 'indo' | 'desistir') {
    if (!usuario || !caso) return;
    setErro('');
    setEnviando(acao);
    try {
      if (acao === 'indo') await marcarEstouIndo(caso.id, usuario.uid);
      else await desistirEstouIndo(caso.id, usuario.uid);
    } catch (e) {
      setErro(e instanceof ErroEstouIndo ? e.message : 'Não foi possível agora. Tente de novo em instantes.');
    } finally {
      setEnviando(null);
    }
  }

  function comoChegar() {
    if (!caso) return;
    Linking.openURL(`https://www.google.com/maps/dir/?api=1&destination=${caso.latitude},${caso.longitude}`);
  }

  const topo = (
    <View style={styles.topo}>
      <Pressable accessibilityRole="button" accessibilityLabel="Voltar" onPress={() => router.back()} hitSlop={12}>
        <Icone nome="voltar" />
      </Pressable>
      <Texto estilo="secao">Caso</Texto>
    </View>
  );

  if (!caso) {
    return (
      <SafeAreaView style={styles.tela}>
        <View style={styles.conteudo}>{topo}</View>
        <View style={styles.centro}>
          {estado.tipo === 'carregando' ? (
            <ActivityIndicator color={Cores.textoPrimario} />
          ) : (
            <Texto cor={Cores.textoSecundario} style={styles.textoCentro}>
              {estado.tipo === 'erro'
                ? 'Não foi possível carregar o caso. Verifique a internet.'
                : 'Este caso não existe mais.'}
            </Texto>
          )}
        </View>
      </SafeAreaView>
    );
  }

  const meu = !!usuario && caso.indo?.uid === usuario.uid;
  const ativo = ehAtivo(caso.status);
  const meta = [centro ? formatarDistancia(caso.distancia) : null, formatarTempo(caso.criadoEm, agora)]
    .filter(Boolean)
    .join(' · ');

  return (
    <SafeAreaView style={styles.tela}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.conteudo} keyboardShouldPersistTaps="handled">
          {topo}

          <View style={styles.foto}>
            {caso.foto ? (
              <Image
                source={{ uri: caso.foto }}
                style={StyleSheet.absoluteFill}
                contentFit="cover"
                accessibilityLabel="Foto do animal"
              />
            ) : (
              <>
                <Icone nome="camera" cor={Cores.textoPrimario} tamanho={32} />
                <Texto estilo="legenda" cor={Cores.textoSecundario}>
                  Foto ainda não disponível
                </Texto>
              </>
            )}
          </View>

          <View style={styles.bloco}>
            <View style={styles.linha}>
              <ChipUrgencia nivel={caso.urgencia} />
              {caso.especie ? (
                <View style={styles.chipNeutro}>
                  <Texto estilo="legenda">{caso.especie}</Texto>
                </View>
              ) : null}
            </View>
            <Texto estilo="secao">{tituloDoCaso(caso)}</Texto>
            {caso.endereco ? <Texto estilo="pequeno">{caso.endereco}</Texto> : null}
            <Texto estilo="legenda" cor={Cores.textoSecundario}>
              {meta}
            </Texto>
            {caso.descricao ? <Texto style={styles.descricao}>{caso.descricao}</Texto> : null}
          </View>

          <Pressable accessibilityRole="link" onPress={comoChegar} style={styles.linha}>
            <Icone nome="mapa" cor={Cores.textoPrimario} tamanho={18} />
            <Texto estilo="pequeno" cor={Cores.textoPrimario} style={styles.forte}>
              Como chegar
            </Texto>
          </Pressable>

          {/* Ainda está aqui? (RF08 / RN06) */}
          <AindaAqui caso={caso} agora={agora} />

          {/* Estou indo (RF06 / RN07) */}
          {caso.status === 'expirado' ? null : (
            <View style={[styles.caixa, caso.indo && styles.caixaIndo]} accessibilityLiveRegion="polite">
              {!ativo ? (
                <Texto estilo="pequeno">
                  Este caso já foi atualizado ({caso.status.replace('_', ' ')}) e não precisa de alguém a caminho.
                </Texto>
              ) : meu && caso.indo ? (
                <>
                  <Texto estilo="card">Você está a caminho</Texto>
                  <Texto estilo="pequeno" cor={Cores.textoSecundario}>
                    Vale até {hora(caso.indo.ate)}. Depois disso, outra pessoa pode marcar que está indo.
                  </Texto>
                  <Botao
                    rotulo="Ainda estou indo"
                    estilo="verde"
                    onPress={() => executar('indo')}
                    carregando={enviando === 'indo'}
                    desabilitado={!!enviando}
                  />
                  <Botao
                    rotulo="Desistir"
                    estilo="contornoVermelho"
                    onPress={() => executar('desistir')}
                    carregando={enviando === 'desistir'}
                    desabilitado={!!enviando}
                  />
                </>
              ) : caso.indo ? (
                <>
                  <Texto estilo="card">{ROTULO_STATUS.a_caminho}</Texto>
                  <Texto estilo="pequeno" cor={Cores.textoSecundario}>
                    Outra pessoa já está indo ajudar. Se ela não atualizar até {hora(caso.indo.ate)}, o caso fica livre
                    de novo.
                  </Texto>
                </>
              ) : (
                <>
                  <Botao rotulo="Estou indo" onPress={() => executar('indo')} carregando={enviando === 'indo'} />
                  <Texto estilo="legenda" cor={Cores.textoSecundario} style={styles.textoCentro}>
                    Você terá 3 horas para chegar. Só uma pessoa vai por vez, para ninguém perder a viagem.
                  </Texto>
                </>
              )}
              {erro ? (
                <Texto estilo="pequeno" cor={Cores.urgenciaAlta}>
                  {erro}
                </Texto>
              ) : null}
            </View>
          )}

          <ComentariosCaso
            casoId={caso.id}
            aoDenunciar={(comentarioId) => setAlvoDenuncia({ tipo: 'comentario', casoId: caso.id, comentarioId })}
          />

          <Pressable
            accessibilityRole="button"
            onPress={() => setAlvoDenuncia({ tipo: 'caso', casoId: caso.id })}
            style={styles.denunciar}
            hitSlop={8}>
            <Icone nome="alerta" cor={Cores.textoSecundario} tamanho={16} />
            <Texto estilo="legenda" cor={Cores.textoSecundario}>
              Denunciar este caso
            </Texto>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>

      <PainelDenunciar alvo={alvoDenuncia} aoFechar={() => setAlvoDenuncia(null)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: Cores.fundoApp },
  flex: { flex: 1 },
  conteudo: { padding: Espaco.xl, gap: Espaco.lg, paddingBottom: Espaco.xxxl },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: Espaco.xxl },
  textoCentro: { textAlign: 'center' },
  topo: { flexDirection: 'row', alignItems: 'center', gap: Espaco.md },
  linha: { flexDirection: 'row', alignItems: 'center', gap: Espaco.sm },
  forte: { fontFamily: Fontes.textoForte },
  foto: {
    height: 220,
    borderRadius: Raio.lg,
    backgroundColor: Cores.fundoPrimarioSuave,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Espaco.xs,
    overflow: 'hidden',
  },
  bloco: { gap: Espaco.sm },
  chipNeutro: {
    borderRadius: Raio.pilula,
    paddingHorizontal: 10,
    paddingVertical: 3,
    backgroundColor: Cores.fundoPrimarioSuave,
  },
  descricao: { marginTop: Espaco.xs },
  caixa: {
    gap: Espaco.md,
    padding: Espaco.lg,
    borderRadius: Raio.lg,
    backgroundColor: Cores.fundoSuperficie,
    borderWidth: 1,
    borderColor: Cores.bordaDivisor,
  },
  caixaIndo: { backgroundColor: Cores.fundoPrimarioSuave, borderColor: Cores.fundoPrimarioSuave },
  denunciar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: Espaco.sm,
  },
});
