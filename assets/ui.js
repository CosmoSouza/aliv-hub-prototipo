/* ============================================================
   ALIV Hub — Protótipo | Helpers de UI
   ============================================================ */
window.UI = (function () {

  /* ---------------- formatação ---------------- */
  const brl = (n) => (n < 0 ? '-' : '') + 'R$ ' + Math.abs(Number(n) || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const num = (n, d = 0) => Number(n || 0).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------------- átomos ---------------- */
  const badge = (txt, tone) => `<span class="badge${tone ? ' badge--' + tone : ''}">${txt}</span>`;

  const btn = (label, opts = {}) => {
    const { variant, action, arg, icon, sm, disabled, title } = opts;
    return `<button class="btn${variant ? ' btn--' + variant : ''}${sm ? ' btn--sm' : ''}"
      ${action ? `data-action="${action}"` : ''} ${arg != null ? `data-arg="${esc(arg)}"` : ''}
      ${disabled ? 'disabled' : ''} ${title ? `title="${esc(title)}"` : ''}>${icon ? icon + ' ' : ''}${label}</button>`;
  };

  const card = ({ title, sub, actions, body, flush, style }) => `
    <section class="card" ${style ? `style="${style}"` : ''}>
      ${title ? `<div class="card-head">
        <div class="card-title">${title}${sub ? `<span class="sub">${sub}</span>` : ''}</div>
        ${actions ? `<div class="card-head-actions">${actions}</div>` : ''}
      </div>` : ''}
      <div class="card-body${flush ? ' card-body--flush' : ''}">${body}</div>
    </section>`;

  const kpi = ({ label, value, foot, tone }) => `
    <div class="kpi${tone ? ' kpi--' + tone : ''}">
      <div class="kpi-label">${label}</div>
      <div class="kpi-value">${value}</div>
      ${foot ? `<div class="kpi-foot">${foot}</div>` : ''}
    </div>`;

  const kpis = (arr, cols) => `<div class="grid g${cols || arr.length}" style="margin-bottom:14px">${arr.map(kpi).join('')}</div>`;

  const table = (cols, rows, opts = {}) => {
    if (!rows.length) return empty(opts.emptyMsg || 'Nenhum registro encontrado.');
    return `<div class="table-wrap"><table class="tbl">
      <thead><tr>${cols.map((c) => `<th${c.align === 'right' ? ' style="text-align:right"' : ''}>${c.label}</th>`).join('')}</tr></thead>
      <tbody>${rows.map((r) => `<tr>${r.map((cell, i) => `<td${cols[i] && cols[i].align === 'right' ? ' class="num"' : ''}>${cell}</td>`).join('')}</tr>`).join('')}</tbody>
    </table></div>`;
  };

  const empty = (msg) => `<div class="empty">${msg}</div>`;

  const note = (txt, tone, icon) => `<div class="note${tone ? ' note--' + tone : ''}"><span class="ni">${icon || 'ℹ️'}</span><div>${txt}</div></div>`;

  const tabs = (items, active, action) => `
    <div class="tabs">${items.map((t) => `
      <div class="tab${t.key === active ? ' is-active' : ''}" data-action="${action}" data-arg="${t.key}">
        ${t.label}${t.count != null ? `<span class="count">${t.count}</span>` : ''}
      </div>`).join('')}</div>`;

  const chips = (items, active, action) => `
    <div class="chip-row">${items.map((c) => `
      <button class="chip${(Array.isArray(active) ? active.includes(c.key) : c.key === active) ? ' is-active' : ''}"
        data-action="${action}" data-arg="${c.key}">${c.label}</button>`).join('')}</div>`;

  const search = (ph) => `<input class="input search-input" placeholder="${ph || 'Buscar…'}" data-action="noop">`;

  const select = (options, opts = {}) => `<select class="select" ${opts.action ? `data-action="${opts.action}"` : ''}>${options.map((o) => `<option>${o}</option>`).join('')}</select>`;

  const field = (label, control) => `<div class="field"><label>${label}</label>${control}</div>`;

  const rowActions = (acts) => `<div class="row-actions">${acts.map((a) => `<button class="mini-act" title="${esc(a.t)}" data-action="${a.action || 'demo'}" data-arg="${esc(a.arg || a.t)}">${a.i}</button>`).join('')}</div>`;

  const bars = (items) => {
    const max = Math.max(...items.map((i) => i.v)) || 1;
    return `<div class="bar-list">${items.map((i) => `
      <div class="bar-row">
        <div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${i.k}</div>
        <div class="bar-track"><div class="bar-fill" style="width:${(i.v / max) * 100}%${i.color ? ';background:' + i.color : ''}"></div></div>
        <div class="num">${i.d != null ? i.d : i.v}</div>
      </div>`).join('')}</div>`;
  };

  const page = ({ crumb, title, sub, actions, body }) => `
    ${crumb ? `<div class="crumb">${crumb}</div>` : ''}
    <div class="page-head">
      <div>
        <h1 class="page-title">${title}</h1>
        ${sub ? `<div class="page-sub">${sub}</div>` : ''}
      </div>
      ${actions ? `<div class="page-actions">${actions}</div>` : ''}
    </div>
    ${body}`;

  /* ---------------- modal ---------------- */
  let modalStack = [];
  function openModal({ title, body, foot, size, onMount }) {
    const root = document.getElementById('modal-root');
    const wrap = document.createElement('div');
    wrap.className = 'modal-backdrop';
    wrap.innerHTML = `
      <div class="modal${size ? ' modal--' + size : ''}" role="dialog" aria-modal="true">
        <div class="modal-head">
          <div class="modal-title">${title}</div>
          <button class="icon-btn right" data-action="modal-close" title="Fechar">✕</button>
        </div>
        <div class="modal-body">${body}</div>
        ${foot ? `<div class="modal-foot">${foot}</div>` : ''}
      </div>`;
    wrap.addEventListener('mousedown', (e) => { if (e.target === wrap) closeModal(); });
    root.appendChild(wrap);
    modalStack.push(wrap);
    if (onMount) onMount(wrap);
    return wrap;
  }
  function closeModal() {
    const m = modalStack.pop();
    if (m) m.remove();
  }
  function closeAllModals() { modalStack.forEach((m) => m.remove()); modalStack = []; }

  /* ---------------- toast ---------------- */
  function toast(msg, tone) {
    const root = document.getElementById('toast-root');
    const t = document.createElement('div');
    t.className = 'toast' + (tone ? ' ' + tone : '');
    t.innerHTML = msg;
    root.appendChild(t);
    setTimeout(() => { t.style.opacity = '0'; t.style.transition = 'opacity .25s'; }, 2600);
    setTimeout(() => t.remove(), 2900);
  }

  return { brl, num, esc, badge, btn, card, kpi, kpis, table, empty, note, tabs, chips, search, select, field,
           rowActions, bars, page, openModal, closeModal, closeAllModals, toast };
})();
