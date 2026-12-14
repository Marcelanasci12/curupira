# 🗓️ Roadmap – Curupira

> Última atualização: 12/12/2026 · Fase 0 concluída ✅ · Fase 1 em andamento

Cada fase vira um *milestone* no GitHub, e cada item vira uma *issue*. O script `scripts/criar-issues.sh` cria tudo de uma vez.

---

## 🟣 Fase 0 – Planejamento

- [x] Documento do projeto (visão, requisitos, casos de uso, regras de negócio)
- [x] Buscar a marca "Curupira" no INPI (classe 9 e 42: software e aplicativos)
- [x] Conferir se "Curupira – Proteção Animal" está livre na Play Store, App Store e Instagram
- [x] Identidade visual: logo, paleta de cores (contraste WCAG AA) e tipografia
- [x] Protótipo das telas principais no Figma
- [x] Pesquisa com o público (enquete no grupo de proteção animal)
- [x] Criar projeto no Firebase (Auth, Firestore, Storage)

## 🟢 Fase 1 – MVP

**Meta:** casos reais resolvidos pelo app em Maceió.

- [x] Criar app com Expo e configurar navegação (abas: Mapa, Adoção, Reportar, Ajudar, Perfil)
- [x] Login e cadastro com e-mail — RF01
- [ ] Login com Google — RF01
- [x] Reportar animal: câmera, GPS, situação, urgência — RF02
- [x] Opção de postar anônimo — RF03
- [x] Mapa e lista de casos por distância — RF04
- [x] Filtros de casos (espécie, situação, urgência, status) — RF05
- [x] Botão "Estou indo" com expiração de 3 h — RF06 / RN07
- [ ] Atualizar status do caso com foto — RF07
- [x] "Ainda está aqui?" e expiração de casos — RF08 / RN06
- [x] Comentários nos casos — RF09
- [ ] Notificação de mudança de status para quem reportou — RF10
- [x] Denunciar caso e comentário — RF11
- [x] Denúncia anônima de maus-tratos sem login — RF27
- [x] Protocolo para acompanhar a denúncia — RF28
- [x] Atalho para ligar 190 em flagrante — RF29
- [x] Remover metadados (EXIF) das fotos — RNF09 (a foto é recriada a partir dos pixels ao comprimir)
- [x] Envio offline (salvar caso e enviar quando a internet voltar) — RNF05 (a foto sobe quando o Storage existir)
- [x] Regras de segurança do Firestore (testes em firebase/testes)
- [x] Homenagem à Camila Regina: estrela no mapa e tela Sobre
- [ ] Revisar regras do Storage ao ativar o Storage (ex.: só o autor envia a foto do caso)

## 🔵 Fase 2 – ONGs e adoção

**Meta:** primeiras ONGs verificadas usando os pedidos e prestando contas.

- [ ] Notificação de casos urgentes por raio — RF12
- [ ] Cadastro de protetor independente (CPF + selfie) — RF13
- [ ] Cadastro de ONG com envio de documentos — RF14
- [ ] Validação automática de CNPJ (BrasilAPI) — RF15
- [ ] Painel web do administrador — RF16
- [ ] Perfis de animais para adoção — RF17
- [ ] Formulário de interesse em adoção — RF18
- [ ] Aprovação do adotante e termo de adoção — RF19
- [ ] Pedidos de itens, dinheiro e voluntariado — RF20
- [ ] Denunciar perfis e pedidos — RF11
- [ ] Exibir chave Pix verificada da ONG — RF21
- [ ] Inscrição em vagas de voluntariado — RF22
- [ ] Prestação de contas dos pedidos — RF23
- [ ] Encaminhar denúncias validadas às ONGs da região — RF30
- [ ] PDF da denúncia para levar às autoridades — RF31

## 🟠 Fase 3 – Crescimento

- [ ] Suspensão automática do selo por denúncias — RF24
- [ ] Acompanhamento pós-adoção (30 e 90 dias) — RF25
- [ ] Avaliações entre voluntários e ONGs — RF26
- [ ] Parcerias com clínicas veterinárias
- [ ] Expansão para outras cidades de Alagoas
