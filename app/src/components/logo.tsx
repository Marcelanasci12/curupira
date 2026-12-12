import Svg, { G, Path } from 'react-native-svg';

const chama = 'M0 -20 C7 -9 13 -1 13 7 C13 15 7 20 0 20 C-7 20 -13 15 -13 7 C-13 -1 -7 -9 0 -20 Z';

/** Patinha do Curupira: almofada de folha e dedos de fogo. */
export function Logo({ tamanho = 150 }: { tamanho?: number }) {
  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 200 200" accessibilityLabel="Logo do Curupira">
      <Path d="M100 82 C138 102 146 142 100 170 C54 142 62 102 100 82 Z" fill="#E3F2E8" />
      <Path d="M100 94 L100 158" stroke="#123D26" strokeWidth={4} strokeLinecap="round" />
      <Path d="M100 120 L117 108 M100 138 L83 126" stroke="#123D26" strokeWidth={3.5} strokeLinecap="round" />
      <G fill="#E8611C">
        <Path transform="translate(56 94) rotate(-28)" d={chama} />
        <Path transform="translate(80 62) rotate(-10)" d={chama} />
        <Path transform="translate(120 62) rotate(10)" d={chama} />
        <Path transform="translate(144 94) rotate(28)" d={chama} />
      </G>
    </Svg>
  );
}
