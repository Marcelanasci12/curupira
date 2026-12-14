# ⚙️ Cloud Functions – Curupira

Funções planejadas. Crie o projeto com `firebase init functions` dentro de `firebase/` (JavaScript ou TypeScript).

| Função | Tipo | O que faz | Fase |
| --- | --- | --- | --- |
| `registrarDenuncia` | Callable | Limite de denúncias por aparelho (hoje o app grava direto, validado pelas regras) | v2 |
| ~~`marcarEstouIndo`~~ | — | Feito sem função (plano gratuito): transação no app + regras do Firestore garantem um "Estou indo" por vez e a expiração de 3 h (RN07) | MVP |
| `atualizarStatusCaso` | Callable | Valida quem pode mudar o status (RN08) e grava a linha do tempo | MVP |
| `removerExif` | Gatilho do Storage | Remove metadados das imagens enviadas (RNF09) | MVP |
| `notificarMudancaStatus` | Gatilho do Firestore | Avisa quem reportou quando o status muda (RF10) | MVP |
| ~~`expirarCasos`~~ | — | Feito sem função (plano gratuito): o app calcula a validade pelas datas e as regras só deixam gravar a resposta do "Ainda está aqui?" (RN06). Uma função agendada pode gravar o status `expirado` no futuro | v2 |
| `validarCnpj` | Callable | Consulta a BrasilAPI e confere situação e natureza jurídica (RF15) | v2 |
| `definirPapel` | Callable (só admin) | Define os custom claims `ong` e `protetor` | v2 |
| `notificarCasoUrgente` | Gatilho do Firestore | Avisa voluntários no raio configurado (RF12) | v2 |
| `gerarPdfDenuncia` | Callable | Gera o relatório da denúncia (RF31) | v2 |
