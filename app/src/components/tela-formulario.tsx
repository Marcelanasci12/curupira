import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Icone } from '@/components/icone';
import { Texto } from '@/components/texto';
import { Cores, Espaco } from '@/constants/theme';

type Props = {
  titulo: string;
  subtitulo?: string;
  children: ReactNode;
};

/** Estrutura das telas de formulário: voltar, título, conteúdo que rola acima do teclado. */
export function TelaFormulario({ titulo, subtitulo, children }: Props) {
  return (
    <SafeAreaView style={styles.tela}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.conteudo} keyboardShouldPersistTaps="handled">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Voltar"
            onPress={() => router.back()}
            hitSlop={12}
            style={styles.voltar}>
            <Icone nome="voltar" />
          </Pressable>
          <View style={styles.cabecalho}>
            <Texto estilo="display">{titulo}</Texto>
            {subtitulo ? <Texto cor={Cores.textoSecundario}>{subtitulo}</Texto> : null}
          </View>
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: Cores.fundoApp },
  flex: { flex: 1 },
  conteudo: { padding: Espaco.xl, gap: Espaco.lg, flexGrow: 1 },
  voltar: { alignSelf: 'flex-start', paddingVertical: Espaco.xs },
  cabecalho: { gap: Espaco.xs, marginBottom: Espaco.sm },
});
