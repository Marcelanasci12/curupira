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

type Erros = Partial<Record<'nome' | 'email' | 'senha' | 'confirmacao' | 'geral', string>>;

export default function CriarConta() {
  const { criarConta } = useAuth();
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmacao, setConfirmacao] = useState('');
  const [erros, setErros] = useState<Erros>({});
  const [enviando, setEnviando] = useState(false);

  function validar(): Erros {
    const e: Erros = {};
    if (nome.trim().length < 2) e.nome = 'Digite seu nome.';
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) e.email = 'Digite um e-mail válido.';
    if (senha.length < 6) e.senha = 'A senha precisa ter pelo menos 6 caracteres.';
    if (confirmacao !== senha) e.confirmacao = 'As senhas não são iguais.';
    return e;
  }

  async function enviar() {
    const e = validar();
    setErros(e);
    if (Object.keys(e).length) return;
    setEnviando(true);
    try {
      await criarConta(nome, email, senha);
    } catch (err) {
      setErros({ geral: mensagemDeErro(err) });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <TelaFormulario titulo="Criar conta" subtitulo="Leva menos de um minuto.">
      <Campo rotulo="Nome" value={nome} onChangeText={setNome} placeholder="Como quer ser chamada(o)" autoComplete="name" textContentType="name" erro={erros.nome} />
      <Campo
        rotulo="E-mail"
        value={email}
        onChangeText={setEmail}
        placeholder="seu@email.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        erro={erros.email}
      />
      <Campo
        rotulo="Senha"
        value={senha}
        onChangeText={setSenha}
        placeholder="Mínimo de 6 caracteres"
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
        erro={erros.senha}
      />
      <Campo
        rotulo="Confirmar senha"
        value={confirmacao}
        onChangeText={setConfirmacao}
        placeholder="Digite a senha de novo"
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
        erro={erros.confirmacao}
        onSubmitEditing={enviar}
      />

      {erros.geral ? (
        <View style={styles.erro} accessibilityLiveRegion="polite">
          <Texto estilo="pequeno" cor={Cores.urgenciaAlta}>
            {erros.geral}
          </Texto>
        </View>
      ) : null}

      <Texto estilo="legenda" cor={Cores.textoSecundario}>
        Ao criar a conta, você concorda em usar o Curupira com respeito aos animais e às pessoas. Seu nome nunca aparece nos casos que você postar como anônimo.
      </Texto>

      <View style={styles.espaco} />
      <Botao rotulo="Criar conta" onPress={enviar} carregando={enviando} />
      <Link href="/entrar" replace style={styles.centro}>
        <Texto estilo="pequeno" cor={Cores.textoSecundario}>
          Já tem conta?{' '}
          <Texto estilo="pequeno" cor={Cores.textoPrimario} style={styles.forte}>
            Entrar
          </Texto>
        </Texto>
      </Link>
    </TelaFormulario>
  );
}

const styles = StyleSheet.create({
  forte: { fontFamily: Fontes.textoForte },
  erro: { backgroundColor: Cores.fundoDestaqueSuave, borderRadius: 12, padding: 12 },
  espaco: { flex: 1, minHeight: 8 },
  centro: { alignSelf: 'center', paddingVertical: 8 },
});
