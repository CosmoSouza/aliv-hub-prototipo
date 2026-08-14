/* ============================================================
   ALIV Hub — Protótipo | Módulo Financeiro (11 abas) + Fiscal
   ============================================================ */
(function () {
  const U = window.UI, D = window.DB;
  const V = (window.VIEWS = window.VIEWS || {});

  const ABAS = [
    ['/admin/finance/caixa', 'Frente de Caixa'], ['/admin/finance/contas', 'Contas a Pagar'],
    ['/admin/finance/receber', 'Contas a Receber'], ['/admin/finance/equipe', 'Carteira da Equipe'],
    ['/admin/finance/tips', 'Rateio Taxa de Serviço'], ['/admin/finance/motoboys', 'Turno Motoboys'],
    ['/admin/finance/entregadores', 'Relatório Entregadores'], ['/admin/finance/auditoria', 'Auditoria de Pedidos'],
    ['/admin/nfes', 'Emissão Fiscal (NFC-e)'], ['/admin/finance/historico', 'Histórico de Caixas'],
    ['/admin/finance/repasses', 'Previsão de Repasses'],
  ];
  const abas = (active) => U.tabs(ABAS.map(([k, l]) => ({ key: k, label: l })), active, 'goto');
  const wrap = (route, title, sub, actions, body) => U.page({ crumb: route, title, sub, actions, body: abas(route) + body });

  /* ---------------- Frente de Caixa ---------------- */
  V['/admin/finance/caixa'] = function () {
    const aberto = window.STATE.caixaAberto;
    return wrap('/admin/finance/caixa', 'Frente de Caixa',
      'Abertura, sangria/suprimento, conferência e fechamento do caixa.',
      aberto
        ? `${U.btn('Sangria', { icon: '📤', action: 'demo', arg: 'Registrando sangria — informe o valor e o destino.' })}
           ${U.btn('Suprimento', { icon: '📥', action: 'demo', arg: 'Registrando suprimento no caixa.' })}
           ${U.btn('Fechar caixa', { variant: 'danger', action: 'fechar-caixa' })}`
        : U.btn('Abrir caixa', { variant: 'primary', icon: '🔓', action: 'abrir-caixa' }),
      aberto
        ? U.kpis([
            { label: 'Sessão', value: '#0842', foot: 'aberta 14/08 18:02 por Camila Ferraz' },
            { label: 'Troco de abertura', value: U.brl(150.00), foot: 'reservado no último fechamento' },
            { label: 'Vendas em dinheiro', value: U.brl(1284.50), tone: 'ok' },
            { label: 'Saldo em gaveta', value: U.brl(1284.50 + 150 - 150), tone: 'accent', foot: 'já descontado 1 vale de R$ 150,00' },
          ], 4) +
          `<div class="grid g2">
            ${U.card({ title: 'Movimentos da sessão', flush: true, body: U.table(
              [{ label: 'Hora' }, { label: 'Tipo' }, { label: 'Descrição' }, { label: 'Valor', align: 'right' }],
              [['18:02', U.badge('Abertura', 'info'), 'Troco reservado do fechamento anterior', U.brl(150)],
               ['19:14', U.badge('Venda', 'ok'), 'Pedido B-0309 — Pix', U.brl(92)],
               ['19:38', U.badge('Venda', 'ok'), 'Pedido B-0311 — Dinheiro', U.brl(71.8)],
               ['20:11', U.badge('Vale', 'danger'), 'Ricardo Bastos — Retirado da gaveta', `<span class="neg">${U.brl(-150)}</span>`]]) })}
            ${U.card({ title: 'Formas de pagamento no turno', body: U.bars([
              { k: '💵 Dinheiro', v: 1284.5, d: U.brl(1284.5) }, { k: '💠 Pix', v: 2210.0, d: U.brl(2210) },
              { k: '💳 Crédito', v: 1890.4, d: U.brl(1890.4) }, { k: '💳 Débito', v: 940.0, d: U.brl(940) },
              { k: '🔴 iFood Online', v: 4288.1, d: U.brl(4288.1) },
            ]) })}
          </div>`
        : U.note('O caixa está <b>fechado</b>. O PDV fica travado até a abertura — nenhum pedido pode ser salvo. Troco reservado no último fechamento: <b>R$ 150,00</b>.', 'danger', '🔒')
          + '<div class="sp16"></div>'
          + U.card({ title: 'Abertura de caixa', body: `<div class="grid g2">
              ${U.field('Responsável', `<select class="select"><option>Camila Ferraz — GERENTE</option></select>`)}
              ${U.field('Troco inicial', `<input class="input" value="R$ 150,00">`)}
            </div><div class="sp16"></div>${U.btn('Confirmar abertura', { variant: 'primary', action: 'abrir-caixa' })}` }));
  };

  /* ---------------- Contas a Pagar ---------------- */
  V['/admin/finance/contas'] = function () {
    const hoje = D.contasPagar.filter((c) => c.status === 'Vence hoje');
    const atras = D.contasPagar.filter((c) => c.status === 'Atrasada');
    const soma = (arr) => arr.reduce((a, b) => a + b.val, 0);
    return wrap('/admin/finance/contas', 'Contas a Pagar',
      'Lançamentos manuais, parcelados e os gerados automaticamente pelas NF-e de compra.',
      `${U.btn('HOJE', { action: 'demo', arg: hoje.length + ' conta(s) vencendo hoje.' })}
       ${U.btn('ATRASADAS', { variant: 'danger', action: 'demo', arg: atras.length + ' conta(s) em atraso.' })}
       ${U.btn('NOVA CONTA', { variant: 'primary', action: 'demo', arg: 'Abrindo lançamento de conta a pagar.' })}`,
      U.kpis([
        { label: 'Vence hoje', value: U.brl(soma(hoje)), foot: hoje.length + ' conta(s)', tone: 'warn' },
        { label: 'Atrasadas', value: U.brl(soma(atras)), foot: atras.length + ' conta(s)', tone: 'danger' },
        { label: 'Próximos 30 dias', value: U.brl(soma(D.contasPagar.filter((c) => c.status === 'Pendente'))) },
        { label: 'Pago no mês', value: U.brl(soma(D.contasPagar.filter((c) => c.status === 'Paga'))), tone: 'ok' },
      ], 4) + `
      <div class="toolbar">
        ${U.search('Buscar descrição ou fornecedor…')}
        <select class="select"><option>Todas as categorias</option>${D.catDespesa.map((c) => `<option>${c}</option>`).join('')}</select>
        <select class="select"><option>Todas as contas bancárias</option><option>Mercado Pago</option><option>PagBank</option></select>
      </div>` +
      U.card({ flush: true, body: U.table(
        [{ label: 'Vencimento' }, { label: 'Descrição' }, { label: 'Categoria' }, { label: 'Fornecedor' }, { label: 'Conta' }, { label: 'Valor', align: 'right' }, { label: 'Status' }, { label: 'Ações', align: 'right' }],
        D.contasPagar.map((c) => [c.venc, `<span class="cell-strong">${c.desc}</span>`, U.badge(c.cat), `<span class="hint">${c.forn}</span>`, `<span class="hint">${c.banco}</span>`,
          U.brl(c.val), U.badge(c.status, c.status === 'Atrasada' ? 'danger' : c.status === 'Paga' ? 'ok' : 'warn'),
          U.rowActions([{ i: '✅', t: 'Dar baixa' }, { i: '✏️', t: 'Editar' }, { i: '🗑️', t: 'Excluir' }])])) })
      + '<div class="sp16"></div>'
      + U.note('Parcelamentos aparecem com a parcela na descrição — <b>Faixada (1/3)</b>, <b>Seguro (1/10)</b>. Compras conferidas geram <span class="mono">Compra {FORNECEDOR} - NF {nº} (Ped #{id})</span> automaticamente.', null, '🔁'));
  };

  /* ---------------- Contas a Receber ---------------- */
  V['/admin/finance/receber'] = function () {
    const t = window.STATE.receberTab || 'pend';
    let list = D.contasReceber;
    if (t === 'pend') list = list.filter((c) => c.status !== 'Recebida');
    if (t === 'receb') list = list.filter((c) => c.status === 'Recebida');
    return wrap('/admin/finance/receber', 'Contas a Receber', 'Repasses de plataforma, fiado e vendas diretas.',
      `${U.btn('HOJE', { action: 'demo', arg: '1 recebimento previsto para hoje.' })}
       ${U.btn('ATRASADAS', { variant: 'danger', action: 'demo', arg: '1 recebimento em atraso.' })}
       ${U.btn('NOVA CONTA', { variant: 'primary', action: 'demo', arg: 'Abrindo lançamento de conta a receber.' })}`,
      U.tabs([{ key: 'pend', label: '⏳ Pendentes', count: 3 }, { key: 'receb', label: '✅ Recebidas', count: 1 }, { key: 'todas', label: '📝 Todas', count: 4 }], t, 'receber-tab')
      + U.card({ flush: true, body: U.table(
        [{ label: 'Vencimento' }, { label: 'Descrição' }, { label: 'Categoria' }, { label: 'Valor', align: 'right' }, { label: 'Status' }, { label: 'Ações', align: 'right' }],
        list.map((c) => [c.venc, `<span class="cell-strong">${c.desc}</span>`, U.badge(c.cat), U.brl(c.val),
          U.badge(c.status, c.status === 'Recebida' ? 'ok' : c.status === 'Atrasada' ? 'danger' : 'warn'),
          U.rowActions([{ i: '✅', t: 'Confirmar recebimento' }, { i: '✏️', t: 'Editar' }])])) }));
  };

  /* ---------------- Carteira da Equipe ---------------- */
  V['/admin/finance/equipe'] = () => wrap('/admin/finance/equipe', 'Carteira da Equipe',
    'Extrato de crédito e débito por funcionário — alimentado por vales, bônus, entregas e consumo interno.',
    U.btn('LANÇAR', { variant: 'primary', icon: '💸', action: 'modal-equipe' }),
    `<div class="toolbar">
      <select class="select"><option>Todos os cargos</option>${D.cargos.map((c) => `<option>${c}</option>`).join('')}</select>
      ${U.chips([{ key: 'todas', label: 'Todas' }, { key: 'in', label: 'Entradas' }, { key: 'out', label: 'Saídas' }], 'todas', 'demo')}
      ${U.search('Buscar funcionário…')}
    </div>
    <div class="grid g2">
      ${U.card({ title: 'Saldos por funcionário', flush: true, body: U.table(
        [{ label: 'Funcionário' }, { label: 'Cargo' }, { label: 'Saldo', align: 'right' }, { label: 'Situação' }],
        D.equipe.map((e) => [`<span class="cell-strong">${e.nome}</span><div class="cell-sub">${e.tel}</div>`, U.badge(e.cargo),
          `<span class="${e.saldo < 0 ? 'neg' : e.saldo > 0 ? 'pos' : ''}">${U.brl(e.saldo)}</span>`,
          e.saldo < 0 ? U.badge('Devendo à empresa', 'danger') : e.saldo > 0 ? U.badge('A receber', 'ok') : U.badge('Zerado')])) })}
      ${U.card({ title: 'Últimos lançamentos', flush: true, body: U.table(
        [{ label: 'Data' }, { label: 'Funcionário' }, { label: 'Tipo' }, { label: 'Valor', align: 'right' }],
        D.carteiraMov.map((m) => [`<span class="mono hint">${m.data}</span>`, `<span class="cell-strong">${m.func}</span><div class="cell-sub">${m.desc}</div>`,
          U.badge(m.tipo, m.tipo.includes('Débito') || m.tipo === 'Consumo' ? 'danger' : 'ok'),
          `<span class="${m.val < 0 ? 'neg' : 'pos'}">${U.brl(m.val)}</span>`])) })}
    </div>`);

  /* ---------------- Rateio Taxa de Serviço ---------------- */
  V['/admin/finance/tips'] = function () {
    const eleg = [
      { nome: 'Aline Prado', cargo: 'COZINHA', pct: 20 }, { nome: 'Everton Lima', cargo: 'EXPEDITION', pct: 20 },
      { nome: 'Ricardo Bastos', cargo: 'PIZZAIOLO', pct: 30 }, { nome: 'Camila Ferraz', cargo: 'GERENTE', pct: 30 },
    ];
    const pool = 412.80;
    return wrap('/admin/finance/tips', 'Rateio da Taxa de Serviço',
      'Distribui os 10% das mesas entre os funcionários elegíveis. <b>Só pedidos de MESA entram no pool</b> — iFood e delivery não.',
      U.btn('Distribuir taxas', { variant: 'primary', icon: '🤝', action: 'demo', arg: 'Pool de R$ 412,80 distribuído entre 4 funcionários.' }),
      U.kpis([
        { label: 'Pool pendente', value: U.brl(pool), foot: '14 pedidos de mesa', tone: 'accent' },
        { label: 'Funcionários elegíveis', value: eleg.length },
        { label: 'Último rateio', value: '13/08/2026', foot: U.brl(388.40) },
      ], 3) +
      `<div class="grid g2">
        ${U.card({ title: 'Funcionários elegíveis', flush: true, body: U.table(
          [{ label: 'Funcionário' }, { label: 'Cargo' }, { label: '% configurada', align: 'right' }, { label: 'Receberá', align: 'right' }],
          eleg.map((e) => [`<span class="cell-strong">${e.nome}</span>`, U.badge(e.cargo), e.pct + '%', `<span class="pos">${U.brl((pool * e.pct) / 100)}</span>`])) })}
        ${U.card({ title: 'Histórico de rateios', flush: true, body: U.table(
          [{ label: 'Data' }, { label: 'Pedidos', align: 'right' }, { label: 'Pool', align: 'right' }, { label: 'Responsável' }],
          [['13/08/2026', '12', U.brl(388.4), 'Camila Ferraz'], ['12/08/2026', '9', U.brl(291.0), 'Camila Ferraz'], ['11/08/2026', '15', U.brl(447.2), 'Camila Ferraz']]) })}
      </div>`);
  };

  /* ---------------- Turno Motoboys ---------------- */
  V['/admin/finance/motoboys'] = () => wrap('/admin/finance/motoboys', 'Turno Motoboys',
    'Abertura e acerto de turno, com suporte a diárias múltiplas.',
    U.btn('Baixar App do Motoboy', { icon: '📲', action: 'demo', arg: 'Link do app copiado para a área de transferência.' }),
    `<div class="grid g4">${D.motoboys.map((m) => U.card({ body: `
      <div class="row"><span class="cell-strong">${m.nome}</span><span class="right"></span>
        ${m.status === 'ONLINE' ? U.badge('ONLINE', 'ok') : U.badge('OFFLINE')}</div>
      <div class="hint" style="margin-top:4px">${m.turno}</div>
      <div class="sp8"></div>
      <div class="row"><div><div class="kpi-label">Pendentes</div><div style="font-size:17px;font-weight:700">${m.pend}</div></div>
        <div style="margin-left:18px"><div class="kpi-label">Entregas</div><div style="font-size:17px;font-weight:700">${m.entregas}</div></div></div>
      <div class="sp8"></div>
      <div class="kpi-label">A pagar (estimado)</div>
      <div class="kpi-value" style="font-size:19px;color:var(--accent)">${U.brl(m.pagar)}</div>
      <div class="sp8"></div>
      <div class="row">
        ${m.status === 'ONLINE'
          ? U.btn('ACERTAR', { sm: true, variant: 'primary', action: 'demo', arg: `Turno de ${m.nome} fechado — ${U.brl(m.pagar)} lançados na carteira.` })
          : U.btn('INICIAR', { sm: true, variant: 'ok', action: 'demo', arg: `Turno de ${m.nome} aberto.` })}
        ${U.btn('Histórico', { sm: true, action: 'demo', arg: 'Abrindo histórico de entregas de ' + m.nome })}
      </div>` })).join('')}</div>`);

  /* ---------------- Relatório Entregadores ---------------- */
  V['/admin/finance/entregadores'] = () => wrap('/admin/finance/entregadores', 'Relatório de Entregadores',
    'Consolidado por entregador no período, com base de data configurável.',
    U.btn('Exportar Excel', { icon: '📊', variant: 'primary', action: 'demo', arg: 'Relatório exportado em XLSX.' }),
    `<div class="toolbar">
      <select class="select"><option>Todos os entregadores</option>${D.motoboys.map((m) => `<option>${m.nome}</option>`).join('')}</select>
      <select class="select"><option>Base: data do pedido</option><option>Base: data da entrega</option></select>
      <input class="input" type="date" value="2026-07-15"><span class="hint">até</span><input class="input" type="date" value="2026-08-14">
      <select class="select"><option>Todas as situações</option><option>Em preparo</option><option>Pronto</option><option>Despachado</option><option>Entregue</option><option>Concluído</option><option>Cancelado</option></select>
      <select class="select"><option>Entrega e registro financeiro</option><option>Só entregas</option><option>Só registros financeiros</option></select>
      <select class="select"><option>Todas as formas de pagamento</option>${D.pagamentos.slice(6, 12).map((p) => `<option>${p}</option>`).join('')}</select>
    </div>` +
    U.card({ flush: true, body: U.table(
      [{ label: 'Entregador' }, { label: 'Dias trabalhados', align: 'right' }, { label: 'Entregas', align: 'right' }, { label: 'Registros financeiros', align: 'right' }, { label: 'Soma das taxas', align: 'right' }],
      D.entregadores.map((e) => [`<span class="cell-strong">${e.nome}</span>`, e.dias, e.entregas, e.regs, `<span class="cell-strong">${U.brl(e.taxas)}</span>`])
        .concat([['<b>TOTAL</b>', `<b>${D.entregadores.reduce((a, b) => a + b.dias, 0)}</b>`, `<b>${D.entregadores.reduce((a, b) => a + b.entregas, 0)}</b>`,
          `<b>${D.entregadores.reduce((a, b) => a + b.regs, 0)}</b>`, `<b>${U.brl(D.entregadores.reduce((a, b) => a + b.taxas, 0))}</b>`]])) }));

  /* ---------------- Auditoria de Pedidos ---------------- */
  V['/admin/finance/auditoria'] = () => wrap('/admin/finance/auditoria', 'Auditoria de Pedidos',
    'Cruza status do pedido, emissão fiscal e forma de pagamento.', '',
    `<div class="toolbar">
      ${U.chips([{ key: 'and', label: 'Em Andamento' }, { key: 'conc', label: 'Concluídos' }, { key: 'canc', label: 'Cancelados' }, { key: 'nf', label: 'Com Nota Fiscal' }], 'and', 'demo')}
      <select class="select"><option>Todas as plataformas</option><option>iFood</option><option>99Food</option><option>App Próprio</option><option>Balcão / PDV</option><option>Mesas</option></select>
      <select class="select"><option>Todos os motoboys</option>${D.motoboys.map((m) => `<option>${m.nome}</option>`).join('')}</select>
      <select class="select"><option>Todos os pagamentos</option>${D.pagamentos.slice(6, 14).map((p) => `<option>${p}</option>`).join('')}</select>
    </div>` +
    U.card({ flush: true, body: U.table(
      [{ label: 'ID' }, { label: 'Data' }, { label: 'Cliente' }, { label: 'Motoboy' }, { label: 'Status' }, { label: 'NFC-e' }, { label: 'Pagamento' }, { label: 'Valor', align: 'right' }],
      D.auditoria.map((a) => [`<span class="mono">${a.id}</span>`, `<span class="hint">${a.data}</span>`, `<span class="cell-strong">${a.cli}</span>`, a.motoboy,
        U.badge(a.status, a.status === 'Cancelado' ? 'danger' : a.status === 'Entregue' ? 'ok' : 'warn'),
        U.badge(a.nfce, a.nfce === 'Emitida' ? 'ok' : a.nfce === 'Cancelada' ? 'danger' : 'warn'), a.pag, U.brl(a.val)])) }));

  /* ---------------- NFC-e ---------------- */
  V['/admin/nfes'] = () => wrap('/admin/nfes', 'Central de NFC-e',
    'Emissão, impressão e download de XMLs em lote. O <b>Agent</b> é o emissor local instalado na loja.',
    `${U.btn('Baixar XMLs em lote', { icon: '🗂️', action: 'demo', arg: 'Gerando ZIP com 128 XMLs do período…' })}
     ${U.btn('Emitir pendentes', { variant: 'primary', icon: '🧾', action: 'demo', arg: '1 nota enviada para autorização.' })}`,
    U.kpis([
      { label: 'Emitidas no mês', value: 128, tone: 'ok' }, { label: 'Pendentes', value: 1, tone: 'warn' },
      { label: 'Com erro / rejeitadas', value: 1, tone: 'danger' }, { label: 'Canceladas', value: 1 },
    ], 4) +
    `<div class="toolbar">${U.chips([
      { key: 'ok', label: 'Emitidas' }, { key: 'pend', label: 'Não emitidas / pendentes' },
      { key: 'erro', label: 'Com erro / rejeitadas' }, { key: 'canc', label: 'Canceladas' },
    ], 'ok', 'demo')}</div>` +
    U.card({ flush: true, body: U.table(
      [{ label: 'Data' }, { label: 'Pedido' }, { label: 'Fase' }, { label: 'Nº da nota' }, { label: 'Cliente' }, { label: 'Pagamento' }, { label: 'Valor', align: 'right' }, { label: 'Status NF' }, { label: 'Ações', align: 'right' }],
      D.nfces.map((n) => [`<span class="mono hint">${n.data}</span>`, `<span class="mono">${n.pedido}</span>`, n.fase, `<span class="mono">${n.num}</span>`, n.cli, n.pag, U.brl(n.val),
        U.badge(n.status.split(' —')[0], n.status === 'Emitida' ? 'ok' : n.status === 'Pendente' ? 'warn' : 'danger'),
        n.status === 'Emitida'
          ? U.rowActions([{ i: '📄', t: 'Ver PDF (DANFE)' }, { i: '🖨️', t: 'Imprimir' }, { i: '✖️', t: 'Cancelar' }])
          : U.rowActions([{ i: '⚡', t: 'Emitir nota agora' }, { i: '🖥️', t: 'Via Agent' }])])) }));

  /* ---------------- Histórico de Caixas ---------------- */
  V['/admin/finance/historico'] = function () {
    const t = window.STATE.histTab || 'caixas';
    return wrap('/admin/finance/historico', 'Histórico de Caixas', 'Fechamentos anteriores e trocas de turno.', '',
      U.tabs([{ key: 'caixas', label: 'Caixas', count: D.caixas.length }, { key: 'turnos', label: 'Trocas de Turno', count: 2 }], t, 'hist-tab')
      + (t === 'caixas'
        ? U.card({ flush: true, body: U.table(
            [{ label: 'Data/Hora' }, { label: 'Responsável' }, { label: 'Total informado', align: 'right' }, { label: 'Total sistema', align: 'right' }, { label: 'Status' }, { label: 'Ações', align: 'right' }],
            D.caixas.map((c) => [c.data, c.resp, U.brl(c.informado), U.brl(c.sistema),
              U.badge(c.status, c.status.includes('conferido') ? 'ok' : 'warn'),
              U.rowActions([{ i: '👁️', t: 'Ver detalhe' }, { i: '🖨️', t: 'Imprimir fechamento' }])])) })
        : U.card({ flush: true, body: U.table(
            [{ label: 'Data/Hora' }, { label: 'De' }, { label: 'Para' }, { label: 'Saldo transferido', align: 'right' }],
            [['14/08/2026 18:00', 'Everton Lima', 'Camila Ferraz', U.brl(340.0)],
             ['13/08/2026 18:05', 'Aline Prado', 'Camila Ferraz', U.brl(280.0)]]) })));
  };

  /* ---------------- Previsão de Repasses ---------------- */
  V['/admin/finance/repasses'] = function () {
    const r = D.repasse;
    const base = r.vendaProdutos - r.descontoLoja;
    const comissao = base * (r.comissaoPct / 100);
    const previsto = base - comissao + r.freteRepassado;
    return wrap('/admin/finance/repasses', 'Previsão de Repasses',
      'Calculadora de repasse de marketplace com a memória de cálculo aberta — linha a linha, não só o total.',
      U.btn('Configurar comissão', { icon: '⚙️', action: 'demo', arg: 'Comissão do iFood configurável por contrato.' }),
      U.kpis([
        { label: 'A receber das plataformas', value: U.brl(4288.12), tone: 'accent' },
        { label: 'Líquido estimado', value: U.brl(3771.53), tone: 'ok' },
        { label: 'Já recebido pela loja', value: U.brl(1284.50), foot: 'pago na entrega' },
        { label: 'Frete grátis que saiu do seu bolso', value: U.brl(214.00), tone: 'danger' },
      ], 4) +
      `<div class="grid g2">
        ${U.card({ title: 'Memória de cálculo', sub: 'ciclo 08/08 a 14/08 · iFood', body: `<div class="calcbox">
          <div class="calc-line"><span>Venda dos produtos</span><span>${U.brl(r.vendaProdutos)}</span></div>
          <div class="calc-line"><span>Desconto que a LOJA bancou</span><span class="neg">− ${U.brl(r.descontoLoja)}</span></div>
          <div class="calc-line"><span>Base de comissão</span><span>${U.brl(base)}</span></div>
          <div class="calc-line"><span>Comissão iFood (${r.comissaoPct.toFixed(1).replace('.', ',')}%)</span><span class="neg">− ${U.brl(comissao)}</span></div>
          <div class="calc-line"><span>Frete repassado (logística própria)</span><span class="pos">+ ${U.brl(r.freteRepassado)}</span></div>
          <div class="calc-line total"><span>Repasse previsto</span><span>${U.brl(previsto)}</span></div>
        </div>
        <div class="sp16"></div>
        ${U.note('Descontos <b>subsidiados pela plataforma</b> não entram nesta conta — só os que a loja bancou reduzem a base.', null, '🧮')}` })}
        ${U.card({ title: 'Repasses por plataforma', flush: true, body: U.table(
          [{ label: 'Plataforma' }, { label: 'Pedidos', align: 'right' }, { label: 'Bruto', align: 'right' }, { label: 'Comissão', align: 'right' }, { label: 'Previsto', align: 'right' }],
          [['🔴 iFood', '71', U.brl(4880.12), `<span class="neg">${U.brl(585.61)}</span>`, U.brl(4288.12)],
           ['🟡 99Food', '9', U.brl(688.40), `<span class="neg">${U.brl(76.00)}</span>`, U.brl(612.40)],
           ['🟠 Anota AI', '4', U.brl(312.00), `<span class="neg">${U.brl(18.72)}</span>`, U.brl(293.28)],
           ['🟢 Aiqfome', '2', U.brl(158.00), `<span class="neg">${U.brl(15.80)}</span>`, U.brl(142.20)]]) })}
      </div>`);
  };
})();
