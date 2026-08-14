/* ============================================================
   ALIV Hub — Protótipo | Relatórios, Clientes, Apps, Marketing, Config
   ============================================================ */
(function () {
  const U = window.UI, D = window.DB;
  const V = (window.VIEWS = window.VIEWS || {});

  /* =========================================================
     RELATÓRIOS
     ========================================================= */
  V['/admin/reports/order-faults'] = function () {
    const by = (key) => {
      const m = {};
      D.faults.forEach((f) => { m[f[key]] = (m[f[key]] || 0) + 1; });
      return Object.entries(m).map(([k, v]) => ({ k, v }));
    };
    return U.page({
      crumb: '/admin/reports/order-faults',
      title: 'Ranking de Erros por Colaborador',
      sub: 'Alimentado pelo modal <b>“Quem errou?”</b> dentro do pedido. Inclui motoboys.',
      actions: U.btn('Exportar PDF', { icon: '📄', action: 'demo', arg: 'Relatório de erros exportado.' }),
      body: U.kpis([
        { label: 'Erros no período', value: D.faults.length },
        { label: 'Prejuízo acumulado', value: U.brl(D.faults.reduce((a, b) => a + b.prej, 0)), tone: 'danger' },
        { label: 'Custo médio por erro', value: U.brl(D.faults.reduce((a, b) => a + b.prej, 0) / D.faults.length), tone: 'warn' },
        { label: 'Refeitos (ficha 2x)', value: D.faults.filter((f) => f.solucao === 'Refazer').length, tone: 'danger' },
      ], 4) + `
      <div class="grid g4" style="margin-bottom:14px">
        ${U.card({ title: 'Onde o erro foi identificado', sub: 'quanto mais tarde, mais caro', body: U.bars(by('onde')) })}
        ${U.card({ title: 'Qual foi a solução', sub: 'refazer gasta a ficha 2x', body: U.bars(by('solucao')) })}
        ${U.card({ title: 'Quem mais errou', body: U.bars(by('colab')) })}
        ${U.card({ title: 'Onde mais erra', body: U.bars(by('tipo')) })}
      </div>
      <div class="toolbar">
        <select class="select"><option>Todos os colaboradores</option>${D.equipe.map((e) => `<option>${e.nome}</option>`).join('')}</select>
        <select class="select"><option>Todos os cargos</option>${D.cargos.map((c) => `<option>${c}</option>`).join('')}</select>
        <input class="input" type="date" value="2026-08-01"><span class="hint">até</span><input class="input" type="date" value="2026-08-14">
      </div>` +
      U.card({ flush: true, body: U.table(
        [{ label: 'Data' }, { label: 'Pedido' }, { label: 'Colaborador' }, { label: 'Cargo' }, { label: 'Tipo' }, { label: 'Onde foi pego' },
         { label: 'Solução' }, { label: 'Gravidade' }, { label: 'O que houve' }, { label: 'Insumo' }, { label: 'Prejuízo', align: 'right' }],
        D.faults.map((f) => [`<span class="mono hint">${f.data}</span>`, `<span class="mono">${f.pedido}</span>`, `<span class="cell-strong">${f.colab}</span>`,
          U.badge(f.cargo), f.tipo, U.badge(f.onde, f.onde === 'Cliente' ? 'danger' : f.onde === 'Rua' ? 'warn' : 'info'),
          U.badge(f.solucao, f.solucao === 'Refazer' ? 'danger' : 'warn'),
          U.badge(f.grav, f.grav === 'Alta' ? 'danger' : f.grav === 'Média' ? 'warn' : undefined),
          `<span class="hint">${f.oque}</span>`, `<span class="hint">${f.insumo}</span>`, `<span class="neg">${U.brl(f.prej)}</span>`])) }),
    });
  };

  V['/admin/system/consents'] = () => U.page({
    crumb: '/admin/system/consents', title: 'Auditoria LGPD',
    sub: 'Registro legal dos aceites de política de privacidade e cookies.',
    actions: U.btn('Exportar CSV', { icon: '📄', action: 'demo', arg: 'Registros de consentimento exportados em CSV.' }),
    body: U.kpis([
      { label: 'Total de registros', value: U.num(8412) }, { label: 'Aceitos', value: U.num(7690), tone: 'ok' },
      { label: 'Recusados', value: U.num(722), tone: 'danger' }, { label: 'Taxa de aceite', value: '91,4%', tone: 'accent' },
    ], 4) + `
    <div class="toolbar">
      <select class="select"><option>Todos os tipos</option><option>Cookies</option><option>Política de Privacidade</option><option>Marketing</option></select>
      <select class="select"><option>Todos os status</option><option>Aceito</option><option>Recusado</option></select>
      <input class="input" type="date" value="2026-08-01"><span class="hint">até</span><input class="input" type="date" value="2026-08-14">
    </div>` +
    U.card({ flush: true, body: U.table(
      [{ label: 'Data/Hora' }, { label: 'Endereço IP' }, { label: 'Dispositivo (user agent)' }, { label: 'Tipo' }, { label: 'Status' }],
      D.consents.map((c) => [`<span class="mono hint">${c.data}</span>`, `<span class="mono">${c.ip}</span>`, `<span class="hint">${c.ua}</span>`,
        U.badge(c.tipo), U.badge(c.status, c.status === 'Aceito' ? 'ok' : 'danger')])) }),
  });

  V['/admin/system/logs'] = () => U.page({
    crumb: '/admin/system/logs', title: 'Trilha de Auditoria',
    sub: 'Todo lançamento, toggle e cancelamento grava quem fez.',
    actions: `<select class="select"><option>Todos os tipos de ação</option><option>wallet.entry.create</option><option>cash.open</option><option>order.cancel</option><option>store.toggle</option></select>`,
    body: U.card({ flush: true, body: U.table(
      [{ label: 'Data/Hora' }, { label: 'Usuário' }, { label: 'Ação' }, { label: 'Alvo' }, { label: 'Detalhes' }],
      D.logs.map((l) => [`<span class="mono hint">${l.data}</span>`, `<span class="cell-strong">${l.user}</span>`,
        `<span class="mono">${l.acao}</span>`, l.alvo, `<span class="hint">${l.det}</span>`])) }),
  });

  /* =========================================================
     CLIENTES (CRM)
     ========================================================= */
  V['/admin/customers'] = function () {
    const seg = window.STATE.segAtivo || 'todos';
    const mapa = { campeoes: 'Campeões', leais: 'Leais', promissores: 'Promissores', risco: 'Em Risco', novatos: 'Novatos', hibernando: 'Hibernando' };
    let list = D.clientes;
    if (seg === 'debito') list = list.filter((c) => c.debito > 0);
    else if (mapa[seg]) list = list.filter((c) => c.seg === mapa[seg]);

    return U.page({
      crumb: '/admin/customers', title: 'Base de Clientes (CRM)',
      sub: 'Segmentação <b>RFM automática</b> — o lojista não configura nada. Fiado integrado ao financeiro.',
      actions: `${U.btn('Importar base', { icon: '📥', action: 'demo', arg: 'Selecione o CSV com a base de clientes.' })}
                ${U.btn('+ Novo Cliente', { variant: 'primary', action: 'demo', arg: 'Abrindo cadastro de cliente.' })}`,
      body: U.tabs(D.segmentos.map((s) => ({ key: s.key, label: (s.ico ? s.ico + ' ' : '') + s.label, count: s.n })), seg, 'seg-tab')
        + `<div class="toolbar">${U.search('Buscar por nome ou telefone…')}</div>`
        + U.card({ flush: true, body: U.table(
          [{ label: 'Cliente' }, { label: 'Telefone' }, { label: 'Pedidos', align: 'right' }, { label: 'Ticket médio', align: 'right' },
           { label: 'Último pedido' }, { label: 'Segmento RFM' }, { label: 'Débito', align: 'right' }, { label: 'Ações', align: 'right' }],
          list.map((c) => [`<span class="cell-strong">${c.nome}</span>`, `<span class="mono">${c.tel}</span>`, c.pedidos, U.brl(c.ticket), c.ultimo,
            U.badge(c.seg, c.seg === 'Campeões' ? 'accent' : c.seg === 'Leais' ? 'ok' : c.seg === 'Em Risco' ? 'warn' : c.seg === 'Hibernando' ? 'danger' : 'info'),
            c.debito > 0 ? `<span class="neg">${U.brl(c.debito)}</span>` : '<span class="hint">—</span>',
            U.rowActions([{ i: '💬', t: 'Abrir conversa' }, { i: '🧾', t: 'Ver pedidos' }, { i: '✏️', t: 'Editar' }])])) }),
    });
  };

  /* =========================================================
     APPS SATÉLITES (tela cheia)
     ========================================================= */
  function satHead(title, sub, right) {
    return `<div class="satbar">
      <button class="icon-btn" data-action="goto" data-arg="/admin/orders" title="Voltar ao admin">←</button>
      <div><div class="sat-title">${title}</div><div class="hint">${sub}</div></div>
      <span class="right"></span>${right || ''}
    </div>`;
  }

  V['/kds'] = function () {
    const setor = window.STATE.kdsSetor;
    if (!setor) {
      return { full: true, html: `<div class="satwrap">${satHead('Monitor KDS', 'Selecione o local e o setor desta tela')}
        <div class="satbody"><div style="max-width:560px;margin:40px auto">
          <div class="hint" style="margin-bottom:10px">BENEZI PIZZARIA · Joinville/SC</div>
          <div class="grid g2">
            ${D.setoresKds.map((s) => `<button class="card" style="padding:22px;text-align:left;cursor:pointer" data-action="kds-setor" data-arg="${s.nome}">
              <div style="font-size:28px">👨‍🍳</div>
              <div style="font-weight:700;font-size:16px;margin-top:8px">${s.nome}</div>
              <div class="hint">${s.etapas.join(' → ')}</div>
            </button>`).join('')}
          </div>
        </div></div></div>` };
    }
    const s = D.setoresKds.find((x) => x.nome === setor) || D.setoresKds[0];
    return { full: true, html: `<div class="satwrap">
      ${satHead('Monitor KDS · ' + s.nome, s.etapas.join(' → '), `<span class="rt-strip"><span class="live-dot"></span> ON</span>` + U.btn('Trocar setor', { sm: true, action: 'kds-setor', arg: '' }))}
      <div class="satbody"><div class="kds-grid">
        ${s.etapas.map((et) => {
          const tks = D.kdsTickets[et] || [];
          return `<div class="kds-stage">
            <div class="kds-stage-head"><span class="kds-stage-name">${et}</span><span class="right kan-count">${tks.length}</span></div>
            ${tks.map((t) => `<div class="kds-ticket${t.min > 14 ? ' urgent' : ''}">
                <div class="kds-ticket-top"><span>${t.id}</span><span class="right"></span><span>${t.min}min</span></div>
                ${t.itens.map((i) => `<div class="kds-line"><b>1x</b> ${i}</div>`).join('')}
                <div class="sp8"></div>${U.btn('Concluir etapa', { sm: true, variant: 'primary', action: 'demo', arg: `${t.id} avançou de ${et}.` })}
              </div>`).join('') || '<div class="empty">sem tickets</div>'}
          </div>`;
        }).join('')}
      </div></div></div>` };
  };

  V['/waiter/app'] = function () {
    const oc = D.mesas.filter((m) => m.status === 'Ocupada');
    return { full: true, html: `<div class="satwrap">
      ${satHead('Garçom ALIV Pro', 'Mapa do Salão · Benezi Pizzaria', `<span class="rt-strip"><span class="live-dot"></span> WAITER V2 ON</span>`)}
      <div class="satbody">
        ${U.kpis([
          { label: 'Mesas', value: D.mesas.length }, { label: 'Ocupadas', value: oc.length, tone: 'danger' },
          { label: 'Livres', value: D.mesas.length - oc.length, tone: 'ok' },
          { label: 'Em aberto no salão', value: U.brl(oc.reduce((a, b) => a + b.val, 0)), tone: 'accent' },
        ], 4)}
        <div class="toolbar">${U.chips([{ key: 'todas', label: 'Todas' }, { key: 'livres', label: 'Livres' }, { key: 'ocupadas', label: 'Ocupadas' }], 'todas', 'demo')}</div>
        <div class="tables-grid">
          ${D.mesas.map((m) => `<button class="mesa ${m.status === 'Ocupada' ? 'ocupada' : 'livre'}" data-action="demo" data-arg="${m.status === 'Ocupada' ? 'Abrindo comanda ' + m.comanda : 'Abrindo pedido para a mesa ' + m.n}">
            <div class="mesa-n">${m.n}</div><div class="mesa-st">${m.status}</div>
            ${m.val ? `<div class="mesa-val">${U.brl(m.val)}</div><div class="hint mono">${m.comanda}</div>` : '<div class="mesa-val">—</div>'}
          </button>`).join('')}
        </div>
      </div></div>` };
  };

  V['/employee/app'] = function () {
    const t = window.STATE.empTab || 'carteira';
    const mov = D.carteiraMov.filter((m) => m.func === 'Everton Lima').concat([
      { data: '12/08 19:20', func: 'Everton Lima', tipo: 'Consumo', desc: 'Consumo Ped #M-31', val: -28.00 },
      { data: '10/08 23:40', func: 'Everton Lima', tipo: 'BÔNUS (Crédito)', desc: 'Premiação semanal', val: 60.00 },
    ]);
    return { full: true, html: `<div class="satwrap">
      ${satHead('ALIV HUB — Minha Conta', 'Everton Lima · EXPEDITION')}
      <div class="satbody"><div style="max-width:820px;margin:0 auto">
        ${U.tabs([{ key: 'carteira', label: 'Carteira' }, { key: 'ponto', label: 'Ponto' }], t, 'emp-tab')}
        ${t === 'carteira'
          ? U.kpis([
              { label: 'Saldo oficial', value: U.brl(-32.50), tone: 'danger', foot: 'devendo à empresa' },
              { label: 'Entradas do período', value: U.brl(60.00), tone: 'ok' },
              { label: 'Saídas do período', value: U.brl(-92.50), tone: 'danger' },
            ], 3) + `<div class="toolbar"><input class="input" type="date" value="2026-08-01"><span class="hint">até</span><input class="input" type="date" value="2026-08-14"></div>`
            + U.card({ title: 'Detalhamento', flush: true, body: U.table(
              [{ label: 'Data' }, { label: 'Descrição' }, { label: 'Tipo' }, { label: 'Valor', align: 'right' }],
              mov.map((m) => [`<span class="mono hint">${m.data}</span>`,
                m.desc.includes('Ped #') ? `${m.desc.split('Ped #')[0]}<a class="mono" style="color:var(--accent)" href="#/admin/orders">Ped #${m.desc.split('Ped #')[1]}</a>` : m.desc,
                U.badge(m.tipo, m.val < 0 ? 'danger' : 'ok'), `<span class="${m.val < 0 ? 'neg' : 'pos'}">${U.brl(m.val)}</span>`])) })
          : U.card({ title: 'Registro de ponto', flush: true, body: U.table(
              [{ label: 'Data' }, { label: 'Entrada' }, { label: 'Saída almoço' }, { label: 'Volta' }, { label: 'Saída' }, { label: 'Total' }],
              [['14/08/2026', '17:52', '—', '—', '<span class="hint">em turno</span>', '2h19'],
               ['13/08/2026', '17:58', '—', '—', '00:12', '6h14'],
               ['12/08/2026', '17:45', '—', '—', '23:58', '6h13']]) })
            + '<div class="sp16"></div>' + U.btn('Registrar ponto agora', { variant: 'primary', action: 'demo', arg: 'Ponto registrado às 20:11.' })}
      </div></div></div>` };
  };

  V['/checklist/app'] = function () {
    const areas = [...new Set(D.checklists.map((c) => c.area))];
    return { full: true, html: `<div class="satwrap">
      ${satHead('App Checklist', 'Rotinas da Loja · Benezi Pizzaria')}
      <div class="satbody">
        ${U.kpis([
          { label: 'Rotinas ativas', value: D.checklists.length },
          { label: 'Tarefas do dia', value: D.checklists.reduce((a, b) => a + b.tarefas, 0) },
          { label: 'Concluídas', value: D.checklists.reduce((a, b) => a + b.feitas, 0), tone: 'ok' },
          { label: 'Aderência', value: Math.round((D.checklists.reduce((a, b) => a + b.feitas, 0) / D.checklists.reduce((a, b) => a + b.tarefas, 0)) * 100) + '%', tone: 'accent' },
        ], 4)}
        ${areas.map((a) => U.card({
          title: a, sub: D.checklists.filter((c) => c.area === a).length + ' rotinas', style: 'margin-bottom:12px',
          body: `<div class="stack">${D.checklists.filter((c) => c.area === a).map((c) => `
            <div class="row" style="gap:12px">
              <div style="min-width:230px"><div class="cell-strong">${c.nome}</div><div class="hint">${c.period} · janela ${c.janela}</div></div>
              <div style="flex:1;min-width:140px"><div class="progress"><span style="width:${(c.feitas / c.tarefas) * 100}%${c.feitas === c.tarefas ? ';background:var(--ok)' : ''}"></span></div></div>
              <div class="mono hint" style="width:56px;text-align:right">${c.feitas}/${c.tarefas}</div>
              ${U.btn(c.feitas === c.tarefas ? 'Concluída' : 'Executar', { sm: true, variant: c.feitas === c.tarefas ? 'ok' : 'primary', action: 'demo', arg: 'Abrindo ' + c.nome + ' — ' + c.area })}
            </div>`).join('')}</div>`,
        })).join('')}
      </div></div>` };
  };

  /* =========================================================
     MARKETING
     ========================================================= */
  V['/admin/promotions'] = function () {
    const t = window.STATE.promoTab || 'promo';
    const body = {
      promo: U.card({ flush: true, body: U.table(
        [{ label: 'Promoção' }, { label: 'Preço fixo', align: 'right' }, { label: 'De' }, { label: 'Até' }, { label: 'Status' }, { label: 'Ações', align: 'right' }],
        D.promocoes.map((p) => [`<span class="cell-strong">${p.nome}</span>`, U.brl(p.preco), p.de, p.ate,
          U.badge(p.status, p.status === 'Ativa' ? 'ok' : 'danger'),
          U.rowActions([{ i: '✏️', t: 'Editar' }, { i: '📄', t: 'Duplicar' }, { i: '🗑️', t: 'Excluir' }])])) }),
      fidel: U.card({ title: 'Programa de pontos', body: `<div class="grid g3">
          ${U.kpi({ label: 'Clientes no programa', value: U.num(612) })}
          ${U.kpi({ label: 'Pontos emitidos', value: U.num(184220) })}
          ${U.kpi({ label: 'Pontos resgatados', value: U.num(41880), tone: 'accent' })}
        </div><div class="sp16"></div>
        <div class="grid g2">
          ${U.field('Regra de acúmulo', `<input class="input" value="1 ponto a cada R$ 1,00">`)}
          ${U.field('Regra de resgate', `<input class="input" value="500 pontos = R$ 25,00 de desconto">`)}
        </div>` }),
      cupons: U.card({ flush: true, body: U.table(
        [{ label: 'Código' }, { label: 'Tipo' }, { label: 'Usos', align: 'right' }, { label: 'Limite', align: 'right' }, { label: 'Status' }, { label: 'Ações', align: 'right' }],
        D.cupons.map((c) => [`<span class="mono cell-strong">${c.cod}</span>`, c.tipo, c.uso, c.limite,
          U.badge(c.status, c.status === 'Ativo' ? 'ok' : 'danger'),
          U.rowActions([{ i: '📋', t: 'Copiar' }, { i: '✏️', t: 'Editar' }, { i: '🗑️', t: 'Excluir' }])])) }),
      cashback: U.card({ title: 'Cashback', body: `<div class="grid g3">
          ${U.kpi({ label: 'Cashback gerado (mês)', value: U.brl(1842.60) })}
          ${U.kpi({ label: 'Cashback usado', value: U.brl(912.30), tone: 'ok' })}
          ${U.kpi({ label: 'Saldo em circulação', value: U.brl(930.30), tone: 'warn' })}
        </div><div class="sp16"></div>${U.field('% de cashback por pedido', `<input class="input" value="5%">`)}` }),
    }[t];

    return U.page({
      crumb: '/admin/promotions', title: 'Promoções & Fidelidade',
      sub: 'Combos promocionais com janela de vigência, pontos, cupons e cashback.',
      actions: U.btn('+ Nova promoção', { variant: 'primary', action: 'demo', arg: 'Abrindo cadastro de promoção.' }),
      body: U.tabs([{ key: 'promo', label: 'Promoções' }, { key: 'fidel', label: 'Fidelidade' }, { key: 'cupons', label: 'Cupons' }, { key: 'cashback', label: 'Cashback' }], t, 'promo-tab') + body,
    });
  };

  V['/admin/campaigns'] = () => U.page({
    crumb: '/admin/campaigns', title: 'Automação de Marketing (Push)',
    sub: 'Crie robôs que enviam notificações segmentadas para quem tem o App.',
    actions: U.btn('+ Nova campanha', { variant: 'primary', action: 'demo', arg: 'Abrindo construtor de campanha.' }),
    body: U.kpis([
      { label: 'Envios no mês', value: U.num(699) }, { label: 'Taxa de abertura', value: '38,6%', tone: 'accent' },
      { label: 'Pedidos gerados', value: 117, tone: 'ok' }, { label: 'Receita atribuída', value: U.brl(9884.20), tone: 'ok' },
    ], 4) + U.card({ flush: true, body: U.table(
      [{ label: 'Campanha' }, { label: 'Segmento' }, { label: 'Envios', align: 'right' }, { label: 'Abertos', align: 'right' }, { label: 'Pedidos', align: 'right' }, { label: 'Status' }, { label: 'Ações', align: 'right' }],
      D.campanhas.map((c) => [`<span class="cell-strong">${c.nome}</span>`, U.badge(c.segmento), c.envios, c.abertos, `<span class="pos">${c.pedidos}</span>`,
        U.badge(c.status, c.status.includes('Automação') ? 'accent' : 'ok'),
        U.rowActions([{ i: '📊', t: 'Relatório' }, { i: '✏️', t: 'Editar' }, { i: '⏸️', t: 'Pausar' }])])) }),
  });

  V['/admin/review-replies'] = () => U.page({
    crumb: '/admin/review-replies', title: 'Respostas de Avaliações com IA',
    sub: 'Cole a avaliação do cliente e a IA gera 3 respostas prontas. <b>BYOK</b> — usa a chave OpenAI do lojista.',
    body: `<div class="grid g2">
      ${U.card({ title: 'Avaliação do cliente', body: `
        ${U.field('Plataforma de destino', `<select class="select"><option>Google Business (até ~600 caracteres)</option><option>iFood (máx. 350 caracteres)</option></select>`)}
        <div class="sp16"></div>
        ${U.field('Texto da avaliação', `<textarea class="input" style="min-height:120px">Pizza chegou fria e demorou mais de 1h. A massa é boa mas dessa vez decepcionou.</textarea>`)}
        <div class="sp16"></div>
        ${U.btn('Gerar 3 respostas', { variant: 'primary', icon: '✨', action: 'demo', arg: 'Consultando a API OpenAI com a chave da loja…' })}
        <div class="sp8"></div>
        <div class="hint">Custo por conta do lojista — menos de R$ 0,01 por consulta.</div>` })}
      ${U.card({ title: 'Sugestões geradas', sub: 'Google Business · 3 opções', body: `<div class="stack">
        ${[
          'Oi! Sentimos muito pela demora e pela pizza ter chegado fria — não é esse o padrão da Benezi. Já revisamos a rota do entregador daquele horário. Manda um direct pra gente resolver no seu próximo pedido? 🍕',
          'Poxa, que chato ler isso. Uma hora de espera está fora do nosso tempo médio e vamos apurar internamente o que aconteceu nesse pedido. Obrigado por elogiar a massa — queremos que a próxima chegue quentinha.',
          'Agradecemos o retorno sincero. Ajustamos a escala de entrega nos horários de pico justamente por causa de casos como o seu. Fale com a gente pelo WhatsApp que cuidamos do próximo pedido com atenção especial.',
        ].map((txt, i) => `<div class="card" style="background:var(--panel-2)"><div class="card-body">
            <div class="row"><span class="badge badge--accent">Opção ${i + 1}</span><span class="hint right mono">${txt.length}/600</span></div>
            <div class="sp8"></div><div style="font-size:12.5px;line-height:1.5">${txt}</div>
            <div class="sp8"></div>${U.btn('Copiar', { sm: true, action: 'demo', arg: 'Resposta copiada para a área de transferência.' })}
          </div></div>`).join('')}
      </div>` })}
    </div>`,
  });

  V['/admin/crm'] = () => U.page({
    crumb: '/admin/crm', title: 'CRM WhatsApp',
    sub: 'Módulo premium — automações de recuperação e relacionamento no WhatsApp.',
    actions: U.badge('NOVO', 'accent') + U.btn('Assinar por R$ 149,99/mês', { variant: 'primary', action: 'demo', arg: 'Abrindo checkout do módulo CRM WhatsApp.' }),
    body: `<div class="grid g4" style="margin-bottom:14px">
      ${[['🎂', 'Aniversariantes', 'Cupom automático todo mês para quem faz aniversário.'],
         ['💤', 'Churn (sumidos)', 'Quem não pede há 45+ dias recebe “sentimos sua falta” com cupom. Recuperação média de ~15%.'],
         ['📍', 'Por bairro', 'Frete grátis ou promoção segmentada por bairro.'],
         ['📈', 'ROI real', 'Mede quantos pediram depois da mensagem e o faturamento gerado.']]
        .map(([i, t, d]) => U.card({ body: `<div style="font-size:26px">${i}</div><div style="font-weight:700;margin-top:8px">${t}</div><div class="hint" style="margin-top:4px">${d}</div>` })).join('')}
    </div>
    <div class="grid g2">
      ${U.card({ title: 'Provedor de envio', body: `
        <label class="checkline" style="margin-bottom:10px"><input type="radio" name="prov" checked> <b>WhatsApp oficial (Meta Cloud API)</b></label>
        <div class="hint" style="margin:0 0 14px 23px">Sem risco de bloqueio. O custo das mensagens da Meta é cobrado à parte, direto da sua conta.</div>
        <label class="checkline" style="margin-bottom:10px"><input type="radio" name="prov"> <b>Evolution API</b> (não oficial)</label>
        <div class="hint" style="margin-left:23px">Sem custo por mensagem, mas <b>com risco de bloqueio do número</b> pela Meta.</div>
        <div class="sp16"></div>
        ${U.note('Sem limite de campanhas ou contatos no módulo — o único custo variável é o das mensagens quando você usa a API oficial.', 'warn', '⚠️')}` })}
      ${U.card({ title: 'O que você teria hoje', sub: 'simulação com a sua base', body: U.table(
        [{ label: 'Automação' }, { label: 'Alcance', align: 'right' }, { label: 'Recuperação est.', align: 'right' }, { label: 'Receita est.', align: 'right' }],
        [['💤 Churn 45+ dias', '350', '~52', U.brl(4420.00)],
         ['🎂 Aniversariantes', '41', '~19', U.brl(1615.00)],
         ['📍 Bairro (Iririú)', '188', '~24', U.brl(2040.00)]]) })}
    </div>`,
  });

  V['/admin/chat'] = function () {
    const sel = window.STATE.chatSel || 1;
    const c = D.conversas[sel];
    return U.page({
      crumb: '/admin/chat', title: 'Chat (WhatsApp)',
      sub: 'Inbox estilo WhatsApp Web embutido no admin, com as mensagens automáticas do ciclo do pedido.',
      actions: `${U.btn('Disparo em massa', { icon: '📣', action: 'demo', arg: 'Abrindo disparo em massa (requer módulo CRM).' })}
                ${U.btn('QR / Conexão', { icon: '🔗', action: 'demo', arg: 'Número conectado via Meta Cloud API.' })}
                ${U.btn('Atualizar', { icon: '🔄', action: 'demo', arg: 'Conversas sincronizadas.' })}`,
      body: `<div class="chat">
        <div class="chat-list">${D.conversas.map((k, i) => `
          <div class="chat-item${i === sel ? ' is-active' : ''}" data-action="chat-sel" data-arg="${i}">
            <div class="avatar">${k.nome.split(' ').map((x) => x[0]).slice(0, 2).join('')}</div>
            <div style="min-width:0;flex:1">
              <div class="chat-name">${k.nome}<span class="right hint mono">${k.hora}</span></div>
              <div class="chat-prev">${k.prev}</div>
              <div class="hint" style="font-size:10px">${k.loja}</div>
            </div>
            ${k.unread ? `<span class="badge badge--ok">${k.unread}</span>` : ''}
          </div>`).join('')}</div>
        <div class="chat-thread">
          <div class="chat-head"><div class="avatar">${c.nome.split(' ').map((x) => x[0]).slice(0, 2).join('')}</div>
            <div><div class="cell-strong">${c.nome}</div><div class="hint mono">${c.tel}</div></div>
            <span class="right"></span>${U.badge(c.loja, 'info')}</div>
          <div class="chat-msgs">${D.mensagens.map((m) => `<div class="msg ${m.dir}">${m.txt}<span class="t">${m.t}</span></div>`).join('')}</div>
          <div class="chat-compose">
            <input class="input" style="flex:1" placeholder="Escreva uma mensagem…">
            ${U.btn('Enviar', { variant: 'primary', action: 'demo', arg: 'Mensagem enviada via Meta Cloud API.' })}
          </div>
        </div>
      </div>`,
    });
  };

  /* =========================================================
     CONFIGURAÇÕES
     ========================================================= */
  V['/admin/stores'] = () => U.page({
    crumb: '/admin/stores', title: 'Lojas',
    body: `<div class="denied">
      <div class="denied-ico">🔒</div>
      <h2 style="margin:0 0 6px">Acesso Negado</h2>
      <p class="muted">Você não tem permissão para: <code class="mono">manage_settings</code></p>
      ${U.note('Permissões são granulares por chave. O perfil <b>MANAGER</b> não recebe <span class="mono">manage_settings</span>, então Lojas e Configurações → Integrações ficam bloqueadas.', null, '🔑')}
    </div>`,
  });

  V['/admin/events'] = () => U.page({
    crumb: '/admin/events', title: 'Pixels e Eventos',
    sub: 'Stream de eventos de conversão enviados pra <b>Facebook CAPI</b> e <b>Google GA4</b>.',
    body: U.kpis([
      { label: 'Conversão de venda', value: '4,8%', tone: 'accent' }, { label: 'Receita rastreada', value: U.brl(18442.60), tone: 'ok' },
      { label: 'Total de vendas (Purchase)', value: 214 }, { label: 'Ticket médio', value: U.brl(86.18) },
    ], 4) + `
    <div class="toolbar">
      <input class="input" type="date" value="2026-08-01"><span class="hint">até</span><input class="input" type="date" value="2026-08-14">
      <select class="select"><option>Todos os eventos</option><option>Purchase</option><option>AddToCart</option><option>ViewContent</option></select>
      <input class="input" style="width:150px" placeholder="Valor mínimo (R$)">
    </div>` +
    U.card({ flush: true, body: U.table(
      [{ label: 'Status' }, { label: 'Data/Hora' }, { label: 'Evento' }, { label: 'Cliente / user data' }, { label: 'Valor & payload', align: 'right' }, { label: 'Origem' }],
      D.eventos.map((e) => [U.badge(e.status, e.status === 'OK' ? 'ok' : 'danger'), `<span class="mono hint">${e.data}</span>`,
        U.badge(e.evento, 'info'), `<span class="mono hint">${e.cli}</span>`,
        `${e.val ? U.brl(e.val) : '—'} <button class="mini-act" data-action="demo" data-arg="Abrindo payload JSON do evento.">{ }</button>`,
        e.origem])) }),
  });
})();
