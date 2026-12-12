/**
 * Tema do Curupira – mesmas cores, fontes e espaçamentos do Figma.
 * Todas as combinações de texto passam no WCAG AA (ver design/README.md).
 */

/** Cores primitivas (não usar direto nas telas: prefira `Cores`). */
const Paleta = {
  verde900: '#123D26',
  verde700: '#1E6B43',
  verde500: '#287F50',
  verde100: '#E3F2E8',
  fogo700: '#B8420F',
  fogo500: '#E8611C',
  fogo100: '#FDE9DC',
  vermelho700: '#B42318',
  ambar700: '#B45309',
  terra600: '#7A4E2D',
  neutro900: '#1B2620',
  neutro600: '#4B5B52',
  neutro500: '#7D8D83',
  neutro200: '#DCE3DE',
  creme50: '#FAF7F0',
  branco: '#FFFFFF',
} as const;

/** Cores por função (equivalem às variáveis do Figma). */
export const Cores = {
  fundoApp: Paleta.creme50,
  fundoSuperficie: Paleta.branco,
  fundoPrimario: Paleta.verde700,
  fundoPrimarioForte: Paleta.verde900,
  fundoPrimarioSuave: Paleta.verde100,
  fundoDestaque: Paleta.fogo700,
  fundoDestaqueSuave: Paleta.fogo100,
  fundoDecorativo: Paleta.fogo500,
  urgenciaAlta: Paleta.vermelho700,
  urgenciaMedia: Paleta.ambar700,
  urgenciaBaixa: Paleta.verde700,
  fundoTerra: Paleta.terra600,

  textoPrincipal: Paleta.neutro900,
  textoSecundario: Paleta.neutro600,
  textoSobreCor: Paleta.branco,
  textoPrimario: Paleta.verde700,
  textoDestaque: Paleta.fogo700,

  bordaPadrao: Paleta.neutro500,
  bordaDivisor: Paleta.neutro200,
  bordaFoco: Paleta.fogo700,
} as const;

/** Nomes das fontes carregadas em src/app/_layout.tsx. */
export const Fontes = {
  tituloExtra: 'Nunito_800ExtraBold',
  titulo: 'Nunito_700Bold',
  texto: 'Inter_400Regular',
  textoMedio: 'Inter_500Medium',
  textoForte: 'Inter_600SemiBold',
} as const;

/** Estilos de texto (equivalem aos estilos de texto do Figma). */
export const Tipografia = {
  display: { fontFamily: Fontes.tituloExtra, fontSize: 32, lineHeight: 38 },
  secao: { fontFamily: Fontes.titulo, fontSize: 24, lineHeight: 31 },
  card: { fontFamily: Fontes.titulo, fontSize: 18, lineHeight: 23 },
  botao: { fontFamily: Fontes.titulo, fontSize: 16, lineHeight: 19 },
  corpo: { fontFamily: Fontes.texto, fontSize: 16, lineHeight: 24 },
  pequeno: { fontFamily: Fontes.texto, fontSize: 14, lineHeight: 21 },
  legenda: { fontFamily: Fontes.textoMedio, fontSize: 12, lineHeight: 17 },
} as const;

export type EstiloTexto = keyof typeof Tipografia;

export const Espaco = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const Raio = {
  sm: 8,
  md: 12,
  lg: 16,
  pilula: 999,
} as const;
