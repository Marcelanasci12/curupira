import Svg, { Circle, G, Path } from 'react-native-svg';

import { Cores } from '@/constants/theme';

/** Ícones do Curupira – os mesmos da página "Componentes" no Figma. */
const desenhos = {
  mapa: (
    <>
      <Path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />
      <Circle cx={12} cy={10} r={2.5} />
    </>
  ),
  adocao: (
    <>
      <Path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
      <Path d="M12 17.5l-2.6-2.5a1.6 1.6 0 0 1 2.6-1.9 1.6 1.6 0 0 1 2.6 1.9z" />
    </>
  ),
  mais: <Path d="M12 5v14M5 12h14" />,
  ajudar: <Path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />,
  perfil: (
    <>
      <Circle cx={12} cy={8} r={4} />
      <Path d="M4 21c0-4 3.6-7 8-7s8 3 8 7" />
    </>
  ),
  camera: (
    <>
      <Path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" />
      <Circle cx={12} cy={13.5} r={3.5} />
    </>
  ),
  alerta: (
    <>
      <Path d="M12 3l10 18H2z" />
      <Path d="M12 10v5M12 18h.01" />
    </>
  ),
  voltar: <Path d="M15 18l-6-6 6-6" />,
  filtro: <Path d="M3 5h18M7 12h10M10 19h4" />,
  sino: (
    <>
      <Path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z" />
      <Path d="M10 21h4" />
    </>
  ),
  telefone: (
    <Path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A17 17 0 0 1 4 5a1 1 0 0 1 1-1z" />
  ),
  relogio: (
    <>
      <Circle cx={12} cy={12} r={9} />
      <Path d="M12 7v5l3 2" />
    </>
  ),
  escudo: <Path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />,
  check: <Path d="M5 12l5 5 9-10" />,
  lista: <Path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />,
  enviar: <Path d="M21 3L10 14M21 3l-7 18-4-7-7-4z" />,
  info: (
    <>
      <Circle cx={12} cy={12} r={9} />
      <Path d="M12 11v5M12 8h.01" />
    </>
  ),
} as const;

export type NomeIcone = keyof typeof desenhos;

type Props = {
  nome: NomeIcone;
  cor?: string;
  tamanho?: number;
};

export function Icone({ nome, cor = Cores.textoPrincipal, tamanho = 24 }: Props) {
  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none">
      <G stroke={cor} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        {desenhos[nome]}
      </G>
    </Svg>
  );
}
