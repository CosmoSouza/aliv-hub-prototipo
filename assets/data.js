/* ============================================================
   ALIV Hub — Protótipo | Dados mock (Benezi Pizzaria — Joinville/SC)
   ============================================================ */
window.DB = (function () {

  const orders = [
    { id: 'D-1042', plat: 'ifood',  cli: 'Marcia Fernandes',  bairro: 'Costa e Silva', itens: '1x Grande Calabresa · 1x Coca 2L', val: 89.90, min: 22, col: 'cozinha',    tipo: 'entrega',  pag: 'iFood Online', motoboy: '—' },
    { id: 'D-1043', plat: 'app',    cli: 'Rodrigo Alves',     bairro: 'Bucarein',      itens: '1x Gigante 4 Sabores + Borda Catupiry', val: 134.50, min: 14, col: 'cozinha', tipo: 'entrega', pag: 'Pix Online', motoboy: '—' },
    { id: 'B-0311', plat: 'loja',   cli: 'Balcão — Everton',  bairro: '—',             itens: '2x Pequena Mussarela', val: 71.80, min: 9,  col: 'cozinha',    tipo: 'retirada', pag: 'Dinheiro',   motoboy: '—' },
    { id: 'M-0038', plat: 'mesa',   cli: 'Mesa 12 · Comanda 7', bairro: '—',           itens: '1x Grande Portuguesa · 3x Chopp', val: 118.00, min: 31, col: 'cozinha', tipo: 'mesa', pag: 'Em Aberto', motoboy: '—' },
    { id: 'D-1039', plat: 'ifood',  cli: 'Juliana Prado',     bairro: 'América',       itens: '1x Grande Frango c/ Catupiry', val: 76.00,  min: 38, col: 'rotas',      tipo: 'entrega',  pag: 'iFood Online', motoboy: 'Wesley' },
    { id: 'D-1040', plat: 'app',    cli: 'Fábio Menegatti',   bairro: 'Glória',        itens: '2x Grande (Calabresa, Marguerita)', val: 158.80, min: 26, col: 'rotas', tipo: 'entrega', pag: 'Cartão Crédito', motoboy: 'Wesley' },
    { id: 'B-0309', plat: 'loja',   cli: 'Retirada — Ana C.', bairro: '—',             itens: '1x Gigante Pepperoni', val: 92.00, min: 12, col: 'rotas',        tipo: 'retirada', pag: 'Pix', motoboy: '—' },
    { id: 'D-1035', plat: 'ifood',  cli: 'Carlos Eduardo',    bairro: 'Iririú',        itens: '1x Grande Bacon · 1x Guaraná 1L', val: 84.90, min: 47, col: 'despachado', tipo: 'entrega', pag: 'iFood Online', motoboy: 'Diego' },
    { id: 'D-1036', plat: '99food', cli: 'Patrícia Nunes',    bairro: 'Saguaçu',       itens: '1x Pequena Doce Nutella', val: 46.00, min: 41, col: 'despachado', tipo: 'entrega', pag: '99Food', motoboy: 'Diego' },
    { id: 'D-1030', plat: 'app',    cli: 'Sandro Beltrame',   bairro: 'Floresta',      itens: '3x Grande sortidas', val: 231.70, min: 58, col: 'despachado', tipo: 'entrega', pag: 'Fiado / Carteira', motoboy: 'Kelvin' },
    { id: 'D-1028', plat: 'ifood',  cli: 'Renata Kruger',     bairro: 'Anita Garibaldi', itens: '1x Grande Vegetariana', val: 79.90, min: 64, col: 'finalizar', tipo: 'entrega', pag: 'iFood Online', motoboy: 'Kelvin' },
    { id: 'B-0305', plat: 'loja',   cli: 'Balcão — Tiago',    bairro: '—',             itens: '1x Gigante Calabresa', val: 96.00, min: 51, col: 'finalizar', tipo: 'retirada', pag: 'Cartão Débito', motoboy: '—' },
    { id: 'M-0034', plat: 'mesa',   cli: 'Mesa 4 · Comanda 3', bairro: '—',            itens: '2x Grande · 4x Refri', val: 187.40, min: 72, col: 'finalizar', tipo: 'mesa', pag: 'Em Aberto', motoboy: '—' },
  ];

  const platMeta = {
    ifood:  { nome: 'iFood',    ico: '🔴' },
    app:    { nome: 'App',      ico: '📱' },
    loja:   { nome: 'Loja',     ico: '🏪' },
    mesa:   { nome: 'Mesa',     ico: '🍽️' },
    '99food': { nome: '99Food', ico: '🟡' },
  };

  const produtos = [
    { img: '🍕', nome: 'Calabresa',              cat: 'Pizzas Salgadas', cod: 'PZ-001', preco: null, tamanhos: [34.90, 74.90, 96.00], ativo: true,  destaque: true },
    { img: '🍕', nome: 'Mussarela',              cat: 'Pizzas Salgadas', cod: 'PZ-002', preco: null, tamanhos: [32.90, 71.80, 92.00], ativo: true,  destaque: true },
    { img: '🍕', nome: 'Portuguesa',             cat: 'Pizzas Salgadas', cod: 'PZ-003', preco: null, tamanhos: [36.90, 78.90, 99.00], ativo: true,  destaque: false },
    { img: '🍕', nome: 'Frango c/ Catupiry',     cat: 'Pizzas Salgadas', cod: 'PZ-004', preco: null, tamanhos: [36.90, 76.00, 98.00], ativo: true,  destaque: true },
    { img: '🍕', nome: 'Bacon',                  cat: 'Pizzas Salgadas', cod: 'PZ-005', preco: null, tamanhos: [37.90, 84.90, 104.00], ativo: true, destaque: false },
    { img: '🍕', nome: 'Pepperoni',              cat: 'Pizzas Salgadas', cod: 'PZ-006', preco: null, tamanhos: [39.90, 88.00, 112.00], ativo: true, destaque: false },
    { img: '🍕', nome: 'Marguerita',             cat: 'Pizzas Salgadas', cod: 'PZ-007', preco: null, tamanhos: [35.90, 75.90, 95.00], ativo: true,  destaque: false },
    { img: '🍕', nome: 'Vegetariana',            cat: 'Pizzas Salgadas', cod: 'PZ-008', preco: null, tamanhos: [35.90, 79.90, 99.90], ativo: false, destaque: false },
    { img: '🍫', nome: 'Doce Nutella',           cat: 'Pizzas Doces',    cod: 'PZ-101', preco: null, tamanhos: [46.00, 89.00, 110.00], ativo: true, destaque: true },
    { img: '🍫', nome: 'Doce Prestígio',         cat: 'Pizzas Doces',    cod: 'PZ-102', preco: null, tamanhos: [42.00, 82.00, 102.00], ativo: true, destaque: false },
    { img: '🥤', nome: 'Coca-Cola 2L',           cat: 'Bebidas',         cod: 'BB-001', preco: 14.00, tamanhos: null, ativo: true,  destaque: false },
    { img: '🥤', nome: 'Guaraná Antarctica 1L',  cat: 'Bebidas',         cod: 'BB-002', preco: 9.50,  tamanhos: null, ativo: true,  destaque: false },
    { img: '🍺', nome: 'Heineken Long Neck',     cat: 'Cervejas',        cod: 'CV-001', preco: 12.00, tamanhos: null, ativo: true,  destaque: false },
    { img: '🍺', nome: 'Chopp Artesanal 500ml',  cat: 'Cervejas',        cod: 'CV-002', preco: 16.00, tamanhos: null, ativo: true,  destaque: false },
    { img: '🥗', nome: 'Porção de Fritas',       cat: 'Porções',         cod: 'PR-001', preco: 34.00, tamanhos: null, ativo: true,  destaque: false },
    { img: '🍟', nome: 'Isca de Frango',         cat: 'Porções',         cod: 'PR-002', preco: 48.00, tamanhos: null, ativo: false, destaque: false },
  ];

  const categorias = [
    { nome: 'Pizzas Salgadas', ncm: '21069090', setor: 'Producao', canais: ['PDV','Delivery','Garçom'], prods: 62, ativo: true },
    { nome: 'Pizzas Doces',    ncm: '21069090', setor: 'Producao', canais: ['PDV','Delivery','Garçom'], prods: 11, ativo: true },
    { nome: 'Bebidas',         ncm: '22021000', setor: '—',        canais: ['PDV','Delivery','Garçom'], prods: 12, ativo: true },
    { nome: 'Cervejas',        ncm: '22030000', setor: '—',        canais: ['PDV','Garçom'],            prods: 6,  ativo: true },
    { nome: 'Porções',         ncm: '21069090', setor: 'Producao', canais: ['PDV','Delivery','Garçom'], prods: 3,  ativo: true },
  ];

  const combos = [
    { img: '📦', nome: 'Combo Benezi',        conteudo: '2 Grandes + 1 Coca 2L + Borda', preco: 114.90, ativo: true, destaque: true },
    { img: '📦', nome: 'Combo Casal',         conteudo: '1 Grande + 2 Chopp',            preco: 96.00,  ativo: true, destaque: false },
    { img: '📦', nome: 'Combo Família',       conteudo: '2 Gigantes + 2 Refri 2L',       preco: 189.90, ativo: true, destaque: true },
    { img: '📦', nome: 'Combo Doce & Salgada',conteudo: '1 Grande Salgada + 1 Pequena Doce', preco: 108.00, ativo: false, destaque: false },
  ];

  const bordas = [
    { nome: 'Catupiry',  escopo: 'Pizzas Salgadas', precos: [8.00, 12.00, 16.00], ativo: true },
    { nome: 'Cheddar',   escopo: 'Pizzas Salgadas', precos: [8.00, 12.00, 16.00], ativo: true },
    { nome: 'Chocolate', escopo: 'Pizzas Doces',    precos: [9.00, 14.00, 18.00], ativo: true },
    { nome: 'Cream Cheese', escopo: 'Global (sem categoria)', precos: [10.00, 15.00, 20.00], ativo: false },
  ];

  const adicionais = [
    { nome: 'Bacon extra',    escopo: 'Pizzas Salgadas', precos: [6.00, 9.00, 12.00], ativo: true },
    { nome: 'Catupiry extra', escopo: 'Global (sem categoria)', precos: [7.00, 10.00, 14.00], ativo: true },
    { nome: 'Azeitona',       escopo: 'Pizzas Salgadas', precos: [3.00, 4.00, 5.00], ativo: true },
    { nome: 'Sem cebola',     escopo: 'Global (sem categoria)', precos: [0,0,0], ativo: true },
  ];

  const bases = [
    { nome: 'Massa Tradicional', tamanho: 'Pequena 6 Fatias',  insumos: 5 },
    { nome: 'Massa Tradicional', tamanho: 'Grande 12 Fatias',  insumos: 5 },
    { nome: 'Massa Tradicional', tamanho: 'Gigante 16 Fatias', insumos: 5 },
    { nome: 'Massa Integral',    tamanho: 'Grande 12 Fatias',  insumos: 6 },
  ];

  const tamanhos = [
    { nome: 'Pequena 6 Fatias',  fatias: 6,  sabores: 2, fator: 0.60, ativo: true },
    { nome: 'Grande 12 Fatias',  fatias: 12, sabores: 3, fator: 1.00, ativo: true },
    { nome: 'Gigante 16 Fatias', fatias: 16, sabores: 4, fator: 1.35, ativo: true },
    { nome: 'Broto 4 Fatias',    fatias: 4,  sabores: 1, fator: 0.40, ativo: false },
  ];

  const setoresKds = [
    { nome: 'Producao', etapas: ['MASSA','MONTAGEM','FINALIZAÇÃO'], categorias: ['Pizzas Salgadas','Pizzas Doces','Porções'] },
    { nome: 'Bar',      etapas: ['PREPARO'], categorias: [] },
  ];
  const categoriasSemSetor = ['Bebidas','Cervejas'];

  const insumos = [
    { nome: 'Farinha de Trigo Tipo 1', cat: 'Insumos Gerais', un: 'kg', saldo: 148.5,  min: 60, custo: 4.20,  dep: 'Depósito Principal' },
    { nome: 'Mussarela Fatiada',       cat: 'Proteína',       un: 'kg', saldo: 22.4,   min: 30, custo: 38.90, dep: 'Depósito Principal' },
    { nome: 'Calabresa Defumada',      cat: 'Proteína',       un: 'kg', saldo: 18.9,   min: 15, custo: 27.50, dep: 'Depósito Principal' },
    { nome: 'Molho de Tomate',         cat: 'Receitas',       un: 'L',  saldo: -4.2,   min: 20, custo: 9.80,  dep: 'Depósito Principal' },
    { nome: 'Catupiry Original',       cat: 'Insumos',        un: 'kg', saldo: 11.0,   min: 8,  custo: 44.00, dep: 'Depósito Principal' },
    { nome: 'Caixa Pizza Grande',      cat: 'Embalagens',     un: 'un', saldo: 620,    min: 300,custo: 1.35,  dep: 'Depósito Principal' },
    { nome: 'Caixa Pizza Gigante',     cat: 'Embalagens',     un: 'un', saldo: 145,    min: 200,custo: 1.75,  dep: 'Depósito Principal' },
    { nome: 'Coca-Cola 2L',            cat: 'Bebidas/Revenda',un: 'un', saldo: 84,     min: 48, custo: 8.90,  dep: 'Depósito Bebidas' },
    { nome: 'Cebola',                  cat: 'Verdura',        un: 'kg', saldo: 9.6,    min: 10, custo: 5.40,  dep: 'Depósito Principal' },
    { nome: 'Azeitona Preta',          cat: 'Insumos',        un: 'kg', saldo: 6.2,    min: 4,  custo: 21.00, dep: 'Depósito Principal' },
    { nome: 'Detergente Neutro 5L',    cat: 'Limpeza',        un: 'un', saldo: 3,      min: 2,  custo: 28.00, dep: 'Depósito Principal' },
    { nome: 'Abacaxi',                 cat: 'Frutas',         un: 'kg', saldo: 4.1,    min: 3,  custo: 7.90,  dep: 'Depósito Principal' },
  ];

  const catInsumo = ['Embalagens','Frutas','Insumos','Insumos Gerais','Limpeza','Proteína','Receitas','Verdura','Bebidas','Bebidas/Revenda'];

  const movimentos = [
    { data: '14/08 19:42', item: 'Mussarela Fatiada', pedido: 'D-1042', tipo: 'Saída (−)',   qtd: '-0,420 kg', dep: 'Principal', motivo: 'Baixa automática por ficha técnica' },
    { data: '14/08 19:40', item: 'Caixa Pizza Grande',pedido: 'D-1042', tipo: 'Saída (−)',   qtd: '-1 un',     dep: 'Principal', motivo: 'Baixa automática por ficha técnica' },
    { data: '14/08 18:10', item: 'Farinha de Trigo',  pedido: '—',      tipo: 'Entrada (+)', qtd: '+50,000 kg',dep: 'Principal', motivo: 'NF 88421 — Moinho Sul' },
    { data: '14/08 17:55', item: 'Molho de Tomate',   pedido: '—',      tipo: 'Balanço (=)', qtd: '= 12,000 L',dep: 'Principal', motivo: 'Acerto de contagem — conferência #212' },
    { data: '14/08 16:20', item: 'Calabresa Defumada',pedido: '—',      tipo: 'Perda (!)',   qtd: '-1,200 kg', dep: 'Principal', motivo: 'Produto vencido (lote L-0812)' },
  ];

  const perdas = [
    { data: '14/08', item: 'Calabresa Defumada', qtd: '1,200 kg', tipo: 'Desperdício',            motivo: 'Vencido no lote L-0812', resp: 'Ricardo (Pizzaiolo)', val: 33.00 },
    { data: '13/08', item: 'Mussarela Fatiada',  qtd: '0,850 kg', tipo: 'Acerto de contagem',     motivo: 'Divergência conferência #211', resp: 'Camila (Gerente)', val: 33.07 },
    { data: '13/08', item: 'Pizza Grande Calabresa', qtd: '1 un', tipo: 'Cortesia / cancelamento',motivo: 'Pedido D-1011 cancelado após produção', resp: 'Camila (Gerente)', val: 74.90 },
    { data: '12/08', item: 'Caixa Pizza Grande', qtd: '14 un',    tipo: 'Desperdício',            motivo: 'Molhadas no estoque', resp: 'Everton (Expedição)', val: 18.90 },
    { data: '11/08', item: 'Molho de Tomate',    qtd: '2,000 L',  tipo: 'Acerto de contagem',     motivo: 'Consumo sem ordem de produção', resp: 'Ricardo (Pizzaiolo)', val: 19.60 },
  ];

  const fichas = [
    { nome: 'MASSA TRADICIONAL', rende: '12 discos grandes', itens: 5, saldo: 34,   un: 'disco' },
    { nome: 'MOLHO DE TOMATE',   rende: '10 L',              itens: 6, saldo: -4.2, un: 'L' },
    { nome: 'FRANGO DESFIADO',   rende: '4 kg',              itens: 4, saldo: 2.8,  un: 'kg' },
    { nome: 'STROGONOFF',        rende: '3 kg',              itens: 7, saldo: 0.4,  un: 'kg' },
    { nome: 'CEBOLA CARAMELIZADA', rende: '1,5 kg',          itens: 3, saldo: -0.6, un: 'kg' },
  ];

  const ordensProd = [
    { id: 'OP-0142', receita: 'MASSA TRADICIONAL', qtd: '24 discos', data: '14/08 15:00', resp: 'Ricardo', status: 'Executada' },
    { id: 'OP-0143', receita: 'MOLHO DE TOMATE',   qtd: '10 L',      data: '14/08 20:00', resp: '—',        status: 'Pendente' },
    { id: 'OP-0141', receita: 'FRANGO DESFIADO',   qtd: '4 kg',      data: '13/08 14:20', resp: 'Ricardo', status: 'Executada' },
    { id: 'OP-0139', receita: 'STROGONOFF',        qtd: '3 kg',      data: '12/08 11:00', resp: 'Camila',  status: 'Cancelada' },
  ];

  const fornecedores = [
    { razao: 'Moinho Sul Ltda',           cnpj: '82.441.207/0001-30', ie: '254.881.442', contato: 'Jonas Prass · (47) 99120-4471' },
    { razao: 'Laticínios Vale Verde S.A.',cnpj: '01.998.442/0001-77', ie: '255.100.881', contato: 'Marli Souza · (47) 3422-1180' },
    { razao: 'Distribuidora Norte Bebidas',cnpj:'11.220.984/0001-05', ie: '253.774.110', contato: 'Anderson Reis · (47) 99881-2200' },
    { razao: 'Embalagens Joinville ME',   cnpj: '19.884.221/0001-42', ie: '256.001.398', contato: 'Fernanda Lima · (47) 3027-9911' },
  ];

  const pedidosCompra = [
    { id: 'PC-0311', forn: 'Moinho Sul Ltda',            itens: 3, val: 1240.00, data: '13/08', status: 'Concluído' },
    { id: 'PC-0312', forn: 'Laticínios Vale Verde S.A.', itens: 5, val: 3810.40, data: '14/08', status: 'Pendente' },
    { id: 'PC-0313', forn: 'Embalagens Joinville ME',    itens: 2, val: 890.00,  data: '14/08', status: 'Pendente' },
    { id: 'PC-0308', forn: 'Distribuidora Norte Bebidas',itens: 8, val: 2144.90, data: '09/08', status: 'Cancelado' },
  ];

  const notasFiscais = [
    { forn: 'Laticínios Vale Verde S.A.', nf: '000.114.882', emissao: '14/08/2026', val: 3810.40, status: 'Aguardando conferência', baixa: '—' },
    { forn: 'Moinho Sul Ltda',            nf: '000.088.421', emissao: '13/08/2026', val: 1240.00, status: 'Conferida',             baixa: 'Sim' },
    { forn: 'Embalagens Joinville ME',    nf: '000.019.774', emissao: '11/08/2026', val: 890.00,  status: 'Conferida',             baixa: 'Sim' },
    { forn: 'Distribuidora Norte Bebidas',nf: '000.240.115', emissao: '09/08/2026', val: 2144.90, status: 'Conferida',             baixa: 'Sim' },
  ];

  const consumo = [
    { insumo: 'Mussarela Fatiada',   cat: 'Proteína',        estoque: 22.4,  saida: 61.8, prod: 0,   cmv: 2404.02 },
    { insumo: 'Farinha de Trigo',    cat: 'Insumos Gerais',  estoque: 148.5, saida: 92.0, prod: 0,   cmv: 386.40 },
    { insumo: 'Calabresa Defumada',  cat: 'Proteína',        estoque: 18.9,  saida: 27.4, prod: 0,   cmv: 753.50 },
    { insumo: 'Molho de Tomate',     cat: 'Receitas',        estoque: -4.2,  saida: 38.2, prod: 34,  cmv: 374.36 },
    { insumo: 'Caixa Pizza Grande',  cat: 'Embalagens',      estoque: 620,   saida: 412,  prod: 0,   cmv: 556.20 },
    { insumo: 'Catupiry Original',   cat: 'Insumos',         estoque: 11.0,  saida: 14.2, prod: 0,   cmv: 624.80 },
  ];

  const depositos = [
    { nome: 'Depósito Principal', itens: 96, valor: 18442.60 },
    { nome: 'Depósito Bebidas',   itens: 22, valor: 4120.00 },
    { nome: 'Câmara Fria',        itens: 14, valor: 9880.30 },
  ];

  const transferencias = [
    { data: '14/08 16:02', item: 'Coca-Cola 2L',      qtd: '24 un',  de: 'Depósito Bebidas',   para: 'Depósito Principal', resp: 'Everton' },
    { data: '13/08 09:40', item: 'Mussarela Fatiada', qtd: '10 kg',  de: 'Câmara Fria',        para: 'Depósito Principal', resp: 'Ricardo' },
  ];

  const lotes = [
    { insumo: 'Calabresa Defumada', validade: '18/08/2026', qtd: '4,200 kg',  lote: 'L-0818', dias: 4 },
    { insumo: 'Mussarela Fatiada',  validade: '22/08/2026', qtd: '12,000 kg', lote: 'L-0822', dias: 8 },
    { insumo: 'Molho de Tomate',    validade: '16/08/2026', qtd: '6,000 L',   lote: 'R-0816', dias: 2 },
    { insumo: 'Frango Desfiado',    validade: '15/08/2026', qtd: '2,800 kg',  lote: 'R-0815', dias: 1 },
  ];

  const contasPagar = [
    { venc: '14/08/2026', desc: 'Compra Laticínios Vale Verde - NF 114882 (Ped #PC-0312)', cat: 'CMV', forn: 'Laticínios Vale Verde S.A.', banco: 'Mercado Pago', val: 3810.40, status: 'Vence hoje' },
    { venc: '10/08/2026', desc: 'Faixada (1/3)',        cat: 'Investimentos',     forn: 'Visual Comunicação', banco: 'PagBank',      val: 900.00,  status: 'Atrasada' },
    { venc: '20/08/2026', desc: 'Seguro (1/10)',        cat: 'Despesas Fixas',    forn: 'Porto Seguro',       banco: 'Mercado Pago', val: 318.70,  status: 'Pendente' },
    { venc: '05/09/2026', desc: 'Folha — 1ª quinzena',  cat: 'Folha de Pagamento',forn: '—',                  banco: 'Mercado Pago', val: 14280.00,status: 'Pendente' },
    { venc: '18/08/2026', desc: 'Energia Elétrica',     cat: 'Estrutura (Custos Fixos)', forn: 'Celesc',      banco: 'PagBank',      val: 2140.55, status: 'Pendente' },
    { venc: '12/08/2026', desc: 'Anúncios Meta',        cat: 'Marketing',         forn: 'Meta Platforms',     banco: 'Mercado Pago', val: 600.00,  status: 'Paga' },
  ];
  const catDespesa = ['CMV','Compras','Delivery','Despesas Fixas','Despesas Operacionais','Estrutura (Custos Fixos)','Folha de Pagamento','Impostos','Investimentos','Manutenção','Marketing'];

  const contasReceber = [
    { venc: '15/08/2026', desc: 'Repasse iFood — ciclo 08/08 a 14/08', cat: 'Delivery', val: 4288.12, status: 'Pendente' },
    { venc: '14/08/2026', desc: 'Fiado — Sandro Beltrame',             cat: 'Fiado',    val: 231.70,  status: 'Pendente' },
    { venc: '12/08/2026', desc: 'Evento corporativo — Weg',            cat: 'Vendas',   val: 1890.00, status: 'Recebida' },
    { venc: '09/08/2026', desc: 'Repasse 99Food',                      cat: 'Delivery', val: 612.40,  status: 'Atrasada' },
  ];

  const equipe = [
    { nome: 'Wesley Camargo',  cargo: 'MOTOBOY',    saldo: -84.00, tel: '(47) 99612-3348', tipo: 'Devendo' },
    { nome: 'Diego Ramos',     cargo: 'MOTOBOY',    saldo: 126.00, tel: '(47) 99870-1122', tipo: 'A receber' },
    { nome: 'Kelvin Souza',    cargo: 'MOTOBOY',    saldo: 98.00,  tel: '(47) 99441-0098', tipo: 'A receber' },
    { nome: 'Ricardo Bastos',  cargo: 'PIZZAIOLO',  saldo: -150.00,tel: '(47) 99225-4410', tipo: 'Devendo' },
    { nome: 'Camila Ferraz',   cargo: 'GERENTE',    saldo: 0,      tel: '(47) 99110-2245', tipo: 'Zerado' },
    { nome: 'Everton Lima',    cargo: 'EXPEDITION', saldo: -32.50, tel: '(47) 99008-7712', tipo: 'Devendo' },
    { nome: 'Aline Prado',     cargo: 'COZINHA',    saldo: 45.00,  tel: '(47) 99771-3320', tipo: 'A receber' },
  ];

  const carteiraMov = [
    { data: '14/08 20:11', func: 'Ricardo Bastos', tipo: 'VALE (Débito)', desc: 'Adiantamento — Retirado do Caixa Físico', val: -150.00 },
    { data: '14/08 19:02', func: 'Aline Prado',    tipo: 'BÔNUS (Crédito)', desc: 'Premiação por produtividade', val: 45.00 },
    { data: '14/08 18:30', func: 'Everton Lima',   tipo: 'Consumo',        desc: 'Consumo Ped #M-38 (Conta Funcionário)', val: -32.50 },
    { data: '13/08 22:40', func: 'Wesley Camargo', tipo: 'VALE (Débito)',  desc: 'Vale combustível', val: -84.00 },
    { data: '13/08 23:55', func: 'Diego Ramos',    tipo: 'Entregas',       desc: 'Acerto turno 13/08 — 21 entregas', val: 126.00 },
  ];

  const motoboys = [
    { nome: 'Wesley Camargo', status: 'ONLINE',  pend: 3, entregas: 14, pagar: 98.00,  turno: 'Aberto 18:02' },
    { nome: 'Diego Ramos',    status: 'ONLINE',  pend: 2, entregas: 11, pagar: 77.00,  turno: 'Aberto 18:15' },
    { nome: 'Kelvin Souza',   status: 'ONLINE',  pend: 1, entregas: 9,  pagar: 63.00,  turno: 'Aberto 19:00' },
    { nome: 'Marcos Vieira',  status: 'OFFLINE', pend: 0, entregas: 0,  pagar: 0,      turno: 'Fechado' },
  ];

  const entregadores = [
    { nome: 'Wesley Camargo', dias: 22, entregas: 318, regs: 12, taxas: 2226.00 },
    { nome: 'Diego Ramos',    dias: 19, entregas: 264, regs: 8,  taxas: 1848.00 },
    { nome: 'Kelvin Souza',   dias: 16, entregas: 201, regs: 5,  taxas: 1407.00 },
    { nome: 'Marcos Vieira',  dias: 7,  entregas: 66,  regs: 2,  taxas: 462.00 },
  ];

  const auditoria = [
    { id: 'D-1042', data: '14/08 19:40', cli: 'Marcia Fernandes', motoboy: '—',      status: 'Em preparo', nfce: 'Pendente',  pag: 'iFood Online',  val: 89.90 },
    { id: 'D-1039', data: '14/08 19:12', cli: 'Juliana Prado',    motoboy: 'Wesley', status: 'Pronto',     nfce: 'Emitida',   pag: 'iFood Online',  val: 76.00 },
    { id: 'D-1035', data: '14/08 18:55', cli: 'Carlos Eduardo',   motoboy: 'Diego',  status: 'Despachado', nfce: 'Emitida',   pag: 'iFood Online',  val: 84.90 },
    { id: 'D-1028', data: '14/08 18:30', cli: 'Renata Kruger',    motoboy: 'Kelvin', status: 'Entregue',   nfce: 'Emitida',   pag: 'iFood Online',  val: 79.90 },
    { id: 'D-1019', data: '14/08 17:44', cli: 'Paulo Henrique',   motoboy: 'Wesley', status: 'Cancelado',  nfce: 'Cancelada', pag: 'Dinheiro',      val: 68.00 },
  ];

  const caixas = [
    { data: '13/08/2026 23:58', resp: 'Camila Ferraz', informado: 4120.50, sistema: 4118.00, status: 'Fechado — diferença R$ 2,50' },
    { data: '12/08/2026 23:41', resp: 'Camila Ferraz', informado: 3880.00, sistema: 3880.00, status: 'Fechado — conferido' },
    { data: '11/08/2026 23:50', resp: 'Everton Lima',  informado: 2914.30, sistema: 2960.00, status: 'Fechado — diferença R$ 45,70' },
  ];

  const nfces = [
    { data: '14/08 19:12', pedido: 'D-1039', fase: 'Autorizada', num: '000012844', cli: 'Juliana Prado',  pag: 'iFood Online', val: 76.00,  status: 'Emitida' },
    { data: '14/08 18:55', pedido: 'D-1035', fase: 'Autorizada', num: '000012843', cli: 'Carlos Eduardo', pag: 'iFood Online', val: 84.90,  status: 'Emitida' },
    { data: '14/08 19:40', pedido: 'D-1042', fase: '—',          num: '—',         cli: 'Marcia F.',      pag: 'iFood Online', val: 89.90,  status: 'Pendente' },
    { data: '14/08 17:44', pedido: 'D-1019', fase: 'Cancelada',  num: '000012840', cli: 'Paulo Henrique', pag: 'Dinheiro',     val: 68.00,  status: 'Cancelada' },
    { data: '14/08 16:20', pedido: 'B-0298', fase: 'Rejeitada',  num: '—',         cli: 'Balcão',         pag: 'Dinheiro',     val: 34.90,  status: 'Erro 539 — duplicidade' },
  ];

  const repasse = {
    vendaProdutos: 554.47, descontoLoja: 9.99, comissaoPct: 12.0, freteRepassado: 54.00,
  };

  const faults = [
    { data: '13/08', pedido: 'D-1011', colab: 'Ricardo Bastos', cargo: 'PIZZAIOLO', tipo: 'Sabor errado', onde: 'Expedição', solucao: 'Refazer', grav: 'Alta',  oque: 'Montou Calabresa no lugar de Portuguesa', insumo: 'Massa + Mussarela', prej: 74.90 },
    { data: '12/08', pedido: 'D-0998', colab: 'Everton Lima',  cargo: 'EXPEDITION',tipo: 'Item faltando',onde: 'Cliente',   solucao: 'Reentrega', grav: 'Alta', oque: 'Esqueceu o refrigerante na sacola', insumo: 'Coca 2L', prej: 22.00 },
    { data: '12/08', pedido: 'D-0991', colab: 'Wesley Camargo',cargo: 'MOTOBOY',   tipo: 'Endereço errado',onde: 'Rua',     solucao: 'Reentrega', grav: 'Média',oque: 'Entregou no número errado', insumo: '—', prej: 12.00 },
    { data: '11/08', pedido: 'B-0271', colab: 'Aline Prado',   cargo: 'COZINHA',   tipo: 'Queimou',      onde: 'Forno',     solucao: 'Refazer',   grav: 'Baixa',oque: 'Passou do tempo no forno', insumo: 'Massa', prej: 18.40 },
    { data: '10/08', pedido: 'D-0954', colab: 'Ricardo Bastos',cargo: 'PIZZAIOLO', tipo: 'Borda errada', onde: 'Expedição', solucao: 'Cortesia',  grav: 'Média',oque: 'Catupiry no lugar de Cheddar', insumo: 'Catupiry', prej: 12.00 },
  ];

  const consents = [
    { data: '14/08 19:41', ip: '191.54.220.118', ua: 'Chrome 141 · Android 15',   tipo: 'Cookies',            status: 'Aceito' },
    { data: '14/08 19:38', ip: '177.92.44.201',  ua: 'Safari 19 · iOS 20',        tipo: 'Política de Privacidade', status: 'Aceito' },
    { data: '14/08 19:02', ip: '191.54.118.7',   ua: 'Chrome 141 · Windows 11',   tipo: 'Cookies',            status: 'Recusado' },
    { data: '14/08 18:20', ip: '189.4.90.55',    ua: 'Firefox 140 · Linux',       tipo: 'Marketing',          status: 'Aceito' },
  ];

  const logs = [
    { data: '14/08 20:11', user: 'Camila Ferraz', acao: 'wallet.entry.create', alvo: 'Ricardo Bastos',  det: 'VALE R$ 150,00 — origem: Caixa Físico' },
    { data: '14/08 19:55', user: 'Camila Ferraz', acao: 'store.toggle',        alvo: 'Benezi Pizzaria', det: 'Loja marcada como ABERTA' },
    { data: '14/08 19:40', user: 'sistema',       acao: 'order.create',        alvo: 'D-1042',          det: 'Pedido recebido via iFood' },
    { data: '14/08 18:02', user: 'Camila Ferraz', acao: 'cash.open',           alvo: 'Caixa #0842',     det: 'Abertura com troco R$ 150,00' },
    { data: '14/08 17:44', user: 'Everton Lima',  acao: 'order.cancel',        alvo: 'D-1019',          det: 'Motivo: cliente desistiu' },
  ];

  const clientes = [
    { nome: 'Marcia Fernandes', tel: '(47) 99881-2204', pedidos: 42, ticket: 82.40, ultimo: '14/08', seg: 'Campeões',   debito: 0 },
    { nome: 'Rodrigo Alves',    tel: '(47) 99120-8871', pedidos: 31, ticket: 118.20,ultimo: '14/08', seg: 'Campeões',   debito: 0 },
    { nome: 'Sandro Beltrame',  tel: '(47) 99442-1180', pedidos: 27, ticket: 96.10, ultimo: '14/08', seg: 'Leais',      debito: 231.70 },
    { nome: 'Juliana Prado',    tel: '(47) 99771-4402', pedidos: 18, ticket: 74.90, ultimo: '14/08', seg: 'Leais',      debito: 0 },
    { nome: 'Carlos Eduardo',   tel: '(47) 99008-3312', pedidos: 9,  ticket: 81.30, ultimo: '14/08', seg: 'Promissores',debito: 0 },
    { nome: 'Renata Kruger',    tel: '(47) 99614-2287', pedidos: 5,  ticket: 79.90, ultimo: '14/08', seg: 'Novatos',    debito: 0 },
    { nome: 'Paulo Henrique',   tel: '(47) 99223-9014', pedidos: 22, ticket: 68.00, ultimo: '01/07', seg: 'Em Risco',   debito: 0 },
    { nome: 'Fabiana Rocha',    tel: '(47) 99500-1123', pedidos: 14, ticket: 91.00, ultimo: '12/05', seg: 'Hibernando', debito: 0 },
    { nome: 'Tiago Nascimento', tel: '(47) 99087-6640', pedidos: 3,  ticket: 58.00, ultimo: '10/08', seg: 'Novatos',    debito: 47.90 },
  ];
  const segmentos = [
    { key: 'todos',      label: 'Todos',        ico: '',   n: 1391 },
    { key: 'debito',     label: 'Com Débito',   ico: '⚠️', n: 18 },
    { key: 'campeoes',   label: 'Campeões',     ico: '💎', n: 96 },
    { key: 'leais',      label: 'Leais',        ico: '🚀', n: 212 },
    { key: 'promissores',label: 'Promissores',  ico: '✅', n: 188 },
    { key: 'risco',      label: 'Em Risco',     ico: '⚠️', n: 143 },
    { key: 'novatos',    label: 'Novatos',      ico: '👶', n: 402 },
    { key: 'hibernando', label: 'Hibernando',   ico: '💤', n: 350 },
  ];

  const mesas = Array.from({ length: 24 }, (_, i) => {
    const ocupadas = [2,4,7,8,12,15,19,21];
    const oc = ocupadas.includes(i + 1);
    return { n: i + 1, status: oc ? 'Ocupada' : 'Livre', val: oc ? [118, 187.4, 64, 92.5, 210, 78, 141.9, 55][ocupadas.indexOf(i+1)] : 0, comanda: oc ? 'C-' + (i + 1) : null };
  });

  const kdsTickets = {
    'MASSA':        [{ id: 'D-1043', min: 3, itens: ['1x Gigante 4 Sabores'] }, { id: 'B-0311', min: 6, itens: ['2x Pequena Mussarela'] }],
    'MONTAGEM':     [{ id: 'D-1042', min: 9, itens: ['1x Grande Calabresa'] }, { id: 'M-0038', min: 12, itens: ['1x Grande Portuguesa'] }],
    'FINALIZAÇÃO':  [{ id: 'D-1040', min: 16, itens: ['1x Grande Calabresa', '1x Grande Marguerita'] }],
  };

  const checklists = [
    { area: 'Recepção', nome: 'Limpeza Diária',              period: 'Diária',    tarefas: 8,  feitas: 6, janela: '08:00 – 11:00' },
    { area: 'Recepção', nome: 'Limpeza Alternada',           period: 'Alternada', tarefas: 2,  feitas: 0, janela: '14:00 – 16:00' },
    { area: 'Recepção', nome: 'Limpeza Semanal',             period: 'Semanal',   tarefas: 4,  feitas: 4, janela: 'Seg 09:00' },
    { area: 'Cozinha',  nome: 'Limpeza Diária',              period: 'Diária',    tarefas: 13, feitas: 11,janela: '15:00 – 17:30' },
    { area: 'Cozinha',  nome: 'Limpeza Semanal',             period: 'Semanal',   tarefas: 8,  feitas: 2, janela: 'Qua 10:00' },
    { area: 'Cozinha',  nome: 'Limpeza Quinzenal',           period: 'Quinzenal', tarefas: 1,  feitas: 0, janela: '1ª e 3ª seg' },
    { area: 'Produção', nome: 'Checklist do líder — diário', period: 'Diária',    tarefas: 16, feitas: 9, janela: '17:00 – 19:00' },
    { area: 'Produção', nome: 'Checklist do líder — semanal',period: 'Semanal',   tarefas: 6,  feitas: 1, janela: 'Dom 16:00' },
    { area: 'Recepção', nome: 'Checklist de Fechamento',     period: 'Diária',    tarefas: 3,  feitas: 0, janela: '23:00 – 00:00' },
  ];

  const promocoes = [
    { nome: 'Combo Benezi',        preco: 114.90, de: '12/06/2026', ate: '24/08/2026', status: 'Ativa' },
    { nome: 'Terça em Dobro',      preco: 89.90,  de: '01/08/2026', ate: '31/08/2026', status: 'Ativa' },
    { nome: 'Doce por R$ 39,90',   preco: 39.90,  de: '01/07/2026', ate: '31/07/2026', status: 'Expirada' },
  ];
  const cupons = [
    { cod: 'BENEZI10',  tipo: '10% off',       uso: 214, limite: 500, status: 'Ativo' },
    { cod: 'VOLTA15',   tipo: 'R$ 15,00 off',  uso: 88,  limite: 200, status: 'Ativo' },
    { cod: 'ANIVER20',  tipo: '20% off',       uso: 37,  limite: '∞', status: 'Ativo' },
    { cod: 'FRETEGRATIS',tipo: 'Frete grátis', uso: 402, limite: 400, status: 'Esgotado' },
  ];

  const campanhas = [
    { nome: 'Sextou! Pizza grande com 15%', segmento: 'Leais + Campeões', envios: 308, abertos: 141, pedidos: 46, status: 'Enviada' },
    { nome: 'Sentimos sua falta (45+ dias)',segmento: 'Hibernando',        envios: 350, abertos: 96,  pedidos: 52, status: 'Automação ativa' },
    { nome: 'Aniversariantes do mês',       segmento: 'Aniversariantes',   envios: 41,  abertos: 33,  pedidos: 19, status: 'Automação ativa' },
  ];

  const conversas = [
    { nome: 'Marcia Fernandes', tel: '(47) 99881-2204', prev: '*PEDIDO CONCLUÍDO!* Valeu pela...', hora: '19:58', unread: 0, loja: 'Benezi Pizzaria' },
    { nome: 'Rodrigo Alves',    tel: '(47) 99120-8871', prev: 'Chega em quanto tempo?',            hora: '19:52', unread: 2, loja: 'Benezi Pizzaria' },
    { nome: 'Sandro Beltrame',  tel: '(47) 99442-1180', prev: 'Pode anotar na conta por favor',    hora: '19:31', unread: 1, loja: 'Benezi Pizzaria' },
    { nome: 'Juliana Prado',    tel: '(47) 99771-4402', prev: 'Obrigada! 🍕',                       hora: '19:20', unread: 0, loja: 'Benezi Pizzaria' },
  ];

  const mensagens = [
    { dir: 'out', txt: '*PEDIDO CONFIRMADO!* Olá Rodrigo, recebemos seu pedido #D-1043 🍕', t: '19:44' },
    { dir: 'out', txt: 'Previsão de entrega: 45 a 60 minutos.', t: '19:44' },
    { dir: 'in',  txt: 'Chega em quanto tempo?', t: '19:52' },
    { dir: 'in',  txt: 'É pro apto 302', t: '19:52' },
  ];

  const eventos = [
    { status: 'OK',   data: '14/08 19:44', evento: 'Purchase',   cli: 'rodrigo.a@...', val: 134.50, origem: 'Facebook CAPI' },
    { status: 'OK',   data: '14/08 19:44', evento: 'Purchase',   cli: 'rodrigo.a@...', val: 134.50, origem: 'Google GA4' },
    { status: 'OK',   data: '14/08 19:41', evento: 'AddToCart',  cli: 'marcia.f@...',  val: 89.90,  origem: 'Facebook CAPI' },
    { status: 'ERRO', data: '14/08 19:12', evento: 'Purchase',   cli: '—',             val: 76.00,  origem: 'Facebook CAPI' },
    { status: 'OK',   data: '14/08 18:55', evento: 'ViewContent',cli: 'carlos.e@...',  val: 0,      origem: 'Google GA4' },
  ];

  const bairros = [
    { nome: 'Centro',           taxa: 6.00,  motoboy: 4.00, km: 1.2 },
    { nome: 'Bucarein',         taxa: 7.00,  motoboy: 5.00, km: 2.1 },
    { nome: 'América',          taxa: 8.00,  motoboy: 5.50, km: 2.8 },
    { nome: 'Costa e Silva',    taxa: 9.00,  motoboy: 6.00, km: 3.4 },
    { nome: 'Iririú',           taxa: 11.00, motoboy: 7.50, km: 4.6 },
    { nome: 'Saguaçu',          taxa: 10.00, motoboy: 7.00, km: 4.0 },
    { nome: 'Anita Garibaldi',  taxa: 12.00, motoboy: 8.00, km: 5.2 },
    { nome: 'Glória',           taxa: 9.00,  motoboy: 6.00, km: 3.6 },
    { nome: 'Floresta',         taxa: 13.00, motoboy: 9.00, km: 6.1 },
  ];

  const aneis = [
    { n: 1, ate: 1.0, cliente: 5.00,  motoboy: 3.50 },
    { n: 2, ate: 2.0, cliente: 7.00,  motoboy: 5.00 },
    { n: 3, ate: 3.0, cliente: 9.00,  motoboy: 6.00 },
    { n: 4, ate: 4.0, cliente: 11.00, motoboy: 7.50 },
    { n: 5, ate: 5.0, cliente: 13.00, motoboy: 9.00 },
    { n: 6, ate: 6.5, cliente: 16.00, motoboy: 11.00 },
    { n: 7, ate: 8.0, cliente: 19.00, motoboy: 13.00 },
  ];

  const faixasKm = [
    { de: 0,   ate: 2,  cliente: 6.00,  motoboy: 4.00 },
    { de: 2,   ate: 4,  cliente: 9.00,  motoboy: 6.00 },
    { de: 4,   ate: 6,  cliente: 13.00, motoboy: 9.00 },
    { de: 6,   ate: 10, cliente: 19.00, motoboy: 13.00 },
  ];

  const cargos = ['DONO','GERENTE','PIZZAIOLO','COZINHA','EXPEDITION','MOTOBOY','VIEWER','Forno','Garçom'];
  const pagamentos = ['Em Aberto','🤝 Fiado em aberto','✅ Fiado quitado','Abatimento','Cortesia / Isento','🧑‍🍳 Conta Funcionário','💵 Dinheiro','💠 Pix','🔗 Pix Online','💳 Cartão Crédito','💳 Cartão Débito','Fiado / Carteira','iFood','99Food','Anota AI','Aiqfome','iFood Online'];

  return {
    orders, platMeta, produtos, categorias, combos, bordas, adicionais, bases, tamanhos, setoresKds, categoriasSemSetor,
    insumos, catInsumo, movimentos, perdas, fichas, ordensProd, fornecedores, pedidosCompra, notasFiscais, consumo,
    depositos, transferencias, lotes, contasPagar, catDespesa, contasReceber, equipe, carteiraMov, motoboys, entregadores,
    auditoria, caixas, nfces, repasse, faults, consents, logs, clientes, segmentos, mesas, kdsTickets, checklists,
    promocoes, cupons, campanhas, conversas, mensagens, eventos, bairros, aneis, faixasKm, cargos, pagamentos,
  };
})();
