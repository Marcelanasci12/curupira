# 📋 Requisitos – Curupira

## Requisitos funcionais

| ID | Requisito | Fase |
| --- | --- | --- |
| RF01 | O sistema deve permitir cadastro e login por e-mail, telefone ou conta Google | MVP |
| RF02 | O sistema deve permitir reportar um caso com foto tirada no app, localização GPS, situação e urgência | MVP |
| RF03 | O sistema deve permitir publicar um caso de forma anônima para o público | MVP |
| RF04 | O sistema deve exibir os casos em mapa e em lista, ordenados por distância | MVP |
| RF05 | O sistema deve permitir filtrar casos por espécie, situação, urgência e status | MVP |
| RF06 | O sistema deve permitir que um usuário marque "Estou indo" em um caso | MVP |
| RF07 | O sistema deve permitir atualizar o status do caso com foto | MVP |
| RF08 | O sistema deve permitir confirmar se o animal "Ainda está aqui" | MVP |
| RF09 | O sistema deve permitir comentários nos casos | MVP |
| RF10 | O sistema deve notificar quem reportou a cada mudança de status | MVP |
| RF11 | O sistema deve permitir denunciar casos, perfis e pedidos | MVP |
| RF12 | O sistema deve notificar voluntários num raio configurável sobre casos urgentes | v2 |
| RF13 | O sistema deve permitir cadastro de protetor independente com verificação de CPF e selfie | v2 |
| RF14 | O sistema deve permitir cadastro de ONG com envio de documentos | v2 |
| RF15 | O sistema deve validar automaticamente o CNPJ da ONG em API pública | v2 |
| RF16 | O sistema deve oferecer painel do administrador para aprovar, recusar ou suspender ONGs | v2 |
| RF17 | O sistema deve permitir publicar perfis de animais para adoção | v2 |
| RF18 | O sistema deve permitir enviar formulário de interesse em adoção | v2 |
| RF19 | O sistema deve permitir aprovar ou recusar adotantes e gerar termo de adoção | v2 |
| RF20 | O sistema deve permitir que ONGs verificadas criem pedidos de itens, dinheiro e voluntariado | v2 |
| RF21 | O sistema deve exibir a chave Pix verificada da ONG nos pedidos em dinheiro | v2 |
| RF22 | O sistema deve permitir inscrição em vagas de voluntariado | v2 |
| RF23 | O sistema deve permitir que a ONG poste a prestação de contas de cada pedido | v2 |
| RF24 | O sistema deve suspender automaticamente o selo após um número definido de denúncias | v3 |
| RF25 | O sistema deve solicitar fotos de acompanhamento pós-adoção | v3 |
| RF26 | O sistema deve permitir avaliações entre voluntários e ONGs | v3 |
| RF27 | O sistema deve permitir registrar denúncia de maus-tratos sem login e sem dados pessoais, com tipo, local, data, descrição e fotos ou vídeos opcionais | MVP |
| RF28 | O sistema deve gerar um número de protocolo para o denunciante acompanhar o status sem se identificar | MVP |
| RF29 | O sistema deve exibir atalho para ligar 190 quando a denúncia for de flagrante | MVP |
| RF30 | O sistema deve encaminhar denúncias validadas às ONGs verificadas da região | v2 |
| RF31 | O sistema deve gerar relatório em PDF da denúncia para levar às autoridades | v2 |

## Requisitos não funcionais

| ID | Categoria | Requisito |
| --- | --- | --- |
| RNF01 | Usabilidade | Reportar um caso deve levar no máximo 30 segundos e 3 telas |
| RNF02 | Plataforma | O app deve rodar em Android e iOS a partir de um único código |
| RNF03 | Desempenho | O mapa deve carregar os casos próximos em até 3 segundos em conexão 4G |
| RNF04 | Desempenho | Fotos devem ser comprimidas antes do envio (máx. ~500 KB cada) |
| RNF05 | Disponibilidade | Um caso criado sem internet deve ficar salvo e ser enviado quando a conexão voltar |
| RNF06 | Segurança | Documentos de ONGs e protetores devem ficar em armazenamento privado, acessível só a administradores |
| RNF07 | Privacidade (LGPD) | Dados pessoais só podem ser coletados com consentimento, e o usuário deve poder excluir a conta e seus dados |
| RNF08 | Privacidade | A identidade de quem posta anonimamente nunca pode aparecer para outros usuários |
| RNF09 | Privacidade | Os metadados (EXIF) das imagens devem ser removidos |
| RNF10 | Acessibilidade | Cores com contraste WCAG AA, textos alternativos nas imagens e suporte a leitor de tela |
| RNF11 | Segurança | Autenticação via Firebase Auth e regras de acesso por tipo de conta no banco |
| RNF12 | Escalabilidade | A arquitetura deve suportar crescimento de cidade para estado sem reescrever o back-end |

## Regras de negócio

| ID | Regra |
| --- | --- |
| RN01 | Só ONGs verificadas podem criar pedidos de doação em dinheiro, itens ou voluntariado. |
| RN02 | Protetores independentes não recebem doações em dinheiro pelo app. |
| RN03 | Doações em dinheiro só podem ir para chave Pix vinculada ao CNPJ da ONG. |
| RN04 | É proibido anunciar venda de animais; anúncios com preço são removidos e a conta é suspensa. |
| RN05 | Todo caso precisa de pelo menos uma foto e uma localização. |
| RN06 | Um caso sem atualização por 7 dias pede confirmação ("Ainda está aqui?"); sem resposta em mais 7 dias, é encerrado como expirado. |
| RN07 | Só um usuário por vez pode estar com "Estou indo" ativo num caso; se não atualizar em 3 horas, a marcação expira. |
| RN08 | Só quem resgatou, o protetor ou a ONG responsável pode marcar o caso como Resgatado, Em tratamento ou Disponível para adoção. |
| RN09 | A adoção só é concluída com o formulário aprovado e o termo aceito pelo adotante. |
| RN10 | Toda ONG precisa prestar contas de cada pedido em até 15 dias após o encerramento. |
| RN11 | ONGs revalidam os documentos uma vez por ano. |
| RN12 | Denúncias de maus-tratos nunca aparecem no mapa público, não exigem login, nome nem CPF, e não podem expor nome, rosto ou endereço exato de suspeitos. |
