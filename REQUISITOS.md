# Requisitos do ALIV Hub

> ERP + PDV + Delivery para pizzarias e restaurantes

| | |
|---|---|
| **Versão** | 1.0 |
| **Data** | 19/08/2026 |
| **Responsável** | Lucas Souza |
| **Base** | Protótipo navegável em HTML (50 rotas, 7 modais) e levantamento funcional da operação de uma pizzaria em produção |
| **Protótipo** | https://cosmosouza.github.io/aliv-hub-prototipo/ |
| **Repositório** | https://github.com/CosmoSouza/aliv-hub-prototipo |

Este documento especifica **229 requisitos funcionais**, **70 requisitos não funcionais**, **22 regras de negócio** e os limites de escopo do produto. Cada requisito funcional aponta a tela do protótipo que o originou.

**Prioridade** — `Essencial`: sem isso a operação não roda. `Importante`: a operação roda, mas com retrabalho. `Desejável`: ganho de eficiência ou conforto.

---

## Sumário

1. [Atores e papéis](#1-atores-e-papéis)
2. [Requisitos funcionais](#2-requisitos-funcionais)
   - 2.1 Acesso e permissões (8)
   - 2.2 Shell e navegação (9)
   - 2.3 Central de Pedidos (22)
   - 2.4 Entrega e frota (12)
   - 2.5 PDV e frente de caixa (10)
   - 2.6 Cardápio (27)
   - 2.7 Estoque e produção (38)
   - 2.8 Financeiro (31)
   - 2.9 Fiscal (8)
   - 2.10 Clientes e CRM (7)
   - 2.11 Marketing e relacionamento (19)
   - 2.12 Aplicativos satélites (16)
   - 2.13 Relatórios e auditoria (10)
   - 2.14 Integrações (12)
3. [Requisitos não funcionais](#3-requisitos-não-funcionais)
   - 3.1 Desempenho (6)
   - 3.2 Tempo real (5)
   - 3.3 Disponibilidade (5)
   - 3.4 Segurança (8)
   - 3.5 Privacidade e LGPD (6)
   - 3.6 Usabilidade (7)
   - 3.7 Acessibilidade (5)
   - 3.8 Compatibilidade (5)
   - 3.9 Escalabilidade (5)
   - 3.10 Observabilidade (5)
   - 3.11 Conformidade fiscal (5)
   - 3.12 Manutenibilidade (5)
   - 3.13 Custo (3)
4. [Regras de negócio](#4-regras-de-negócio)
5. [Modelo de dados](#5-modelo-de-dados)
6. [Fora de escopo](#6-fora-de-escopo)

---

## 1. Atores e papéis

| Papel | Responsabilidade |
|---|---|
| **DONO** | Acesso total, incluindo configurações da loja, integrações e exclusões que exigem autorização. |
| **GERENTE** | Opera o dia a dia: pedidos, caixa, estoque, financeiro e equipe. Não recebe manage_settings. |
| **PIZZAIOLO** | Consome o KDS, lança ordens de produção e responde por erros atribuídos na produção. |
| **COZINHA** | Opera o KDS nas etapas de preparo; sem acesso a financeiro. |
| **FORNO** | Etapa final de produção no KDS. |
| **EXPEDITION** | Confere e despacha pedidos; identifica erros antes da saída. |
| **MOTOBOY** | Usa o app do entregador; alimenta status online/offline, rota e entregas. |
| **GARÇOM** | Usa o app de salão: mapa de mesas, comandas e lançamento de pedido na mesa. |
| **VIEWER** | Somente leitura em telas liberadas; não altera nenhum registro. |

As permissões são granulares por chave nomeada e avaliadas por rota e por ação — o cargo define apenas o conjunto padrão.

---

## 2. Requisitos funcionais

### 2.1 Acesso e permissões

#### `RF-ACS-01` — Autenticação por credencial

O sistema deve autenticar o usuário por e-mail ou nome de usuário mais senha, criando uma sessão vinculada ao usuário e à loja ativa.

*Prioridade:* Essencial · *Origem:* `/admin/login`

#### `RF-ACS-02` — Recuperação de senha

O usuário deve conseguir solicitar redefinição de senha por e-mail, com link de uso único e prazo de expiração.

*Prioridade:* Essencial · *Origem:* `/admin/login`

#### `RF-ACS-03` — Papéis de acesso

O sistema deve suportar os cargos DONO, GERENTE, PIZZAIOLO, COZINHA, FORNO, EXPEDITION, MOTOBOY, GARÇOM e VIEWER, cada um com um conjunto padrão de permissões.

*Prioridade:* Essencial · *Origem:* `—`

#### `RF-ACS-04` — Permissões granulares por chave

As permissões devem ser expressas em chaves nomeadas (ex.: manage_settings, manage_inventory_delete) avaliadas por rota e por ação, e não apenas pelo cargo.

**Critérios de aceite**

- Uma chave pode ser concedida ou revogada individualmente sem trocar o cargo do usuário.
- A verificação ocorre também no servidor, não só na interface.

*Prioridade:* Essencial · *Origem:* `—`

#### `RF-ACS-05` — Tela de acesso negado nomeada

Ao acessar uma rota sem permissão, o sistema deve exibir "Acesso Negado" informando a chave exigida, mantendo a sessão ativa.

**Critérios de aceite**

- A sessão não é encerrada.
- A mensagem cita a chave faltante para o usuário pedir liberação.

*Prioridade:* Essencial · *Origem:* `/admin/stores`

#### `RF-ACS-06` — Multi-loja

Um usuário vinculado a mais de uma loja deve conseguir alternar a loja ativa, e todos os dados exibidos passam a refletir a loja selecionada.

*Prioridade:* Essencial · *Origem:* `/admin/stores`

#### `RF-ACS-07` — Vínculo usuário–loja

O cadastro de usuário deve permitir associar cargo, lojas de atuação e o percentual de participação no rateio da taxa de serviço.

*Prioridade:* Importante · *Origem:* `/admin/finance/tips`

#### `RF-ACS-08` — Autorização por senha para ações críticas

Ações destrutivas marcadas como críticas devem exigir a senha de um usuário com a permissão correspondente, registrando quem autorizou.

*Prioridade:* Essencial · *Origem:* `/admin/inventory/visao-geral`

---

### 2.2 Shell e navegação

#### `RF-NAV-01` — Sidebar seccionada

A navegação principal deve agrupar as rotas em Visão Geral, Operação e Ecossistema, com grupos colapsáveis e destaque do item ativo.

*Prioridade:* Essencial · *Origem:* `shell`

#### `RF-NAV-02` — Busca global com Ctrl+K

O sistema deve oferecer uma paleta de comandos acionada por Ctrl+K que busca telas, rotas e módulos e navega para o resultado escolhido.

*Prioridade:* Importante · *Origem:* `shell`

#### `RF-NAV-03` — Toggle Loja Aberta/Fechada

O header deve permitir abrir e fechar a loja; com a loja fechada, os canais de venda param de aceitar novos pedidos.

**Critérios de aceite**

- A mudança é propagada para os canais integrados.
- A ação é gravada na trilha de auditoria com o responsável.

*Prioridade:* Essencial · *Origem:* `shell`

#### `RF-NAV-04` — Toggle Caixa Aberto/Fechado

O header deve refletir e permitir alternar o estado da sessão de caixa, travando o PDV quando não há caixa aberto.

*Prioridade:* Essencial · *Origem:* `shell`

#### `RF-NAV-05` — Tema claro e escuro

O usuário deve poder alternar entre tema escuro (padrão) e claro, com aviso de que o tema claro está em beta.

*Prioridade:* Desejável · *Origem:* `shell`

#### `RF-NAV-06` — Identificação do operador

O header deve exibir permanentemente o nome e o cargo do usuário logado, para rastreio visual de quem está operando a estação.

*Prioridade:* Importante · *Origem:* `shell`

#### `RF-NAV-07` — Abas internas por módulo

Estoque e Financeiro devem apresentar uma barra de abas horizontal própria, além da sidebar, para trocar de tela sem sair do módulo.

*Prioridade:* Importante · *Origem:* `/admin/inventory/*, /admin/finance/*`

#### `RF-NAV-08` — Rotas endereçáveis

Cada tela deve ter URL própria e estável, permitindo abrir, favoritar e compartilhar links diretos.

*Prioridade:* Importante · *Origem:* `shell`

#### `RF-NAV-09` — Confirmação de ações destrutivas

Excluir, cancelar e pausar em cascata devem exigir confirmação explícita descrevendo o efeito antes de executar.

*Prioridade:* Essencial · *Origem:* `transversal`

---

### 2.3 Central de Pedidos

#### `RF-PED-01` — Painel de monitoramento colapsável

A Central de Pedidos deve exibir um painel de indicadores do turno que o operador possa ocultar para ganhar área útil no quadro.

*Prioridade:* Importante · *Origem:* `/admin/orders`

#### `RF-PED-02` — Resumo de vendas por categoria

O painel deve contar os produtos vendidos no turno agrupados por categoria do cardápio.

*Prioridade:* Importante · *Origem:* `/admin/orders`

#### `RF-PED-03` — Origem dos pedidos por canal

O painel deve contar os pedidos do turno por canal de entrada: loja, app próprio, iFood, 99Food e demais marketplaces ativos.

*Prioridade:* Importante · *Origem:* `/admin/orders`

#### `RF-PED-04` — SLAs da operação em tempo real

O painel deve exibir três tempos médios em minutos — cozinha/forno, balcão/espera e tempo na rua — atualizados continuamente.

**Critérios de aceite**

- Cada SLA tem faixa de alerta visual (dentro, atenção, estourado).
- O cálculo considera apenas os pedidos do turno corrente.

*Prioridade:* Essencial · *Origem:* `/admin/orders`

#### `RF-PED-05` — Indicador de conexão em tempo real

A tela deve exibir indicador ON/OFF da conexão em tempo real, timestamp do último heartbeat e a versão do canal de eventos.

*Prioridade:* Essencial · *Origem:* `/admin/orders`

#### `RF-PED-06` — Quadro kanban de pedidos

Os pedidos devem ser organizados em colunas de status: Cozinha, Rotas/Pronto, Despachado e A Finalizar.

*Prioridade:* Essencial · *Origem:* `/admin/orders`

#### `RF-PED-07` — Avanço de status por arraste

O operador deve conseguir arrastar um card entre colunas para mudar o status do pedido, com confirmação visual do novo estado.

**Critérios de aceite**

- A mudança é persistida e propagada em tempo real para as demais estações.
- O responsável pela mudança é gravado.

*Prioridade:* Essencial · *Origem:* `/admin/orders`

#### `RF-PED-08` — Contadores por canal de venda

A tela deve exibir contadores independentes para Delivery, Balcão e Salão, com sub-contadores por estágio (cozinha/entrega, cozinha/retirar).

*Prioridade:* Importante · *Origem:* `/admin/orders`

#### `RF-PED-09` — Ocupação do salão

O bloco Salão deve exibir número de mesas ocupadas sobre o total e a taxa de ocupação em percentual.

*Prioridade:* Importante · *Origem:* `/admin/orders`

#### `RF-PED-10` — Unir Delivery e Balcão

O operador deve poder unir Delivery e Balcão em um único quadro, para lojas que trabalham as duas filas com a mesma equipe.

*Prioridade:* Desejável · *Origem:* `/admin/orders`

#### `RF-PED-11` — Filtro por entregador

A barra de ações deve permitir filtrar o quadro por motoboy.

*Prioridade:* Importante · *Origem:* `/admin/orders`

#### `RF-PED-12` — Busca de pedido

O operador deve localizar um pedido por número, nome do cliente ou telefone.

*Prioridade:* Essencial · *Origem:* `/admin/orders`

#### `RF-PED-13` — Filtro Meus Pedidos

O operador deve poder restringir o quadro aos pedidos lançados pelo próprio usuário logado.

*Prioridade:* Desejável · *Origem:* `/admin/orders`

#### `RF-PED-14` — Modo TV

A tela deve ter um modo de exibição em tela cheia, sem navegação, com tipografia ampliada para painel de parede.

*Prioridade:* Importante · *Origem:* `/admin/orders`

#### `RF-PED-15` — Alerta sonoro de pedido novo

O sistema deve emitir som ao receber pedido novo, com controle de mudo e botão para testar o som na estação.

*Prioridade:* Essencial · *Origem:* `/admin/orders`

#### `RF-PED-16` — Impressão por estação

Cada computador deve poder vincular uma impressora própria e parear dispositivos Bluetooth, de modo que a impressão saia na estação correta.

**Critérios de aceite**

- O vínculo é por estação, não por usuário.
- O vínculo persiste entre sessões no mesmo dispositivo.

*Prioridade:* Essencial · *Origem:* `/admin/orders`

#### `RF-PED-17` — Widget de marketplace em tempo real

A tela deve exibir um widget flutuante do iFood com o contador de pedidos pendentes de aceite e atalho de contato.

*Prioridade:* Importante · *Origem:* `/admin/orders`

#### `RF-PED-18` — Detalhe do pedido

Ao abrir um card, o sistema deve exibir itens, valores, dados de entrega, forma de pagamento, entregador e situação fiscal do pedido.

*Prioridade:* Essencial · *Origem:* `/admin/orders`

#### `RF-PED-19` — Impressão do pedido

O detalhe do pedido deve permitir reimprimir a via de produção e a via do cliente.

*Prioridade:* Essencial · *Origem:* `/admin/orders`

#### `RF-PED-20` — Registro de erro operacional

O detalhe do pedido deve oferecer o formulário "Quem errou?" com colaborador, tipo de erro, onde foi pego, solução, gravidade, insumo afetado e descrição.

**Critérios de aceite**

- O registro alimenta o Ranking de Erros por Colaborador.
- O prejuízo em R$ é calculado a partir do insumo e da solução escolhida.

*Prioridade:* Importante · *Origem:* `/admin/orders`

#### `RF-PED-21` — Lançamento para a equipe

A partir da Central, o gestor deve lançar vale (débito) ou bônus (crédito) para um funcionário, informando valor, meio de pagamento do recibo, origem do dinheiro e motivo.

**Critérios de aceite**

- O lançamento entra na Carteira da Equipe.
- Quando a origem é o caixa físico, gera movimento na sessão de caixa aberta.

*Prioridade:* Essencial · *Origem:* `/admin/orders`

#### `RF-PED-22` — Bloqueio de PDV com caixa fechado

Com o caixa fechado, a ação Novo Pedido deve ser bloqueada com aviso explicando o motivo e atalho direto para abrir o caixa.

**Critérios de aceite**

- Nenhum pedido pode ser salvo sem sessão de caixa aberta.
- O aviso oferece o caminho de correção, não só o erro.

*Prioridade:* Essencial · *Origem:* `/admin/orders`

---

### 2.4 Entrega e frota

#### `RF-ENT-01` — Taxa de entrega por bairro

O sistema deve permitir uma tabela de bairro para taxa, aplicada automaticamente conforme o endereço do cliente.

*Prioridade:* Essencial · *Origem:* `/admin/orders`

#### `RF-ENT-02` — Taxa de entrega por faixa de KM

O sistema deve permitir faixas de distância com taxa própria, calculadas pela distância entre a loja e o endereço.

*Prioridade:* Essencial · *Origem:* `/admin/orders`

#### `RF-ENT-03` — Taxa por raio com anéis concêntricos

O sistema deve permitir desenhar anéis concêntricos sobre o mapa a partir do endereço da loja, com raio configurável por anel.

*Prioridade:* Essencial · *Origem:* `/admin/orders`

#### `RF-ENT-04` — Taxa do cliente e taxa do motoboy separadas

Cada bairro, faixa ou anel deve armazenar dois valores independentes: o cobrado do cliente e o pago ao entregador.

**Critérios de aceite**

- A diferença entre os dois valores compõe a margem de entrega no financeiro.

*Prioridade:* Essencial · *Origem:* `/admin/orders`

#### `RF-ENT-05` — Áreas de exceção por polígono

O sistema deve permitir desenhar polígonos no mapa para bairros de difícil acesso ou áreas fora de cobertura, sobrepondo a regra do anel.

*Prioridade:* Importante · *Origem:* `/admin/orders`

#### `RF-ENT-06` — Frete grátis por valor mínimo

O sistema deve permitir zerar a taxa cobrada do cliente acima de um valor mínimo de pedido, mantendo o pagamento ao entregador.

**Critérios de aceite**

- O valor absorvido pela loja é totalizado no KPI de frete grátis dos repasses.

*Prioridade:* Importante · *Origem:* `/admin/orders`

#### `RF-ENT-07` — Radar da frota em tempo real

O sistema deve exibir um mapa em tela cheia com a posição da loja, dos entregadores e dos destinos das entregas em andamento.

*Prioridade:* Importante · *Origem:* `/admin/orders`

#### `RF-ENT-08` — Filtros do radar

O radar deve filtrar por Cozinha, Pronto, Em rota, Motoboys e Entrega parceira.

*Prioridade:* Importante · *Origem:* `/admin/orders`

#### `RF-ENT-09` — Fila de produção ordenável

O radar deve exibir a coluna Em Preparo com os pedidos arrastáveis, permitindo reordenar a sequência de produção.

*Prioridade:* Importante · *Origem:* `/admin/orders`

#### `RF-ENT-10` — Painel de despacho

O radar deve exibir a fila de despacho, permitindo atribuir pedidos a um entregador antes da saída.

*Prioridade:* Essencial · *Origem:* `/admin/orders`

#### `RF-ENT-11` — Entrega parceira

O sistema deve suportar entrega por logística terceirizada, diferenciando esses pedidos dos entregues por frota própria.

*Prioridade:* Importante · *Origem:* `/admin/orders`

#### `RF-ENT-12` — Busca de pedido no radar

O radar deve localizar um pedido por nome, telefone ou número e centralizar o mapa no destino.

*Prioridade:* Desejável · *Origem:* `/admin/orders`

---

### 2.5 PDV e frente de caixa

#### `RF-PDV-01` — Lançamento de pedido no PDV

O operador deve montar um pedido escolhendo tipo (entrega, retirada ou mesa/comanda), itens, complementos e forma de pagamento.

*Prioridade:* Essencial · *Origem:* `/admin/orders`

#### `RF-PDV-02` — Busca de produto por nome ou código

O PDV deve localizar produtos por nome ou código externo, além da navegação por categoria.

*Prioridade:* Essencial · *Origem:* `/admin/orders`

#### `RF-PDV-03` — Seleção de tamanho e sabores

Para produtos com preço por tamanho, o PDV deve exigir o tamanho e permitir combinar sabores até o limite definido no cadastro do tamanho.

**Critérios de aceite**

- O preço final respeita a regra de precificação por sabor configurada.
- Não é possível exceder o número de sabores do tamanho.

*Prioridade:* Essencial · *Origem:* `/admin/orders`

#### `RF-PDV-04` — Bordas e complementos no item

O PDV deve permitir adicionar borda recheada e complementos ao item, respeitando o escopo (global ou por categoria) e o preço por tamanho.

*Prioridade:* Essencial · *Origem:* `/admin/orders`

#### `RF-PDV-05` — Cálculo do total

O carrinho deve apresentar subtotal dos itens, taxa de entrega, descontos e total, com cada linha visível ao operador.

*Prioridade:* Essencial · *Origem:* `/admin/orders`

#### `RF-PDV-06` — Taxa de entrega automática

Ao informar o endereço, o PDV deve aplicar automaticamente a taxa da regra vigente (bairro, KM ou anel) e permitir sobrescrever com justificativa.

*Prioridade:* Essencial · *Origem:* `/admin/orders`

#### `RF-PDV-07` — Formas de pagamento

O PDV deve oferecer todas as formas de pagamento suportadas, incluindo fiado, cortesia, abatimento e conta funcionário.

*Prioridade:* Essencial · *Origem:* `/admin/orders`

#### `RF-PDV-08` — Vínculo do pedido à sessão de caixa

Todo pedido salvo pelo PDV deve ficar vinculado à sessão de caixa aberta no momento do lançamento.

*Prioridade:* Essencial · *Origem:* `/admin/finance/caixa`

#### `RF-PDV-09` — Pedido em mesa e comanda

O PDV deve permitir lançar em mesa ou comanda, acumulando itens até o fechamento da conta.

*Prioridade:* Essencial · *Origem:* `/waiter/app`

#### `RF-PDV-10` — Taxa de serviço em mesa

Pedidos de mesa devem calcular a taxa de serviço configurada, destacada do valor dos itens e passível de remoção a pedido do cliente.

*Prioridade:* Essencial · *Origem:* `/admin/finance/tips`

---

### 2.6 Cardápio

#### `RF-CAR-01` — Catálogo de produtos

O sistema deve listar os produtos com imagem, nome, categoria, código externo e preço, com carregamento incremental para catálogos grandes.

*Prioridade:* Essencial · *Origem:* `/admin/menu/produtos`

#### `RF-CAR-02` — Preço por tamanho

Um produto deve poder ter preço distinto por tamanho, sinalizado na listagem, em vez de preço único.

*Prioridade:* Essencial · *Origem:* `/admin/menu/produtos`

#### `RF-CAR-03` — Filtros do catálogo

A listagem deve filtrar por busca textual, categoria e status (ativos, pausados, destacados).

*Prioridade:* Importante · *Origem:* `/admin/menu/produtos`

#### `RF-CAR-04` — Visualização em cards ou tabela

O usuário deve alternar entre visualização em cards e em tabela, com a preferência mantida na sessão.

*Prioridade:* Desejável · *Origem:* `/admin/menu/produtos`

#### `RF-CAR-05` — Trava de edição

Listas críticas devem abrir em modo somente-leitura, exigindo a ação explícita "Habilitar edição" para liberar alterações.

**Critérios de aceite**

- Sem habilitar a edição, nenhum campo é editável.
- A trava volta ao estado bloqueado ao recarregar a tela.

*Prioridade:* Essencial · *Origem:* `/admin/menu/produtos`

#### `RF-CAR-06` — Edição inline

Com a edição habilitada, o usuário deve alterar preço e nome diretamente na linha da listagem, sem abrir formulário.

*Prioridade:* Importante · *Origem:* `/admin/menu/produtos`

#### `RF-CAR-07` — Edição em massa

O usuário deve selecionar várias linhas e aplicar a mesma alteração a todas (preço, status, categoria).

*Prioridade:* Importante · *Origem:* `/admin/menu/*`

#### `RF-CAR-08` — Importação de cardápio

O sistema deve importar produtos em lote a partir de planilha, reportando linhas aceitas e rejeitadas com o motivo.

*Prioridade:* Importante · *Origem:* `/admin/menu/produtos`

#### `RF-CAR-09` — Exportação de cardápio

O sistema deve exportar o catálogo em planilha, preservando os códigos externos.

*Prioridade:* Importante · *Origem:* `/admin/menu/produtos`

#### `RF-CAR-10` — Impressão do cardápio

O sistema deve gerar um PDF do cardápio pronto para impressão, com preços por tamanho.

*Prioridade:* Desejável · *Origem:* `/admin/menu/produtos`

#### `RF-CAR-11` — Pausar em vez de excluir

Produtos, combos, bordas, complementos, tamanhos e insumos devem ter alternância de pausa que os remove das telas de venda sem apagar o histórico.

**Critérios de aceite**

- O item pausado some dos canais de venda.
- Pedidos históricos continuam exibindo o item corretamente.

*Prioridade:* Essencial · *Origem:* `/admin/menu/*`

#### `RF-CAR-12` — Destaque de produto

O usuário deve marcar produtos como destacados para priorizá-los nos canais de venda.

*Prioridade:* Desejável · *Origem:* `/admin/menu/produtos`

#### `RF-CAR-13` — Duplicação de item

O usuário deve duplicar um produto ou combo para acelerar o cadastro de variações.

*Prioridade:* Desejável · *Origem:* `/admin/menu/*`

#### `RF-CAR-14` — Ordenação manual

O usuário deve reordenar produtos e categorias por arraste, definindo a ordem de exibição nos canais.

*Prioridade:* Importante · *Origem:* `/admin/menu/produtos`

#### `RF-CAR-15` — Código externo

Cada produto deve ter um campo de código externo para conciliação com marketplaces e PDV legado.

*Prioridade:* Essencial · *Origem:* `/admin/menu/produtos`

#### `RF-CAR-16` — Combos e variações

O sistema deve permitir montar combos com conteúdo definido e preço fixo, ativáveis e destacáveis por canal.

*Prioridade:* Essencial · *Origem:* `/admin/menu/combos`

#### `RF-CAR-17` — Categorias com NCM

Cada categoria deve armazenar o NCM fiscal usado na emissão da nota dos produtos que pertencem a ela.

*Prioridade:* Essencial · *Origem:* `/admin/menu/categorias`

#### `RF-CAR-18` — Categoria com setor KDS

Cada categoria deve apontar para o setor de produção que receberá seus itens no monitor de cozinha.

*Prioridade:* Essencial · *Origem:* `/admin/menu/categorias`

#### `RF-CAR-19` — Canais de venda por categoria

Cada categoria deve definir em quais canais seus produtos aparecem: PDV, delivery, garçom e marketplaces.

*Prioridade:* Essencial · *Origem:* `/admin/menu/categorias`

#### `RF-CAR-20` — Bordas recheadas

O sistema deve cadastrar bordas com preço por tamanho e escopo global ou restrito a uma categoria.

*Prioridade:* Essencial · *Origem:* `/admin/menu/bordas`

#### `RF-CAR-21` — Complementos

O sistema deve cadastrar complementos com preço por tamanho e escopo global ou por categoria, incluindo opções sem custo.

*Prioridade:* Essencial · *Origem:* `/admin/menu/adicionais`

#### `RF-CAR-22` — Bases de produção

O sistema deve cadastrar bases (massas) ligando cada tamanho ao conjunto de insumos consumidos, criando a ponte entre cardápio e estoque.

**Critérios de aceite**

- Uma venda com determinado tamanho baixa exatamente os insumos da base daquele tamanho.

*Prioridade:* Essencial · *Origem:* `/admin/menu/bases`

#### `RF-CAR-23` — Tamanhos com fatias e sabores

Cada tamanho deve registrar número de fatias/porção e quantos sabores comporta.

*Prioridade:* Essencial · *Origem:* `/admin/menu/tamanhos`

#### `RF-CAR-24` — Fator do tamanho

Cada tamanho deve ter um fator multiplicador aplicado a preço e a consumo de insumo, evitando cadastro repetido por tamanho.

*Prioridade:* Essencial · *Origem:* `/admin/menu/tamanhos`

#### `RF-CAR-25` — Setores KDS com etapas

O sistema deve permitir criar setores de produção com etapas em sequência (ex.: massa, montagem, finalização).

*Prioridade:* Essencial · *Origem:* `/admin/menu/setores`

#### `RF-CAR-26` — Vínculo de categorias ao setor

O usuário deve vincular e desvincular categorias de cada setor de produção.

*Prioridade:* Essencial · *Origem:* `/admin/menu/setores`

#### `RF-CAR-27` — Alerta de categoria sem setor

O sistema deve listar as categorias sem setor definido, cujos itens não apareceriam em nenhum monitor de cozinha.

*Prioridade:* Importante · *Origem:* `/admin/menu/setores`

---

### 2.7 Estoque e produção

#### `RF-EST-01` — Cadastro de insumos

O sistema deve manter insumos com categoria, unidade, saldo, estoque mínimo, custo médio e depósito padrão.

*Prioridade:* Essencial · *Origem:* `/admin/inventory/visao-geral`

#### `RF-EST-02` — Busca de insumo

O usuário deve localizar insumos por nome ou código, com filtros por categoria e depósito.

*Prioridade:* Essencial · *Origem:* `/admin/inventory/visao-geral`

#### `RF-EST-03` — Alerta de estoque mínimo

O sistema deve destacar os insumos com saldo abaixo do mínimo e permitir enviá-los em lote para um pedido de compra.

*Prioridade:* Essencial · *Origem:* `/admin/inventory/visao-geral`

#### `RF-EST-04` — Alerta de saldo negativo

O sistema deve sinalizar insumos e receitas com saldo negativo, indicando consumo sem entrada ou sem produção lançada.

*Prioridade:* Essencial · *Origem:* `/admin/inventory/visao-geral`

#### `RF-EST-05` — Pausa de insumo em cascata

Ao pausar um insumo, o sistema deve pausar também os produtos que o utilizam, avisando quais serão afetados antes de confirmar.

**Critérios de aceite**

- A interface lista os produtos impactados antes da confirmação.
- Reativar o insumo não reativa automaticamente os produtos pausados manualmente antes.

*Prioridade:* Essencial · *Origem:* `/admin/inventory/visao-geral`

#### `RF-EST-06` — Exclusão de insumo com autorização

A exclusão de insumo deve exigir autorização por senha de usuário com permissão específica, por apagar histórico de movimentações.

*Prioridade:* Essencial · *Origem:* `/admin/inventory/visao-geral`

#### `RF-EST-07` — Histórico de preços do insumo

O sistema deve manter o histórico de custo de cada insumo por entrada, permitindo acompanhar variação de preço do fornecedor.

*Prioridade:* Importante · *Origem:* `/admin/inventory/visao-geral`

#### `RF-EST-08` — Impressão de etiqueta de validade

O sistema deve imprimir etiqueta de validade para o insumo, com lote e data.

*Prioridade:* Importante · *Origem:* `/admin/inventory/visao-geral`

#### `RF-EST-09` — Lista de contagem impressa

O sistema deve gerar uma lista de insumos em PDF para contagem manual no estoque.

*Prioridade:* Desejável · *Origem:* `/admin/inventory/visao-geral`

#### `RF-EST-10` — Conferência digital por depósito

O sistema deve abrir uma sessão de conferência por depósito, registrando o responsável e o horário de início.

*Prioridade:* Essencial · *Origem:* `/admin/inventory/conferencia`

#### `RF-EST-11` — Lançamento de contagem

Durante a conferência, o usuário deve informar a quantidade contada por insumo, com filtro por produto e categoria e ação de zerar.

**Critérios de aceite**

- O campo aceita valor negativo para retirada.
- A diferença entre contado e sistema é exibida em tempo real.

*Prioridade:* Essencial · *Origem:* `/admin/inventory/conferencia`

#### `RF-EST-12` — Encerramento da conferência

O usuário deve poder cancelar a conferência sem efeito, ou finalizá-la gerando os acertos de contagem correspondentes.

*Prioridade:* Essencial · *Origem:* `/admin/inventory/conferencia`

#### `RF-EST-13` — Histórico de conferências

O sistema deve manter o histórico das conferências com responsável, data, depósito e divergências apuradas.

*Prioridade:* Importante · *Origem:* `/admin/inventory/conferencia`

#### `RF-EST-14` — Movimentação manual de estoque

O usuário deve lançar movimentações informando ingrediente, quantidade, unidade, depósito, tipo e motivo.

*Prioridade:* Essencial · *Origem:* `/admin/inventory/entradas-saidas`

#### `RF-EST-15` — Tipos de movimentação

O sistema deve suportar os tipos Entrada, Saída, Perda e Balanço, cada um com efeito próprio sobre o saldo.

*Prioridade:* Essencial · *Origem:* `/admin/inventory/entradas-saidas`

#### `RF-EST-16` — Baixa automática por pedido

A conclusão de um pedido deve baixar automaticamente os insumos conforme a ficha técnica e a base do tamanho vendido.

**Critérios de aceite**

- O movimento gerado guarda o número do pedido de origem.
- Cancelamento de pedido produzido não estorna automaticamente; gera perda por cortesia/cancelamento.

*Prioridade:* Essencial · *Origem:* `/admin/inventory/entradas-saidas`

#### `RF-EST-17` — Histórico de movimentações

O sistema deve listar as movimentações com data, item, pedido de origem, tipo, quantidade, depósito e motivo.

*Prioridade:* Essencial · *Origem:* `/admin/inventory/entradas-saidas`

#### `RF-EST-18` — Controle de perdas por natureza

As perdas devem ser classificadas em desperdício, acerto de contagem e cortesia/cancelamento, com totalizador em R$ e em número de movimentos.

*Prioridade:* Essencial · *Origem:* `/admin/inventory/perdas`

#### `RF-EST-19` — Responsável pela perda

Todo lançamento de perda deve gravar o responsável, exibido na listagem.

*Prioridade:* Essencial · *Origem:* `/admin/inventory/perdas`

#### `RF-EST-20` — Filtro de perda e sobra

O relatório de perdas deve separar saídas (perda) de entradas (sobra) e filtrar por período e busca textual.

*Prioridade:* Importante · *Origem:* `/admin/inventory/perdas`

#### `RF-EST-21` — Unificação de lançamentos de perda

O usuário deve unificar vários lançamentos de perda em um único registro consolidado.

*Prioridade:* Desejável · *Origem:* `/admin/inventory/perdas`

#### `RF-EST-22` — Fichas técnicas

O sistema deve cadastrar receitas que transformam insumos em sub-produtos, com rendimento e lista de itens.

*Prioridade:* Essencial · *Origem:* `/admin/inventory/fichas-producao`

#### `RF-EST-23` — Saldo de sub-produto

Cada receita deve ter saldo próprio, que pode ficar negativo quando há consumo sem produção lançada.

*Prioridade:* Essencial · *Origem:* `/admin/inventory/fichas-producao`

#### `RF-EST-24` — Ordens de produção

O usuário deve abrir ordens de produção de receitas, com quantidade, responsável e data.

*Prioridade:* Essencial · *Origem:* `/admin/inventory/ordens-producao`

#### `RF-EST-25` — Execução de ordem de produção

Executar uma ordem deve baixar os insumos da ficha e creditar o sub-produto produzido.

**Critérios de aceite**

- Ordens pendentes não afetam o saldo.
- Ordens canceladas não geram movimento.

*Prioridade:* Essencial · *Origem:* `/admin/inventory/ordens-producao`

#### `RF-EST-26` — Cadastro de fornecedores

O sistema deve manter fornecedores com razão social, CNPJ, inscrição estadual e contato do vendedor.

*Prioridade:* Essencial · *Origem:* `/admin/inventory/fornecedores`

#### `RF-EST-27` — Pedidos de compra

O usuário deve criar pedidos de compra por fornecedor, com itens, valores e status pendente, concluído ou cancelado.

*Prioridade:* Essencial · *Origem:* `/admin/inventory/pedidos-de-compra`

#### `RF-EST-28` — Modos de visualização do pedido de compra

Os pedidos de compra devem ter visualização em lista e em modo visual por card.

*Prioridade:* Desejável · *Origem:* `/admin/inventory/pedidos-de-compra`

#### `RF-EST-29` — Captura automática de NF-e na SEFAZ

O sistema deve consultar a SEFAZ periodicamente e capturar as NF-e emitidas contra o CNPJ da loja.

**Critérios de aceite**

- As notas capturadas aparecem sem intervenção manual.
- Notas já importadas não são duplicadas.

*Prioridade:* Essencial · *Origem:* `/admin/inventory/notas-fiscais`

#### `RF-EST-30` — Conferência de nota fiscal

O usuário deve casar os itens da NF com os insumos do estoque, definindo conversão de unidade e quantidade antes de dar entrada.

*Prioridade:* Essencial · *Origem:* `/admin/inventory/notas-fiscais`

#### `RF-EST-31` — Importação de XML

O sistema deve importar NF-e por upload de arquivo XML, para notas não capturadas automaticamente.

*Prioridade:* Essencial · *Origem:* `/admin/inventory/notas-fiscais`

#### `RF-EST-32` — Conta a pagar gerada pela nota

A conferência de uma nota deve gerar automaticamente a conta a pagar correspondente, identificando fornecedor, número da NF e pedido de compra.

*Prioridade:* Essencial · *Origem:* `/admin/inventory/notas-fiscais`

#### `RF-EST-33` — Relatório de consumo e CMV

O sistema deve apurar por insumo a quantidade em estoque, a quantidade em saída, a produção e o custo de mercadoria vendida.

*Prioridade:* Essencial · *Origem:* `/admin/inventory/consumo`

#### `RF-EST-34` — Modos de cálculo do consumo

O relatório deve alternar entre saldo líquido, entradas totais, saídas por ficha técnica, perdas (todas ou por natureza) e apenas estornos.

*Prioridade:* Importante · *Origem:* `/admin/inventory/consumo`

#### `RF-EST-35` — Previsão de compras por IA

O sistema deve analisar o histórico de consumo e o saldo atual e sugerir quantidades de compra para cobrir um número informado de dias.

**Critérios de aceite**

- O usuário informa período de análise e dias de cobertura.
- A sugestão exibe consumo médio diário, saldo e quantidade a comprar.

*Prioridade:* Importante · *Origem:* `/admin/inventory/previsao-ia`

#### `RF-EST-36` — Múltiplos depósitos

O sistema deve suportar vários depósitos por loja, com saldo e valor apurados por depósito.

*Prioridade:* Essencial · *Origem:* `/admin/inventory/depositos`

#### `RF-EST-37` — Transferência entre depósitos

O usuário deve transferir itens entre depósitos individualmente ou em massa, com registro do responsável.

*Prioridade:* Importante · *Origem:* `/admin/inventory/depositos`

#### `RF-EST-38` — Controle de lote e validade

O sistema deve registrar lotes com data de validade e quantidade, sinalizando os próximos do vencimento.

*Prioridade:* Essencial · *Origem:* `/admin/inventory/validade`

---

### 2.8 Financeiro

#### `RF-FIN-01` — Abertura de caixa

O sistema deve abrir sessão de caixa com responsável e troco inicial, sugerindo o troco reservado no último fechamento.

*Prioridade:* Essencial · *Origem:* `/admin/finance/caixa`

#### `RF-FIN-02` — Sangria e suprimento

O operador deve registrar retiradas (sangria) e aportes (suprimento) na sessão de caixa, com valor, motivo e destino.

*Prioridade:* Essencial · *Origem:* `/admin/finance/caixa`

#### `RF-FIN-03` — Fechamento de caixa

O fechamento deve comparar o total informado com o total do sistema, registrar a diferença e reservar o troco para a próxima abertura.

**Critérios de aceite**

- A divergência é exibida e gravada, não silenciada.
- O troco reservado aparece como sugestão na abertura seguinte.

*Prioridade:* Essencial · *Origem:* `/admin/finance/caixa`

#### `RF-FIN-04` — Resumo por forma de pagamento

A sessão de caixa deve totalizar as vendas por forma de pagamento no turno.

*Prioridade:* Essencial · *Origem:* `/admin/finance/caixa`

#### `RF-FIN-05` — Contas a pagar

O sistema deve manter contas a pagar com vencimento, descrição, categoria, fornecedor, conta bancária, valor e status.

*Prioridade:* Essencial · *Origem:* `/admin/finance/contas`

#### `RF-FIN-06` — Atalhos de vencimento

As contas devem ter atalhos para as que vencem hoje e para as atrasadas, com totalizadores.

*Prioridade:* Importante · *Origem:* `/admin/finance/contas`

#### `RF-FIN-07` — Parcelamento

Uma conta deve poder ser parcelada, gerando lançamentos identificados com o número da parcela sobre o total.

*Prioridade:* Essencial · *Origem:* `/admin/finance/contas`

#### `RF-FIN-08` — Categorias de despesa

O sistema deve classificar despesas em categorias como CMV, compras, delivery, despesas fixas e operacionais, estrutura, folha, impostos, investimentos, manutenção e marketing.

*Prioridade:* Essencial · *Origem:* `/admin/finance/contas`

#### `RF-FIN-09` — Contas bancárias

O sistema deve cadastrar contas bancárias e carteiras digitais e vincular cada lançamento a uma delas.

*Prioridade:* Essencial · *Origem:* `/admin/finance/contas`

#### `RF-FIN-10` — Baixa de conta a pagar

O usuário deve dar baixa em uma conta informando data e conta de saída, alterando o status para paga.

*Prioridade:* Essencial · *Origem:* `/admin/finance/contas`

#### `RF-FIN-11` — Contas a receber

O sistema deve manter contas a receber com vencimento, descrição, categoria, valor e status pendente, recebida ou atrasada.

*Prioridade:* Essencial · *Origem:* `/admin/finance/receber`

#### `RF-FIN-12` — Carteira da equipe

O sistema deve manter extrato de crédito e débito por funcionário, com saldo consolidado e situação (devendo, a receber, zerado).

*Prioridade:* Essencial · *Origem:* `/admin/finance/equipe`

#### `RF-FIN-13` — Filtros da carteira

A carteira deve filtrar por cargo, por tipo de movimento (entradas e saídas) e por funcionário.

*Prioridade:* Importante · *Origem:* `/admin/finance/equipe`

#### `RF-FIN-14` — Consumo interno do funcionário

Pedidos pagos como conta funcionário devem debitar automaticamente a carteira do colaborador, com link para o pedido de origem.

*Prioridade:* Essencial · *Origem:* `/admin/finance/equipe`

#### `RF-FIN-15` — Pool da taxa de serviço

O sistema deve acumular a taxa de serviço dos pedidos de mesa em um pool pendente, exibindo valor e número de pedidos.

**Critérios de aceite**

- Somente pedidos de mesa entram no pool; delivery e marketplaces não.

*Prioridade:* Essencial · *Origem:* `/admin/finance/tips`

#### `RF-FIN-16` — Rateio da taxa de serviço

O gestor deve distribuir o pool entre os funcionários elegíveis conforme o percentual configurado no cadastro de cada um.

*Prioridade:* Essencial · *Origem:* `/admin/finance/tips`

#### `RF-FIN-17` — Histórico de rateios

O sistema deve manter o histórico de distribuições com data, número de pedidos, valor do pool e responsável.

*Prioridade:* Importante · *Origem:* `/admin/finance/tips`

#### `RF-FIN-18` — Turno de entregador

O sistema deve abrir e fechar turnos de motoboy, acompanhando status online/offline, entregas pendentes e valor estimado a pagar.

*Prioridade:* Essencial · *Origem:* `/admin/finance/motoboys`

#### `RF-FIN-19` — Acerto de turno

O fechamento do turno deve consolidar as entregas do período e lançar o valor devido na carteira do entregador.

*Prioridade:* Essencial · *Origem:* `/admin/finance/motoboys`

#### `RF-FIN-20` — Diárias múltiplas

O sistema deve suportar mais de um turno por entregador no mesmo dia, com acerto independente.

*Prioridade:* Importante · *Origem:* `/admin/finance/motoboys`

#### `RF-FIN-21` — Relatório de entregadores

O sistema deve consolidar por entregador os dias trabalhados, entregas, registros financeiros e a soma das taxas no período.

*Prioridade:* Essencial · *Origem:* `/admin/finance/entregadores`

#### `RF-FIN-22` — Base de data configurável

O relatório de entregadores deve permitir apurar pela data do pedido ou pela data da entrega.

*Prioridade:* Importante · *Origem:* `/admin/finance/entregadores`

#### `RF-FIN-23` — Exportação para planilha

Relatórios financeiros devem exportar em Excel preservando os filtros aplicados.

*Prioridade:* Importante · *Origem:* `/admin/finance/entregadores`

#### `RF-FIN-24` — Auditoria de pedidos

O sistema deve cruzar pedido, status, situação fiscal, entregador, forma de pagamento e valor em uma única listagem filtrável.

*Prioridade:* Essencial · *Origem:* `/admin/finance/auditoria`

#### `RF-FIN-25` — Histórico de caixas

O sistema deve listar os fechamentos anteriores com data, responsável, total informado, total do sistema e status.

*Prioridade:* Essencial · *Origem:* `/admin/finance/historico`

#### `RF-FIN-26` — Trocas de turno

O sistema deve registrar transferências de responsabilidade do caixa entre operadores, com saldo transferido.

*Prioridade:* Importante · *Origem:* `/admin/finance/historico`

#### `RF-FIN-27` — Previsão de repasses

O sistema deve calcular o repasse previsto de cada marketplace a partir da venda dos produtos, descontos, comissão e frete repassado.

*Prioridade:* Essencial · *Origem:* `/admin/finance/repasses`

#### `RF-FIN-28` — Memória de cálculo exposta

O cálculo do repasse deve exibir cada linha da conta, e não apenas o total.

**Critérios de aceite**

- Venda, desconto bancado pela loja, base de comissão, comissão, frete repassado e repasse previsto aparecem como linhas separadas.

*Prioridade:* Essencial · *Origem:* `/admin/finance/repasses`

#### `RF-FIN-29` — Comissão configurável por plataforma

O percentual de comissão deve ser configurável por marketplace, conforme o contrato vigente da loja.

*Prioridade:* Essencial · *Origem:* `/admin/finance/repasses`

#### `RF-FIN-30` — Separação de desconto subsidiado

O sistema deve distinguir o desconto bancado pela loja do subsidiado pela plataforma, pois apenas o primeiro reduz a base de comissão.

*Prioridade:* Essencial · *Origem:* `/admin/finance/repasses`

#### `RF-FIN-31` — KPI de frete grátis absorvido

O sistema deve totalizar quanto de frete grátis saiu do bolso da loja no período.

*Prioridade:* Importante · *Origem:* `/admin/finance/repasses`

---

### 2.9 Fiscal

#### `RF-FIS-01` — Emissão de NFC-e

O sistema deve emitir NFC-e para os pedidos, registrando fase, número da nota, cliente, pagamento, valor e status.

*Prioridade:* Essencial · *Origem:* `/admin/nfes`

#### `RF-FIS-02` — Emissão sob demanda

O usuário deve emitir a nota de um pedido específico a qualquer momento a partir da central fiscal ou do detalhe do pedido.

*Prioridade:* Essencial · *Origem:* `/admin/nfes`

#### `RF-FIS-03` — Emissão via agente local

O sistema deve suportar emissão por um agente instalado na loja, para operar com o certificado local e em contingência.

*Prioridade:* Essencial · *Origem:* `/admin/nfes`

#### `RF-FIS-04` — DANFE em PDF

O sistema deve gerar e exibir o DANFE em PDF das notas autorizadas, com opção de impressão.

*Prioridade:* Essencial · *Origem:* `/admin/nfes`

#### `RF-FIS-05` — Cancelamento de nota

O usuário deve cancelar uma nota autorizada dentro do prazo legal, informando a justificativa exigida pela SEFAZ.

*Prioridade:* Essencial · *Origem:* `/admin/nfes`

#### `RF-FIS-06` — Download de XML em lote

O sistema deve exportar os XMLs das notas de um período em um único arquivo compactado, para envio à contabilidade.

*Prioridade:* Essencial · *Origem:* `/admin/nfes`

#### `RF-FIS-07` — Tratamento de rejeição

Notas rejeitadas devem exibir o código e a descrição do erro da SEFAZ, permitindo corrigir e reenviar.

*Prioridade:* Essencial · *Origem:* `/admin/nfes`

#### `RF-FIS-08` — Filtros por situação fiscal

A central deve filtrar por emitidas, não emitidas/pendentes, com erro/rejeitadas e canceladas.

*Prioridade:* Importante · *Origem:* `/admin/nfes`

---

### 2.10 Clientes e CRM

#### `RF-CLI-01` — Base de clientes

O sistema deve manter clientes com nome, telefone, endereços, histórico de pedidos, ticket médio e data do último pedido.

*Prioridade:* Essencial · *Origem:* `/admin/customers`

#### `RF-CLI-02` — Segmentação RFM automática

O sistema deve classificar automaticamente os clientes em Campeões, Leais, Promissores, Em Risco, Novatos e Hibernando, sem configuração do lojista.

**Critérios de aceite**

- A classificação é recalculada periodicamente a partir de recência, frequência e valor.
- O lojista não precisa definir faixas para obter os segmentos.

*Prioridade:* Essencial · *Origem:* `/admin/customers`

#### `RF-CLI-03` — Segmento de clientes com débito

O sistema deve destacar os clientes com saldo de fiado em aberto em um segmento próprio.

*Prioridade:* Essencial · *Origem:* `/admin/customers`

#### `RF-CLI-04` — Controle de fiado

O saldo de fiado do cliente deve ser integrado ao financeiro, refletindo em contas a receber e bloqueando ou alertando novos fiados conforme regra.

*Prioridade:* Essencial · *Origem:* `/admin/customers`

#### `RF-CLI-05` — Importação de base

O sistema deve importar clientes em lote a partir de arquivo, deduplicando por telefone.

*Prioridade:* Importante · *Origem:* `/admin/customers`

#### `RF-CLI-06` — Cadastro manual de cliente

O operador deve cadastrar e editar clientes e seus endereços diretamente, inclusive durante o lançamento de um pedido.

*Prioridade:* Essencial · *Origem:* `/admin/customers`

#### `RF-CLI-07` — Atalho para conversa

A partir do cliente, o operador deve abrir a conversa de WhatsApp correspondente.

*Prioridade:* Desejável · *Origem:* `/admin/customers`

---

### 2.11 Marketing e relacionamento

#### `RF-MKT-01` — Promoções com vigência

O sistema deve criar promoções com preço fixo e janela de vigência com data de início e fim.

*Prioridade:* Essencial · *Origem:* `/admin/promotions`

#### `RF-MKT-02` — Programa de fidelidade

O sistema deve acumular pontos por valor gasto e permitir resgate segundo regra configurável.

*Prioridade:* Importante · *Origem:* `/admin/promotions`

#### `RF-MKT-03` — Cupons de desconto

O sistema deve criar cupons com código, tipo de desconto, limite de uso e status.

*Prioridade:* Essencial · *Origem:* `/admin/promotions`

#### `RF-MKT-04` — Cashback

O sistema deve gerar cashback por percentual sobre o pedido, controlando saldo gerado, usado e em circulação.

*Prioridade:* Importante · *Origem:* `/admin/promotions`

#### `RF-MKT-05` — Campanhas de push segmentadas

O sistema deve enviar notificações push segmentadas para os clientes com o app instalado.

*Prioridade:* Importante · *Origem:* `/admin/campaigns`

#### `RF-MKT-06` — Automações de campanha

O usuário deve criar automações que disparam sozinhas quando o cliente entra em um segmento.

*Prioridade:* Importante · *Origem:* `/admin/campaigns`

#### `RF-MKT-07` — Métricas de campanha

Cada campanha deve reportar envios, aberturas, pedidos gerados e receita atribuída.

*Prioridade:* Importante · *Origem:* `/admin/campaigns`

#### `RF-MKT-08` — Respostas de avaliação por IA

O sistema deve gerar três sugestões de resposta a partir do texto da avaliação do cliente.

*Prioridade:* Desejável · *Origem:* `/admin/review-replies`

#### `RF-MKT-09` — Limite por plataforma de avaliação

A geração deve respeitar o limite de caracteres da plataforma de destino (Google Business ou iFood) e exibir a contagem.

*Prioridade:* Desejável · *Origem:* `/admin/review-replies`

#### `RF-MKT-10` — Chave de IA do próprio lojista (BYOK)

As funções de IA devem usar a chave de API configurada pelo lojista, deixando o custo variável fora da assinatura.

**Critérios de aceite**

- A chave é armazenada cifrada e nunca exibida após o cadastro.
- Sem chave configurada, a função é desabilitada com aviso claro.

*Prioridade:* Importante · *Origem:* `/admin/review-replies`

#### `RF-MKT-11` — Automação de aniversariantes

O módulo de CRM deve enviar cupom automático aos clientes aniversariantes do mês.

*Prioridade:* Importante · *Origem:* `/admin/crm`

#### `RF-MKT-12` — Automação de recuperação (churn)

O módulo de CRM deve identificar clientes sem pedido há um número configurável de dias e enviar mensagem de recuperação com cupom.

*Prioridade:* Importante · *Origem:* `/admin/crm`

#### `RF-MKT-13` — Campanha por bairro

O módulo de CRM deve segmentar campanhas por bairro, com frete grátis ou promoção específica.

*Prioridade:* Desejável · *Origem:* `/admin/crm`

#### `RF-MKT-14` — ROI das campanhas de CRM

O módulo deve medir quantos clientes pediram após a mensagem e o faturamento gerado por campanha.

*Prioridade:* Importante · *Origem:* `/admin/crm`

#### `RF-MKT-15` — Escolha do provedor de WhatsApp

O lojista deve escolher entre WhatsApp oficial (Meta Cloud API) e Evolution API, com aviso explícito do risco de bloqueio na opção não oficial.

*Prioridade:* Essencial · *Origem:* `/admin/crm`

#### `RF-MKT-16` — Inbox de WhatsApp

O sistema deve oferecer uma caixa de entrada de conversas dentro do admin, com lista, busca e envio de mensagens.

*Prioridade:* Importante · *Origem:* `/admin/chat`

#### `RF-MKT-17` — Mensagens automáticas do ciclo do pedido

O sistema deve enviar mensagens automáticas nos marcos do pedido (confirmado, em rota, concluído), com variáveis do cliente e do pedido.

*Prioridade:* Essencial · *Origem:* `/admin/chat`

#### `RF-MKT-18` — Identificação da loja na conversa

Em operações multi-loja, cada conversa deve indicar a loja de origem.

*Prioridade:* Importante · *Origem:* `/admin/chat`

#### `RF-MKT-19` — Disparo em massa

O sistema deve permitir disparo em massa para um segmento, respeitando as regras do provedor escolhido.

*Prioridade:* Desejável · *Origem:* `/admin/chat`

---

### 2.12 Aplicativos satélites

#### `RF-APP-01` — Seleção de setor no KDS

Ao abrir o monitor de cozinha, o operador deve escolher o local e o setor de produção daquela tela.

*Prioridade:* Essencial · *Origem:* `/kds`

#### `RF-APP-02` — Etapas em sequência no KDS

O monitor deve exibir os tickets distribuídos nas etapas configuradas do setor, na ordem definida.

*Prioridade:* Essencial · *Origem:* `/kds`

#### `RF-APP-03` — Conclusão de etapa

O operador deve concluir a etapa de um ticket, movendo-o para a etapa seguinte e atualizando o status do pedido.

*Prioridade:* Essencial · *Origem:* `/kds`

#### `RF-APP-04` — Destaque de ticket atrasado

O KDS deve destacar visualmente os tickets que ultrapassaram o tempo alvo da etapa.

*Prioridade:* Essencial · *Origem:* `/kds`

#### `RF-APP-05` — Tela dedicada

O KDS deve abrir em janela própria, adequada a monitores fixos na cozinha, sem a navegação do admin.

*Prioridade:* Essencial · *Origem:* `/kds`

#### `RF-APP-06` — Mapa do salão

O app do garçom deve exibir todas as mesas com status livre ou ocupada e o valor em aberto de cada comanda.

*Prioridade:* Essencial · *Origem:* `/waiter/app`

#### `RF-APP-07` — Filtros do salão

O app do garçom deve filtrar as mesas por todas, livres ou ocupadas.

*Prioridade:* Importante · *Origem:* `/waiter/app`

#### `RF-APP-08` — Atualização em tempo real do salão

O mapa do salão deve refletir em tempo real as mudanças feitas por outros operadores, com indicador de conexão.

*Prioridade:* Essencial · *Origem:* `/waiter/app`

#### `RF-APP-09` — Lançamento na mesa

O garçom deve lançar itens diretamente na mesa ou comanda a partir do mapa do salão.

*Prioridade:* Essencial · *Origem:* `/waiter/app`

#### `RF-APP-10` — Extrato do funcionário

O funcionário deve consultar seu saldo oficial, entradas e saídas do período, com detalhamento linha a linha.

*Prioridade:* Importante · *Origem:* `/employee/app`

#### `RF-APP-11` — Link do lançamento para o pedido

Movimentos originados de consumo devem apresentar link para o pedido correspondente.

*Prioridade:* Desejável · *Origem:* `/employee/app`

#### `RF-APP-12` — Registro de ponto

O funcionário deve registrar entrada e saída pelo app, com histórico de marcações e total de horas por dia.

*Prioridade:* Importante · *Origem:* `/employee/app`

#### `RF-APP-13` — Rotinas de checklist

O app de checklist deve listar as rotinas por área e periodicidade, com a janela de horário de cada uma.

*Prioridade:* Importante · *Origem:* `/checklist/app`

#### `RF-APP-14` — Execução de checklist

O colaborador deve marcar as tarefas concluídas, com progresso visível e registro de quem executou e quando.

*Prioridade:* Importante · *Origem:* `/checklist/app`

#### `RF-APP-15` — App do entregador

O entregador deve ter aplicativo próprio para ficar online/offline, receber entregas e atualizar o status da rota.

*Prioridade:* Essencial · *Origem:* `/admin/finance/motoboys`

#### `RF-APP-16` — Distribuição do app do entregador

O gestor deve obter o link de instalação do app do motoboy a partir da tela de turnos.

*Prioridade:* Desejável · *Origem:* `/admin/finance/motoboys`

---

### 2.13 Relatórios e auditoria

#### `RF-REL-01` — Ranking de erros por colaborador

O sistema deve consolidar os erros operacionais por colaborador, com data, pedido, cargo, tipo, onde foi pego, solução, gravidade, insumo e prejuízo.

*Prioridade:* Importante · *Origem:* `/admin/reports/order-faults`

#### `RF-REL-02` — Análises do ranking de erros

O relatório deve apresentar distribuições por onde o erro foi identificado, qual foi a solução, quem mais errou e onde mais se erra.

*Prioridade:* Importante · *Origem:* `/admin/reports/order-faults`

#### `RF-REL-03` — Erros de entregadores

O ranking deve incluir os entregadores, permitindo filtrar por colaborador e por cargo.

*Prioridade:* Importante · *Origem:* `/admin/reports/order-faults`

#### `RF-REL-04` — Registro de consentimento LGPD

O sistema deve registrar cada aceite ou recusa de política de privacidade, cookies e marketing, com data, IP, user agent e tipo.

*Prioridade:* Essencial · *Origem:* `/admin/system/consents`

#### `RF-REL-05` — Indicadores de consentimento

O relatório deve apresentar total de registros, aceitos, recusados e taxa de aceite.

*Prioridade:* Importante · *Origem:* `/admin/system/consents`

#### `RF-REL-06` — Exportação dos consentimentos

O sistema deve exportar os registros de consentimento em CSV, para atender pedidos de titular e auditoria.

*Prioridade:* Essencial · *Origem:* `/admin/system/consents`

#### `RF-REL-07` — Trilha de auditoria

O sistema deve registrar data, usuário, ação, alvo e detalhes de toda operação sensível, com filtro por tipo de ação.

*Prioridade:* Essencial · *Origem:* `/admin/system/logs`

#### `RF-REL-08` — Stream de eventos de conversão

O sistema deve listar os eventos enviados às plataformas de anúncio com status, evento, dados do usuário, valor, payload e origem.

*Prioridade:* Importante · *Origem:* `/admin/events`

#### `RF-REL-09` — Indicadores de rastreamento

A tela de eventos deve apresentar taxa de conversão de venda, receita rastreada, total de eventos de compra e ticket médio.

*Prioridade:* Importante · *Origem:* `/admin/events`

#### `RF-REL-10` — Reenvio de evento com falha

Eventos com status de erro devem poder ser reenviados manualmente após correção.

*Prioridade:* Desejável · *Origem:* `/admin/events`

---

### 2.14 Integrações

#### `RF-INT-01` — Integração com iFood

O sistema deve receber pedidos do iFood em tempo real, aceitar ou recusar, sincronizar status e apurar comissão e repasse.

*Prioridade:* Essencial · *Origem:* `/admin/orders`

#### `RF-INT-02` — Demais marketplaces

O sistema deve suportar 99Food, Anota AI e Aiqfome como canais de venda e formas de pagamento distintas.

*Prioridade:* Importante · *Origem:* `/admin/orders`

#### `RF-INT-03` — Integração com SEFAZ

O sistema deve consultar a SEFAZ para capturar NF-e de entrada emitidas contra o CNPJ da loja.

*Prioridade:* Essencial · *Origem:* `/admin/inventory/notas-fiscais`

#### `RF-INT-04` — Emissor fiscal

O sistema deve integrar com o emissor de NFC-e, incluindo o agente local instalado na loja.

*Prioridade:* Essencial · *Origem:* `/admin/nfes`

#### `RF-INT-05` — Provedores de WhatsApp

O sistema deve integrar com a Meta Cloud API e, alternativamente, com a Evolution API.

*Prioridade:* Essencial · *Origem:* `/admin/crm`

#### `RF-INT-06` — Provedor de IA

O sistema deve integrar com a API da OpenAI usando a chave do próprio lojista.

*Prioridade:* Importante · *Origem:* `/admin/review-replies`

#### `RF-INT-07` — Plataformas de anúncio

O sistema deve enviar eventos de conversão para Facebook CAPI e Google GA4.

*Prioridade:* Importante · *Origem:* `/admin/events`

#### `RF-INT-08` — Serviços de mapa

O sistema deve usar serviço de mapa para o radar da frota e para o desenho de áreas de entrega.

*Prioridade:* Essencial · *Origem:* `/admin/orders`

#### `RF-INT-09` — Impressoras térmicas

O sistema deve imprimir em impressoras térmicas por vínculo de estação e por Bluetooth.

*Prioridade:* Essencial · *Origem:* `/admin/orders`

#### `RF-INT-10` — Notificações push

O sistema deve enviar push para o aplicativo próprio da loja.

*Prioridade:* Importante · *Origem:* `/admin/campaigns`

#### `RF-INT-11` — Contas de pagamento

O sistema deve cadastrar contas de instituições de pagamento (ex.: Mercado Pago, PagBank) para vincular lançamentos financeiros.

*Prioridade:* Importante · *Origem:* `/admin/finance/contas`

#### `RF-INT-12` — Falha de integração não bloqueia a operação

A indisponibilidade de uma integração externa não deve impedir o lançamento de pedidos nem o fechamento de caixa.

**Critérios de aceite**

- Os eventos pendentes são enfileirados e reprocessados quando o serviço volta.
- A interface sinaliza a integração degradada sem travar a tela.

*Prioridade:* Essencial · *Origem:* `transversal`

---

## 3. Requisitos não funcionais

### 3.1 Desempenho

| ID | Requisito | Especificação |
|---|---|---|
| `RNF-DES-01` | **Tempo de resposta das telas operacionais** | A Central de Pedidos, o PDV e o KDS devem renderizar o estado inicial em até 2 segundos em conexão de 10 Mbps. |
| `RNF-DES-02` | **Ação do operador** | Ações frequentes (avançar status, adicionar item, buscar produto) devem responder em até 300 ms na percepção do usuário, com atualização otimista quando aplicável. |
| `RNF-DES-03` | **Listas longas** | Catálogos e listagens com milhares de linhas devem usar carregamento incremental ou virtualização, sem travar a rolagem. |
| `RNF-DES-04` | **Relatórios pesados** | Relatórios de período longo devem ser processados de forma assíncrona quando ultrapassarem 5 segundos, liberando a interface e avisando ao concluir. |
| `RNF-DES-05` | **Impressão** | O comando de impressão deve chegar à impressora da estação em até 3 segundos após a confirmação. |
| `RNF-DES-06` | **Pico de operação** | O sistema deve sustentar o pico de sexta e sábado à noite sem degradação perceptível, dimensionado para 5x o volume médio diário da loja. |

### 3.2 Tempo real

| ID | Requisito | Especificação |
|---|---|---|
| `RNF-TRT-01` | **Propagação de eventos** | Mudanças de status, novos pedidos e alterações de mesa devem chegar às demais estações em até 2 segundos. |
| `RNF-TRT-02` | **Heartbeat visível** | As telas em tempo real devem exibir indicador de conexão e horário do último heartbeat, para o operador saber se está vendo dado atual. |
| `RNF-TRT-03` | **Reconexão automática** | A perda de conexão deve disparar reconexão automática com recuperação do estado, sem exigir recarga manual da página. |
| `RNF-TRT-04` | **Sinalização de dado defasado** | Enquanto a conexão estiver caída, a interface deve sinalizar que os dados podem estar desatualizados em vez de exibi-los como atuais. |
| `RNF-TRT-05` | **Versionamento do canal** | O canal de eventos deve expor sua versão na interface, para diagnosticar estações rodando build antiga. |

### 3.3 Disponibilidade

| ID | Requisito | Especificação |
|---|---|---|
| `RNF-DIS-01` | **Janela crítica** | A disponibilidade alvo é de 99,9% no horário de operação (17h às 00h), com janelas de manutenção fora desse período. |
| `RNF-DIS-02` | **Contingência fiscal** | Falha do emissor fiscal não deve impedir a venda; as notas ficam pendentes e são emitidas quando o serviço voltar. |
| `RNF-DIS-03` | **Degradação graciosa** | A indisponibilidade de um serviço externo deve degradar apenas a função dependente, mantendo o restante do sistema operante. |
| `RNF-DIS-04` | **Backup e retenção** | Os dados devem ter backup diário com retenção mínima de 30 dias e teste de restauração periódico documentado. |
| `RNF-DIS-05` | **Objetivos de recuperação** | RPO máximo de 15 minutos e RTO máximo de 4 horas para o ambiente de produção. |

### 3.4 Segurança

| ID | Requisito | Especificação |
|---|---|---|
| `RNF-SEG-01` | **Transporte cifrado** | Todo tráfego deve usar HTTPS com TLS 1.2 ou superior, incluindo as chamadas dos apps satélites e do agente fiscal local. |
| `RNF-SEG-02` | **Armazenamento de senhas** | Senhas devem ser armazenadas com algoritmo de hash lento e salt por usuário, nunca em texto claro ou com hash reversível. |
| `RNF-SEG-03` | **Segredos de integração** | Chaves de API, tokens e certificados devem ser armazenados cifrados em repouso e nunca exibidos novamente após o cadastro. |
| `RNF-SEG-04` | **Autorização no servidor** | Toda permissão verificada na interface deve ser reavaliada no servidor; esconder um botão não é controle de acesso. |
| `RNF-SEG-05` | **Isolamento entre lojas** | Nenhuma consulta pode retornar dados de uma loja à qual o usuário não esteja vinculado, mesmo por manipulação direta de identificadores. |
| `RNF-SEG-06` | **Expiração de sessão** | Sessões inativas devem expirar em prazo configurável; estações de operação contínua podem usar prazo estendido com bloqueio de tela. |
| `RNF-SEG-07` | **Limite de tentativas** | O login deve limitar tentativas por usuário e por origem, com atraso progressivo, para conter ataque de força bruta. |
| `RNF-SEG-08` | **Ações destrutivas rastreadas** | Exclusões e cancelamentos devem exigir autorização e gravar quem autorizou, quando e de qual estação. |

### 3.5 Privacidade e LGPD

| ID | Requisito | Especificação |
|---|---|---|
| `RNF-LGP-01` | **Base legal e finalidade** | O tratamento de dados pessoais de clientes e funcionários deve ter finalidade declarada e base legal registrada. |
| `RNF-LGP-02` | **Registro de consentimento** | Aceites e recusas devem ser registrados com data, IP, user agent e versão do texto aceito, comprovando o consentimento. |
| `RNF-LGP-03` | **Direitos do titular** | O sistema deve permitir exportar e anonimizar os dados de um cliente mediante solicitação, preservando os registros fiscais obrigatórios. |
| `RNF-LGP-04` | **Minimização em integrações** | Os dados enviados a plataformas de anúncio devem ser limitados ao necessário e transmitidos com hash quando a plataforma permitir. |
| `RNF-LGP-05` | **Retenção definida** | Cada categoria de dado deve ter prazo de retenção definido, com descarte ou anonimização automática ao final do prazo. |
| `RNF-LGP-06` | **Dados de geolocalização** | A posição dos entregadores deve ser coletada apenas durante o turno aberto e retida pelo prazo mínimo necessário à conferência das entregas. |

### 3.6 Usabilidade

| ID | Requisito | Especificação |
|---|---|---|
| `RNF-USA-01` | **Guard rails operacionais** | Estados que impedem uma ação devem explicar o motivo e oferecer o caminho de correção na mesma tela, e não apenas bloquear. |
| `RNF-USA-02` | **Proteção contra alteração acidental** | Listas críticas devem começar em somente-leitura, exigindo ação explícita para liberar a edição. |
| `RNF-USA-03` | **Cálculos auditáveis** | Telas com cálculo financeiro devem exibir a memória de cálculo linha a linha, permitindo ao lojista conferir o número sem planilha paralela. |
| `RNF-USA-04` | **Operação por teclado** | PDV e busca global devem ser operáveis por teclado, com atalhos documentados, para agilizar o balcão em horário de pico. |
| `RNF-USA-05` | **Legibilidade à distância** | KDS e Modo TV devem ser legíveis a 2 metros de distância, com contraste e corpo de texto adequados a ambiente de cozinha. |
| `RNF-USA-06` | **Feedback imediato** | Toda ação deve produzir confirmação visível descrevendo o que aconteceu, com linguagem do negócio e não do sistema. |
| `RNF-USA-07` | **Curva de aprendizado** | O onboarding em vídeo deve cobrir os fluxos principais, permitindo que um operador novo lance um pedido sem treinamento presencial. |

### 3.7 Acessibilidade

| ID | Requisito | Especificação |
|---|---|---|
| `RNF-ACE-01` | **Contraste** | Texto e componentes devem atender ao contraste mínimo AA da WCAG 2.1 nos dois temas. |
| `RNF-ACE-02` | **Foco visível** | Todo elemento interativo deve ter estado de foco visível para navegação por teclado. |
| `RNF-ACE-03` | **Alvos de toque** | Nos apps de garçom, entregador e checklist, os alvos de toque devem ter no mínimo 44 por 44 pixels. |
| `RNF-ACE-04` | **Informação não só por cor** | Status e alertas devem ser distinguíveis por texto ou forma, além da cor. |
| `RNF-ACE-05` | **Movimento reduzido** | Animações devem respeitar a preferência de movimento reduzido do sistema operacional. |

### 3.8 Compatibilidade

| ID | Requisito | Especificação |
|---|---|---|
| `RNF-COM-01` | **Navegadores** | O admin deve funcionar nas duas últimas versões estáveis de Chrome, Edge, Firefox e Safari. |
| `RNF-COM-02` | **Resoluções** | O admin deve operar de 1280 px de largura para cima; os apps satélites devem operar a partir de 360 px. |
| `RNF-COM-03` | **Dispositivos de cozinha** | O KDS deve funcionar em navegador de TV box e tablets de baixo custo, sem depender de recursos de hardware avançados. |
| `RNF-COM-04` | **Impressoras** | O sistema deve suportar impressoras térmicas ESC/POS por USB, rede e Bluetooth. |
| `RNF-COM-05` | **Apps móveis** | Os apps de entregador e garçom devem suportar Android 10 ou superior e iOS 15 ou superior. |

### 3.9 Escalabilidade

| ID | Requisito | Especificação |
|---|---|---|
| `RNF-ESC-01` | **Multi-loja** | A arquitetura deve isolar dados por loja e permitir que uma rede opere dezenas de unidades sob a mesma conta. |
| `RNF-ESC-02` | **Volume de catálogo** | O sistema deve operar com catálogos de até 5.000 produtos e 1.000 insumos por loja sem degradação das listagens. |
| `RNF-ESC-03` | **Volume de histórico** | O sistema deve manter pelo menos 5 anos de pedidos consultáveis, com arquivamento transparente do histórico antigo. |
| `RNF-ESC-04` | **Estações simultâneas** | Uma loja deve suportar pelo menos 15 estações conectadas simultaneamente ao canal de tempo real. |
| `RNF-ESC-05` | **Crescimento de integrações** | A adição de um novo marketplace não deve exigir alteração no núcleo de pedidos, apenas um adaptador de canal. |

### 3.10 Observabilidade

| ID | Requisito | Especificação |
|---|---|---|
| `RNF-OBS-01` | **Trilha de auditoria completa** | Toda operação sensível deve gravar usuário, ação, alvo, detalhes e horário, com retenção mínima de 12 meses. |
| `RNF-OBS-02` | **Rastreabilidade do responsável** | Perdas, erros, caixas, lançamentos e alterações de cadastro devem sempre identificar quem realizou a ação. |
| `RNF-OBS-03` | **Monitoramento de integrações** | Cada integração deve expor status, última sincronização e fila de pendências para diagnóstico sem acesso ao banco. |
| `RNF-OBS-04` | **Alertas operacionais** | Falhas recorrentes de emissão fiscal, de sincronização de marketplace e de impressão devem gerar alerta ao gestor da loja. |
| `RNF-OBS-05` | **Métricas de negócio expostas** | Os indicadores exibidos nas telas devem derivar da mesma fonte usada nos relatórios, sem cálculo duplicado divergente. |

### 3.11 Conformidade fiscal

| ID | Requisito | Especificação |
|---|---|---|
| `RNF-FIS-01` | **Guarda de documentos** | XMLs de NFC-e e NF-e devem ser guardados pelo prazo legal de 5 anos e disponíveis para download a qualquer momento. |
| `RNF-FIS-02` | **Numeração sequencial** | A numeração das notas deve ser sequencial e sem lacunas por série, com controle de inutilização quando necessário. |
| `RNF-FIS-03` | **Dados fiscais do produto** | A emissão deve usar o NCM da categoria e os demais parâmetros fiscais configurados, bloqueando emissão com dado obrigatório ausente. |
| `RNF-FIS-04` | **Prazo de cancelamento** | O sistema deve respeitar e sinalizar o prazo legal para cancelamento de nota autorizada. |
| `RNF-FIS-05` | **Certificado digital** | O sistema deve alertar com antecedência o vencimento do certificado digital usado na emissão. |

### 3.12 Manutenibilidade

| ID | Requisito | Especificação |
|---|---|---|
| `RNF-MAN-01` | **Design system** | A interface deve derivar de tokens de cor, tipografia e espaçamento compartilhados, evitando valores literais espalhados pelo código. |
| `RNF-MAN-02` | **Separação de domínio** | Regras de negócio (cálculo de repasse, baixa por ficha técnica, rateio) devem residir em camada própria, testável sem interface. |
| `RNF-MAN-03` | **Cobertura de testes** | As regras de cálculo financeiro, fiscal e de estoque devem ter teste automatizado cobrindo os casos de borda documentados. |
| `RNF-MAN-04` | **Migrações versionadas** | Toda alteração de esquema deve ser aplicada por migração versionada e reversível. |
| `RNF-MAN-05` | **Ambientes separados** | Deve haver ambiente de homologação com dados fictícios, isolado da produção e da emissão fiscal real. |

### 3.13 Custo

| ID | Requisito | Especificação |
|---|---|---|
| `RNF-CUS-01` | **Custo variável fora da assinatura** | Funções que dependem de API paga por uso (IA, mensagens) devem operar com credencial do próprio lojista, mantendo o custo fora da assinatura. |
| `RNF-CUS-02` | **Transparência de custo** | Funções com custo por uso devem informar a ordem de grandeza do custo por operação antes da execução. |
| `RNF-CUS-03` | **Módulos avulsos** | Módulos premium devem ser habilitados e desabilitados por assinatura sem exigir nova instalação ou migração de dados. |

---

## 4. Regras de negócio

Regras que atravessam módulos e precisam valer igual em qualquer tela que as toque.

**`RN-01` Caixa fechado trava o PDV**  
Nenhum pedido pode ser salvo pelo PDV sem uma sessão de caixa aberta. A interface bloqueia a ação e oferece a abertura do caixa.

**`RN-02` Troco reservado**  
O valor reservado no fechamento do caixa é sugerido automaticamente como troco na abertura seguinte.

**`RN-03` Pausa em cascata**  
Pausar um insumo pausa também todos os produtos que o consomem. A interface lista os produtos afetados antes de confirmar.

**`RN-04` Pausar não apaga histórico**  
Itens pausados somem das telas de venda, mas continuam íntegros em pedidos e relatórios anteriores.

**`RN-05` Exclusão de insumo exige autorização**  
Excluir insumo apaga histórico de movimentação e por isso exige senha de usuário com permissão específica.

**`RN-06` Baixa por ficha técnica**  
A venda baixa insumos conforme a ficha técnica do produto e a base do tamanho vendido, multiplicada pelo fator do tamanho.

**`RN-07` Refazer consome a ficha duas vezes**  
Um pedido refeito por erro gera nova baixa de insumos; o custo do erro considera as duas produções.

**`RN-08` Saldo negativo é sintoma, não erro**  
Saldo negativo de receita indica consumo sem ordem de produção lançada e deve ser exibido, não zerado silenciosamente.

**`RN-09` Cancelamento após produção vira perda**  
Pedido cancelado depois de produzido não estorna insumo; gera perda da natureza cortesia/cancelamento.

**`RN-10` Nota conferida gera conta a pagar**  
A conferência de uma NF-e de entrada dá entrada no estoque e cria a conta a pagar correspondente ao fornecedor.

**`RN-11` Só mesa entra no pool de gorjeta**  
A taxa de serviço rateada vem exclusivamente de pedidos de mesa. Delivery e marketplaces não compõem o pool.

**`RN-12` Rateio por percentual cadastrado**  
A distribuição do pool respeita o percentual configurado no cadastro de cada funcionário elegível.

**`RN-13` Base de comissão do marketplace**  
A base de comissão é a venda dos produtos menos o desconto bancado pela loja. Desconto subsidiado pela plataforma não reduz a base.

**`RN-14` Frete próprio soma ao repasse**  
Quando a logística é própria, o frete repassado pela plataforma soma ao valor previsto de repasse.

**`RN-15` Frete grátis sai do bolso da loja**  
A taxa isentada ao cliente continua sendo paga ao entregador; a diferença é acumulada como custo de aquisição da loja.

**`RN-16` Taxa do cliente e do entregador são independentes**  
Cada bairro, faixa de KM ou anel armazena dois valores distintos, e a margem de entrega é a diferença entre eles.

**`RN-17` Exceção de área vence o anel**  
Um polígono de exceção sobrepõe a regra do anel ou da faixa de KM para os endereços que ele contém.

**`RN-18` Fator do tamanho multiplica preço e consumo**  
O fator cadastrado no tamanho é aplicado tanto ao preço quanto à quantidade de insumo consumida, evitando cadastro por tamanho.

**`RN-19` Limite de sabores por tamanho**  
A quantidade de sabores de uma pizza é limitada pelo cadastro do tamanho e validada no lançamento do pedido.

**`RN-20` Categoria sem setor não chega à cozinha**  
Itens de categorias sem setor KDS definido não aparecem em nenhum monitor de produção, e o sistema alerta sobre essa condição.

**`RN-21` Segmentação RFM é automática**  
A classificação do cliente é derivada de recência, frequência e valor, sem configuração do lojista.

**`RN-22` Permissão negada não desloga**  
A falta de permissão resulta em tela de acesso negado nomeando a chave, com a sessão preservada.

---

## 5. Modelo de dados

Entidades centrais inferidas a partir do comportamento das telas.

| Grupo | Entidades |
|---|---|
| **Cardápio** | `stores, categories (ncm, kds_sector_id, canais), products, product_sizes, sizes (fatias, sabores, fator), combos, combo_items, crusts, addons, bases, base_ingredients, kds_sectors, kds_stages` |
| **Pedidos** | `orders (canal, tipo, status, plataforma, motoboy_id, taxa_entrega, taxa_servico, cash_session_id), order_items, order_item_addons, order_faults, tables, tabs` |
| **Estoque** | `ingredients, ingredient_categories, units, warehouses, stock_movements, stock_losses, recipes, recipe_items, production_orders, suppliers, purchase_orders, invoices_in, invoice_items, batches, stock_counts` |
| **Financeiro** | `cash_sessions, cash_movements, payables, payables_installments, receivables, expense_categories, bank_accounts, employee_wallet_entries, service_fee_pools, service_fee_distributions, courier_shifts, deliveries, platform_settlements` |
| **Fiscal** | `nfce_documents (fase, numero, serie, status, xml, danfe)` |
| **Clientes e CRM** | `customers (rfm_segment, saldo_fiado), addresses, campaigns, campaign_sends, coupons, promotions, loyalty_points, cashback_entries, whatsapp_conversations, whatsapp_messages, review_replies` |
| **Entrega** | `delivery_zones, delivery_km_tiers, delivery_rings (raio, taxa_cliente, taxa_motoboy), delivery_exception_areas` |
| **Sistema** | `users, roles, permissions, audit_logs, lgpd_consents, pixel_events, checklists, checklist_tasks, checklist_runs, time_clock_entries` |

---

## 6. Fora de escopo

O que o produto deliberadamente **não** faz nesta versão. Registrado para evitar expectativa equivocada em vendas e implantação.

**Folha de pagamento completa**  
O sistema registra adiantamentos, bônus e a despesa de folha no contas a pagar, mas não calcula encargos, férias, 13º nem gera eSocial.

**Contabilidade fiscal**  
O sistema emite e guarda documentos fiscais, mas não faz apuração de impostos nem escrituração — isso permanece com a contabilidade.

**Conciliação bancária automática**  
Contas bancárias são cadastradas para classificar lançamentos; não há importação de extrato nem conciliação automática nesta versão.

**Antifraude e análise de risco**  
Não há motor próprio de antifraude; a validação de pagamento fica com o adquirente ou marketplace.

**Cardápio digital público**  
O escopo cobre o admin e os apps internos; a vitrine pública e o app do cliente são produtos correlatos, fora deste documento.

**Roteirização otimizada**  
O radar mostra a frota e permite despachar manualmente, mas não calcula rota ótima nem agrupamento automático de entregas.

**Previsão de demanda de vendas**  
A previsão por IA cobre compra de insumos; não há projeção de faturamento nem de demanda por produto.

**Operação offline completa**  
O sistema pressupõe conexão; há tolerância a queda breve com reconexão, mas não um modo offline com sincronização posterior.

**Integração com balança e catraca**  
Não previsto nesta versão.

**Multi-idioma e multi-moeda**  
O produto opera em português do Brasil e em real. Internacionalização não está no escopo.

---

<sub>Gerado a partir de `reqs-data.js` — fonte única deste documento e da versão em página. 19/08/2026.</sub>
