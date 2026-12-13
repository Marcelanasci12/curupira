import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Platform, Pressable, StyleSheet, Switch, TextInput, View } from 'react-native';

import { Icone } from '@/components/icone';
import { Texto } from '@/components/texto';
import { Cores, Espaco, Fontes, Raio } from '@/constants/theme';
import { useAuth } from '@/contexts/auth';
import { formatarTempo } from '@/lib/casos-proximos';
import { apagarComentario, comentar, MAX_COMENTARIO, ouvirComentarios, type Comentario } from '@/lib/comentarios';

type Estado = { tipo: 'carregando' } | { tipo: 'ok'; lista: Comentario[] } | { tipo: 'erro' };

/** Confirmação que funciona no celular e no navegador. */
function confirmar(mensagem: string, aoConfirmar: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm(mensagem)) aoConfirmar();
    return;
  }
  Alert.alert(mensagem, undefined, [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Apagar', style: 'destructive', onPress: aoConfirmar },
  ]);
}

/** Comentários do caso (RF09), em tempo real. Comentários de outras pessoas podem ser denunciados (RF11). */
export function ComentariosCaso({
  casoId,
  aoDenunciar,
}: {
  casoId: string;
  aoDenunciar: (comentarioId: string) => void;
}) {
  const { usuario } = useAuth();
  const [estado, setEstado] = useState<Estado>({ tipo: 'carregando' });
  const [texto, setTexto] = useState('');
  const [mostrarNome, setMostrarNome] = useState(true);
  const [erro, setErro] = useState('');

  useEffect(
    () =>
      ouvirComentarios(
        casoId,
        (lista) => setEstado({ tipo: 'ok', lista }),
        () => setEstado({ tipo: 'erro' }),
      ),
    [casoId],
  );

  function enviar() {
    const limpo = texto.trim();
    if (!usuario || !limpo) return;
    setErro('');
    setTexto('');
    // Não espera o servidor: sem internet, o comentário aparece como "enviando" e vai depois.
    comentar(casoId, { uid: usuario.uid, nome: usuario.displayName }, limpo, mostrarNome).catch(() => {
      setTexto(limpo);
      setErro('Não foi possível comentar. Tente de novo.');
    });
  }

  function apagar(c: Comentario) {
    confirmar('Apagar este comentário?', () => {
      apagarComentario(casoId, c.id).catch(() => setErro('Não foi possível apagar agora.'));
    });
  }

  const lista = estado.tipo === 'ok' ? estado.lista : [];
  const podeEnviar = texto.trim().length > 0;

  return (
    <View style={styles.secao}>
      <Texto estilo="card">Comentários{lista.length ? ` (${lista.length})` : ''}</Texto>

      {estado.tipo === 'carregando' ? (
        <ActivityIndicator color={Cores.textoPrimario} />
      ) : estado.tipo === 'erro' ? (
        <Texto estilo="pequeno" cor={Cores.textoSecundario}>
          Não foi possível carregar os comentários.
        </Texto>
      ) : lista.length === 0 ? (
        <Texto estilo="pequeno" cor={Cores.textoSecundario}>
          Ninguém comentou ainda. Viu o animal? Conte como ele está.
        </Texto>
      ) : (
        lista.map((c) => {
          const meu = !!usuario && c.autorId === usuario.uid;
          return (
            <View key={c.id} style={styles.comentario}>
              <View style={styles.cabecalho}>
                <Texto estilo="pequeno" style={[styles.forte, styles.flex]} numberOfLines={1}>
                  {meu ? 'Você' : (c.autorNome ?? 'Anônimo')}
                </Texto>
                <Texto estilo="legenda" cor={Cores.textoSecundario}>
                  {c.enviando ? 'enviando…' : formatarTempo(c.criadoEm)}
                </Texto>
                {meu ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Apagar comentário"
                    onPress={() => apagar(c)}
                    hitSlop={8}>
                    <Texto estilo="legenda" cor={Cores.urgenciaAlta}>
                      Apagar
                    </Texto>
                  </Pressable>
                ) : !c.enviando ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Denunciar comentário"
                    onPress={() => aoDenunciar(c.id)}
                    hitSlop={8}>
                    <Texto estilo="legenda" cor={Cores.textoSecundario}>
                      Denunciar
                    </Texto>
                  </Pressable>
                ) : null}
              </View>
              <Texto estilo="pequeno">{c.texto}</Texto>
            </View>
          );
        })
      )}

      <View style={styles.campo}>
        <TextInput
          accessibilityLabel="Escrever comentário"
          value={texto}
          onChangeText={(t) => {
            setTexto(t);
            setErro('');
          }}
          placeholder="Escreva um comentário"
          placeholderTextColor={Cores.textoSecundario}
          multiline
          maxLength={MAX_COMENTARIO}
          style={styles.entrada}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Enviar comentário"
          accessibilityState={{ disabled: !podeEnviar }}
          disabled={!podeEnviar}
          onPress={enviar}
          style={[styles.enviar, !podeEnviar && styles.enviarDesligado]}>
          <Icone nome="enviar" cor={Cores.textoSobreCor} tamanho={20} />
        </Pressable>
      </View>
      <View style={styles.linha}>
        <Switch
          accessibilityLabel="Mostrar meu nome no comentário"
          value={mostrarNome}
          onValueChange={setMostrarNome}
          trackColor={{ true: Cores.fundoPrimario, false: Cores.bordaDivisor }}
          thumbColor={Cores.fundoSuperficie}
          ios_backgroundColor={Cores.bordaDivisor}
        />
        <Texto estilo="legenda" cor={Cores.textoSecundario} style={styles.flex}>
          {mostrarNome
            ? 'Mostrar meu primeiro nome'
            : 'Sem mostrar meu nome (você não poderá apagar este comentário depois)'}
        </Texto>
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
  secao: { gap: Espaco.md },
  flex: { flex: 1 },
  forte: { fontFamily: Fontes.textoForte },
  linha: { flexDirection: 'row', alignItems: 'center', gap: Espaco.sm },
  comentario: {
    gap: Espaco.xs,
    padding: Espaco.md,
    borderRadius: Raio.md,
    backgroundColor: Cores.fundoSuperficie,
    borderWidth: 1,
    borderColor: Cores.bordaDivisor,
  },
  cabecalho: { flexDirection: 'row', alignItems: 'center', gap: Espaco.sm },
  campo: { flexDirection: 'row', alignItems: 'flex-end', gap: Espaco.sm },
  entrada: {
    flex: 1,
    minHeight: 44,
    maxHeight: 120,
    backgroundColor: Cores.fundoSuperficie,
    borderWidth: 1,
    borderColor: Cores.bordaPadrao,
    borderRadius: Raio.md,
    paddingHorizontal: Espaco.md,
    paddingVertical: 10,
    fontFamily: Fontes.texto,
    fontSize: 14,
    color: Cores.textoPrincipal,
  },
  enviar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Cores.fundoPrimario,
    alignItems: 'center',
    justifyContent: 'center',
  },
  enviarDesligado: { opacity: 0.4 },
});
