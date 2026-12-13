import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Botao } from '@/components/botao';
import { Icone } from '@/components/icone';
import { Texto } from '@/components/texto';
import { Cores, Espaco, Fontes, Raio } from '@/constants/theme';
import { useAuth } from '@/contexts/auth';
import { ESPECIES, publicarCaso, SITUACOES, type Especie, type Situacao, type Urgencia } from '@/lib/casos';
import { escolherDaGaleria, tirarFoto, type ResultadoFoto } from '@/lib/foto';
import { descreverLocal, obterLocalAtual, type Local } from '@/lib/localizacao';

const NIVEIS: { valor: Urgencia; rotulo: string; cor: string }[] = [
  { valor: 'alta', rotulo: 'Alta', cor: Cores.urgenciaAlta },
  { valor: 'media', rotulo: 'Média', cor: Cores.urgenciaMedia },
  { valor: 'baixa', rotulo: 'Baixa', cor: Cores.urgenciaBaixa },
];

type EstadoLocal = { tipo: 'buscando' } | { tipo: 'ok'; local: Local } | { tipo: 'sem-permissao' } | { tipo: 'erro' };

function paraEstado(r: Awaited<ReturnType<typeof obterLocalAtual>>): EstadoLocal {
  return r.tipo === 'ok' ? { tipo: 'ok', local: r.local } : r;
}

