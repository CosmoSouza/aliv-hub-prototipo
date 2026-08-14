/* ============================================================
   ALIV Hub — Protótipo | Módulo Estoque (13 abas)
   ============================================================ */
(function () {
  const U = window.UI, D = window.DB;
  const V = (window.VIEWS = window.VIEWS || {});

  const ABAS = [
    ['visao-geral', 'Visão Geral'], ['conferencia', 'Conferência Digital'], ['entradas-saidas', 'Entradas e Saídas'],
    ['perdas', 'Controle de Perdas'], ['fichas-producao', 'Fichas e Produção'], ['ordens-producao', 'Ordens de Produção'],
    ['fornecedores', 'Fornecedores'], ['pedidos-de-compra', 'Pedidos de Compra'], ['notas-fiscais', 'Notas Fiscais'],
    ['consumo', 'Relatório de Consumo'], ['previsao-ia', 'Previsão IA'], ['depositos', 'Depósitos'], ['validade', 'Validade'],
  ];

  const abas = (active) => U.tabs(ABAS.map(([k, l]) => ({ key: '/admin/inventory/' + k, label: l })), '/admin/inventory/' + active, 'goto');

  const wrap = (active, title, sub, actions, body) => U.page({
    crumb: '/admin/inventory/' + active, title, sub, actions, body: abas(active) + body,
  });

  /* ---------------- Visão Geral ---------------- */
  V['/admin/inventory/visao-geral'] = function () {
    const criticos = D.insumos.filter((i) => i.saldo < i.min);
    return wrap('visao-geral', 'Estoque — Visão Geral',
      'Saldo de todos os insumos, com efeito cascata: pausar um insumo pausa também os produtos que o usam.',
      `${U.btn('Novo insumo', { icon: '➕', variant: 'primary', action: 'demo', arg: 'Abrindo cadastro de insumo.' })}
       ${U.btn('Categorias/Unidades', { icon: '🏷️', action: 'demo', arg: 'Gerenciando categorias e unidades.' })}
       ${U.btn('Importar nota', { icon: '📄', action: 'demo', arg: 'Selecione o XML da NF-e.' })}
       ${U.btn('Reposição urgente', { icon: '🚨', action: 'demo', arg: `${criticos.length} insumos abaixo do mínimo enviados para pedido de compra.` })}
       ${U.btn('Imprimir lista', { icon: '🖨️', action: 'demo', arg: 'Gerando lista de contagem em PDF…' })}`,
      U.kpis([
        { label: 'Insumos cadastrados', value: D.insumos.length + ' de 132' },
        { label: 'Abaixo do mínimo', value: criticos.length, tone: 'danger', foot: 'reposição urgente sugerida' },
        { label: 'Saldo negativo', value: D.insumos.filter((i) => i.saldo < 0).length, tone: 'warn', foot: 'consumo sem produção lançada' },
        { label: 'Valor em estoque', value: U.brl(32442.90), tone: 'accent' },
      ], 4) + `
      <div class="toolbar">
        ${U.search('Buscar por nome ou código…')}
        <select class="select"><option>Todas as categorias</option>${D.catInsumo.map((c) => `<option>${c}</option>`).join('')}</select>
        <select class="select"><option>Todos os depósitos</option>${D.depositos.map((d) => `<option>${d.nome}</option>`).join('')}</select>
      </div>` +
      U.card({ flush: true, body: U.table(
        [{ label: 'Insumo' }, { label: 'Categoria' }, { label: 'Un.' }, { label: 'Saldo', align: 'right' }, { label: 'Mínimo', align: 'right' }, { label: 'Custo méd.', align: 'right' }, { label: 'Depósito' }, { label: 'Ações', align: 'right' }],
        D.insumos.map((i) => [
          `<span class="cell-strong">${i.nome}</span>`, i.cat, i.un,
          `<span class="${i.saldo < 0 ? 'neg' : i.saldo < i.min ? 'neg' : ''}">${U.num(i.saldo, i.un === 'un' ? 0 : 3)}</span>`,
          U.num(i.min), U.brl(i.custo), `<span class="hint">${i.dep}</span>`,
          U.rowActions([
            { i: '⏸️', t: 'Pausar insumo (e os produtos que o usam)', action: 'pausar-insumo', arg: i.nome },
            { i: '🏷️', t: 'Imprimir etiqueta de validade' },
            { i: '📈', t: 'Histórico de preços' },
            { i: '✏️', t: 'Editar' },
            { i: '🗑️', t: 'Excluir (exige autorização)', action: 'excluir-insumo', arg: i.nome },
          ]),
        ])) }));
  };

  /* ---------------- Conferência ---------------- */
  V['/admin/inventory/conferencia'] = () => wrap('conferencia', 'Conferência Digital',
    'Contagem de inventário por depósito. A sessão fica aberta até você finalizar ou cancelar.',
    `${U.btn('Histórico', { icon: '🕓', action: 'demo', arg: 'Abrindo histórico de conferências.' })}
     ${U.btn('CANCELAR', { variant: 'danger', action: 'demo', arg: 'Conferência #212 cancelada — nada foi gravado.' })}
     ${U.btn('FINALIZAR', { variant: 'primary', action: 'demo', arg: 'Conferência #212 finalizada — 3 acertos gerados em Entradas e Saídas.' })}`,
    U.note('Sessão <b>#212 — Em Andamento</b> · Depósito Principal · iniciada às 17:40 por Camila Ferraz. Quantidade aceita valor negativo para retirar do saldo.', 'warn', '⏱️') + `
    <div class="sp16"></div>
    <div class="toolbar">
      <select class="select"><option>Depósito Principal</option><option>Depósito Bebidas</option><option>Câmara Fria</option></select>
      ${U.search('Filtrar produto…')}
      <select class="select"><option>Todas as categorias</option>${D.catInsumo.map((c) => `<option>${c}</option>`).join('')}</select>
    </div>` +
    U.card({ flush: true, body: U.table(
      [{ label: 'Insumo' }, { label: 'Saldo sistema', align: 'right' }, { label: 'Contado', align: 'right' }, { label: 'Diferença', align: 'right' }, { label: '' }],
      D.insumos.slice(0, 8).map((i, idx) => {
        const contado = [148.5, 20.9, 18.9, 8.0, 11.0, 620, 145, 84][idx];
        const dif = contado - i.saldo;
        return [`<span class="cell-strong">${i.nome}</span><div class="cell-sub">${i.un}</div>`,
          U.num(i.saldo, 3),
          `<input class="input" style="width:110px;text-align:right" value="${U.num(contado, 3)}">`,
          `<span class="${dif < 0 ? 'neg' : dif > 0 ? 'pos' : 'hint'}">${dif > 0 ? '+' : ''}${U.num(dif, 3)}</span>`,
          U.btn('Zerar', { sm: true, action: 'demo', arg: `${i.nome} zerado na contagem.` })];
      })) }));

  /* ---------------- Entradas e Saídas ---------------- */
  V['/admin/inventory/entradas-saidas'] = () => wrap('entradas-saidas', 'Entradas e Saídas',
    'Todo movimento de estoque passa por aqui — inclusive a baixa automática por pedido.',
    '',
    `<div class="grid" style="grid-template-columns:320px 1fr;gap:14px">
      ${U.card({ title: 'Nova Movimentação', body: `
        <div class="stack">
          ${U.field('Ingrediente', `<select class="select">${D.insumos.map((i) => `<option>${i.nome}</option>`).join('')}</select>`)}
          <div class="grid g2" style="gap:10px">
            ${U.field('Quantidade', `<input class="input" placeholder="0,000">`)}
            ${U.field('Unidade', `<select class="select"><option>kg</option><option>L</option><option>un</option></select>`)}
          </div>
          ${U.field('Depósito', `<select class="select">${D.depositos.map((d) => `<option>${d.nome}</option>`).join('')}</select>`)}
          ${U.field('Tipo', `<select class="select"><option>Entrada (+)</option><option>Saída (−)</option><option>Perda (!)</option><option>Balanço (=)</option></select>`)}
          ${U.field('Motivo', `<textarea class="input" style="min-height:60px"></textarea>`)}
          ${U.btn('Lançar movimentação', { variant: 'primary', action: 'demo', arg: 'Movimentação lançada e registrada no histórico.' })}
        </div>` })}
      ${U.card({ title: 'Histórico', sub: 'últimos movimentos', flush: true, body: U.table(
        [{ label: 'Data' }, { label: 'Item' }, { label: 'Pedido' }, { label: 'Tipo' }, { label: 'Qtd (uso)', align: 'right' }, { label: 'Depósito' }, { label: 'Motivo' }],
        D.movimentos.map((m) => [`<span class="mono hint">${m.data}</span>`, `<span class="cell-strong">${m.item}</span>`,
          m.pedido === '—' ? '<span class="hint">—</span>' : `<span class="mono">${m.pedido}</span>`,
          U.badge(m.tipo, m.tipo.startsWith('Entrada') ? 'ok' : m.tipo.startsWith('Perda') ? 'danger' : m.tipo.startsWith('Balanço') ? 'info' : 'warn'),
          `<span class="mono">${m.qtd}</span>`, m.dep, `<span class="hint">${m.motivo}</span>`])) })}
    </div>`);

  /* ---------------- Perdas ---------------- */
  V['/admin/inventory/perdas'] = function () {
    const tot = (t) => D.perdas.filter((p) => p.tipo === t).reduce((a, b) => a + b.val, 0);
    const qtd = (t) => D.perdas.filter((p) => p.tipo === t).length;
    return wrap('perdas', 'Controle de Perdas',
      'Três naturezas de perda, sempre com responsável e prejuízo em R$.',
      `${U.btn('Unificar', { icon: '🔗', action: 'demo', arg: 'Selecione os lançamentos para unificar em um só.' })}
       ${U.btn('Exportar PDF', { icon: '📄', action: 'demo', arg: 'Relatório de perdas gerado em PDF.' })}`,
      U.kpis([
        { label: '🗑️ Desperdício', value: U.brl(tot('Desperdício')), foot: qtd('Desperdício') + ' movimentos', tone: 'danger' },
        { label: '📋 Acerto de contagem', value: U.brl(tot('Acerto de contagem')), foot: qtd('Acerto de contagem') + ' movimentos', tone: 'warn' },
        { label: '🎁 Cortesia / cancelamento', value: U.brl(tot('Cortesia / cancelamento')), foot: qtd('Cortesia / cancelamento') + ' movimentos', tone: 'accent' },
      ], 3) + `
      <div class="toolbar">
        ${U.chips([{ key: 'perda', label: 'Perda (saídas)' }, { key: 'sobra', label: 'Sobra (entradas)' }], 'perda', 'demo')}
        <input class="input" type="date" value="2026-08-01"><span class="hint">até</span><input class="input" type="date" value="2026-08-14">
        ${U.search('Buscar item ou responsável…')}
      </div>` +
      U.card({ flush: true, body: U.table(
        [{ label: 'Data' }, { label: 'Item' }, { label: 'Qtd', align: 'right' }, { label: 'Tipo' }, { label: 'Motivo' }, { label: 'Resp.' }, { label: 'R$', align: 'right' }],
        D.perdas.map((p) => [`<span class="mono hint">${p.data}</span>`, `<span class="cell-strong">${p.item}</span>`, `<span class="mono">${p.qtd}</span>`,
          U.badge(p.tipo, p.tipo === 'Desperdício' ? 'danger' : p.tipo === 'Acerto de contagem' ? 'warn' : 'accent'),
          `<span class="hint">${p.motivo}</span>`, p.resp, `<span class="neg">${U.brl(p.val)}</span>`])) }));
  };

  /* ---------------- Fichas e Produção ---------------- */
  V['/admin/inventory/fichas-producao'] = () => wrap('fichas-producao', 'Fichas e Produção',
    'Receitas que transformam insumos em sub-produtos. Saldo negativo indica consumo sem produção lançada.',
    U.btn('+ Nova ficha técnica', { variant: 'primary', action: 'demo', arg: 'Abrindo editor de ficha técnica.' }),
    U.card({ flush: true, body: U.table(
      [{ label: 'Receita' }, { label: 'Rendimento' }, { label: 'Itens', align: 'right' }, { label: 'Saldo atual', align: 'right' }, { label: 'Ações', align: 'right' }],
      D.fichas.map((f) => [`<span class="cell-strong">${f.nome}</span>`, f.rende, f.itens,
        `<span class="${f.saldo < 0 ? 'neg' : 'pos'}">${U.num(f.saldo, 1)} ${f.un}</span>`,
        U.rowActions([{ i: '🏭', t: 'Produzir agora' }, { i: '🧪', t: 'Ver insumos' }, { i: '✏️', t: 'Editar' }])])) })
    + '<div class="sp16"></div>'
    + U.note('<b>MOLHO DE TOMATE</b> e <b>CEBOLA CARAMELIZADA</b> estão negativos: o cardápio consumiu a receita mas nenhuma ordem de produção foi lançada.', 'warn', '⚠️'));

  /* ---------------- Ordens de Produção ---------------- */
  V['/admin/inventory/ordens-producao'] = () => wrap('ordens-producao', 'Ordens de Produção',
    'Cada ordem executada baixa os insumos da ficha e credita o sub-produto.',
    U.btn('+ Nova Ordem', { variant: 'primary', action: 'demo', arg: 'Selecione a receita e a quantidade a produzir.' }),
    U.tabs([{ key: 'pend', label: 'Pendentes', count: 1 }, { key: 'exec', label: 'Executadas', count: 2 }, { key: 'canc', label: 'Canceladas', count: 1 }], 'pend', 'demo')
    + U.card({ flush: true, body: U.table(
      [{ label: 'Ordem' }, { label: 'Receita' }, { label: 'Quantidade' }, { label: 'Data' }, { label: 'Responsável' }, { label: 'Status' }, { label: 'Ações', align: 'right' }],
      D.ordensProd.map((o) => [`<span class="mono">${o.id}</span>`, `<span class="cell-strong">${o.receita}</span>`, o.qtd, o.data, o.resp,
        U.badge(o.status, o.status === 'Executada' ? 'ok' : o.status === 'Pendente' ? 'warn' : 'danger'),
        U.rowActions([{ i: '▶️', t: 'Executar' }, { i: '✏️', t: 'Editar' }, { i: '✖️', t: 'Cancelar' }])])) }));

  /* ---------------- Fornecedores ---------------- */
  V['/admin/inventory/fornecedores'] = () => wrap('fornecedores', 'Fornecedores', 'Cadastro usado nas notas de entrada e nas contas a pagar.',
    U.btn('+ Novo fornecedor', { variant: 'primary', action: 'demo', arg: 'Abrindo cadastro de fornecedor.' }),
    U.card({ flush: true, body: U.table(
      [{ label: 'Empresa / Razão social' }, { label: 'Documentos' }, { label: 'Contato / Vendedor' }, { label: 'Ações', align: 'right' }],
      D.fornecedores.map((f) => [`<span class="cell-strong">${f.razao}</span>`,
        `<span class="mono">CNPJ ${f.cnpj}</span><div class="cell-sub mono">IE ${f.ie}</div>`, f.contato,
        U.rowActions([{ i: '📦', t: 'Pedidos de compra' }, { i: '✏️', t: 'Editar' }, { i: '🗑️', t: 'Excluir' }])])) }));

  /* ---------------- Pedidos de Compra ---------------- */
  V['/admin/inventory/pedidos-de-compra'] = function () {
    const modo = window.STATE.pcView || 'lista';
    return wrap('pedidos-de-compra', 'Pedidos de Compra', 'Do pedido ao fornecedor até a entrada da NF-e.',
      `<div class="seg">
         <button class="${modo === 'visual' ? 'is-active' : ''}" data-action="pc-view" data-arg="visual">Modo Visual</button>
         <button class="${modo === 'lista' ? 'is-active' : ''}" data-action="pc-view" data-arg="lista">Lista</button>
       </div>${U.btn('+ Novo pedido', { variant: 'primary', action: 'demo', arg: 'Abrindo pedido de compra.' })}`,
      modo === 'visual'
        ? `<div class="grid g3">${D.pedidosCompra.map((p) => U.card({ body: `
            <div class="row"><span class="mono cell-strong">${p.id}</span><span class="right"></span>
              ${U.badge(p.status, p.status === 'Concluído' ? 'ok' : p.status === 'Pendente' ? 'warn' : 'danger')}</div>
            <div style="font-weight:600;margin-top:8px">${p.forn}</div>
            <div class="hint">${p.itens} itens · ${p.data}</div>
            <div class="sp8"></div><div class="kpi-value" style="font-size:18px">${U.brl(p.val)}</div>` })).join('')}</div>`
        : U.card({ flush: true, body: U.table(
            [{ label: 'Pedido' }, { label: 'Fornecedor' }, { label: 'Itens', align: 'right' }, { label: 'Valor', align: 'right' }, { label: 'Data' }, { label: 'Status' }, { label: 'Ações', align: 'right' }],
            D.pedidosCompra.map((p) => [`<span class="mono">${p.id}</span>`, `<span class="cell-strong">${p.forn}</span>`, p.itens, U.brl(p.val), p.data,
              U.badge(p.status, p.status === 'Concluído' ? 'ok' : p.status === 'Pendente' ? 'warn' : 'danger'),
              U.rowActions([{ i: '👁️', t: 'Ver' }, { i: '📄', t: 'Casar com NF' }, { i: '✖️', t: 'Cancelar' }])])) }));
  };

  /* ---------------- Notas Fiscais ---------------- */
  V['/admin/inventory/notas-fiscais'] = () => wrap('notas-fiscais', 'Notas Fiscais (NF-e de entrada)',
    'Integração SEFAZ puxa automaticamente as NF-e emitidas contra o CNPJ da loja.',
    `${U.btn('Importar nota (XML)', { icon: '📄', action: 'demo', arg: 'Selecione o XML da NF-e.' })}
     ${U.btn('Sincronizar SEFAZ', { icon: '🔄', variant: 'primary', action: 'demo', arg: 'Consultando SEFAZ… 2 novas notas capturadas.' })}`,
    U.kpis([
      { label: 'Notas capturadas (SEFAZ)', value: 135, foot: 'contra o CNPJ da loja' },
      { label: 'Aguardando conferência', value: 1, tone: 'warn' },
      { label: 'Valor do mês', value: U.brl(48221.30), tone: 'accent' },
    ], 3) +
    U.card({ title: 'Notas Capturadas (SEFAZ)', flush: true, body: U.table(
      [{ label: 'Fornecedor' }, { label: 'NF' }, { label: 'Emissão' }, { label: 'Valor', align: 'right' }, { label: 'Status' }, { label: 'Baixa' }, { label: 'Ação', align: 'right' }],
      D.notasFiscais.map((n) => [`<span class="cell-strong">${n.forn}</span>`, `<span class="mono">${n.nf}</span>`, n.emissao, U.brl(n.val),
        U.badge(n.status, n.status === 'Conferida' ? 'ok' : 'warn'), n.baixa === 'Sim' ? U.badge('Sim', 'ok') : '<span class="hint">—</span>',
        n.status === 'Conferida' ? U.btn('Ver', { sm: true, action: 'demo', arg: 'Abrindo NF ' + n.nf }) : U.btn('Conferir', { sm: true, variant: 'primary', action: 'demo', arg: 'Casando itens da NF com os insumos do estoque…' })])) })
    + '<div class="sp16"></div>'
    + U.note('Ao conferir, o sistema dá entrada no estoque e cria automaticamente a conta a pagar <span class="mono">Compra {FORNECEDOR} - NF {nº} (Ped #{id})</span>.', null, '🔗'));

  /* ---------------- Consumo ---------------- */
  V['/admin/inventory/consumo'] = () => wrap('consumo', 'Relatório de Consumo (CMV)',
    'Consumo calculado pela ficha técnica, com o custo de mercadoria vendida por insumo.',
    U.btn('Exportar PDF', { icon: '📄', action: 'demo', arg: 'Relatório de consumo exportado.' }),
    `<div class="toolbar">
      ${U.chips([
        { key: 'liq', label: 'Saldo Líquido' }, { key: 'ent', label: 'Entradas Totais' }, { key: 'sai', label: 'Saídas (ficha técnica)' },
        { key: 'per', label: 'Perdas (todas)' }, { key: 'est', label: 'Apenas Estornos' },
      ], 'sai', 'demo')}
      <input class="input" type="date" value="2026-08-01"><span class="hint">até</span><input class="input" type="date" value="2026-08-14">
    </div>` +
    U.card({ flush: true, body: U.table(
      [{ label: 'Insumo' }, { label: 'Categoria' }, { label: 'Qtd em estoque', align: 'right' }, { label: 'Qtd em saída', align: 'right' }, { label: 'Produção', align: 'right' }, { label: 'Custo (CMV)', align: 'right' }],
      D.consumo.map((c) => [`<span class="cell-strong">${c.insumo}</span>`, c.cat,
        `<span class="${c.estoque < 0 ? 'neg' : ''}">${U.num(c.estoque, 1)}</span>`, U.num(c.saida, 1), U.num(c.prod, 1),
        `<span class="cell-strong">${U.brl(c.cmv)}</span>`])) })
    + `<div class="sp16"></div><div class="calcbox">
        <div class="calc-line"><span>CMV total do período</span><span>${U.brl(D.consumo.reduce((a, b) => a + b.cmv, 0))}</span></div>
        <div class="calc-line"><span>Faturamento do período</span><span>${U.brl(21440.80)}</span></div>
        <div class="calc-line total"><span>CMV %</span><span>${((D.consumo.reduce((a, b) => a + b.cmv, 0) / 21440.80) * 100).toFixed(1).replace('.', ',')}%</span></div>
      </div>`);

  /* ---------------- Previsão IA ---------------- */
  V['/admin/inventory/previsao-ia'] = () => wrap('previsao-ia', 'Previsão IA de Compras',
    'Analisa o histórico de consumo e os níveis de estoque pra sugerir o que comprar.',
    '',
    `<div class="grid" style="grid-template-columns:300px 1fr;gap:14px">
      ${U.card({ title: 'Parâmetros', body: `<div class="stack">
        ${U.field('Analisar de', `<input class="input" type="date" value="2026-07-14">`)}
        ${U.field('Até', `<input class="input" type="date" value="2026-08-14">`)}
        ${U.field('Cobrir quantos dias', `<input class="input" type="number" value="7">`)}
        ${U.btn('Calcular', { variant: 'primary', action: 'demo', arg: 'Analisando 31 dias de consumo…' })}
      </div>` })}
      ${U.card({ title: 'Sugestão de compra', sub: 'cobertura de 7 dias', flush: true, body: U.table(
        [{ label: 'Insumo' }, { label: 'Consumo/dia', align: 'right' }, { label: 'Saldo', align: 'right' }, { label: 'Precisa', align: 'right' }, { label: 'Comprar', align: 'right' }, { label: 'Custo est.', align: 'right' }],
        [['Mussarela Fatiada', '4,4 kg', '22,4', '30,8', '<b>10,0 kg</b>', U.brl(389.00)],
         ['Farinha de Trigo Tipo 1', '6,6 kg', '148,5', '46,2', '<span class="hint">—</span>', U.brl(0)],
         ['Calabresa Defumada', '2,0 kg', '18,9', '14,0', '<span class="hint">—</span>', U.brl(0)],
         ['Caixa Pizza Gigante', '18 un', '145', '126', '<b>100 un</b>', U.brl(175.00)],
         ['Catupiry Original', '1,0 kg', '11,0', '7,0', '<span class="hint">—</span>', U.brl(0)],
         ['Cebola', '1,1 kg', '9,6', '7,7', '<b>5,0 kg</b>', U.brl(27.00)]]) })}
    </div>`);

  /* ---------------- Depósitos ---------------- */
  V['/admin/inventory/depositos'] = () => wrap('depositos', 'Depósitos', 'Múltiplos depósitos com transferência item a item ou em massa.',
    `${U.btn('Transferir Item', { icon: '↔️', action: 'demo', arg: 'Selecione o item, a origem e o destino.' })}
     ${U.btn('Transferir em Massa', { icon: '📦', action: 'demo', arg: 'Selecione vários itens para transferir de uma vez.' })}
     ${U.btn('+ Novo Depósito', { variant: 'primary', action: 'demo', arg: 'Abrindo cadastro de depósito.' })}`,
    `<div class="grid g3" style="margin-bottom:14px">${D.depositos.map((d) => U.card({
      body: `<div style="font-weight:700">${d.nome}</div><div class="hint">${d.itens} itens</div>
             <div class="kpi-value" style="font-size:19px;margin-top:6px">${U.brl(d.valor)}</div>` })).join('')}</div>`
    + U.card({ title: 'Transferências Recentes', flush: true, body: U.table(
      [{ label: 'Data' }, { label: 'Item' }, { label: 'Qtd' }, { label: 'De' }, { label: 'Para' }, { label: 'Responsável' }],
      D.transferencias.map((t) => [`<span class="mono hint">${t.data}</span>`, `<span class="cell-strong">${t.item}</span>`, `<span class="mono">${t.qtd}</span>`, t.de, t.para, t.resp])) }));

  /* ---------------- Validade ---------------- */
  V['/admin/inventory/validade'] = () => wrap('validade', 'Controle de Validade', 'Rastreio por lote, com impressão de etiqueta.',
    U.btn('+ Novo lote', { variant: 'primary', action: 'demo', arg: 'Abrindo cadastro de lote.' }),
    U.card({ flush: true, body: U.table(
      [{ label: 'Insumo' }, { label: 'Validade' }, { label: 'Qtd', align: 'right' }, { label: 'Lote' }, { label: 'Situação' }, { label: 'Ações', align: 'right' }],
      D.lotes.map((l) => [`<span class="cell-strong">${l.insumo}</span>`, l.validade, `<span class="mono">${l.qtd}</span>`, `<span class="mono">${l.lote}</span>`,
        l.dias <= 2 ? U.badge('Vence em ' + l.dias + 'd', 'danger') : l.dias <= 5 ? U.badge('Vence em ' + l.dias + 'd', 'warn') : U.badge(l.dias + ' dias', 'ok'),
        U.rowActions([{ i: '🏷️', t: 'Imprimir etiqueta' }, { i: '🗑️', t: 'Registrar perda' }])])) }));
})();
