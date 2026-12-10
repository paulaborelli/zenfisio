# Como montar o Portal de RH de uma nova empresa

Este portal (ZenFisio) é a base para os portais das outras empresas. As páginas ficam aqui no GitHub, mas **os dados e os scripts ficam no Google**: cada formulário grava numa planilha do Google Sheets por meio de um Apps Script publicado como App da Web. Por isso, copiar o repositório não basta. É preciso copiar também as planilhas.

## 1. Preparar

- [ ] Criar um repositório novo a partir deste (ex.: `paulaborelli/nome-da-empresa`) e ativar o GitHub Pages (Settings › Pages › branch `main`).
- [ ] Criar uma pasta da empresa no Google Drive para as planilhas.

## 2. Copiar as 10 planilhas

Para cada planilha da lista abaixo:

1. Abra a planilha da ZenFisio e vá em **Arquivo › Fazer uma cópia**. O Apps Script vem junto.
2. Na cópia, apague as linhas de dados e mantenha os cabeçalhos.
3. Em **Extensões › Apps Script**, procure no código e-mails ou IDs de planilha da ZenFisio e troque pelos da nova empresa.
4. Clique em **Implantar › Nova implantação › App da Web**, com "Executar como: eu" e "Quem pode acessar: Qualquer pessoa".
5. Copie a URL que termina em `/exec` e troque nos arquivos indicados.

| # | Planilha | Telas que usam | Script atual da ZenFisio (começo da URL) | Arquivos para trocar |
|---|---|---|---|---|
| 1 | Acesso e Solicitações (fazer primeiro) | Login do RH e gestores, férias, folgas, painel e confirmação de solicitações | `AKfycbyzI5Ap…` | `assets/zf-auth.js`, `solicitacoes/`, `solicitacoes/confirmar/`, `painel-solicitacoes/`, e o login de `admissao-admin/`, `avaliacao-lider/`, `entrevistas-admin/`, `feedback/`, `painel-ouvidoria/`, `solicitacao-desligamento/` |
| 2 | Admissão e Checklists | Ficha de admissão, admissão (admin), checklist de contratação, checklist de desligamento | `AKfycbx6jSF6…` | `admissao/`, `admissao-admin/`, `checklist-contratacao/`, `checklist-desligamento-admin/` |
| 3 | Avaliações de experiência | Avaliação do colaborador, avaliação do líder, entrevistas de acompanhamento | `AKfycbyYOEGr…` | `avaliacao-colaborador/`, `avaliacao-lider/`, `entrevistas-admin/` |
| 4 | Desligamento | Solicitação e entrevista de desligamento | `AKfycbzv1yC_…` | `entrevista/`, `solicitacao-desligamento/` |
| 5 | Gestão e Metas | Painel de gestão, perfil da equipe, fechamento de metas | `AKfycbzblEIQ…` | `painel-gestao/`, `dashboard/`, `fechamento-metas/` |
| 6 | Feedback | Registro de feedback (1:1) | `AKfycbydGp7T…` | `feedback/` |
| 7 | Ouvidoria | Formulário da página inicial e painel da ouvidoria | `AKfycbyhtNE9…` | `index.html`, `painel-ouvidoria/` |
| 8 | Análise de ponto | Relatórios de ponto, abonos e feriados | `AKfycbz83lEe…` | `analise-ponto/` |
| 9 | Calendário | Aniversários, admissões e férias | `AKfycbzGKY4j…` | `calendario/` |
| 10 | Aniversariantes do mês (sem script) | Rodapé da página inicial | Planilha `1X0PlIpF…`, aba de GID `786777393` | `index.html` (`SHEET_ID` e `GID`). Publique a aba em Arquivo › Compartilhar › Publicar na Web |

## 3. Adaptar para a empresa

- [ ] Trocar o nome "ZenFisio" (aparece em cerca de 20 arquivos).
- [ ] Trocar o logo (`assets/logo.png`) e o verde da marca (`#4A7C59`) pelas cores da empresa.
- [ ] Reescrever o **Manual de Conduta e Cultura** (`manual/`): o conteúdo é todo da ZenFisio.
- [ ] Revisar as áreas do **Fechamento de Metas** (hoje: Vendas, CS, Marketing e P&D) ou tirar o módulo.
- [ ] Cadastrar RH e gestores na planilha de Acesso e Solicitações.
- [ ] Testar: enviar um teste em cada formulário, conferir se chegou na planilha certa e apagar os testes.

O andamento de cada empresa fica marcado na Central de modelos.
