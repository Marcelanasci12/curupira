# 🌿 Curupira – Proteção Animal

> Juntos pelos animais. Proteção animal na palma da mão.

O **Curupira** é um aplicativo mobile que conecta quem encontra um animal em situação de rua a quem pode ajudar: voluntários, protetores independentes e ONGs verificadas.

O nome vem do Curupira, o protetor das matas e dos animais no folclore brasileiro.

---

## 💡 O problema

Muita gente vê um animal abandonado ou machucado e não consegue ajudar na hora, por falta de tempo, de meios ou de saber a quem recorrer. Ao mesmo tempo, ONGs de proteção animal dependem de doações e voluntários, mas o doador tem dificuldade de saber quais são confiáveis.

## ✨ Funcionalidades

| Módulo | O que faz |
| --- | --- |
| 📸 Reportar animal | Foto + localização GPS + situação + urgência, em menos de 30 segundos, com opção anônima |
| 🗺️ Mapa de casos | Casos próximos no mapa e em lista, com "Estou indo" e "Ainda está aqui?" |
| 🔄 Acompanhamento | Linha do tempo: Avistado → A caminho → Resgatado → Em tratamento → Para adoção → Adotado |
| 🚨 Denúncia de maus-tratos | Anônima de verdade: sem login, sem nome, sem CPF. Número de protocolo para acompanhar |
| 🏠 Adoção responsável | Perfil do animal, formulário do adotante, termo de adoção |
| 🤝 Apoio às ONGs | Pedidos de itens, dinheiro (Pix direto no CNPJ) e voluntariado, só de ONGs verificadas |
| ✅ Verificação de ONGs | CNPJ, estatuto, ata, representante legal, revalidação anual e prestação de contas |

## 🛠️ Tecnologias

| Camada | Tecnologia |
| --- | --- |
| App mobile | React Native + Expo |
| Mapa | react-native-maps (Google Maps) |
| Autenticação | Firebase Authentication (inclui login anônimo para denúncias) |
| Banco de dados | Cloud Firestore + geohash (geofire-common) |
| Arquivos | Firebase Storage |
| Back-end | Cloud Functions |
| Notificações | Firebase Cloud Messaging |
| Validação de CNPJ | BrasilAPI |
| Painel do administrador | React (web) + Firebase Hosting |

## 📁 Estrutura do repositório

```
curupira/
├── app/              → App mobile (React Native + Expo)
├── admin/            → Painel web do administrador (React)
├── firebase/         → Regras do Firestore/Storage e Cloud Functions
│   ├── firestore.rules
│   ├── storage.rules
│   └── functions/
├── design/           → Links e exportações do Figma (logo, telas, paleta)
├── docs/             → Documentação do projeto
│   ├── requisitos.md
│   ├── casos-de-uso.md
│   ├── arquitetura.md
│   └── telas.md
├── scripts/          → Scripts de apoio (ex.: criar issues no GitHub)
├── .github/          → Modelos de issue e pull request
└── ROADMAP.md        → Fases do projeto com checklist
```

## 🗓️ Fases

| Fase | Foco |
| --- | --- |
| **Fase 0 – Planejamento** | Documentação, protótipo no Figma, identidade visual, checagem do nome |
| **Fase 1 – MVP** | Reportar, mapa, status, comentários, denúncia anônima |
| **Fase 2 – ONGs e adoção** | Verificação de ONGs, adoção, pedidos de doação e voluntariado |
| **Fase 3 – Crescimento** | Avaliações, pós-adoção, clínicas parceiras, novas cidades |

Detalhes e checklist em [ROADMAP.md](ROADMAP.md).

## 🚀 Como rodar (Fase 1 em diante)

```bash
# 1. Criar o app (uma vez só)
npx create-expo-app@latest app

# 2. Rodar
cd app
npx expo start
```

As instruções completas serão atualizadas quando o app for criado.

## 📝 Padrão de commits

Usamos [Conventional Commits](https://www.conventionalcommits.org/pt-br/):

- `feat:` nova funcionalidade
- `fix:` correção de bug
- `docs:` documentação
- `style:` formatação, sem mudança de lógica
- `refactor:` refatoração
- `chore:` configuração e tarefas gerais

Exemplo: `feat: tela de reportar animal com câmera e GPS`

## 🌱 Branches

- `main`: versão estável, sempre funcionando
- `feature/nome-da-funcionalidade`: uma branch por tarefa (ex.: `feature/login-email`)

Cada tarefa vira um **pull request** para a `main`. Só entra depois de passar em `npx tsc --noEmit`, `npx expo lint` e ser testada no celular. Depois do merge, a branch é apagada.

## 👩‍💻 Autora

**Marcela do Nascimento Lima**
Desenvolvedora de Software · Sistemas de Informação (CESMAC) · Maceió-AL

[GitHub](https://github.com/Marcelanasci12) · [LinkedIn](https://linkedin.com/in/marcela-lima-6a84b32b3)

## 📄 Licença

A definir. Enquanto isso, todos os direitos são reservados à autora.
