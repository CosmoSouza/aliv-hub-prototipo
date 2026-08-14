/* ============================================================
   ALIV Hub — Protótipo | Visão Geral + Central de Pedidos + Cardápio
   ============================================================ */
(function () {
  const U = window.UI, D = window.DB;
  const V = (window.VIEWS = window.VIEWS || {});

  /* =========================================================
     CENTRAL DE PEDIDOS
     ========================================================= */
  const KAN = [
    { key: 'cozinha',    nome: 'Cozinha',      cor: 'var(--warn)' },
    { key: 'rotas',      nome: 'Rotas/Pronto', cor: 'var(--info)' },
    { key: 'despachado', nome: 'Despachado',   cor: 'var(--violet)' },
    { key: 'finalizar',  nome: 'A Finalizar',  cor: 'var(--ok)' },
  ];

  function ocard(o) {
    const m = D.platMeta[o.plat];
    const late = o.min > 45;
    return `<article class="ocard" draggable="true" data-plat="${o.plat}" data-oid="${o.id}" data-action="order-open" data-arg="${o.id}">
      <div class="ocard-top">
        <span class="ocard-id">${o.id}</span>
        <span class="badge badge--${o.plat === 'ifood' ? 'danger' : o.plat === 'app' ? 'violet' : o.plat === 'mesa' ? 'info' : 'accent'}">${m.ico} ${m.nome}</span>
        <span class="ocard-time${late ? ' late' : ''}">${o.min}min</span>
      </div>
      <div class="ocard-cli">${o.cli}</div>
      <div class="ocard-items">${o.itens}</div>
      <div class="ocard-foot">
        <span class="hint">${o.tipo === 'entrega' ? '🛵 ' + o.bairro : o.tipo === 'retirada' ? '🥡 Retirada' : '📱 QR Mesa'}</span>
        ${o.motoboy !== '—' ? `<span class="badge">🏍️ ${o.motoboy}</span>` : ''}
        <span class="ocard-val">${U.brl(o.val)}</span>
      </div>
    </article>`;
  }

  V['/admin/orders'] = function () {
    const S = window.STATE;
    const byCol = (k) => S.orders.filter((o) => o.col === k);
    const delivery = S.orders.filter((o) => o.tipo === 'entrega');
    const balcao = S.orders.filter((o) => o.tipo === 'retirada');
    const salao = S.orders.filter((o) => o.tipo === 'mesa');
    const ocupadas = D.mesas.filter((m) => m.status === 'Ocupada').length;

    const monitor = S.monitorOpen ? `
      <div class="grid g3" style="margin-bottom:14px">
        ${U.card({
          title: 'Resumo de Vendas (Produtos)', sub: 'turno atual',
          body: U.bars([
            { k: 'Pizzas Salgadas', v: 148, d: '148' },
            { k: 'Pizzas Doces', v: 26, d: '26' },
            { k: 'Bebidas', v: 92, d: '92' },
            { k: 'Cervejas', v: 41, d: '41' },
            { k: 'Porções', v: 18, d: '18' },
          ]),
        })}
        ${U.card({
          title: 'Origem dos Pedidos (Canais)',
          body: U.bars([
            { k: '🏪 LOJA', v: 38, d: '38', color: 'var(--accent)' },
            { k: '📱 APP', v: 44, d: '44', color: 'var(--violet)' },
            { k: '🔴 IFOOD', v: 71, d: '71', color: '#ea1d2c' },
            { k: '🟡 99FOOD', v: 9, d: '9', color: '#ffcc00' },
          ]),
        })}
        ${U.card({
          title: 'Ritmo da Operação', sub: 'tempo real',
          body: `<div class="grid g3" style="gap:10px">
            <div class="sla-card"><div class="kpi-label">Cozinha/Forno</div><div class="sla-value" style="color:var(--ok)">14<small>min</small></div><div class="progress"><span style="width:46%;background:var(--ok)"></span></div></div>
            <div class="sla-card"><div class="kpi-label">Balcão/Espera</div><div class="sla-value" style="color:var(--warn)">21<small>min</small></div><div class="progress"><span style="width:68%;background:var(--warn)"></span></div></div>
            <div class="sla-card"><div class="kpi-label">Tempo na Rua</div><div class="sla-value" style="color:var(--danger)">33<small>min</small></div><div class="progress"><span style="width:88%;background:var(--danger)"></span></div></div>
          </div>`,
        })}
      </div>` : '';

    const actions = `
      ${U.btn('Taxas de Entrega', { icon: '🛵', action: 'modal-taxas' })}
      ${U.btn('Radar da Frota', { icon: '📡', action: 'modal-radar' })}
      ${U.btn('Lançamento Equipe', { icon: '💸', action: 'modal-equipe' })}
      ${U.btn(S.monitorOpen ? 'Ocultar contadores' : 'Exibir contadores', { icon: S.monitorOpen ? '👁️' : '👁️‍🗨️', action: 'toggle-monitor' })}`;

    const barra = `
      <div class="toolbar">
        <select class="select" data-action="noop"><option>Todos os motoboys</option>${D.motoboys.map((m) => `<option>${m.nome}</option>`).join('')}</select>
        ${U.search('Buscar pedido, cliente ou telefone…')}
        ${U.btn('Meus Pedidos', { icon: '👤', action: 'demo', arg: 'Filtrando só os pedidos lançados por Camila Ferraz' })}
        ${U.btn('Modo TV', { icon: '📺', action: 'tv-on' })}
        ${U.btn(S.som ? 'Som Ativado' : 'Mutado', { icon: S.som ? '🔊' : '🔇', action: 'toggle-som', variant: S.som ? 'ok' : undefined })}
        ${U.btn('Testar Som', { icon: '🎵', action: 'demo', arg: '🔔 Tocando alerta de pedido novo…' })}
        ${U.btn('Bluetooth', { icon: '🅱️', action: 'demo', arg: 'Procurando impressoras Bluetooth pareadas…' })}
        ${U.btn('Vincular Impressora a este PC', { icon: '🖨️', action: 'demo', arg: 'Impressora ELGIN i9 vinculada a esta estação.' })}
        <span class="right"></span>
        ${U.btn('+ NOVO PEDIDO', { variant: 'primary', action: 'novo-pedido' })}
      </div>`;

    const canais = `
      <div class="row" style="margin-bottom:10px">
        <label class="checkline"><input type="checkbox" data-action="toggle-unir" ${S.unir ? 'checked' : ''}> Unir Delivery + Balcão</label>
        <span class="right pill-legend">
          <span><i class="legend-dot" style="background:#ea1d2c"></i>iFood</span>
          <span><i class="legend-dot" style="background:var(--violet)"></i>App</span>
          <span><i class="legend-dot" style="background:var(--accent)"></i>Loja</span>
          <span><i class="legend-dot" style="background:var(--info)"></i>Mesa</span>
        </span>
      </div>
      <div class="chan-tiles">
        <div class="chan"><div class="chan-ico">🛵</div>
          <div><div class="chan-name">Delivery</div><div class="chan-total">${delivery.length}</div></div>
          <div class="chan-split">
            <div><span>Cozinha</span><b>${delivery.filter((o) => o.col === 'cozinha').length}</b></div>
            <div><span>Entrega</span><b>${delivery.filter((o) => o.col !== 'cozinha').length}</b></div>
          </div>
        </div>
        <div class="chan"><div class="chan-ico">🥡</div>
          <div><div class="chan-name">Balcão</div><div class="chan-total">${balcao.length}</div></div>
          <div class="chan-split">
            <div><span>Cozinha</span><b>${balcao.filter((o) => o.col === 'cozinha').length}</b></div>
            <div><span>Retirar</span><b>${balcao.filter((o) => o.col !== 'cozinha').length}</b></div>
          </div>
        </div>
        <div class="chan"><div class="chan-ico">🍽️</div>
          <div><div class="chan-name">Salão</div><div class="chan-total">${ocupadas}/24</div></div>
          <div class="chan-split">
            <div><span>Ocupação</span><b>${Math.round((ocupadas / 24) * 100)}%</b></div>
            <div><span>Pedidos</span><b>${salao.length}</b></div>
          </div>
        </div>
      </div>`;

    const kanban = `<div class="kanban">${KAN.map((c) => {
      const list = byCol(c.key);
      return `<div class="kan-col" data-col="${c.key}">
        <div class="kan-head"><span class="dot" style="background:${c.cor}"></span><span class="kan-name">${c.nome}</span><span class="kan-count">${list.length}</span></div>
        <div class="kan-body">${list.map(ocard).join('') || '<div class="empty" style="padding:18px">vazio</div>'}</div>
      </div>`;
    }).join('')}</div>`;

    return U.page({
      crumb: '/admin/orders',
      title: 'Central de Pedidos',
      sub: `<span class="rt-strip"><span class="live-dot"></span> ON · heartbeat <span id="hb" class="mono">${S.heartbeat}</span> · ${U.badge('V2', 'info')} · monitoramento, PDV e kanban em uma tela só</span>`,
      actions,
      body: monitor + barra + canais + kanban +
        `<div class="ifood-widget" data-action="demo" data-arg="Abrindo painel do iFood — 3 pedidos aguardando aceite.">
           🔴 iFood <span class="pill">3</span> pendentes <span class="wa">💬</span>
         </div>`,
    });
  };

  /* =========================================================
     MODAIS DA CENTRAL
     ========================================================= */
  window.MODALS = {
    taxas() {
      const tab = window.STATE.taxaTab || 'bairro';
      const inner = tab === 'bairro'
        ? U.table(
            [{ label: 'Bairro' }, { label: 'Distância', align: 'right' }, { label: 'Taxa do cliente', align: 'right' }, { label: 'Pago ao motoboy', align: 'right' }, { label: '' }],
            D.bairros.map((b) => [b.nome, b.km.toFixed(1) + ' km', U.brl(b.taxa), U.brl(b.motoboy), U.rowActions([{ i: '✏️', t: 'Editar' }, { i: '🗑️', t: 'Excluir' }])])
          )
        : tab === 'km'
        ? U.table(
            [{ label: 'De' }, { label: 'Até' }, { label: 'Taxa do cliente', align: 'right' }, { label: 'Pago ao motoboy', align: 'right' }, { label: '' }],
            D.faixasKm.map((f) => [f.de + ' km', f.ate + ' km', U.brl(f.cliente), U.brl(f.motoboy), U.rowActions([{ i: '✏️', t: 'Editar' }, { i: '🗑️', t: 'Excluir' }])])
          )
        : `<div class="grid g2" style="gap:14px">
            <div class="map" style="min-height:340px">
              ${D.aneis.map((a, i) => { const size = 46 + i * 42; return `<div class="ring" style="width:${size}px;height:${size}px"></div>`; }).join('')}
              <div class="pin" style="left:50%;top:50%">🏪</div>
              <div class="pin-label" style="left:50%;top:50%">Benezi Pizzaria</div>
              <div class="map-legend">
                <div><i class="legend-dot" style="background:var(--accent)"></i>Anéis concêntricos (raio)</div>
                <div><i class="legend-dot" style="background:var(--info)"></i>Exceções (polígono)</div>
                <div class="hint">Leaflet / OpenStreetMap</div>
              </div>
            </div>
            <div>
              <div class="row" style="margin-bottom:10px">
                ${U.btn('+ Adicionar Anel', { sm: true, action: 'demo', arg: 'Anel 8 criado até 9,5 km.' })}
                ${U.btn('✏️ Desenhar Exceção', { sm: true, action: 'demo', arg: 'Modo de desenho de polígono ativado — clique no mapa para marcar a área.' })}
              </div>
              ${U.table(
                [{ label: 'Anel' }, { label: 'Até' }, { label: 'Cliente', align: 'right' }, { label: 'Motoboy', align: 'right' }],
                D.aneis.map((a) => [`Anel ${a.n}`, a.ate.toFixed(1).replace('.', ',') + ' km', U.brl(a.cliente), U.brl(a.motoboy)])
              )}
            </div>
          </div>`;

      return {
        title: '🛵 Taxas de Entrega',
        size: 'lg',
        body: `
          ${U.tabs([
            { key: 'bairro', label: 'Por Bairro', count: D.bairros.length },
            { key: 'km', label: 'Por KM', count: D.faixasKm.length },
            { key: 'raio', label: 'Por Raio (Mapa)', count: D.aneis.length },
          ], tab, 'taxa-tab')}
          ${inner}
          <div class="sp16"></div>
          <label class="checkline"><input type="checkbox" checked> Frete grátis por valor mínimo — a partir de <b style="margin:0 4px">R$ 120,00</b></label>`,
        foot: U.btn('Fechar', { action: 'modal-close' }) + U.btn('Salvar taxas', { variant: 'primary', action: 'demo', arg: 'Taxas de entrega salvas.' }),
      };
    },

    radar() {
      const emPreparo = window.STATE.orders.filter((o) => o.col === 'cozinha');
      const despacho = window.STATE.orders.filter((o) => o.col === 'rotas');
      return {
        title: '📡 Radar da Frota em Tempo Real',
        size: 'xl',
        body: `
          <div class="toolbar">
            ${U.search('Buscar por nome, telefone ou nº do pedido…')}
            ${U.chips([
              { key: 'cozinha', label: '🔥 Cozinha' }, { key: 'pronto', label: '✅ Pronto' },
              { key: 'rota', label: '🛵 Em rota' }, { key: 'motoboys', label: '🏍️ Motoboys' },
              { key: 'parceira', label: '🤝 Parceira' },
            ], ['rota', 'motoboys'], 'demo')}
          </div>
          <div class="grid" style="grid-template-columns:1fr 250px 250px;gap:12px">
            <div class="map" style="min-height:400px">
              <div class="map-road" style="left:0;right:0;top:38%;height:3px"></div>
              <div class="map-road" style="left:0;right:0;top:69%;height:3px"></div>
              <div class="map-road" style="top:0;bottom:0;left:44%;width:3px"></div>
              <div class="pin" style="left:44%;top:38%">🏪</div><div class="pin-label" style="left:44%;top:38%">Loja</div>
              <div class="pin" style="left:22%;top:60%">🏍️</div><div class="pin-label" style="left:22%;top:60%">Wesley · 3</div>
              <div class="pin" style="left:68%;top:24%">🏍️</div><div class="pin-label" style="left:68%;top:24%">Diego · 2</div>
              <div class="pin" style="left:76%;top:74%">🏍️</div><div class="pin-label" style="left:76%;top:74%">Kelvin · 1</div>
              <div class="pin" style="left:34%;top:18%">📍</div>
              <div class="pin" style="left:58%;top:82%">📍</div>
              <div class="map-legend"><div>Google Maps · 3 entregadores online</div><div class="hint">Atualizado há 4s</div></div>
            </div>
            <div class="card"><div class="card-head"><div class="card-title">Em Preparo <span class="sub">arraste p/ reordenar</span></div></div>
              <div class="kan-body">${emPreparo.map(ocard).join('')}</div></div>
            <div class="card"><div class="card-head"><div class="card-title">Despacho</div></div>
              <div class="kan-body">${despacho.map(ocard).join('')}</div></div>
          </div>`,
        foot: U.btn('Fechar', { action: 'modal-close' }),
      };
    },

    equipe() {
      return {
        title: '💸 Lançamento Equipe',
        body: `
          <div class="grid g2">
            ${U.field('Funcionário', `<select class="select">${D.equipe.map((e) => `<option>${e.nome} — ${e.cargo}</option>`).join('')}</select>`)}
            ${U.field('Tipo de lançamento', `<select class="select"><option>VALE (Débito)</option><option>BÔNUS (Crédito)</option></select>`)}
            ${U.field('Valor', `<input class="input" value="R$ 150,00">`)}
            ${U.field('Meio de pagamento no recibo', `<select class="select"><option>Dinheiro em Espécie</option><option>Pix</option><option>Transferência</option></select>`)}
          </div>
          <div class="sp16"></div>
          ${U.field('De onde o dinheiro saiu?', `<select class="select"><option>Retirar do Caixa Físico / Gaveta</option><option>Conta Mercado Pago</option><option>Conta PagBank</option><option>Não movimenta caixa (só registro)</option></select>`)}
          <div class="sp16"></div>
          ${U.field('Motivo / descrição', `<textarea class="input" placeholder="Ex.: adiantamento quinzena">Adiantamento quinzena — combinado com o Ricardo</textarea>`)}
          <div class="sp16"></div>
          ${U.note('O lançamento entra na <b>Carteira da Equipe</b>, gera movimento no caixa escolhido e fica registrado na trilha de auditoria com o responsável.', null, '🧾')}`,
        foot: U.btn('Cancelar', { action: 'modal-close' }) + U.btn('Lançar', { variant: 'primary', action: 'demo', arg: 'VALE de R$ 150,00 lançado para Ricardo Bastos.' }),
      };
    },

    pdv() {
      return {
        title: '🧾 PDV — Novo Pedido',
        size: 'xl',
        body: `
          <div class="grid" style="grid-template-columns:1fr 340px;gap:14px">
            <div>
              <div class="toolbar">
                ${U.chips([{ key: 'entrega', label: '🛵 Entrega' }, { key: 'retirada', label: '🥡 Retirada' }, { key: 'mesa', label: '📱 QR Mesa/Comanda' }], 'entrega', 'demo')}
                ${U.search('Buscar produto ou código…')}
              </div>
              <div class="grid g4" style="gap:9px">
                ${D.produtos.filter((p) => p.ativo).slice(0, 12).map((p) => `
                  <button class="card" style="padding:12px;text-align:left;cursor:pointer;border-radius:10px" data-action="demo" data-arg="${U.esc(p.nome)} adicionado ao carrinho.">
                    <div style="font-size:22px">${p.img}</div>
                    <div style="font-size:12px;font-weight:600;margin-top:5px">${p.nome}</div>
                    <div class="hint mono">${p.preco != null ? U.brl(p.preco) : 'por tamanho'}</div>
                  </button>`).join('')}
              </div>
            </div>
            <div class="card">
              <div class="card-head"><div class="card-title">Carrinho</div><span class="right badge badge--accent">3 itens</span></div>
              <div class="card-body">
                ${U.table([{ label: 'Item' }, { label: 'Qtd', align: 'right' }, { label: 'Total', align: 'right' }], [
                  ['Grande Calabresa<div class="cell-sub">+ Borda Catupiry</div>', '1', U.brl(86.90)],
                  ['Coca-Cola 2L', '1', U.brl(14.00)],
                  ['Taxa de entrega — Costa e Silva', '—', U.brl(9.00)],
                ])}
                <div class="sp16"></div>
                <div class="calcbox">
                  <div class="calc-line"><span>Subtotal</span><span>${U.brl(100.90)}</span></div>
                  <div class="calc-line"><span>Entrega</span><span>${U.brl(9.00)}</span></div>
                  <div class="calc-line total"><span>Total</span><span>${U.brl(109.90)}</span></div>
                </div>
                <div class="sp16"></div>
                ${U.field('Forma de pagamento', `<select class="select">${D.pagamentos.map((p) => `<option>${p}</option>`).join('')}</select>`)}
              </div>
            </div>
          </div>`,
        foot: U.btn('Cancelar', { action: 'modal-close' }) + U.btn('Salvar pedido', { variant: 'primary', action: 'demo', arg: 'Pedido lançado no caixa #0842.' }),
      };
    },

    caixaFechado() {
      return {
        title: '🔒 Caixa fechado',
        body: U.note('Você precisa <b>abrir o caixa</b> antes de lançar pedidos no PDV — senão o pedido não pode ser salvo.', 'danger', '⛔')
          + '<div class="sp16"></div><div class="hint">Guard rail operacional: o PDV fica travado enquanto não houver sessão de caixa aberta.</div>',
        foot: U.btn('Fechar', { action: 'modal-close' }) + U.btn('Abrir o caixa agora', { variant: 'primary', action: 'abrir-caixa' }),
      };
    },

    order(id) {
      const o = window.STATE.orders.find((x) => x.id === id);
      if (!o) return { title: 'Pedido', body: U.empty('Pedido não encontrado.') };
      const m = D.platMeta[o.plat];
      return {
        title: `Pedido ${o.id} · ${m.ico} ${m.nome}`,
        body: `
          <div class="grid g3" style="margin-bottom:14px">
            ${U.kpi({ label: 'Valor', value: U.brl(o.val), tone: 'accent' })}
            ${U.kpi({ label: 'Tempo em tela', value: o.min + ' min', tone: o.min > 45 ? 'danger' : 'ok' })}
            ${U.kpi({ label: 'Pagamento', value: `<span style="font-size:14px">${o.pag}</span>` })}
          </div>
          ${U.card({ title: 'Itens', flush: true, body: U.table([{ label: 'Descrição' }, { label: 'Qtd', align: 'right' }], o.itens.split(' · ').map((i) => [i, '1'])) })}
          <div class="sp16"></div>
          <div class="grid g2">
            ${U.card({ title: 'Entrega', body: `<div class="stack"><div><span class="hint">Cliente</span><div class="cell-strong">${o.cli}</div></div><div><span class="hint">Bairro</span><div>${o.bairro}</div></div><div><span class="hint">Motoboy</span><div>${o.motoboy}</div></div></div>` })}
            ${U.card({ title: 'Fiscal', body: `<div class="stack"><div><span class="hint">NFC-e</span><div>${o.plat === 'ifood' ? U.badge('Pendente', 'warn') : U.badge('Emitida', 'ok')}</div></div>${U.btn('Emitir nota agora', { sm: true, action: 'demo', arg: 'NFC-e enviada para autorização na SEFAZ.' })}</div>` })}
          </div>`,
        foot: U.btn('Quem errou?', { action: 'modal-quem-errou' }) + U.btn('Imprimir', { action: 'demo', arg: 'Enviado para a impressora da expedição.' }) + U.btn('Avançar status', { variant: 'primary', action: 'advance-order', arg: o.id }),
      };
    },

    quemErrou() {
      return {
        title: '🕵️ Quem errou?',
        body: `<div class="grid g2">
            ${U.field('Colaborador', `<select class="select">${D.equipe.map((e) => `<option>${e.nome}</option>`).join('')}</select>`)}
            ${U.field('Tipo de erro', `<select class="select"><option>Sabor errado</option><option>Item faltando</option><option>Endereço errado</option><option>Queimou</option><option>Borda errada</option></select>`)}
            ${U.field('Onde foi pego', `<select class="select"><option>Forno</option><option>Expedição</option><option>Rua</option><option>Cliente</option></select>`)}
            ${U.field('Solução', `<select class="select"><option>Refazer</option><option>Reentrega</option><option>Cortesia</option><option>Estorno</option></select>`)}
            ${U.field('Gravidade', `<select class="select"><option>Baixa</option><option>Média</option><option>Alta</option></select>`)}
            ${U.field('Insumo afetado', `<select class="select"><option>—</option>${D.insumos.map((i) => `<option>${i.nome}</option>`).join('')}</select>`)}
          </div>
          <div class="sp16"></div>${U.field('O que houve', `<textarea class="input"></textarea>`)}
          <div class="sp16"></div>${U.note('Quanto mais tarde o erro é pego, mais caro fica. <b>Refazer</b> gasta a ficha técnica duas vezes.', 'warn', '⚠️')}`,
        foot: U.btn('Cancelar', { action: 'modal-close' }) + U.btn('Registrar erro', { variant: 'primary', action: 'demo', arg: 'Erro registrado no ranking por colaborador.' }),
      };
    },
  };

  /* =========================================================
     VISÃO GERAL
     ========================================================= */
  V['/tutorials'] = () => U.page({
    crumb: '/tutorials', title: 'Tutoriais em Vídeo',
    sub: 'Onboarding guiado do AlivHub — assista antes de colocar a operação no ar.',
    body: `<div class="grid g3">${[
      ['🚀', 'Primeiros passos', '6 vídeos · 24 min'], ['🍕', 'Montando o cardápio', '9 vídeos · 41 min'],
      ['🧾', 'PDV e caixa', '5 vídeos · 18 min'], ['📦', 'Estoque e ficha técnica', '11 vídeos · 52 min'],
      ['💰', 'Financeiro do zero', '8 vídeos · 37 min'], ['📡', 'Integrações (iFood, NFC-e)', '7 vídeos · 29 min'],
    ].map(([i, t, s]) => U.card({ body: `<div style="font-size:30px">${i}</div><div style="font-weight:700;margin-top:8px">${t}</div><div class="hint">${s}</div><div class="sp8"></div>${U.btn('Assistir', { sm: true, action: 'demo', arg: 'Abrindo playlist: ' + t })}` })).join('')}</div>`,
  });

  V['/admin/dashboard'] = () => U.page({
    crumb: '/admin/dashboard', title: 'Business',
    body: `<div class="denied">
      <div class="denied-ico">🚫</div>
      <h2 style="margin:0 0 6px">Acesso Negado</h2>
      <p class="muted">Você não tem permissão para: <code class="mono">view_business_dashboard</code></p>
      ${U.note('No sistema real esta rota <b>derruba a sessão do MANAGER</b> e volta para o login — falta de permissão tratada como logout em vez de 403. Aqui o protótipo mostra a tela de 403 que <i>deveria</i> aparecer.', 'warn', '🐞')}
    </div>`,
  });

  /* =========================================================
     CARDÁPIO
     ========================================================= */
  function lockbar(scope) {
    const on = window.STATE.unlocked[scope];
    return `<div class="lockbar${on ? ' unlocked' : ''}">
      <span>${on ? '🔓' : '🔒'}</span>
      <span>${on ? 'Edição habilitada — alterações inline e em massa liberadas.' : 'Lista em modo somente-leitura. Habilite a edição para alterar preços e nomes.'}</span>
      <span class="right"></span>
      ${U.btn(on ? 'Bloquear edição' : 'Habilitar edição', { sm: true, variant: on ? 'ok' : undefined, action: 'toggle-lock', arg: scope })}
      ${on ? U.btn('Editar vários', { sm: true, action: 'demo', arg: 'Modo de edição em massa: selecione as linhas.' }) : ''}
    </div>`;
  }

  V['/admin/menu/produtos'] = function () {
    const S = window.STATE;
    const filtro = S.prodFiltro || 'todos';
    let list = D.produtos;
    if (filtro === 'ativos') list = list.filter((p) => p.ativo);
    if (filtro === 'pausados') list = list.filter((p) => !p.ativo);
    if (filtro === 'destaque') list = list.filter((p) => p.destaque);

    const rows = list.map((p) => [
      `<div class="thumb">${p.img}</div>`,
      `<div class="cell-strong">${p.nome} ${p.destaque ? '⭐' : ''}</div><div class="cell-sub">${p.ativo ? '' : 'pausado'}</div>`,
      p.cat,
      `<span class="mono hint">${p.cod}</span>`,
      p.preco != null ? U.brl(p.preco) : `${U.badge('Por tamanho', 'accent')}<div class="cell-sub mono">${p.tamanhos.map(U.brl).join(' · ')}</div>`,
      U.rowActions([
        { i: p.ativo ? '⏸️' : '▶️', t: p.ativo ? 'Pausar produto' : 'Ativar produto', action: 'toggle-produto', arg: p.nome },
        { i: '⭐', t: 'Destacar' }, { i: '📄', t: 'Duplicar' }, { i: '✏️', t: 'Editar' }, { i: '🗑️', t: 'Excluir' },
      ]),
    ]);

    return U.page({
      crumb: '/admin/menu/produtos',
      title: 'Produtos',
      sub: `Catálogo com <b>94 produtos</b> · scroll infinito carregando ${list.length}/94`,
      actions: `${U.btn('Importar', { icon: '📥', action: 'demo', arg: 'Selecione o CSV/XLSX do cardápio.' })}
                ${U.btn('Exportar', { icon: '📤', action: 'demo', arg: 'Cardápio exportado em XLSX.' })}
                ${U.btn('Imprimir cardápio', { icon: '🖨️', action: 'demo', arg: 'Gerando PDF do cardápio…' })}
                ${U.btn('+ Novo produto', { variant: 'primary', action: 'demo', arg: 'Abrindo cadastro de produto.' })}`,
      body: lockbar('produtos') + `
        <div class="toolbar">
          ${U.search('Buscar produto…')}
          <select class="select"><option>Todas as categorias</option>${D.categorias.map((c) => `<option>${c.nome}</option>`).join('')}</select>
          ${U.chips([
            { key: 'todos', label: 'Todos' }, { key: 'ativos', label: 'Ativos' },
            { key: 'pausados', label: 'Pausados' }, { key: 'destaque', label: '⭐ Destacados' },
          ], filtro, 'prod-filtro')}
          <span class="right"></span>
          <div class="seg">
            <button class="${S.prodView === 'cards' ? 'is-active' : ''}" data-action="prod-view" data-arg="cards">Cards</button>
            <button class="${S.prodView !== 'cards' ? 'is-active' : ''}" data-action="prod-view" data-arg="tabela">Tabela</button>
          </div>
        </div>
        ${S.prodView === 'cards'
          ? `<div class="grid g4">${list.map((p) => U.card({ body: `
              <div class="row"><div class="thumb" style="width:44px;height:44px;font-size:20px">${p.img}</div>
                <div style="min-width:0"><div class="cell-strong">${p.nome} ${p.destaque ? '⭐' : ''}</div><div class="hint">${p.cat}</div></div></div>
              <div class="sp8"></div>
              <div class="mono" style="font-size:12px">${p.preco != null ? U.brl(p.preco) : p.tamanhos.map(U.brl).join(' · ')}</div>
              <div class="sp8"></div>
              <div class="row">${p.ativo ? U.badge('Ativo', 'ok') : U.badge('Pausado', 'danger')}<span class="right"></span>${U.rowActions([{ i: '✏️', t: 'Editar' }, { i: '📄', t: 'Duplicar' }])}</div>` })).join('')}</div>`
          : U.card({ flush: true, body: U.table(
              [{ label: 'Img' }, { label: 'Nome' }, { label: 'Categoria' }, { label: 'Cód. externo' }, { label: 'Preço' }, { label: 'Ações', align: 'right' }], rows) })}
        <div class="sp16"></div>
        <div class="hint" style="text-align:center">Carregando mais… ${list.length}/94</div>`,
    });
  };

  V['/admin/menu/combos'] = () => U.page({
    crumb: '/admin/menu/combos', title: 'Combos / Variações',
    sub: 'Monta pacotes com preço fixo e habilita nos canais de venda.',
    actions: U.btn('+ Novo combo', { variant: 'primary', action: 'demo', arg: 'Abrindo cadastro de combo.' }),
    body: lockbar('combos') + U.card({ flush: true, body: U.table(
      [{ label: 'Img' }, { label: 'Nome' }, { label: 'Conteúdo' }, { label: 'Preço', align: 'right' }, { label: 'Status' }, { label: 'Ações', align: 'right' }],
      D.combos.map((c) => [`<div class="thumb">${c.img}</div>`, `<span class="cell-strong">${c.nome} ${c.destaque ? '⭐' : ''}</span>`, `<span class="hint">${c.conteudo}</span>`,
        U.brl(c.preco), c.ativo ? U.badge('Ativo', 'ok') : U.badge('Pausado', 'danger'),
        U.rowActions([{ i: '⏸️', t: 'Pausar' }, { i: '⭐', t: 'Destacar' }, { i: '📄', t: 'Duplicar' }, { i: '✏️', t: 'Editar' }, { i: '🗑️', t: 'Excluir' }])])) }),
  });

  V['/admin/menu/categorias'] = () => U.page({
    crumb: '/admin/menu/categorias', title: 'Categorias',
    sub: 'Cada categoria carrega o <b>NCM fiscal</b>, o <b>setor KDS</b> de destino e os canais de venda habilitados.',
    actions: U.btn('+ Nova categoria', { variant: 'primary', action: 'demo', arg: 'Abrindo cadastro de categoria.' }),
    body: U.card({ flush: true, body: U.table(
      [{ label: 'Categoria' }, { label: 'NCM' }, { label: 'Setor KDS' }, { label: 'Canais de venda' }, { label: 'Produtos', align: 'right' }, { label: 'Ações', align: 'right' }],
      D.categorias.map((c) => [`<span class="cell-strong">${c.nome}</span>`, `<span class="mono">${c.ncm}</span>`,
        c.setor === '—' ? '<span class="hint">—</span>' : U.badge(c.setor, 'info'),
        c.canais.map((x) => U.badge(x)).join(' '), c.prods,
        U.rowActions([{ i: '👁️', t: 'Ver produtos' }, { i: '✏️', t: 'Editar' }, { i: '🗑️', t: 'Excluir' }])])) }),
  });

  const escopoTable = (data, titulo) => U.card({ flush: true, body: U.table(
    [{ label: 'Nome' }, { label: 'Escopo' }, { label: 'Pequena', align: 'right' }, { label: 'Grande', align: 'right' }, { label: 'Gigante', align: 'right' }, { label: 'Status' }, { label: 'Ações', align: 'right' }],
    data.map((b) => [`<span class="cell-strong">${b.nome}</span>`,
      b.escopo.startsWith('Global') ? U.badge('Global', 'violet') : b.escopo,
      ...b.precos.map((p) => (p ? U.brl(p) : '<span class="hint">grátis</span>')),
      b.ativo ? U.badge('Ativo', 'ok') : U.badge('Pausado', 'danger'),
      U.rowActions([{ i: '⏸️', t: 'Pausar' }, { i: '✏️', t: 'Editar' }, { i: '🗑️', t: 'Excluir' }])])) });

  V['/admin/menu/bordas'] = () => U.page({
    crumb: '/admin/menu/bordas', title: 'Bordas Recheadas',
    sub: 'Preço por tamanho, vinculado a uma categoria ou global.',
    actions: U.btn('+ Nova borda', { variant: 'primary', action: 'demo', arg: 'Abrindo cadastro de borda.' }),
    body: lockbar('bordas') + escopoTable(D.bordas),
  });

  V['/admin/menu/adicionais'] = () => U.page({
    crumb: '/admin/menu/adicionais', title: 'Complementos (adicionais)',
    sub: 'Mesma estrutura das bordas: preços por tamanho, escopo global ou por categoria.',
    actions: U.btn('+ Novo complemento', { variant: 'primary', action: 'demo', arg: 'Abrindo cadastro de complemento.' }),
    body: lockbar('adicionais') + escopoTable(D.adicionais),
  });

  V['/admin/menu/bases'] = () => U.page({
    crumb: '/admin/menu/bases', title: 'Bases de Pizza (massas)',
    sub: 'Ponte entre cardápio e estoque: liga a massa ao <b>consumo de insumos por tamanho</b>.',
    actions: U.btn('+ Nova base', { variant: 'primary', action: 'demo', arg: 'Abrindo cadastro de base.' }),
    body: U.card({ flush: true, body: U.table(
      [{ label: 'Nome da base' }, { label: 'Tamanho aplicado' }, { label: 'Qtd. insumos', align: 'right' }, { label: 'Ações', align: 'right' }],
      D.bases.map((b) => [`<span class="cell-strong">${b.nome}</span>`, b.tamanho, b.insumos,
        U.rowActions([{ i: '🧪', t: 'Ver insumos' }, { i: '✏️', t: 'Editar' }, { i: '🗑️', t: 'Excluir' }])])) }),
  });

  V['/admin/menu/tamanhos'] = () => U.page({
    crumb: '/admin/menu/tamanhos', title: 'Tamanhos e Fatias',
    sub: 'O <b>fator</b> multiplica preço e consumo de insumo; <b>sabores</b> define quantos cabem na pizza.',
    actions: U.btn('+ Novo tamanho', { variant: 'primary', action: 'demo', arg: 'Abrindo cadastro de tamanho.' }),
    body: U.card({ flush: true, body: U.table(
      [{ label: 'Nome' }, { label: 'Fatias/Porção', align: 'right' }, { label: 'Sabores', align: 'right' }, { label: 'Fator', align: 'right' }, { label: 'Status' }, { label: 'Ações', align: 'right' }],
      D.tamanhos.map((t) => [`<span class="cell-strong">${t.nome}</span>`, t.fatias, t.sabores, t.fator.toFixed(2).replace('.', ','),
        t.ativo ? U.badge('Ativo', 'ok') : U.badge('Pausado', 'danger'),
        U.rowActions([{ i: '⏸️', t: 'Pausar tamanho' }, { i: '✏️', t: 'Editar' }])])) }),
  });

  V['/admin/menu/setores'] = () => U.page({
    crumb: '/admin/menu/setores', title: 'Setores KDS',
    sub: 'Setores de produção com etapas em sequência; cada categoria é vinculada a um setor.',
    actions: U.btn('+ Novo setor', { variant: 'primary', action: 'demo', arg: 'Abrindo cadastro de setor.' }),
    body: `<div class="grid g2">
      ${D.setoresKds.map((s) => U.card({
        title: s.nome, actions: U.btn('Editar', { sm: true, action: 'demo', arg: 'Editando setor ' + s.nome }),
        body: `<div class="hint">Etapas</div><div class="row" style="margin:6px 0 12px">${s.etapas.map((e, i) => `${i ? '<span class="hint">→</span>' : ''}${U.badge(e, 'accent')}`).join('')}</div>
               <div class="hint">Categorias vinculadas</div><div class="row" style="margin-top:6px">${s.categorias.length ? s.categorias.map((c) => U.badge(c)).join(' ') : '<span class="hint">nenhuma</span>'}</div>`,
      })).join('')}
      ${U.card({ title: 'Categorias sem setor definido', body: `<div class="row">${D.categoriasSemSetor.map((c) => U.badge(c, 'warn')).join(' ')}</div>
        <div class="sp8"></div><div class="hint">Itens dessas categorias não aparecem em nenhum monitor de cozinha.</div>` })}
    </div>`,
  });
})();
