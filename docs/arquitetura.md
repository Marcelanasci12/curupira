# 🏗️ Arquitetura – Curupira

## Visão geral

```
┌─────────────────────┐        ┌──────────────────────────────┐
│  App (React Native) │◄──────►│  Firebase                    │
│  Expo · Android/iOS │        │  ├─ Authentication           │
└─────────────────────┘        │  ├─ Cloud Firestore          │
                               │  ├─ Storage                  │
┌─────────────────────┐        │  ├─ Cloud Functions ──► BrasilAPI (CNPJ)
│  Painel admin (web) │◄──────►│  └─ Cloud Messaging (push)   │
│  React · Hosting    │        └──────────────────────────────┘
└─────────────────────┘
```

## Tecnologias

| Camada | Tecnologia | Uso |
| --- | --- | --- |
| App mobile | React Native + Expo | Android e iOS com o mesmo código |
| Mapa | react-native-maps | Mapa de casos e seleção de local |
| Autenticação | Firebase Authentication | E-mail, telefone, Google e login anônimo (denúncias) |
| Banco de dados | Cloud Firestore | Casos, usuários, ONGs, pedidos, denúncias |
| Proximidade | geofire-common (geohash) | Buscar casos num raio |
| Arquivos | Firebase Storage | Fotos públicas e documentos privados em pastas separadas |
| Lógica no servidor | Cloud Functions | CNPJ, EXIF, notificações, expiração de casos, PDF, protocolo |
| Notificações | Firebase Cloud Messaging | Casos urgentes e mudanças de status |
| Proteção contra abuso | Firebase App Check | Garante que as requisições vêm do app oficial |

## Denúncia sem login: como funciona

A denúncia usa o **login anônimo do Firebase** (`signInAnonymously`). Ele cria um identificador técnico, sem nome, e-mail, telefone ou CPF. Isso permite:

- aplicar regras de segurança no Firestore sem pedir cadastro;
- limitar o número de denúncias por aparelho;
- nunca expor quem denunciou, porque não existe dado pessoal guardado.

A consulta de protocolo é feita por uma Cloud Function, que devolve **só o status**, nunca o conteúdo da denúncia.

## Coleções do Firestore

| Coleção | Conteúdo | Quem lê |
| --- | --- | --- |
| `usuarios` | Tipo de conta, dados básicos, raio de notificação | O próprio usuário |
| `casos` | Foto, localização, geohash, espécie, situação, urgência, status, anônimo | Todos |
| `casos/{id}/atualizacoes` | Linha do tempo do caso | Todos |
| `casos/{id}/comentarios` | Comentários (sem `autorId` quando a pessoa não mostra o nome) | Todos |
| `comentarios_autores` | Autor real de cada comentário, para moderação | Só administradores |
| `casos_autores` | Autor real de cada caso (separado, para manter o anonimato) | Só administradores |
| `animais_adocao` | Perfil do animal e responsável | Todos |
| `interesses_adocao` | Formulários enviados e decisão | Adotante e responsável |
| `ongs` | Dados públicos, status da verificação, chave Pix | Todos |
| `ongs_documentos` | Referências aos arquivos privados | Só administradores |
| `pedidos` | Tipo, meta, progresso, prestação de contas | Todos |
| `denuncias_maus_tratos` | Protocolo, dados da denúncia, status | Só administradores |
| `denuncias_conteudo` | Denúncias de casos e comentários (id = alvo + quem denunciou: uma por pessoa) | Só administradores |

## Papéis (custom claims do Firebase Auth)

| Claim | Quem recebe | Para quê |
| --- | --- | --- |
| `admin: true` | Equipe do app | Moderar, aprovar ONGs, ler denúncias |
| `ong: true` | ONG aprovada | Criar pedidos de doação |
| `protetor: true` | Protetor verificado | Publicar animais para adoção |

Os claims só são definidos por Cloud Functions, nunca pelo app.

## Status de um caso

```
Avistado → Alguém a caminho → Resgatado → Em tratamento → Disponível para adoção → Adotado
   │              │
   │              └─► Não encontrado (volta para Avistado se confirmado)
   ├─► Devolvido ao tutor
   └─► Encerrado (expirado, óbito ou duplicado)
```
