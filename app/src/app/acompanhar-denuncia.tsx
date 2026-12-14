import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';

import { Botao } from '@/components/botao';
import { TelaFormulario } from '@/components/tela-formulario';
import { Texto } from '@/components/texto';
import { Cores, Espaco, Fontes, Raio } from '@/constants/theme';
import {
  consultarProtocolo,
  normalizarProtocolo,
  STATUS_DENUNCIA,
  type SituacaoProtocolo,
  type StatusDenuncia,
} from '@/lib/denuncia-maus-tratos';
import { formatarTempo } from '@/lib/casos-proximos';

const ETAPAS: StatusDenuncia[] = ['recebida', 'em_analise', 'encaminhada', 'concluida'];

type Resultado =
  | { tipo: 'nada' }
  | { tipo: 'buscando' }
  | { tipo: 'ok'; protocolo: string; situacao: SituacaoProtocolo }
  | { tipo: 'erro'; mensagem: string };

/** RF28: acompanhar a denúncia só com o protocolo, sem se identificar. */
export default function TelaAcompanharDenuncia() {
  const params = useLocalSearchParams<{ protocolo?: string }>();
  const [texto, setTexto] = useState(params.protocolo ?? '');
  const [resultado, setResultado] = useState<Resultado>({ tipo: 'nada' });

  async function consultar(valor: string) {
    const protocolo = normalizarProtocolo(valor);
    if (!protocolo) {
      setResultado({ tipo: 'erro', mensagem: 'Confira o número: ele tem o formato CUR-XXXX-XXXX.' });
      return;
    }
    setResultado({ tipo: 'buscando' });
    try {
      const situacao = await consultarProtocolo(protocolo);
      setResultado(
        situacao
          ? { tipo: 'ok', protocolo, situacao }
          : { tipo: 'erro', mensagem: 'Não encontramos esse protocolo. Confira as letras e os números.' },
      );
    } catch {
      setResultado({ tipo: 'erro', mensagem: 'Sem conexão agora. Tente de novo em instantes.' });
    }
  }

  // Vindo da tela de envio, já consulta.
  useEffect(() => {
    if (params.protocolo) consultarProtocolo(params.protocolo).then(
      (situacao) => situacao && setResultado({ tipo: 'ok', protocolo: params.protocolo!, situacao }),
      () => {},
    );
  }, [params.protocolo]);

  return (
    <TelaFormulario titulo="Acompanhar denúncia" subtitulo="Digite o número de protocolo que você recebeu.">
      <TextInput
        accessibilityLabel="Número de protocolo"
        value={texto}
        onChangeText={(t) => {
          setTexto(t.toUpperCase());
          if (resultado.tipo === 'erro') setResultado({ tipo: 'nada' });
        }}
        autoCapitalize="characters"
        autoCorrect={false}
        placeholder="CUR-XXXX-XXXX"
        placeholderTextColor={Cores.textoSecundario}
        style={styles.entrada}
        onSubmitEditing={() => consultar(texto)}
        returnKeyType="search"
      />
      <Botao rotulo="Consultar" onPress={() => consultar(texto)} carregando={resultado.tipo === 'buscando'} />

      {resultado.tipo === 'erro' ? (
        <Texto estilo="pequeno" cor={Cores.urgenciaAlta}>
          {resultado.mensagem}
        </Texto>
      ) : null}

      {resultado.tipo === 'ok' ? <Situacao protocolo={resultado.protocolo} situacao={resultado.situacao} /> : null}
    </TelaFormulario>
  );
}

function Situacao({ protocolo, situacao }: { protocolo: string; situacao: SituacaoProtocolo }) {
  const info = STATUS_DENUNCIA[situacao.status];
  const atual = ETAPAS.indexOf(situacao.status);
  return (
    <View style={styles.cartao}>
      <Texto estilo="legenda" cor={Cores.textoSecundario}>
        {protocolo}
        {situacao.atualizadoEm ? ` · atualizado ${formatarTempo(situacao.atualizadoEm)}` : ''}
      </Texto>
      <Texto estilo="secao">{info.titulo}</Texto>
      <Texto cor={Cores.textoSecundario}>{info.explicacao}</Texto>

      {atual >= 0 ? (
        <View style={styles.etapas} accessibilityLabel={`Etapa ${atual + 1} de ${ETAPAS.length}`}>
          {ETAPAS.map((e, i) => (
            <View key={e} style={styles.etapa}>
              <View style={[styles.bolinha, i <= atual && styles.bolinhaFeita]} />
              <Texto estilo="legenda" cor={i <= atual ? Cores.textoPrimario : Cores.textoSecundario} style={i === atual && styles.forte}>
                {STATUS_DENUNCIA[e].titulo}
              </Texto>
            </View>
          ))}
        </View>
      ) : null}

      {situacao.mensagem ? (
        <View style={styles.recado}>
          <Texto estilo="pequeno" style={styles.forte}>
            Recado da equipe
          </Texto>
          <Texto estilo="pequeno">{situacao.mensagem}</Texto>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  forte: { fontFamily: Fontes.textoForte },
  entrada: {
    fontFamily: Fontes.textoForte,
    fontSize: 20,
    letterSpacing: 2,
    textAlign: 'center',
    color: Cores.textoPrincipal,
    backgroundColor: Cores.fundoSuperficie,
    borderWidth: 1,
    borderColor: Cores.bordaPadrao,
    borderRadius: Raio.md,
    padding: Espaco.md,
  },
  cartao: {
    gap: Espaco.sm,
    backgroundColor: Cores.fundoSuperficie,
    borderRadius: Raio.lg,
    borderWidth: 1,
    borderColor: Cores.bordaDivisor,
    padding: Espaco.lg,
  },
  etapas: { gap: Espaco.sm, marginTop: Espaco.sm },
  etapa: { flexDirection: 'row', alignItems: 'center', gap: Espaco.sm },
  bolinha: { width: 12, height: 12, borderRadius: 6, borderWidth: 2, borderColor: Cores.bordaPadrao },
  bolinhaFeita: { backgroundColor: Cores.fundoPrimario, borderColor: Cores.fundoPrimario },
  recado: { gap: 4, backgroundColor: Cores.fundoPrimarioSuave, borderRadius: Raio.md, padding: Espaco.md },
});
