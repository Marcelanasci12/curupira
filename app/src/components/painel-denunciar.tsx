import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Botao } from '@/components/botao';
import { Icone } from '@/components/icone';
import { Texto } from '@/components/texto';
import { Cores, Espaco, Fontes, Raio } from '@/constants/theme';
import { useAuth } from '@/contexts/auth';
import {
  denunciarConteudo,
  MAX_DETALHES_DENUNCIA,
  MOTIVOS_DENUNCIA,
  type AlvoDenuncia,
  type MotivoDenuncia,
} from '@/lib/denuncias-conteudo';

type Resultado = null | 'enviada' | 'repetida';

/**
 * Painel "Denunciar" (RF11) para caso ou comentário.
 * Recebe o alvo; com alvo nulo, fica fechado.
 */
export function PainelDenunciar({ alvo, aoFechar }: { alvo: AlvoDenuncia | null; aoFechar: () => void }) {
  const { usuario } = useAuth();
  const insets = useSafeAreaInsets();
  const [motivo, setMotivo] = useState<MotivoDenuncia | null>(null);
  const [detalhes, setDetalhes] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [resultado, setResultado] = useState<Resultado>(null);
  const [erro, setErro] = useState('');
  const [alvoAnterior, setAlvoAnterior] = useState(alvo);

  // Cada vez que abre para outro conteúdo, começa do zero.
  if (alvo !== alvoAnterior) {
    setAlvoAnterior(alvo);
    setMotivo(null);
    setDetalhes('');
    setResultado(null);
    setErro('');
  }

  async function enviar() {
    if (!usuario || !alvo || !motivo) return;
    setErro('');
    setEnviando(true);
    try {
      // Sem internet, o Firestore guarda e envia depois: não prende a pessoa esperando.
      const envio = denunciarConteudo(alvo, usuario.uid, motivo, detalhes).then(() => 'enviada' as const);
      const espera = new Promise<'enviada'>((resolve) => setTimeout(() => resolve('enviada'), 5000));
      setResultado(await Promise.race([envio, espera]));
    } catch (e) {
      // As regras não deixam denunciar o mesmo conteúdo duas vezes.
      if ((e as { code?: string })?.code === 'permission-denied') setResultado('repetida');
      else setErro('Não foi possível enviar agora. Tente de novo.');
    } finally {
      setEnviando(false);
    }
  }

  const titulo = alvo?.tipo === 'comentario' ? 'Denunciar comentário' : 'Denunciar caso';

  return (
    <Modal visible={!!alvo} transparent animationType="slide" onRequestClose={aoFechar} statusBarTranslucent>
      <KeyboardAvoidingView style={styles.fundo} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Pressable style={StyleSheet.absoluteFill} accessibilityLabel="Fechar" onPress={aoFechar} />
        <View style={[styles.folha, { paddingBottom: insets.bottom + Espaco.lg }]}>
          <View style={styles.alca} />

          {resultado ? (
            <View style={styles.final}>
              <View style={styles.finalIcone}>
                <Icone nome="check" cor={Cores.textoSobreCor} tamanho={28} />
              </View>
              <Texto estilo="secao" style={styles.centro}>
                {resultado === 'enviada' ? 'Denúncia enviada' : 'Você já denunciou isto'}
              </Texto>
              <Texto estilo="pequeno" cor={Cores.textoSecundario} style={styles.centro}>
                {resultado === 'enviada'
                  ? 'Obrigada por ajudar a manter o Curupira seguro. Nossa equipe vai analisar. Quem publicou não fica sabendo que foi você.'
                  : 'Sua denúncia anterior já está com a nossa equipe.'}
              </Texto>
              <Botao rotulo="Fechar" estilo="verde" onPress={aoFechar} />
            </View>
          ) : (
            <>
              <Texto estilo="secao">{titulo}</Texto>
              <ScrollView contentContainerStyle={styles.conteudo} keyboardShouldPersistTaps="handled">
                <Texto estilo="pequeno" style={styles.forte}>
                  Qual o problema?
                </Texto>
                {MOTIVOS_DENUNCIA.map((m) => {
                  const ativo = motivo === m;
                  return (
                    <Pressable
                      key={m}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: ativo }}
                      onPress={() => {
                        setMotivo(m);
                        setErro('');
                      }}
                      style={[styles.opcao, ativo && styles.opcaoAtiva]}>
                      <View style={[styles.radio, ativo && styles.radioAtivo]} />
                      <Texto estilo="pequeno">{m}</Texto>
                    </Pressable>
                  );
                })}
                <TextInput
                  accessibilityLabel="Detalhes da denúncia"
                  value={detalhes}
                  onChangeText={setDetalhes}
                  placeholder="Detalhes (opcional)"
                  placeholderTextColor={Cores.textoSecundario}
                  multiline
                  maxLength={MAX_DETALHES_DENUNCIA}
                  style={styles.entrada}
                />
                <Texto estilo="legenda" cor={Cores.textoSecundario}>
                  Quem publicou não fica sabendo quem denunciou.
                </Texto>
                {erro ? (
                  <Texto estilo="pequeno" cor={Cores.urgenciaAlta}>
                    {erro}
                  </Texto>
                ) : null}
              </ScrollView>
              <Botao
                rotulo="Enviar denúncia"
                estilo="vermelho"
                onPress={enviar}
                carregando={enviando}
                desabilitado={!motivo}
              />
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fundo: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(27, 38, 32, 0.45)' },
  folha: {
    maxHeight: '90%',
    backgroundColor: Cores.fundoApp,
    borderTopLeftRadius: Raio.lg,
    borderTopRightRadius: Raio.lg,
    paddingHorizontal: Espaco.xl,
    paddingTop: Espaco.sm,
    gap: Espaco.md,
  },
  alca: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: Cores.bordaDivisor },
  conteudo: { gap: Espaco.sm, paddingBottom: Espaco.sm },
  forte: { fontFamily: Fontes.textoForte },
  centro: { textAlign: 'center' },
  opcao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Espaco.md,
    padding: Espaco.md,
    borderRadius: Raio.md,
    borderWidth: 1,
    borderColor: Cores.bordaDivisor,
    backgroundColor: Cores.fundoSuperficie,
  },
  opcaoAtiva: { borderColor: Cores.urgenciaAlta },
  radio: { width: 18, height: 18, borderRadius: 9, borderWidth: 2, borderColor: Cores.bordaPadrao },
  radioAtivo: { borderColor: Cores.urgenciaAlta, borderWidth: 6 },
  entrada: {
    minHeight: 64,
    textAlignVertical: 'top',
    backgroundColor: Cores.fundoSuperficie,
    borderWidth: 1,
    borderColor: Cores.bordaPadrao,
    borderRadius: Raio.md,
    padding: Espaco.md,
    fontFamily: Fontes.texto,
    fontSize: 14,
    color: Cores.textoPrincipal,
  },
  final: { alignItems: 'stretch', gap: Espaco.md, paddingVertical: Espaco.lg },
  finalIcone: {
    alignSelf: 'center',
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Cores.fundoPrimario,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
