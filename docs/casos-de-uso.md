# 🎭 Casos de uso – Curupira

## Atores

- **Visitante:** sem conta. Vê o mapa e os animais para adoção, faz denúncia anônima de maus-tratos.
- **Cidadão:** conta básica. Reporta casos, comenta, adota, doa, se voluntaria.
- **Protetor independente:** pessoa física verificada (CPF + selfie). Assume casos e anuncia animais para adoção.
- **ONG verificada:** documentação aprovada. Pede itens, dinheiro e voluntários.
- **Administrador:** equipe do app. Analisa ONGs e modera conteúdo.

## Lista de casos de uso

| ID | Caso de uso | Ator principal |
| --- | --- | --- |
| UC01 | Cadastrar conta e fazer login | Cidadão |
| UC02 | Reportar animal | Cidadão |
| UC03 | Visualizar casos no mapa e na lista | Visitante, Cidadão |
| UC04 | Marcar "Estou indo" e atualizar status do caso | Voluntário, Protetor, ONG |
| UC05 | Confirmar "Ainda está aqui" | Cidadão |
| UC06 | Registrar denúncia anônima de maus-tratos | Visitante, Cidadão |
| UC07 | Acompanhar denúncia pelo protocolo | Visitante, Cidadão |
| UC08 | Cadastrar ONG e enviar documentos | ONG |
| UC09 | Analisar documentos e aprovar ONG | Administrador |
| UC10 | Publicar animal para adoção | Protetor, ONG |
| UC11 | Demonstrar interesse em adoção | Cidadão |
| UC12 | Avaliar adotante e concluir adoção | Protetor, ONG |
| UC13 | Criar pedido de doação (itens, dinheiro ou voluntariado) | ONG |
| UC14 | Doar itens ou dinheiro | Cidadão |
| UC15 | Inscrever-se em vaga de voluntariado | Cidadão |
| UC16 | Prestar contas de um pedido | ONG |
| UC17 | Denunciar conteúdo ou perfil e moderar | Cidadão, Administrador |

---

## UC02 – Reportar animal

**Pré-condição:** usuário logado, câmera e localização permitidas.

**Fluxo principal**
1. O usuário toca em "Reportar animal".
2. O app abre a câmera e o usuário tira a foto.
3. O app captura a localização e mostra no mapa para ajuste.
4. O usuário escolhe situação, urgência e se quer postar anônimo.
5. O usuário publica e o caso aparece no mapa com status Avistado.

**Fluxos alternativos**
- Sem internet: o caso fica salvo e é enviado depois.
- GPS indisponível: o usuário marca o ponto no mapa.

**Pós-condição:** caso criado e voluntários próximos notificados se a urgência for alta.

---

## UC06 – Registrar denúncia anônima de maus-tratos

**Pré-condição:** nenhuma; não exige login nem dados pessoais.

**Fluxo principal**
1. O usuário toca em "Denunciar maus-tratos".
2. O app pergunta se é flagrante; se sim, oferece ligar 190.
3. O usuário informa tipo, local, data, descrição e anexa provas opcionais.
4. O app remove metadados das mídias e registra a denúncia.
5. O app exibe o número de protocolo.

**Fluxos alternativos**
- O usuário escolhe se identificar: informa nome e contato, que ficam visíveis só para administradores.
- Limite de denúncias do aparelho atingido: o app pede para tentar mais tarde.

**Pós-condição:** denúncia na fila de moderação, fora do mapa público.

---

## UC08 – Cadastrar ONG e enviar documentos

**Pré-condição:** conta criada pelo representante legal.

**Fluxo principal**
1. O representante informa CNPJ, dados da ONG e chave Pix.
2. O app consulta o CNPJ na BrasilAPI e preenche razão social e situação.
3. O representante envia estatuto, ata, documento com selfie e comprovante de endereço.
4. O cadastro fica com status Em análise.

**Fluxos alternativos**
- CNPJ inativo ou com fins lucrativos: o cadastro é bloqueado com o motivo.

**Pós-condição:** cadastro na fila do administrador (UC09).
