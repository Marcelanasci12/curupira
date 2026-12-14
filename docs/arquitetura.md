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
| Lógica no servidor | Cloud Functions | CNPJ, notificações, PDF (expiração de casos, "Estou indo" e protocolo foram feitos sem função, com regras do Firestore) |
| Notificações | Firebase Cloud Messaging | Casos urgentes e mudanças de status |
| Proteção contra abuso | Firebase App Check | Garante que as requisições vêm do app oficial |

## Denúncia sem login: como funciona

A denúncia usa o **login anônimo do Firebase** (`signInAnonymously`) quando a pessoa não tem conta. Ele cria um identificador técnico, sem nome, e-mail, telefone ou CPF, só para as regras do Firestore aceitarem o envio. Quem tem conta envia com a própria sessão, mas **nenhum campo da denúncia guarda quem enviou** (nem uid).

- O **protocolo** (`CUR-XXXX-XXXX`, 8 letras sorteadas com gerador seguro) é o id do documento em `denuncias_maus_tratos`, que só administradores leem.
- Em `protocolos/{protocolo}` fica **só o status** (e um recado opcional da equipe). Qualquer pessoa com o número consulta com `get`; ninguém consegue listar.
- As regras exigem que os dois documentos sejam criados no mesmo lote, conferem tipos e tamanhos e não deixam sobrescrever um protocolo.

Sem Cloud Functions (plano gratuito), ainda **não há limite de denúncias por aparelho**. O próximo passo contra abuso é o Firebase App Check.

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
| `denuncias_maus_tratos` | Dados da denúncia (id = protocolo), sem quem denunciou | Só administradores |
| `protocolos` | Só o status da denúncia e recado da equipe | Consulta pelo número (`get`); sem listar |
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
