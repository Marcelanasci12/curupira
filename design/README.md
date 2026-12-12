# 🎨 Design – Curupira

**Arquivo no Figma:** [Curupira – Proteção Animal](https://www.figma.com/design/XtGaZaTXDoLEuWZkMYNZkE)

| Página do Figma | Conteúdo | Status |
| --- | --- | --- |
| Paleta de cores | 16 cores primitivas + 20 variáveis por função, todas conferidas no WCAG AA | ✅ Aprovada |
| Tipografia e logo | 7 estilos de texto (Nunito + Inter) e logo em 4 versões | ✅ Aprovada |
| Componentes | 15 ícones, botões, chips de urgência, barra de navegação e card de caso | ✅ Pronto |
| Telas do MVP | Boas-vindas, mapa, lista, reportar, detalhe do caso, denúncia, protocolo, perfil, com protótipo navegável | ✅ Pronto |

## Paleta

| Cor | Hex | Uso principal | Contraste |
| --- | --- | --- | --- |
| Verde Mata 900 | `#123D26` | Cabeçalhos, fundo forte | Branco 12,20:1 |
| Verde Mata 700 | `#1E6B43` | Botões principais, links, urgência baixa | Branco 6,48:1 |
| Verde Folha 500 | `#287F50` | Ícones, selos, estados ativos | Branco 4,95:1 |
| Verde Broto 100 | `#E3F2E8` | Fundos suaves | Verde 900 10,53:1 |
| Fogo 700 | `#B8420F` | Botão "Reportar", foco, alertas | Branco 5,49:1 |
| Fogo 500 | `#E8611C` | Decorativo (sem texto branco) | Texto escuro 4,58:1 |
| Fogo 100 | `#FDE9DC` | Fundo de avisos | Fogo 700 4,67:1 |
| Vermelho 700 | `#B42318` | Urgência alta, maus-tratos | Branco 6,57:1 |
| Âmbar 700 | `#B45309` | Urgência média | Branco 5,02:1 |
| Terra 600 | `#7A4E2D` | Adoção, detalhes de marca | Branco 7,11:1 |
| Neutro 900 | `#1B2620` | Texto principal | Creme 14,60:1 |
| Neutro 600 | `#4B5B52` | Texto secundário | Creme 6,73:1 |
| Neutro 500 | `#7D8D83` | Bordas de campos | Branco 3,49:1 |
| Neutro 200 | `#DCE3DE` | Divisores (decorativo) | — |
| Creme 50 | `#FAF7F0` | Fundo do app | — |
| Branco | `#FFFFFF` | Cards e superfícies | — |

## Tipografia

| Estilo | Fonte | Tamanho / altura |
| --- | --- | --- |
| Título/Display | Nunito ExtraBold | 32 px / 120% |
| Título/Seção | Nunito Bold | 24 px / 130% |
| Título/Card | Nunito Bold | 18 px / 130% |
| Botão | Nunito Bold | 16 px / 120% |
| Corpo/Padrão | Inter Regular | 16 px / 150% |
| Corpo/Pequeno | Inter Regular | 14 px / 150% |
| Legenda | Inter Medium | 12 px / 140% |

## Logo

Uma patinha que junta as duas forças do Curupira: a almofada é uma **folha** (a mata que ele protege) e os dedos são **chamas** (o cabelo de fogo). Versões: símbolo, horizontal, negativa e ícone do app.

## Protótipo navegável

Na página **Telas do MVP**, aperte ▶ (Present) no Figma. Há dois fluxos:

- **Fluxo principal:** Boas-vindas → Mapa → Lista / Detalhe do caso → Reportar animal → Perfil
- **Denúncia anônima:** Denunciar maus-tratos → Denúncia enviada (protocolo)

Para testar no celular, abra o arquivo no app do Figma (Android/iOS) e toque em ▶.
