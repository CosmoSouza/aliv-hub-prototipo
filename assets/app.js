/* ============================================================
   ALIV Hub — Protótipo | Shell, roteador e interações
   ============================================================ */
(function () {
  const U = window.UI, D = window.DB, V = window.VIEWS;

  /* ---------------- navegação (43 rotas) ---------------- */
  const NAV = [
    { section: 'Visão Geral', items: [
      { r: '/tutorials', l: 'Tutoriais em Vídeo', i: '🎬' },
      { r: '/admin/dashboard', l: 'Business', i: '📊', warn: true },
      { r: '/admin/orders', l: 'Pedidos', i: '🧾' },
      { r: '/kds', l: 'Monitor KDS', i: '👨‍🍳', ext: true },
      { r: '/admin/crm', l: 'CRM WhatsApp', i: '💚', tag: 'NOVO' },
    ] },
    { section: 'Operação', groups: [
      { name: 'Cardápio', i: '🍕', items: [
        { r: '/admin/menu/produtos', l: 'Produtos' }, { r: '/admin/menu/combos', l: 'Combos / Variações' },
        { r: '/admin/menu/categorias', l: 'Categorias' }, { r: '/admin/menu/bordas', l: 'Bordas recheadas' },
        { r: '/admin/menu/adicionais', l: 'Complementos' }, { r: '/admin/menu/bases', l: 'Bases de Pizza' },
        { r: '/admin/menu/tamanhos', l: 'Tamanhos e Fatias' }, { r: '/admin/menu/setores', l: 'Setores KDS' },
      ] },
      { name: 'Estoque', i: '📦', items: [
        { r: '/admin/inventory/visao-geral', l: 'Visão Geral' }, { r: '/admin/inventory/conferencia', l: 'Conferência Digital' },
        { r: '/admin/inventory/entradas-saidas', l: 'Entradas e Saídas' }, { r: '/admin/inventory/perdas', l: 'Controle de Perdas' },
        { r: '/admin/inventory/fichas-producao', l: 'Fichas e Produção' }, { r: '/admin/inventory/ordens-producao', l: 'Ordens de Produção' },
        { r: '/admin/inventory/fornecedores', l: 'Fornecedores' }, { r: '/admin/inventory/pedidos-de-compra', l: 'Pedidos de Compra' },
        { r: '/admin/inventory/notas-fiscais', l: 'Notas Fiscais' }, { r: '/admin/inventory/consumo', l: 'Relatório de Consumo' },
        { r: '/admin/inventory/previsao-ia', l: 'Previsão IA' }, { r: '/admin/inventory/depositos', l: 'Depósitos' },
        { r: '/admin/inventory/validade', l: 'Validade' },
      ] },
      { name: 'Financeiro', i: '💰', items: [
        { r: '/admin/finance/caixa', l: 'Frente de Caixa' }, { r: '/admin/finance/contas', l: 'Contas a Pagar' },
        { r: '/admin/finance/receber', l: 'Contas a Receber' }, { r: '/admin/finance/equipe', l: 'Carteira da Equipe' },
        { r: '/admin/finance/tips', l: 'Rateio Taxa de Serviço' }, { r: '/admin/finance/motoboys', l: 'Turno Motoboys' },
        { r: '/admin/finance/entregadores', l: 'Relatório Entregadores' }, { r: '/admin/finance/auditoria', l: 'Auditoria de Pedidos' },
        { r: '/admin/nfes', l: 'Emissão Fiscal (NFC-e)' }, { r: '/admin/finance/historico', l: 'Histórico de Caixas' },
        { r: '/admin/finance/repasses', l: 'Previsão de Repasses' },
      ] },
      { name: 'Relatórios', i: '📈', items: [
        { r: '/admin/finance/repasses', l: 'Previsão de Repasses' },
        { r: '/admin/reports/order-faults', l: 'Erros por Colaborador' },
        { r: '/admin/system/consents', l: 'Auditoria LGPD' },
      ] },
      { name: 'Clientes', i: '👥', items: [{ r: '/admin/customers', l: 'Base de Clientes (CRM)' }] },
    ] },
    { section: 'Ecossistema', groups: [
      { name: 'Aplicativos', i: '📱', items: [
        { r: '/admin/chat', l: 'Chat (WhatsApp)' }, { r: '/waiter/app', l: 'App Garçom' },
        { r: '/employee/app', l: 'Extrato Equipe' }, { r: '/checklist/app', l: 'App Checklist' },
      ] },
      { name: 'Marketing', i: '📣', items: [
        { r: '/admin/promotions', l: 'Promoções / Fidelidade' }, { r: '/admin/campaigns', l: 'Notificações Push' },
        { r: '/admin/review-replies', l: 'Respostas de Avaliações IA' },
      ] },
      { name: 'Configurações', i: '⚙️', items: [
        { r: '/admin/stores', l: 'Lojas', lock: true }, { r: '/admin/events', l: 'Pixel & Eventos' },
        { r: '/admin/system/logs', l: 'Logs do Sistema' },
      ] },
    ] },
  ];

  const ALL_ROUTES = [];
  NAV.forEach((s) => {
    (s.items || []).forEach((i) => ALL_ROUTES.push({ ...i, grupo: s.section }));
    (s.groups || []).forEach((g) => g.items.forEach((i) => ALL_ROUTES.push({ ...i, i: g.i, grupo: s.section + ' → ' + g.name })));
  });

  /* ---------------- estado ---------------- */
  const STATE = window.STATE = {
    route: '/admin/orders',
    theme: 'dark',
    lojaAberta: true,
    caixaAberto: true,
    som: true,
    monitorOpen: true,
    unir: false,
    tv: false,
    heartbeat: hora(),
    orders: D.orders.map((o) => ({ ...o })),
    unlocked: { produtos: false, combos: false, bordas: false, adicionais: false },
    prodFiltro: 'todos', prodView: 'tabela', pcView: 'lista', receberTab: 'pend', histTab: 'caixas',
    segAtivo: 'todos', promoTab: 'promo', empTab: 'carteira', chatSel: 1, taxaTab: 'bairro', kdsSetor: null,
  };

  function hora() {
    const d = new Date();
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ':' + String(d.getSeconds()).padStart(2, '0');
  }

  /* ---------------- shell ---------------- */
  function sidebar() {
    const item = (i) => `<div class="nav-item${STATE.route === i.r ? ' is-active' : ''}" data-action="goto" data-arg="${i.r}">
        ${i.i ? `<span class="ico">${i.i}</span>` : ''}
        <span class="lbl">${i.l}</span>
        ${i.tag ? `<span class="badge badge--accent" style="font-size:8.5px;padding:1px 5px">${i.tag}</span>` : ''}
        ${i.lock ? '<span class="ico">🔒</span>' : ''}
        ${i.ext ? '<span class="ico hint">↗</span>' : ''}
        ${i.warn ? '<span class="ico">⚠️</span>' : ''}
      </div>`;

    return `<aside class="sidebar">
      <div class="brand">
        <div class="brand-mark">A</div>
        <div><div class="brand-name">ALIV Hub</div><div class="brand-sub">Intelligence</div></div>
      </div>
      <button class="store-switch" data-action="demo" data-arg="Multi-loja: alternar entre as unidades cadastradas.">
        <span class="store-dot"></span>
        <span><span class="store-name">Benezi Pizzaria</span><br><span class="store-meta">Joinville/SC · multi-loja</span></span>
        <span class="right hint">⇅</span>
      </button>
      <nav class="nav">
        ${NAV.map((s) => `<div class="nav-section">
          <div class="nav-section-title">${s.section}</div>
          ${(s.items || []).map(item).join('')}
          ${(s.groups || []).map((g) => {
            const open = g.items.some((i) => i.r === STATE.route);
            return `<details class="nav-group"${open ? ' open' : ''}>
              <summary><span class="ico">${g.i}</span>${g.name}<span class="caret">▶</span></summary>
              <div class="nav-sub">${g.items.map(item).join('')}</div>
            </details>`;
          }).join('')}
        </div>`).join('')}
      </nav>
    </aside>`;
  }

  function topbar() {
    return `<header class="topbar">
      <button class="icon-btn nav-toggle" data-action="nav-toggle" title="Menu">☰</button>
      <div class="gsearch" data-action="cmdk">🔍 Buscar em todo o sistema… <span class="kbd">Ctrl+K</span></div>
      <span class="topbar-spacer"></span>
      <button class="toggle-pill ${STATE.lojaAberta ? 'on' : 'off'}" data-action="toggle-loja">
        <span class="dot"></span>${STATE.lojaAberta ? 'LOJA ABERTA' : 'LOJA FECHADA'}</button>
      <button class="toggle-pill ${STATE.caixaAberto ? 'on' : 'off'}" data-action="toggle-caixa">
        <span class="dot"></span>${STATE.caixaAberto ? 'CAIXA ABERTO' : 'CAIXA FECHADO'}</button>
      <button class="icon-btn" data-action="toggle-theme" title="Alternar tema">${STATE.theme === 'dark' ? '☀️' : '🌙'}</button>
      <div class="user-chip">
        <div class="avatar">CF</div>
        <div><div class="user-name">Camila Ferraz</div><div class="user-role">Gerente</div></div>
      </div>
    </header>`;
  }

  /* ---------------- render ---------------- */
  function render() {
    const app = document.getElementById('app');
    const view = V[STATE.route];
    if (!view) {
      app.className = 'app';
      app.innerHTML = sidebar() + `<div class="main">${topbar()}<div class="content">${U.page({
        title: 'Rota não encontrada', sub: `<span class="mono">${STATE.route}</span>`,
        body: U.empty('Esta rota do mapa ainda não tem tela no protótipo.'),
      })}</div></div>`;
      return;
    }

    const out = view();
    if (out && out.full) {                       // apps satélites (tela cheia)
      app.className = 'app app--full';
      app.innerHTML = out.html;
      return;
    }

    document.body.classList.toggle('tv', STATE.tv);
    app.className = 'app';
    app.innerHTML = sidebar() + `<div class="main">${topbar()}<div class="content">${out}</div></div>`
      + (STATE.tv ? `<button class="btn btn--danger" style="position:fixed;top:14px;right:14px;z-index:50" data-action="tv-off">Sair do Modo TV</button>` : '');
    if (STATE.route === '/admin/orders') wireKanban();
  }

  function go(route) {
    STATE.route = route;
    if (location.hash !== '#' + route) location.hash = route;
    else render();
  }

  window.addEventListener('hashchange', () => {
    const r = location.hash.replace(/^#/, '') || '/admin/orders';
    STATE.route = r;
    U.closeAllModals();
    render();
    document.querySelector('.content') && (document.querySelector('.content').scrollTop = 0);
  });

  /* ---------------- kanban drag & drop ---------------- */
  function wireKanban() {
    let dragged = null;
    document.querySelectorAll('.ocard').forEach((c) => {
      c.addEventListener('dragstart', (e) => { dragged = c; c.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; });
      c.addEventListener('dragend', () => { c.classList.remove('dragging'); dragged = null; });
    });
    document.querySelectorAll('.kan-col').forEach((col) => {
      col.addEventListener('dragover', (e) => { e.preventDefault(); col.classList.add('drag-over'); });
      col.addEventListener('dragleave', () => col.classList.remove('drag-over'));
      col.addEventListener('drop', (e) => {
        e.preventDefault(); col.classList.remove('drag-over');
        if (!dragged) return;
        const id = dragged.dataset.oid, alvo = col.dataset.col;
        const o = STATE.orders.find((x) => x.id === id);
        if (o && o.col !== alvo) {
          o.col = alvo;
          U.toast(`Pedido <b>${id}</b> movido para <b>${alvo.toUpperCase()}</b>.`, 'ok');
          render();
        }
      });
    });
  }

  /* ---------------- command palette ---------------- */
  function cmdk() {
    const list = ALL_ROUTES;
    const html = (q) => {
      const f = list.filter((r) => (r.l + ' ' + r.r + ' ' + r.grupo).toLowerCase().includes(q.toLowerCase()));
      if (!f.length) return '<div class="empty">Nada encontrado.</div>';
      const grupos = {};
      f.forEach((r) => { (grupos[r.grupo] = grupos[r.grupo] || []).push(r); });
      return Object.entries(grupos).map(([g, rs]) => `<div class="cmdk-group">${g}</div>` +
        rs.map((r) => `<div class="cmdk-item" data-action="goto" data-arg="${r.r}">
          <span>${r.i || '•'}</span><span>${r.l}</span><span class="path">${r.r}</span></div>`).join('')).join('');
    };
    const m = U.openModal({
      title: 'Busca global', size: null,
      body: `<div style="margin:-17px"><input class="cmdk-input" id="cmdk-q" placeholder="Buscar tela, rota ou módulo…" autocomplete="off">
             <div class="cmdk-list" id="cmdk-list">${html('')}</div></div>`,
    });
    m.querySelector('.modal').classList.add('cmdk');
    const q = m.querySelector('#cmdk-q');
    q.focus();
    q.addEventListener('input', () => { m.querySelector('#cmdk-list').innerHTML = html(q.value); });
  }

  /* ---------------- ações ---------------- */
  const rerender = () => render();

  const ACTIONS = {
    noop() {},
    demo(arg) { U.toast(arg || 'Ação de protótipo.'); },
    goto(arg) { U.closeAllModals(); document.body.classList.remove('nav-open'); go(arg); },
    'nav-toggle'() { document.body.classList.toggle('nav-open'); },

    'toggle-theme'() {
      STATE.theme = STATE.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', STATE.theme);
      if (STATE.theme === 'light') U.toast('Tema claro está em <b>beta</b> — alguns painéis ainda foram desenhados para o escuro.', 'warn');
      rerender();
    },
    'toggle-loja'() {
      STATE.lojaAberta = !STATE.lojaAberta;
      U.toast(STATE.lojaAberta ? 'Loja <b>ABERTA</b> — recebendo pedidos de todos os canais.' : 'Loja <b>FECHADA</b> — os canais pararam de receber pedidos.', STATE.lojaAberta ? 'ok' : 'danger');
      rerender();
    },
    'toggle-caixa'() {
      STATE.caixaAberto = !STATE.caixaAberto;
      U.toast(STATE.caixaAberto ? 'Caixa <b>ABERTO</b> — PDV liberado.' : 'Caixa <b>FECHADO</b> — PDV travado.', STATE.caixaAberto ? 'ok' : 'danger');
      rerender();
    },
    'abrir-caixa'() { U.closeAllModals(); STATE.caixaAberto = true; U.toast('Caixa aberto com troco de R$ 150,00.', 'ok'); go('/admin/finance/caixa'); },
    'fechar-caixa'() { STATE.caixaAberto = false; U.toast('Caixa fechado. Troco de R$ 150,00 reservado para a próxima abertura.', 'warn'); rerender(); },

    'toggle-monitor'() { STATE.monitorOpen = !STATE.monitorOpen; rerender(); },
    'toggle-som'() { STATE.som = !STATE.som; U.toast(STATE.som ? '🔊 Som de pedido novo ativado.' : '🔇 Som mutado.'); rerender(); },
    'toggle-unir'() { STATE.unir = !STATE.unir; U.toast(STATE.unir ? 'Delivery e Balcão unidos no mesmo quadro.' : 'Canais separados novamente.'); rerender(); },
    'tv-on'() { STATE.tv = true; U.toast('Modo TV — painel de parede. Pressione Esc para sair.'); rerender(); },
    'tv-off'() { STATE.tv = false; rerender(); },

    cmdk() { cmdk(); },
    'modal-close'() { U.closeModal(); },
    'modal-taxas'() { U.openModal(window.MODALS.taxas()); },
    'modal-radar'() { U.openModal(window.MODALS.radar()); },
    'modal-equipe'() { U.openModal(window.MODALS.equipe()); },
    'modal-quem-errou'() { U.openModal(window.MODALS.quemErrou()); },
    'novo-pedido'() { U.openModal(STATE.caixaAberto ? window.MODALS.pdv() : window.MODALS.caixaFechado()); },
    'order-open'(arg) { U.openModal(window.MODALS.order(arg)); },
    'advance-order'(arg) {
      const seq = ['cozinha', 'rotas', 'despachado', 'finalizar'];
      const o = STATE.orders.find((x) => x.id === arg);
      if (o) { const i = seq.indexOf(o.col); o.col = seq[Math.min(i + 1, seq.length - 1)]; }
      U.closeAllModals(); U.toast(`Pedido <b>${arg}</b> avançou de status.`, 'ok'); rerender();
    },
    'taxa-tab'(arg) { STATE.taxaTab = arg; U.closeModal(); U.openModal(window.MODALS.taxas()); },

    'prod-filtro'(arg) { STATE.prodFiltro = arg; rerender(); },
    'prod-view'(arg) { STATE.prodView = arg; rerender(); },
    'pc-view'(arg) { STATE.pcView = arg; rerender(); },
    'receber-tab'(arg) { STATE.receberTab = arg; rerender(); },
    'hist-tab'(arg) { STATE.histTab = arg; rerender(); },
    'seg-tab'(arg) { STATE.segAtivo = arg; rerender(); },
    'promo-tab'(arg) { STATE.promoTab = arg; rerender(); },
    'emp-tab'(arg) { STATE.empTab = arg; rerender(); },
    'chat-sel'(arg) { STATE.chatSel = Number(arg); rerender(); },
    'kds-setor'(arg) { STATE.kdsSetor = arg || null; rerender(); },

    'toggle-lock'(arg) {
      STATE.unlocked[arg] = !STATE.unlocked[arg];
      U.toast(STATE.unlocked[arg] ? 'Edição habilitada — cuidado com alterações acidentais.' : 'Lista travada em somente-leitura.', STATE.unlocked[arg] ? 'warn' : 'ok');
      rerender();
    },
    'toggle-produto'(arg) {
      const p = D.produtos.find((x) => x.nome === arg);
      if (p) { p.ativo = !p.ativo; U.toast(`<b>${arg}</b> ${p.ativo ? 'reativado' : 'pausado'} — some das telas de venda.`, p.ativo ? 'ok' : 'warn'); }
      rerender();
    },
    'pausar-insumo'(arg) {
      U.openModal({
        title: '⚠️ Efeito cascata',
        body: U.note(`Pausar <b>${arg}</b> vai pausar <b>também os produtos que o usam</b>. Eles somem das telas de venda até você reativar.`, 'warn', '⚠️')
          + '<div class="sp16"></div><div class="hint">3 produtos serão afetados: Calabresa, Portuguesa, Combo Benezi.</div>',
        foot: `<button class="btn" data-action="modal-close">Cancelar</button><button class="btn btn--danger" data-action="demo" data-arg="${arg} e 3 produtos pausados.">Pausar mesmo assim</button>`,
      });
    },
    'excluir-insumo'(arg) {
      U.openModal({
        title: '🔐 Exclusão exige autorização',
        body: U.note(`A exclusão de <b>${arg}</b> apaga o histórico de movimentações. Informe a senha de um usuário com permissão <span class="mono">manage_inventory_delete</span>.`, 'danger', '⛔')
          + '<div class="sp16"></div>' + U.field('Senha de autorização', '<input class="input" type="password" placeholder="••••••••">'),
        foot: `<button class="btn" data-action="modal-close">Cancelar</button><button class="btn btn--danger" data-action="demo" data-arg="Autorização negada — o perfil MANAGER não tem essa permissão.">Confirmar exclusão</button>`,
      });
    },
  };

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const fn = ACTIONS[el.dataset.action];
    if (!fn) return;
    e.preventDefault();
    e.stopPropagation();
    fn(el.dataset.arg);
  });

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); cmdk(); }
    if (e.key === 'Escape') { if (STATE.tv) { STATE.tv = false; render(); } else U.closeModal(); }
  });

  /* heartbeat de tempo real */
  setInterval(() => {
    STATE.heartbeat = hora();
    const hb = document.getElementById('hb');
    if (hb) hb.textContent = STATE.heartbeat;
  }, 1000);

  /* boot */
  const inicial = location.hash.replace(/^#/, '');
  STATE.route = inicial || '/admin/orders';
  if (!location.hash) location.hash = STATE.route;
  render();
})();
