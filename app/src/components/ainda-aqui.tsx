import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Botao } from '@/components/botao';
import { Texto } from '@/components/texto';
import { Cores, Espaco, Raio } from '@/constants/theme';
import { confirmarAindaAqui, marcarNaoEncontrado } from '@/lib/ainda-aqui';
import { DIAS_EXPIRAR, formatarTempo, type Caso } from '@/lib/casos-proximos';

type Props = { caso: Caso; agora: Date };

/** RF08 / RN06: pergunta "Ainda está aqui?" no detalhe do caso. */
export function AindaAqui({ caso, agora }: Props) {
  const [enviando, setEnviando] = useState<'sim' | 'nao' | null>(null);
  const [resposta, setResposta] = useState<'sim' | 'nao' | null>(null);
  const [erro, setErro] = useState('');
  const expirado = caso.status === 'expirado';

  if (!expirado && !caso.pedeConfirmacao && !caso.naoEncontradoEm) return null;

  async function responder(r: 'sim' | 'nao') {
    setEnviando(r);
    setErro('');
    try {
      // Sem internet o Firestore guarda e envia depois; não deixamos a pessoa esperando.
      const envio = r === 'sim' ? confirmarAindaAqui(caso.id) : marcarNaoEncontrado(caso.id);
      await Promise.race([envio, new Promise((ok) => setTimeout(ok, 4000))]);
      setResposta(r);
    } catch {
      setErro('Não foi possível registrar agora. Tente de novo em instantes.');
    } finally {
      setEnviando(null);
    }
  }

  if (resposta) {
    return (
      <View style={[styles.caixa, styles.caixaOk]} accessibilityLiveRegion="polite">
        <Texto estilo="pequeno">
          {resposta === 'sim'
            ? 'Obrigada! O caso continua no mapa por mais 7 dias.'
            : 'Obrigada por avisar. Quem abrir o caso vai saber que você não encontrou o animal.'}
        </Texto>
      </View>
    );
  }

  const naoEncontradoAviso = caso.naoEncontradoEm ? (
    <Texto estilo="legenda" cor={Cores.textoSecundario}>
      Alguém passou por aqui {formatarTempo(caso.naoEncontradoEm, agora)} e não encontrou o animal.
    </Texto>
  ) : null;

  if (expirado) {
    return (
      <View style={styles.caixa}>
        <Texto estilo="card">Caso expirado</Texto>
        <Texto estilo="pequeno" cor={Cores.textoSecundario}>
          Ninguém confirmou que o animal continuava aqui nos últimos {DIAS_EXPIRAR} dias, então ele saiu do mapa.
        </Texto>
        {naoEncontradoAviso}
        <Botao rotulo="Vi o animal aqui de novo" estilo="verde" onPress={() => responder('sim')} carregando={enviando === 'sim'} />
        {erro ? (
          <Texto estilo="pequeno" cor={Cores.urgenciaAlta}>
            {erro}
          </Texto>
        ) : null}
      </View>
    );
  }

  return (
    <View style={styles.caixa}>
      {caso.pedeConfirmacao ? (
        <>
          <Texto estilo="card">Ainda está aqui?</Texto>
          <Texto estilo="pequeno" cor={Cores.textoSecundario}>
            Este caso não tem novidades {caso.ultimaAtualizacao ? formatarTempo(caso.ultimaAtualizacao, agora) : 'há dias'}. Se
            você passou pelo local, conte para a gente.
          </Texto>
        </>
      ) : null}
      {naoEncontradoAviso}
      <View style={styles.botoes}>
        <View style={styles.flex}>
          <Botao
            rotulo="Sim, está aqui"
            estilo="verde"
            onPress={() => responder('sim')}
            carregando={enviando === 'sim'}
            desabilitado={!!enviando}
          />
        </View>
        <View style={styles.flex}>
          <Botao
            rotulo="Não encontrei"
            estilo="contorno"
            onPress={() => responder('nao')}
            carregando={enviando === 'nao'}
            desabilitado={!!enviando}
          />
        </View>
      </View>
      {erro ? (
        <Texto estilo="pequeno" cor={Cores.urgenciaAlta}>
          {erro}
        </Texto>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  caixa: {
    gap: Espaco.sm,
    padding: Espaco.lg,
    borderRadius: Raio.lg,
    borderWidth: 1,
    borderColor: Cores.bordaDivisor,
    backgroundColor: Cores.fundoSuperficie,
  },
  caixaOk: { backgroundColor: Cores.fundoPrimarioSuave, borderColor: Cores.fundoPrimarioSuave },
  botoes: { flexDirection: 'row', gap: Espaco.sm, marginTop: Espaco.xs },
  flex: { flex: 1 },
});