/** Reportar animal (RF02, RF03): foto, local automático, situação, urgência e anonimato. */
export default function TelaReportar() {
  const { usuario } = useAuth();
  const [foto, setFoto] = useState<string | null>(null);
  const [avisoFoto, setAvisoFoto] = useState('');
  const [local, setLocal] = useState<EstadoLocal>({ tipo: 'buscando' });
  const [especie, setEspecie] = useState<Especie | null>(null);
  const [situacao, setSituacao] = useState<Situacao[]>([]);
  const [urgencia, setUrgencia] = useState<Urgencia | null>(null);
  const [descricao, setDescricao] = useState('');
  const [anonimo, setAnonimo] = useState(true);
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [publicado, setPublicado] = useState<{ pendente: boolean } | null>(null);

  async function buscarLocal() {
    setLocal({ tipo: 'buscando' });
    setLocal(paraEstado(await obterLocalAtual()));
  }

  // Marca o local assim que a tela abre.
  useEffect(() => {
    let ativo = true;
    obterLocalAtual().then((r) => {
      if (ativo) setLocal(paraEstado(r));
    });
    return () => {
      ativo = false;
    };
  }, []);

  function tratarFoto(r: ResultadoFoto) {
    if (r.tipo === 'ok') {
      setFoto(r.uri);
      setAvisoFoto('');
      setErro('');
    } else if (r.tipo === 'sem-permissao') {
      setAvisoFoto('Sem acesso à câmera. Libere nas configurações do celular ou escolha da galeria.');
    }
  }

  function alternarSituacao(s: Situacao) {
    setSituacao((atual) => (atual.includes(s) ? atual.filter((x) => x !== s) : [...atual, s]));
    setErro('');
  }

  async function publicar() {
    const faltando: string[] = [];
    if (!foto) faltando.push('a foto');
    if (local.tipo !== 'ok') faltando.push('o local');
    if (!especie) faltando.push('o tipo de animal');
    if (!situacao.length) faltando.push('a situação');
    if (!urgencia) faltando.push('a urgência');
    if (faltando.length) {
      setErro(`Falta ${faltando.join(', ').replace(/, ([^,]*)$/, ' e $1')}.`);
      return;
    }
    if (!usuario || local.tipo !== 'ok' || !foto || !especie || !urgencia) return;
    setErro('');
    setEnviando(true);
    try {
      const r = await publicarCaso(
        { local: local.local, especie, situacao, urgencia, anonimo, descricao, fotoLocal: foto },
        usuario.uid,
      );
      setPublicado({ pendente: r.pendente });
    } catch {
      setErro('Não foi possível publicar agora. Tente de novo em instantes.');
    } finally {
      setEnviando(false);
    }
  }

  if (publicado) {
    return (
      <SafeAreaView style={[styles.tela, styles.centro]}>
        <View style={styles.sucessoIcone}>
          <Icone nome="check" cor={Cores.textoSobreCor} tamanho={36} />
        </View>
        <Texto estilo="display" style={styles.textoCentro}>
          {publicado.pendente ? 'Caso salvo!' : 'Caso publicado!'}
        </Texto>
        <Texto cor={Cores.textoSecundario} style={styles.textoCentro}>
          {publicado.pendente
            ? 'Você está sem internet agora. O caso será enviado sozinho assim que a conexão voltar.'
            : 'Obrigada por avisar! Voluntários e protetores por perto já podem ver o caso.'}
        </Texto>
        {anonimo ? (
          <Texto estilo="pequeno" cor={Cores.textoPrimario} style={[styles.textoCentro, styles.forte]}>
            Publicado como anônimo
          </Texto>
        ) : null}
        <View style={styles.sucessoAcoes}>
          <Botao rotulo="Voltar ao mapa" estilo="verde" onPress={() => router.back()} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.tela}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.conteudo} keyboardShouldPersistTaps="handled">
          <View style={styles.topo}>
            <Pressable accessibilityRole="button" accessibilityLabel="Voltar" onPress={() => router.back()} hitSlop={12}>
              <Icone nome="voltar" />
            </Pressable>
            <Texto estilo="secao">Reportar animal</Texto>
          </View>

          {/* Foto */}
          {foto ? (
            <View>
              <Image source={{ uri: foto }} style={styles.fotoImagem} contentFit="cover" accessibilityLabel="Foto do animal" />
              <View style={styles.fotoAcoes}>
                <Pressable accessibilityRole="button" onPress={async () => tratarFoto(await tirarFoto())} style={styles.fotoBotao}>
                  <Icone nome="camera" cor={Cores.textoPrimario} tamanho={18} />
                  <Texto estilo="pequeno" cor={Cores.textoPrimario} style={styles.forte}>
                    Tirar outra
                  </Texto>
                </Pressable>
              </View>
            </View>
          ) : (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Tirar foto do animal"
              onPress={async () => tratarFoto(await tirarFoto())}
              style={styles.fotoVazia}>
              <Icone nome="camera" cor={Cores.textoSobreCor} tamanho={36} />
              <Texto estilo="card" cor={Cores.textoSobreCor}>
                Toque para tirar a foto
              </Texto>
              <Texto estilo="legenda" cor={Cores.fundoPrimarioSuave}>
                A localização é marcada automaticamente
              </Texto>
            </Pressable>
          )}
          {!foto ? (
            <Pressable accessibilityRole="button" onPress={async () => tratarFoto(await escolherDaGaleria())} style={styles.linkGaleria}>
              <Texto estilo="pequeno" cor={Cores.textoPrimario} style={styles.forte}>
                ou escolher da galeria
              </Texto>
            </Pressable>
          ) : null}
          {avisoFoto ? (
            <Texto estilo="legenda" cor={Cores.urgenciaAlta}>
              {avisoFoto}
            </Texto>
          ) : null}

          {/* Local */}
          <View style={styles.grupo}>
            <Texto estilo="pequeno" style={styles.forte}>
              Onde ele está
            </Texto>
            <View style={styles.campo}>
              <Icone nome="mapa" cor={Cores.textoPrimario} />
              <View style={styles.flex}>
                {local.tipo === 'buscando' ? (
                  <View style={styles.linha}>
                    <ActivityIndicator size="small" color={Cores.textoPrimario} />
                    <Texto estilo="pequeno" cor={Cores.textoSecundario}>
                      Marcando sua localização…
                    </Texto>
                  </View>
                ) : local.tipo === 'ok' ? (
                  <Texto estilo="pequeno">{descreverLocal(local.local)}</Texto>
                ) : (
                  <Texto estilo="pequeno" cor={Cores.urgenciaAlta}>
                    {local.tipo === 'sem-permissao'
                      ? 'Sem acesso à localização. Libere nas configurações do celular.'
                      : 'Não foi possível marcar o local. Verifique se o GPS está ligado.'}
                  </Texto>
                )}
              </View>
              {local.tipo !== 'buscando' ? (
                <Pressable accessibilityRole="button" onPress={buscarLocal} hitSlop={8}>
                  <Texto estilo="pequeno" cor={Cores.textoPrimario} style={styles.forte}>
                    {local.tipo === 'ok' ? 'Atualizar' : 'Tentar de novo'}
                  </Texto>
                </Pressable>
              ) : null}
            </View>
          </View>

          {/* Espécie (usada nos filtros, RF05) */}
          <View style={styles.grupo}>
            <Texto estilo="pequeno" style={styles.forte}>
              Que animal é
            </Texto>
            <View style={styles.linha}>
              {ESPECIES.map((e) => {
                const ativo = especie === e;
                return (
                  <Pressable
                    key={e}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: ativo }}
                    onPress={() => {
                      setEspecie(e);
                      setErro('');
                    }}
                    style={[styles.nivel, ativo && styles.pilulaAtiva]}>
                    <Texto estilo="pequeno" cor={ativo ? Cores.textoSobreCor : Cores.textoPrincipal} style={styles.forte}>
                      {e}
                    </Texto>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Situação */}
          <View style={styles.grupo}>
            <Texto estilo="pequeno" style={styles.forte}>
              Situação <Texto estilo="legenda" cor={Cores.textoSecundario}>(pode marcar mais de uma)</Texto>
            </Texto>
            <View style={styles.pilulas}>
              {SITUACOES.map((s) => {
                const ativo = situacao.includes(s);
                return (
                  <Pressable
                    key={s}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: ativo }}
                    onPress={() => alternarSituacao(s)}
                    style={[styles.pilula, ativo && styles.pilulaAtiva]}>
                    <Texto estilo="pequeno" cor={ativo ? Cores.textoSobreCor : Cores.textoPrincipal}>
                      {s}
                    </Texto>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Urgência */}
          <View style={styles.grupo}>
            <Texto estilo="pequeno" style={styles.forte}>
              Urgência
            </Texto>
            <View style={styles.linha}>
              {NIVEIS.map((n) => {
                const ativo = urgencia === n.valor;
                return (
                  <Pressable
                    key={n.valor}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: ativo }}
                    onPress={() => {
                      setUrgencia(n.valor);
                      setErro('');
                    }}
                    style={[styles.nivel, ativo && { backgroundColor: n.cor, borderColor: n.cor }]}>
                    <Texto estilo="pequeno" cor={ativo ? Cores.textoSobreCor : Cores.textoPrincipal} style={styles.forte}>
                      {n.rotulo}
                    </Texto>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Detalhes */}
          <View style={styles.grupo}>
            <Texto estilo="pequeno" style={styles.forte}>
              Detalhes <Texto estilo="legenda" cor={Cores.textoSecundario}>(opcional)</Texto>
            </Texto>
            <TextInput
              accessibilityLabel="Detalhes"
              value={descricao}
              onChangeText={setDescricao}
              placeholder="Ex.: está mancando, perto da praça, deixa chegar perto"
              placeholderTextColor={Cores.textoSecundario}
              multiline
              maxLength={300}
              style={styles.areaTexto}
            />
          </View>

          {/* Anônimo */}
          <View style={styles.anonimo}>
            <Icone nome="escudo" cor={Cores.textoPrimario} />
            <View style={styles.flex}>
              <Texto estilo="pequeno" style={styles.forte}>
                Postar anônimo
              </Texto>
              <Texto estilo="legenda" cor={Cores.textoSecundario}>
                Seu nome não aparece para ninguém
              </Texto>
            </View>
            <Switch
              accessibilityLabel="Postar anônimo"
              value={anonimo}
              onValueChange={setAnonimo}
              trackColor={{ true: Cores.fundoPrimario, false: Cores.bordaDivisor }}
              thumbColor={Cores.fundoSuperficie}
              ios_backgroundColor={Cores.bordaDivisor}
            />
          </View>

          {erro ? (
            <View style={styles.erro} accessibilityLiveRegion="polite">
              <Texto estilo="pequeno" cor={Cores.urgenciaAlta}>
                {erro}
              </Texto>
            </View>
          ) : null}

          <Botao rotulo="Publicar caso" onPress={publicar} carregando={enviando} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: Cores.fundoApp },
  centro: { justifyContent: 'center', alignItems: 'center', padding: Espaco.xxl, gap: Espaco.md },
  flex: { flex: 1 },
  forte: { fontFamily: Fontes.textoForte },
  conteudo: { padding: Espaco.xl, gap: Espaco.lg, paddingBottom: Espaco.xxxl },
  topo: { flexDirection: 'row', alignItems: 'center', gap: Espaco.md },
  fotoVazia: {
    height: 180,
    borderRadius: Raio.lg,
    backgroundColor: Cores.fundoPrimarioForte,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Espaco.sm,
  },
  fotoImagem: { height: 220, borderRadius: Raio.lg, backgroundColor: Cores.fundoPrimarioSuave },
  fotoAcoes: { position: 'absolute', right: Espaco.md, bottom: Espaco.md },
  fotoBotao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Cores.fundoSuperficie,
    borderRadius: Raio.pilula,
    paddingHorizontal: Espaco.md,
    paddingVertical: Espaco.sm,
  },
  linkGaleria: { alignSelf: 'center', marginTop: -Espaco.sm },
  grupo: { gap: Espaco.sm },
  campo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Cores.fundoSuperficie,
    borderWidth: 1,
    borderColor: Cores.bordaPadrao,
    borderRadius: Raio.md,
    padding: Espaco.md,
  },
  linha: { flexDirection: 'row', alignItems: 'center', gap: Espaco.sm },
  pilulas: { flexDirection: 'row', flexWrap: 'wrap', gap: Espaco.sm },
  pilula: {
    paddingHorizontal: 14,
    paddingVertical: Espaco.sm,
    borderRadius: Raio.pilula,
    borderWidth: 1,
    borderColor: Cores.bordaPadrao,
    backgroundColor: Cores.fundoSuperficie,
  },
  pilulaAtiva: { backgroundColor: Cores.fundoPrimario, borderColor: Cores.fundoPrimario },
  nivel: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: Raio.md,
    borderWidth: 1,
    borderColor: Cores.bordaPadrao,
    backgroundColor: Cores.fundoSuperficie,
  },
  areaTexto: {
    minHeight: 72,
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
  anonimo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Espaco.md,
    backgroundColor: Cores.fundoPrimarioSuave,
    borderRadius: Raio.md,
    padding: Espaco.md,
  },
  erro: { backgroundColor: Cores.fundoDestaqueSuave, borderRadius: Raio.md, padding: Espaco.md },
  sucessoIcone: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Cores.fundoPrimario,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textoCentro: { textAlign: 'center' },
  sucessoAcoes: { alignSelf: 'stretch', marginTop: Espaco.lg },
});
