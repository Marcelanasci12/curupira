import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Botao } from '@/components/botao';
import { Campo } from '@/components/campo';
import { Icone } from '@/components/icone';
import { TelaFormulario } from '@/components/tela-formulario';
import { Texto } from '@/components/texto';
import { Cores, Fontes, Raio } from '@/constants/theme';
import { useAuth } from '@/contexts/auth';
import { mensagemDeErro } from '@/lib/erros-auth';

export default function EsqueciSenha() {
  const { recuperarSenha } = useAuth();
  const [email, setEmail] = useState('');
  const [erro, setErro] = useState('');
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);

  async function enviar() {
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setErro('Digite um e-mail válido.');
      return;
    }
    setErro('');
    setEnviando(true);
    try {
      await recuperarSenha(email);
      setEnviado(true);
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setEnviando(false);
    }
  }

  if (enviado) {
    return (
      <TelaFormulario titulo="Confira seu e-mail">
        <View style={styles.sucesso}>
          <View style={styles.circulo}>
            <Icone nome="check" cor={Cores.textoSobreCor} tamanho={32} />
          </View>
          <Texto style={styles.centro}>
            Se existir uma conta com <Texto style={styles.forte}>{email.trim()}</Texto>, enviamos um link para criar uma nova senha.
          </Texto>
          <Texto estilo="pequeno" cor={Cores.textoSecundario} style={styles.centro}>
            Não chegou? Olhe a caixa de spam.
          </Texto>
        </View>
        <View style={styles.espaco} />
        <Botao rotulo="Voltar para entrar" estilo="verde" onPress={() => router.back()} />
      </TelaFormulario>
    );
  }

  return (
    <TelaFormulario titulo="Esqueci minha senha" subtitulo="Digite seu e-mail e enviamos um link para criar uma senha nova.">
      <Campo
        rotulo="E-mail"
        value={email}
        onChangeText={setEmail}
        placeholder="seu@email.com"
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        textContentType="emailAddress"
        erro={erro}
        onSubmitEditing={enviar}
      />
      <View style={styles.espaco} />
      <Botao rotulo="Enviar link" estilo="verde" onPress={enviar} carregando={enviando} />
    </TelaFormulario>
  );
}

const styles = StyleSheet.create({
  forte: { fontFamily: Fontes.textoForte },
  centro: { textAlign: 'center' },
  espaco: { flex: 1, minHeight: 16 },
  sucesso: { alignItems: 'center', gap: 12, padding: 20, backgroundColor: Cores.fundoSuperficie, borderRadius: Raio.lg, borderWidth: 1, borderColor: Cores.bordaDivisor },
  circulo: { width: 64, height: 64, borderRadius: 32, backgroundColor: Cores.fundoPrimario, alignItems: 'center', justifyContent: 'center' },
});
