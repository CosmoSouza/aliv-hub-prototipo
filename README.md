# ALIV Hub — Protótipo navegável (HTML)

Protótipo de alta fidelidade do **ALIV SaaS / AlivHub**, construído a partir de
[`ALIV-SAAS-FUNCIONALIDADES.md`](../ALIV-SAAS-FUNCIONALIDADES.md).

HTML + CSS + JavaScript puro, sem build e sem dependência externa.

## Como abrir

Basta abrir `index.html` no navegador (duplo clique funciona — os scripts são clássicos, não módulos).

Se preferir servir por HTTP:

```bash
python -m http.server 5178 --directory aliv-prototipo
```

## Estrutura

```
aliv-prototipo/
├── index.html
└── assets/
    ├── styles.css            tokens de tema (escuro + claro), componentes, layout
    ├── data.js               dados mock da Benezi Pizzaria (Joinville/SC)
    ├── ui.js                 helpers: page, card, table, kpi, tabs, modal, toast
    ├── views-operacao.js     Visão Geral, Central de Pedidos, modais, Cardápio
    ├── views-estoque.js      módulo Estoque (13 abas)
    ├── views-financeiro.js   módulo Financeiro (11 abas) + NFC-e
    ├── views-outros.js       Relatórios, Clientes, apps satélites, Marketing, Config
    └── app.js                sidebar, topbar, roteador por hash, ações
```

## Documentação de requisitos

[`REQUISITOS.md`](REQUISITOS.md) — especificação completa derivada deste protótipo:
**229 requisitos funcionais**, **70 não funcionais**, **22 regras de negócio**, modelo de dados
e os limites de escopo. Cada requisito funcional aponta a tela que o originou.

A fonte é [`docs/requisitos.data.js`](docs/requisitos.data.js). Para regenerar o documento
depois de editá-la:

```bash
node docs/build-docs.js
```

Para gerar a versão em PDF (A4, 38 páginas, com sumário paginado):

```bash
node -e "require('fs').writeFileSync('docs/requisitos.data.json', JSON.stringify(require('./docs/requisitos.data.js'),null,1))"
python docs/build-pdf.py
```

O PDF exige `reportlab` (`pip install reportlab`) e usa as fontes do Windows
(Segoe UI Semibold, Georgia e Consolas).

## Cobertura

**50 rotas** implementadas (as 43 do mapa + as abas internas de Estoque e Financeiro
promovidas à sidebar) e **7 modais**.

| Módulo | Telas |
|---|---|
| Visão Geral | Tutoriais, Business (403), Pedidos, KDS, CRM WhatsApp |
| Cardápio | Produtos, Combos, Categorias, Bordas, Complementos, Bases, Tamanhos, Setores KDS |
| Estoque | Visão Geral, Conferência, Entradas/Saídas, Perdas, Fichas, Ordens, Fornecedores, Pedidos de Compra, Notas Fiscais, Consumo, Previsão IA, Depósitos, Validade |
| Financeiro | Caixa, Contas a Pagar, Contas a Receber, Carteira da Equipe, Rateio, Turno Motoboys, Entregadores, Auditoria, NFC-e, Histórico de Caixas, Repasses |
| Relatórios | Erros por Colaborador, Auditoria LGPD, Trilha de Auditoria |
| Clientes | Base com segmentação RFM em 8 abas |
| Apps | Monitor KDS, App Garçom, Extrato Equipe, App Checklist (tela cheia) |
| Marketing | Promoções/Fidelidade/Cupons/Cashback, Push, Respostas IA, CRM WhatsApp, Chat |
| Config | Lojas (Acesso Negado), Pixel & Eventos, Logs |

## O que é interativo de verdade

- **Kanban da Central de Pedidos** — arraste os cards entre Cozinha → Rotas → Despachado → A Finalizar.
- **Busca global `Ctrl+K`** — paleta de comandos com todas as rotas, agrupadas por módulo.
- **Toggles LOJA e CAIXA** no header, com o guard rail real: com caixa fechado, `+ NOVO PEDIDO`
  abre o aviso *"Você precisa abrir o caixa antes de lançar pedidos no PDV"* com CTA para abrir.
- **Trava de edição** — Produtos, Combos, Bordas e Complementos começam somente-leitura;
  "Habilitar edição" libera a edição inline e o "Editar vários".
- **Efeito cascata** — pausar um insumo avisa que os produtos que o usam também serão pausados.
- **Exclusão com autorização** — excluir insumo pede senha de um perfil com permissão.
- **Modais da Central** — Taxas de Entrega (bairro / KM / anéis concêntricos no mapa),
  Radar da Frota, Lançamento Equipe, PDV, detalhe do pedido e "Quem errou?".
- **Tema claro/escuro** com o aviso de beta na ativação.
- **Modo TV** (Esc para sair), som de pedido novo, filtros e abas em todas as listas.
- **Apps satélites** em tela cheia: KDS com seleção de setor e etapas MASSA → MONTAGEM → FINALIZAÇÃO,
  mapa do salão do Garçom, carteira/ponto do funcionário e checklists por área.

## Padrões de UX preservados

Os 12 padrões do capítulo 14 do mapa estão representados: trava de edição, edição em massa,
pausar em vez de excluir, efeito cascata declarado, módulos com abas próprias, guard rails
operacionais, memória de cálculo exposta (repasses, CMV, perdas), rastreabilidade de responsável,
tempo real com heartbeat visível, segmentação RFM pronta, exportação em todo lugar e BYOK para IA.

## Limites

Protótipo de interface — não há backend, persistência nem integrações. Os dados são fictícios e
vivem em `assets/data.js`; ações sem tela própria respondem com um toast descrevendo o efeito.
O estado se perde ao recarregar a página.
