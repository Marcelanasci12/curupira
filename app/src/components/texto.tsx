import { Text, type TextProps } from 'react-native';

import { Cores, Tipografia, type EstiloTexto } from '@/constants/theme';

type Props = TextProps & {
  estilo?: EstiloTexto;
  cor?: string;
};

/** Texto com os estilos de tipografia do Curupira. */
export function Texto({ estilo = 'corpo', cor = Cores.textoPrincipal, style, ...rest }: Props) {
  return <Text style={[Tipografia[estilo], { color: cor }, style]} {...rest} />;
}
