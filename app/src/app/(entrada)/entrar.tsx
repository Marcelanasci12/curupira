import { Link } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Botao } from '@/components/botao';
import { Campo } from '@/components/campo';
import { TelaFormulario } from '@/components/tela-formulario';
import { Texto } from '@/components/texto';
import { Cores, Fontes } from '@/constants/theme';
import { useAuth } from '@/contexts/auth';
import { mensagemDeErro } from '@/lib/erros-auth';

export default function Entrar() {
  const { entrar } = useAuth();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function enviar() {
    if (!email.trim() || !senha) {
      setErro('Preencha o e-mail e a senha.');
      return;
    }
    setErro('');
    setEnviando(true);
    try {
      await entrar(email, senha);
      // Ao entrar, a navegação troca sozinha para o mapa.
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <TelaFormulario titulo="Entrar" subtitulo="Que bom te ver de novo!">
      <Campo
        rotulo="E-mail"
        value={email}
        onChangeText={setEmail}
        placeholder="seu@email.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
      />
      <Campo
        rotulo="Senha"
        value={senha}
        onChangeText={setSenha}
        placeholder="Sua senha"
        secureTextEntry
        autoComplete="current-password"
        textContentType="password"
        onSubmitEditing={enviar}
      />
      <Link href="/esqueci-senha" style={styles.link}>
        <Texto estilo="pequeno" cor={Cores.textoPrimario} style={styles.forte}>
          Esqueci minha senha
        </Texto>
      </Link>

      {erro ? (
        <View style={styles.erro} accessibilityLiveRegion="polite">
          <Texto estilo="pequeno" cor={Cores.urgenciaAlta}>
            {erro}
          </Texto>
        </View>
      ) : null}

      <View style={styles.espaco} />
      <Botao rotulo="Entrar" estilo="verde" onPress={enviar} carregando={enviando} />
      <Link href="/criar-conta" replace style={styles.centro}>
        <Texto estilo="pequeno" cor={Cores.textoSecundario}>
          Não tem conta?{' '}
          <Texto estilo="pequeno" cor={Cores.textoPrimario} style={styles.forte}>
            Criar conta
          </Texto>
        </Texto>
      </Link>
    </TelaFormulario>
  );
}

const styles = StyleSheet.create({
  forte: { fontFamily: Fontes.textoForte },
  link: { alignSelf: 'flex-end' },
  erro: { backgroundColor: Cores.fundoDestaqueSuave, borderRadius: 12, padding: 12 },
  espaco: { flex: 1, minHeight: 16 },
  centro: { alignSelf: 'center', paddingVertical: 8 },
});
