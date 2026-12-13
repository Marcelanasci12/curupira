import { router } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, Share, StyleSheet, TextInput, View } from 'react-native';

import { Aviso190 } from '@/components/aviso-190';
import { Botao } from '@/components/botao';
import { Icone } from '@/components/icone';
import { TelaFormulario } from '@/components/tela-formulario';
import { Texto } from '@/components/texto';
import { Cores, Espaco, Fontes, Raio } from '@/constants/theme';
import {
  enviarDenuncia,
  ErroDenuncia,
  LIMITES,
  QUANDO,
  TIPOS_MAUS_TRATOS,
  type Quando,
  type TipoMausTratos,
} from '@/lib/denuncia-maus-tratos';
import { obterLocalAtual } from '@/lib/localizacao';

type Coordenadas = { latitude: number; longitude: number };

/** Denúncia anônima de maus-tratos (RF27–RF29): sem login, sem nome, sem CPF. */
export default function TelaDenuncia() {
  const [tipos, setTipos] = useState<TipoMausTratos[]>([]);
  const [quando, setQuando] = useState<Quando | null>(null);
  const [endereco, setEndereco] = useState('');
  const [coordenadas, setCoordenadas] = useState<Coordenadas | null>(null);
  const [buscandoLocal, setBuscandoLocal] = useState(false);
  const [avisoLocal, setAvisoLocal] = useState('');
  const [descricao, setDescricao] = useState('');
  const [faltando, setFaltando] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [protocolo, setProtocolo] = useState<string | null>(null);

  function mudou() {
    setFaltando('');
    setErro('');
  }

  function alternarTipo(t: TipoMausTratos) {
    mudou();
    setTipos((atual) => (atual.includes(t) ? atual.filter((x) => x !== t) : [...atual, t]));
  }

  async function usarMeuLocal() {
    mudou();
    setAvisoLocal('');
    setBuscandoLocal(true);
    const r = await obterLocalAtual();
    setBuscandoLocal(false);
    if (r.tipo === 'ok') {
      setCoordenadas({ latitude: r.local.latitude, longitude: r.local.longitude });
      setEndereco(r.local.endereco ?? `${r.local.latitude.toFixed(5)}, ${r.local.longitude.toFixed(5)}`);
    } else {
      setAvisoLocal(
        r.tipo === 'sem-permissao'
          ? 'Sem permissão de localização. Escreva o endereço ou um ponto de referência.'
          : 'Não foi possível pegar a localização. Escreva o endereço ou um ponto de referência.',
      );
    }
  }

  async function enviar() {
    const falta = [
      !tipos.length && 'o que aconteceu',
      !quando && 'quando',
      endereco.trim().length < 3 && 'onde',
      descricao.trim().length < LIMITES.descricaoMin && 'a descrição',
    ].filter(Boolean) as string[];
    if (falta.length) {
      const lista = falta.length > 1 ? `${falta.slice(0, -1).join(', ')} e ${falta.at(-1)}` : falta[0];
      setFaltando(`Falta ${lista}.`);
      return;
    }
    setEnviando(true);
    setErro('');
    try {
      setProtocolo(await enviarDenuncia({ tipos, quando: quando!, endereco, coordenadas, descricao }));
    } catch (e) {
      setErro(e instanceof ErroDenuncia ? e.message : 'Não foi possível enviar agora. Tente de novo em instantes.');
    } finally {
      setEnviando(false);
    }
  }

  if (protocolo) {
    return (
      <TelaFormulario titulo="Denúncia enviada" subtitulo="Obrigada por proteger os animais.">
        <View style={styles.protocoloCaixa}>
          <Texto estilo="pequeno" cor={Cores.textoSecundario}>
            Seu número de protocolo
          </Texto>
          <Texto estilo="display" cor={Cores.textoPrimario} selectable accessibilityLabel={`Protocolo ${protocolo.split('').join(' ')}`}>
            {protocolo}
          </Texto>
        </View>
        <View style={styles.anonimo}>
          <Icone nome="escudo" cor={Cores.textoPrimario} />
          <Texto estilo="legenda" style={styles.flex}>
            <Texto estilo="legenda" style={styles.forte}>
              Anote este número.{' '}
            </Texto>
            Como não guardamos quem você é, ele é o único jeito de acompanhar a denúncia.
          </Texto>
        </View>
        <Botao
          rotulo="Salvar ou enviar o número"
          estilo="contorno"
          onPress={() => Share.share({ message: `Protocolo da minha denúncia no Curupira: ${protocolo}` })}
        />
        <Botao
          rotulo="Acompanhar denúncia"
          onPress={() => router.replace({ pathname: '/acompanhar-denuncia', params: { protocolo } })}
        />
        <Botao rotulo="Fechar" estilo="contorno" onPress={() => router.back()} />
      </TelaFormulario>
    );
  }

  return (
    <TelaFormulario titulo="Denunciar maus-tratos">
      <Aviso190 destaque={quando === 'Agora'} />

      <View style={styles.anonimo}>
        <Icone nome="escudo" cor={Cores.textoPrimario} />
        <Texto estilo="legenda" style={[styles.flex, styles.forte]}>
          Denúncia anônima: não pedimos login, nome nem CPF, e não guardamos quem enviou.
        </Texto>
      </View>

      <View style={styles.grupo}>
        <Texto estilo="pequeno" style={styles.forte}>
          O que aconteceu <Texto estilo="legenda" cor={Cores.textoSecundario}>(pode marcar mais de um)</Texto>
        </Texto>
        <View style={styles.pilulas}>
          {TIPOS_MAUS_TRATOS.map((t) => {
            const ativo = tipos.includes(t);
            return (
              <Pressable
                key={t}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: ativo }}
                onPress={() => alternarTipo(t)}
                style={[styles.pilula, ativo && styles.pilulaAtiva]}>
                <Texto estilo="pequeno" cor={ativo ? Cores.textoSobreCor : Cores.textoPrincipal}>
                  {t}
                </Texto>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.grupo}>
        <Texto estilo="pequeno" style={styles.forte}>
          Quando
        </Texto>
        <View style={styles.pilulas}>
          {QUANDO.map((q) => {
            const ativo = quando === q;
            return (
              <Pressable
                key={q}
                accessibilityRole="radio"
                accessibilityState={{ selected: ativo }}
                onPress={() => {
                  mudou();
                  setQuando(q);
                }}
                style={[styles.pilula, ativo && styles.pilulaAtiva]}>
                <Texto estilo="pequeno" cor={ativo ? Cores.textoSobreCor : Cores.textoPrincipal}>
                  {q}
                </Texto>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.grupo}>
        <Texto estilo="pequeno" style={styles.forte}>
          Onde
        </Texto>
        <TextInput
          accessibilityLabel="Onde"
          value={endereco}
          onChangeText={(t) => {
            mudou();
            setEndereco(t);
            setCoordenadas(null); // texto editado à mão: a coordenada antiga pode não valer mais
          }}
          maxLength={LIMITES.endereco}
          placeholder="Rua, bairro ou ponto de referência"
          placeholderTextColor={Cores.textoSecundario}
          style={styles.entrada}
        />
        <Pressable accessibilityRole="button" onPress={usarMeuLocal} disabled={buscandoLocal} style={styles.linha}>
          {buscandoLocal ? (
            <ActivityIndicator size="small" color={Cores.textoPrimario} />
          ) : (
            <Icone nome="mapa" cor={Cores.textoPrimario} tamanho={18} />
          )}
          <Texto estilo="pequeno" cor={Cores.textoPrimario} style={styles.forte}>
            {coordenadas ? 'Localização marcada · atualizar' : 'Usar onde estou agora'}
          </Texto>
        </Pressable>
        {avisoLocal ? (
          <Texto estilo="legenda" cor={Cores.textoSecundario}>
            {avisoLocal}
          </Texto>
        ) : null}
      </View>

      <View style={styles.grupo}>
        <Texto estilo="pequeno" style={styles.forte}>
          Descreva o que viu
        </Texto>
        <TextInput
          accessibilityLabel="Descreva o que viu"
          value={descricao}
          onChangeText={(t) => {
            mudou();
            setDescricao(t);
          }}
          multiline
          maxLength={LIMITES.descricao}
          placeholder="Ex.: cachorro preso sem água no quintal, latindo há dias."
          placeholderTextColor={Cores.textoSecundario}
          style={[styles.entrada, styles.areaTexto]}
        />
        <Texto estilo="legenda" cor={Cores.textoSecundario}>
          Não precisa dizer quem você é. {descricao.length}/{LIMITES.descricao}
        </Texto>
      </View>

      <Texto estilo="legenda" cor={Cores.textoSecundario}>
        Fotos e vídeos como prova chegam numa próxima versão.
      </Texto>

      {faltando ? (
        <Texto estilo="pequeno" cor={Cores.urgenciaAlta}>
          {faltando}
        </Texto>
      ) : null}
      {erro ? (
        <Texto estilo="pequeno" cor={Cores.urgenciaAlta}>
          {erro}
        </Texto>
      ) : null}

      <Botao rotulo="Enviar denúncia" estilo="vermelho" onPress={enviar} carregando={enviando} />

      <Pressable accessibilityRole="button" onPress={() => router.push('/acompanhar-denuncia')} style={styles.centro}>
        <Texto estilo="pequeno" cor={Cores.textoPrimario} style={styles.forte}>
          Já denunciou? Acompanhe pelo protocolo
        </Texto>
      </Pressable>
    </TelaFormulario>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  forte: { fontFamily: Fontes.textoForte },
  centro: { alignSelf: 'center', paddingVertical: Espaco.sm },
  anonimo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Espaco.md,
    backgroundColor: Cores.fundoPrimarioSuave,
    borderRadius: Raio.lg,
    padding: Espaco.md,
  },
  grupo: { gap: Espaco.sm },
  linha: { flexDirection: 'row', alignItems: 'center', gap: Espaco.sm, alignSelf: 'flex-start', paddingVertical: 4 },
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
  entrada: {
    fontFamily: Fontes.texto,
    fontSize: 15,
    color: Cores.textoPrincipal,
    backgroundColor: Cores.fundoSuperficie,
    borderWidth: 1,
    borderColor: Cores.bordaPadrao,
    borderRadius: Raio.md,
    padding: Espaco.md,
  },
  areaTexto: { minHeight: 110, textAlignVertical: 'top' },
  protocoloCaixa: {
    alignItems: 'center',
    gap: Espaco.xs,
    backgroundColor: Cores.fundoSuperficie,
    borderRadius: Raio.lg,
    borderWidth: 1,
    borderColor: Cores.bordaDivisor,
    padding: Espaco.xl,
  },
});
