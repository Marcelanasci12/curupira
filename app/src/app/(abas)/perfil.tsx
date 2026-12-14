import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Botao } from '@/components/botao';
import { Icone } from '@/components/icone';
import { Texto } from '@/components/texto';
import { Cores, Espaco, Raio } from '@/constants/theme';
import { useAuth } from '@/contexts/auth';

function iniciais(nome: string) {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  const letras = (partes[0]?.[0] ?? '') + (partes.length > 1 ? partes[partes.length - 1][0] : '');
  return letras.toUpperCase() || '?';
}

/** Meu perfil: por enquanto mostra a conta e o botão de sair. Números e menu entram depois. */
export default function TelaPerfil() {
  const { usuario, sair } = useAuth();
  const [saindo, setSaindo] = useState(false);
  const nome = usuario?.displayName || 'Voluntário(a)';

  async function confirmarSaida() {
    setSaindo(true);
    try {
      await sair();
    } finally {
      setSaindo(false);
    }
  }

  return (
    <SafeAreaView style={styles.tela} edges={['top']}>
      <View style={styles.topo}>
        <Texto estilo="secao" style={styles.flex}>
          Meu perfil
        </Texto>
        <Icone nome="sino" />
      </View>

      <View style={styles.usuario}>
        <View style={styles.avatar}>
          <Texto estilo="card" cor={Cores.textoPrimario}>
            {iniciais(nome)}
          </Texto>
        </View>
        <View style={styles.flex}>
          <Texto estilo="card">{nome}</Texto>
          <Texto estilo="legenda" cor={Cores.textoSecundario}>
            {usuario?.email}
          </Texto>
        </View>
      </View>

      <View style={styles.aviso}>
        <Texto estilo="pequeno" cor={Cores.textoSecundario}>
          Em breve aqui: seus casos reportados, suas denúncias e as configurações de notificação.
        </Texto>
      </View>

      <Pressable accessibilityRole="button" onPress={() => router.push('/sobre')} style={styles.item}>
        <Icone nome="info" cor={Cores.textoPrimario} />
        <Texto style={styles.flex}>Sobre o Curupira</Texto>
        <Texto cor={Cores.textoSecundario}>›</Texto>
      </Pressable>

      <Botao rotulo="Sair da conta" estilo="contornoVermelho" onPress={confirmarSaida} carregando={saindo} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: Cores.fundoApp, paddingHorizontal: Espaco.xl, paddingTop: Espaco.sm, gap: Espaco.lg },
  topo: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Espaco.md,
    backgroundColor: Cores.fundoSuperficie,
    borderRadius: Raio.lg,
    borderWidth: 1,
    borderColor: Cores.bordaDivisor,
    padding: Espaco.lg,
  },
  usuario: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: Cores.fundoPrimarioSuave, alignItems: 'center', justifyContent: 'center' },
  aviso: { backgroundColor: Cores.fundoSuperficie, borderRadius: Raio.lg, borderWidth: 1, borderColor: Cores.bordaDivisor, padding: Espaco.lg },
});
