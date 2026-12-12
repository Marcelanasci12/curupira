# 📱 App mobile – Curupira

App em **React Native + Expo (SDK 58)** com **Expo Router**, TypeScript e Firebase.

## Como rodar

1. Instale as dependências (só na primeira vez):
   ```bash
   cd app
   npm install
   ```
2. Crie o arquivo de configuração do Firebase: copie `.env.example` para `.env` e preencha com os valores do Firebase (Configurações do projeto → Seus apps → curupira-app). O `.env` **não** vai para o GitHub.
3. Rode o app:
   ```bash
   npx expo start
   ```
4. No celular, instale o **Expo Go** (Play Store / App Store) e leia o QR Code que aparece no terminal. Celular e computador precisam estar na mesma rede Wi-Fi.

Para ver no navegador: aperte `w` no terminal.

## Estrutura

```
app/
├── src/
│   ├── app/                 → telas (cada arquivo é uma rota do Expo Router)
│   │   ├── _layout.tsx      → raiz: fontes, login e rotas protegidas
│   │   ├── (entrada)/       → boas-vindas, entrar, criar conta, esqueci a senha
│   │   ├── (abas)/          → barra de abas (só logado): Mapa, Adoção, Reportar, Ajudar, Perfil
│   │   ├── reportar.tsx     → reportar animal (abre como modal)
│   │   └── denuncia.tsx     → denúncia anônima de maus-tratos (abre como modal)
│   ├── components/          → Botao, Campo, Icone, Logo, Texto, TelaFormulario, EmBreve
│   ├── contexts/auth.tsx    → login: entrar, criar conta, sair, recuperar senha
│   ├── constants/theme.ts   → cores, fontes e espaçamentos (iguais ao Figma)
│   ├── lib/firebase.ts      → conexão com o Firebase (Auth + Firestore)
│   ├── lib/erros-auth.ts    → mensagens de erro de login em português
│   └── types/               → tipos extras
└── assets/images/           → ícone do app e tela de abertura (logo da patinha)
```

## Testar com os emuladores do Firebase (opcional)

Para testar login sem mexer no Firebase de verdade:

```bash
cd firebase
firebase emulators:start --project demo-curupira
```

E no `app/.env.local` coloque `EXPO_PUBLIC_USAR_EMULADOR=1` e `EXPO_PUBLIC_FIREBASE_PROJECT_ID=demo-curupira`. Apague o `.env.local` para voltar ao Firebase real.

## Antes de abrir um pull request

```bash
npx tsc --noEmit   # checagem de tipos
npx expo lint      # lint
```

## Bibliotecas

| Biblioteca | Uso |
| --- | --- |
| `expo-router` | Navegação por abas e modais |
| `react-native-svg` | Ícones do Curupira |
| `@expo-google-fonts/nunito` e `inter` | Tipografia do design |
| `firebase` | Auth (e-mail, Google, anônimo) e Firestore |
| `@react-native-async-storage/async-storage` | Manter o login salvo |
