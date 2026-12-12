import { useState } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';

import { Texto } from '@/components/texto';
import { Cores, Espaco, Fontes, Raio } from '@/constants/theme';

type Props = TextInputProps & {
  rotulo: string;
  erro?: string;
};

/** Campo de formulário com rótulo e mensagem de erro. */
export function Campo({ rotulo, erro, style, onFocus, onBlur, ...rest }: Props) {
  const [foco, setFoco] = useState(false);
  const corBorda = erro ? Cores.urgenciaAlta : foco ? Cores.bordaFoco : Cores.bordaPadrao;
  return (
    <View style={styles.grupo}>
      <Texto estilo="pequeno" style={styles.rotulo}>
        {rotulo}
      </Texto>
      <TextInput
        accessibilityLabel={rotulo}
        placeholderTextColor={Cores.textoSecundario}
        {...rest}
        style={[styles.entrada, { borderColor: corBorda, borderWidth: foco || erro ? 2 : 1 }, style]}
        onFocus={(e) => {
          setFoco(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFoco(false);
          onBlur?.(e);
        }}
      />
      {erro ? (
        <Texto estilo="legenda" cor={Cores.urgenciaAlta}>
          {erro}
        </Texto>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  grupo: { gap: 6 },
  rotulo: { fontFamily: Fontes.textoForte },
  entrada: {
    backgroundColor: Cores.fundoSuperficie,
    borderRadius: Raio.md,
    paddingHorizontal: Espaco.lg,
    paddingVertical: 14,
    fontFamily: Fontes.texto,
    fontSize: 16,
    color: Cores.textoPrincipal,
  },
});
