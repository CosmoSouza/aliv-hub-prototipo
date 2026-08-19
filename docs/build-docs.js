/* Gera REQUISITOS.md (repo) e requisitos.html (artifact) a partir de reqs-data.js */
const fs = require('fs');
const path = require('path');
const D = require('./requisitos.data.js');

const PRIO = { 1: 'Essencial', 2: 'Importante', 3: 'Desejável' };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const modName = (id) => (D.modulos.find((m) => m.id === id) || {}).nome || id;
const rfDo = (id) => D.rf.filter((r) => r.mod === id);
const cats = [...new Set(D.rnf.map((r) => r.cat))];

/* ============================================================
   MARKDOWN
   ============================================================ */
function markdown() {
  const L = [];
  const p = (s = '') => L.push(s);

  p(`# Requisitos do ${D.meta.produto}`);
  p();
  p(`> ${D.meta.subtitulo}`);
  p();
  p('| | |');
  p('|---|---|');
  p(`| **Versão** | ${D.meta.versao} |`);
  p(`| **Data** | ${D.meta.data} |`);
  p(`| **Responsável** | ${D.meta.autor} |`);
  p(`| **Base** | ${D.meta.base} |`);
  p(`| **Protótipo** | ${D.meta.prototipo} |`);
  p(`| **Repositório** | ${D.meta.repo} |`);
  p();
  p(`Este documento especifica **${D.rf.length} requisitos funcionais**, **${D.rnf.length} requisitos não funcionais**, **${D.rn.length} regras de negócio** e os limites de escopo do produto. Cada requisito funcional aponta a tela do protótipo que o originou.`);
  p();
  p('**Prioridade** — `Essencial`: sem isso a operação não roda. `Importante`: a operação roda, mas com retrabalho. `Desejável`: ganho de eficiência ou conforto.');
  p();
  p('---');
  p();

  /* Sumário */
  p('## Sumário');
  p();
  p('1. [Atores e papéis](#1-atores-e-papéis)');
  p('2. [Requisitos funcionais](#2-requisitos-funcionais)');
  D.modulos.forEach((m, i) => p(`   - 2.${i + 1} ${m.nome} (${rfDo(m.id).length})`));
  p('3. [Requisitos não funcionais](#3-requisitos-não-funcionais)');
  cats.forEach((c, i) => p(`   - 3.${i + 1} ${c} (${D.rnf.filter((r) => r.cat === c).length})`));
  p('4. [Regras de negócio](#4-regras-de-negócio)');
  p('5. [Modelo de dados](#5-modelo-de-dados)');
  p('6. [Fora de escopo](#6-fora-de-escopo)');
  p();
  p('---');
  p();

  /* Atores */
  p('## 1. Atores e papéis');
  p();
  p('| Papel | Responsabilidade |');
  p('|---|---|');
  D.atores.forEach((a) => p(`| **${a.nome}** | ${a.desc} |`));
  p();
  p('As permissões são granulares por chave nomeada e avaliadas por rota e por ação — o cargo define apenas o conjunto padrão.');
  p();
  p('---');
  p();

  /* RF */
  p('## 2. Requisitos funcionais');
  p();
  D.modulos.forEach((m, i) => {
    const list = rfDo(m.id);
    if (!list.length) return;
    p(`### 2.${i + 1} ${m.nome}`);
    p();
    list.forEach((r) => {
      p(`#### \`${r.id}\` — ${r.t}`);
      p();
      p(r.d);
      p();
      if (r.crit) {
        p('**Critérios de aceite**');
        p();
        r.crit.forEach((c) => p(`- ${c}`));
        p();
      }
      p(`*Prioridade:* ${PRIO[r.p]} · *Origem:* \`${r.o}\``);
      p();
    });
    p('---');
    p();
  });

  /* RNF */
  p('## 3. Requisitos não funcionais');
  p();
  cats.forEach((c, i) => {
    p(`### 3.${i + 1} ${c}`);
    p();
    p('| ID | Requisito | Especificação |');
    p('|---|---|---|');
    D.rnf.filter((r) => r.cat === c).forEach((r) => p(`| \`${r.id}\` | **${r.t}** | ${r.d} |`));
    p();
  });
  p('---');
  p();

  /* RN */
  p('## 4. Regras de negócio');
  p();
  p('Regras que atravessam módulos e precisam valer igual em qualquer tela que as toque.');
  p();
  D.rn.forEach((r) => {
    p(`**\`${r.id}\` ${r.t}**  `);
    p(r.d);
    p();
  });
  p('---');
  p();

  /* Dados */
  p('## 5. Modelo de dados');
  p();
  p('Entidades centrais inferidas a partir do comportamento das telas.');
  p();
  p('| Grupo | Entidades |');
  p('|---|---|');
  D.dados.forEach((g) => p(`| **${g.grupo}** | \`${g.tabelas}\` |`));
  p();
  p('---');
  p();

  /* Fora de escopo */
  p('## 6. Fora de escopo');
  p();
  p('O que o produto deliberadamente **não** faz nesta versão. Registrado para evitar expectativa equivocada em vendas e implantação.');
  p();
  D.foraEscopo.forEach((f) => {
    p(`**${f.t}**  `);
    p(f.d);
    p();
  });
  p('---');
  p();
  p(`<sub>Gerado a partir de \`reqs-data.js\` — fonte única deste documento e da versão em página. ${D.meta.data}.</sub>`);
  p();

  return L.join('\n');
}

/* ============================================================
   HTML (artifact)
   ============================================================ */
function html() {
  const navMod = D.modulos.map((m) =>
    `<a class="nav-l" href="#mod-${m.id}"><span>${esc(m.nome)}</span><b>${rfDo(m.id).length}</b></a>`).join('');
  const navCat = cats.map((c) =>
    `<a class="nav-l" href="#cat-${slug(c)}"><span>${esc(c)}</span><b>${D.rnf.filter((r) => r.cat === c).length}</b></a>`).join('');

  const reqBlocks = D.modulos.map((m) => {
    const list = rfDo(m.id);
    if (!list.length) return '';
    return `<section class="sec" id="mod-${m.id}" data-sec="rf">
  <h3 class="sec-h"><span class="tick"></span>${esc(m.nome)}<em>${list.length} requisitos</em></h3>
  ${list.map(reqItem).join('')}
</section>`;
  }).join('');

  const rnfBlocks = cats.map((c) => `<section class="sec" id="cat-${slug(c)}" data-sec="rnf">
  <h3 class="sec-h"><span class="tick"></span>${esc(c)}<em>${D.rnf.filter((r) => r.cat === c).length} requisitos</em></h3>
  ${D.rnf.filter((r) => r.cat === c).map((r) => `<article class="req" data-t="${esc((r.id + ' ' + r.t + ' ' + r.d).toLowerCase())}">
    <div class="req-id">${r.id}</div>
    <div class="req-b"><h4>${esc(r.t)}</h4><p>${esc(r.d)}</p></div>
  </article>`).join('')}
</section>`).join('');

  return `<title>Requisitos do ALIV Hub</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wght@500;600;700&family=Source+Serif+4:opsz,wght@8..60,400;8..60,600&family=JetBrains+Mono:wght@400;500;700&display=swap">
<style>
:root{
  --paper:#F7F5F2; --surface:#FFFFFF; --raise:#FBFAF8;
  --ink:#1A1512; --mid:#4E453E; --muted:#7A6F66; --line:#E4DED6; --line-2:#D3CBC1;
  --accent:#C4491A; --accent-soft:#F6E3D9;
  --ok:#3F6B3A; --warn:#8A6410;
  --sans:'Archivo',system-ui,-apple-system,'Segoe UI',sans-serif;
  --serif:'Source Serif 4',Georgia,'Times New Roman',serif;
  --mono:'JetBrains Mono',ui-monospace,'Cascadia Mono',Consolas,monospace;
}
@media (prefers-color-scheme:dark){
  :root:not([data-theme="light"]){
    --paper:#131110; --surface:#1B1917; --raise:#211E1B;
    --ink:#F2EEE9; --mid:#C9C0B7; --muted:#948A81; --line:#302B27; --line-2:#413A34;
    --accent:#FF7A45; --accent-soft:#3A2317;
    --ok:#7FB876; --warn:#D9A83C;
  }
}
:root[data-theme="dark"]{
  --paper:#131110; --surface:#1B1917; --raise:#211E1B;
  --ink:#F2EEE9; --mid:#C9C0B7; --muted:#948A81; --line:#302B27; --line-2:#413A34;
  --accent:#FF7A45; --accent-soft:#3A2317;
  --ok:#7FB876; --warn:#D9A83C;
}

*{box-sizing:border-box}
body{
  margin:0; background:var(--paper); color:var(--ink);
  font-family:var(--serif); font-size:16px; line-height:1.6;
  -webkit-font-smoothing:antialiased;
}
a{color:inherit}
:focus-visible{outline:2px solid var(--accent); outline-offset:3px; border-radius:2px}
@media (prefers-reduced-motion:reduce){*{transition:none!important; scroll-behavior:auto!important}}
html{scroll-behavior:smooth}

/* ---------- topo ---------- */
.masthead{border-bottom:1px solid var(--line); background:var(--surface)}
.mast-in{max-width:1180px; margin:0 auto; padding:44px 32px 34px}
.eyebrow{
  font-family:var(--mono); font-size:11px; font-weight:500; letter-spacing:.16em;
  text-transform:uppercase; color:var(--accent); display:flex; align-items:center; gap:10px;
}
.eyebrow::after{content:""; flex:1; height:1px; background:var(--line-2)}
h1{
  font-family:var(--sans); font-weight:700; font-size:clamp(32px,4.6vw,52px);
  letter-spacing:-.028em; line-height:1.04; margin:16px 0 10px; text-wrap:balance;
}
.lede{font-size:18px; color:var(--mid); max-width:60ch; margin:0}
.meta{
  display:grid; grid-template-columns:repeat(auto-fit,minmax(190px,1fr)); gap:1px;
  margin-top:30px; background:var(--line); border:1px solid var(--line);
}
.meta div{background:var(--surface); padding:12px 14px}
.meta dt{
  font-family:var(--mono); font-size:10px; letter-spacing:.13em; text-transform:uppercase;
  color:var(--muted); margin:0 0 4px;
}
.meta dd{margin:0; font-family:var(--sans); font-weight:600; font-size:14px; word-break:break-word}
.meta dd a{color:var(--accent); text-decoration:none}
.meta dd a:hover{text-decoration:underline}

.counts{display:flex; flex-wrap:wrap; gap:26px; margin-top:28px}
.count b{
  display:block; font-family:var(--sans); font-weight:700; font-size:30px;
  letter-spacing:-.03em; line-height:1; font-variant-numeric:tabular-nums;
}
.count span{
  font-family:var(--mono); font-size:10px; letter-spacing:.13em; text-transform:uppercase;
  color:var(--muted);
}

/* ---------- layout ---------- */
.wrap{max-width:1180px; margin:0 auto; padding:0 32px 90px; display:grid; grid-template-columns:236px 1fr; gap:52px; align-items:start}
.rail{position:sticky; top:22px; padding-top:34px; max-height:calc(100vh - 44px); overflow-y:auto}
.rail::-webkit-scrollbar{width:6px}
.rail::-webkit-scrollbar-thumb{background:var(--line-2); border-radius:4px}

.search{
  width:100%; padding:9px 12px; font-family:var(--sans); font-size:13px;
  background:var(--surface); border:1px solid var(--line-2); color:var(--ink); border-radius:3px;
}
.search::placeholder{color:var(--muted)}
.chips{display:flex; gap:5px; margin:10px 0 22px; flex-wrap:wrap}
.chip{
  font-family:var(--mono); font-size:10px; letter-spacing:.06em; text-transform:uppercase;
  padding:5px 9px; border:1px solid var(--line-2); background:transparent; color:var(--muted);
  cursor:pointer; border-radius:3px;
}
.chip[aria-pressed="true"]{background:var(--accent); border-color:var(--accent); color:var(--surface)}
:root[data-theme="dark"] .chip[aria-pressed="true"]{color:#1B1917}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .chip[aria-pressed="true"]{color:#1B1917}}

.nav-t{
  font-family:var(--mono); font-size:10px; letter-spacing:.14em; text-transform:uppercase;
  color:var(--muted); padding:14px 0 7px; border-top:1px solid var(--line); margin-top:14px;
}
.nav-t:first-of-type{border-top:0; margin-top:0}
.nav-l{
  display:flex; align-items:baseline; gap:8px; padding:4px 0; text-decoration:none;
  font-family:var(--sans); font-size:12.5px; color:var(--mid); line-height:1.35;
}
.nav-l:hover{color:var(--accent)}
.nav-l b{margin-left:auto; font-family:var(--mono); font-size:10.5px; font-weight:400; color:var(--muted); font-variant-numeric:tabular-nums}

.main{padding-top:34px; min-width:0}
.part{
  font-family:var(--sans); font-weight:700; font-size:12px; letter-spacing:.15em;
  text-transform:uppercase; color:var(--accent); padding-bottom:10px;
  border-bottom:2px solid var(--accent); margin:52px 0 8px; display:inline-block;
}
.part:first-child{margin-top:0}
.part-note{color:var(--muted); font-size:14.5px; margin:14px 0 0; max-width:64ch}

.sec{margin-top:40px}
.sec-h{
  font-family:var(--sans); font-weight:600; font-size:19px; letter-spacing:-.015em;
  margin:0 0 6px; display:flex; align-items:center; gap:11px; padding-bottom:11px;
  border-bottom:1px solid var(--line-2);
}
.sec-h .tick{width:3px; height:15px; background:var(--accent); flex:none}
.sec-h em{margin-left:auto; font-family:var(--mono); font-style:normal; font-size:10.5px; letter-spacing:.09em; text-transform:uppercase; color:var(--muted); font-weight:400}

/* ---------- requisito ---------- */
.req{display:grid; grid-template-columns:7.6rem 1fr; gap:20px; padding:17px 0; border-bottom:1px solid var(--line)}
.req[hidden]{display:none}
.req-id{
  font-family:var(--mono); font-size:11.5px; font-weight:500; color:var(--accent);
  letter-spacing:.01em; padding-top:3px; white-space:nowrap;
}
.req-b{min-width:0}
.req-b h4{font-family:var(--sans); font-weight:600; font-size:15.5px; letter-spacing:-.008em; margin:0 0 5px}
.req-b p{margin:0; color:var(--mid); max-width:66ch}
.crit{margin:11px 0 0; padding:11px 0 0 0; border-top:1px dashed var(--line-2); list-style:none}
.crit-t{font-family:var(--mono); font-size:9.5px; letter-spacing:.14em; text-transform:uppercase; color:var(--muted); margin-bottom:5px}
.crit li{position:relative; padding-left:17px; font-size:14.5px; color:var(--mid); margin-bottom:3px; max-width:66ch}
.crit li::before{content:""; position:absolute; left:3px; top:.62em; width:5px; height:5px; background:var(--accent); opacity:.55}
.req-f{display:flex; flex-wrap:wrap; align-items:center; gap:9px; margin-top:11px}
.prio{
  font-family:var(--mono); font-size:9.5px; letter-spacing:.11em; text-transform:uppercase;
  padding:2.5px 8px; border:1px solid var(--accent); color:var(--accent); border-radius:2px;
}
.prio.p1{background:var(--accent); color:var(--surface); border-color:var(--accent)}
:root[data-theme="dark"] .prio.p1{color:#1B1917}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]) .prio.p1{color:#1B1917}}
.prio.p3{border-color:var(--line-2); color:var(--muted)}
.origin{font-family:var(--mono); font-size:11px; color:var(--muted)}

/* ---------- regras / tabelas ---------- */
.rule{display:grid; grid-template-columns:5.2rem 1fr; gap:20px; padding:15px 0; border-bottom:1px solid var(--line)}
.rule-id{font-family:var(--mono); font-size:11.5px; font-weight:500; color:var(--accent); padding-top:2px}
.rule h4{font-family:var(--sans); font-weight:600; font-size:15px; margin:0 0 4px}
.rule p{margin:0; color:var(--mid); max-width:66ch}

.tbl-wrap{overflow-x:auto; border:1px solid var(--line); margin-top:18px; background:var(--surface)}
table{border-collapse:collapse; width:100%; font-size:14px; min-width:560px}
th{
  font-family:var(--mono); font-size:9.5px; letter-spacing:.13em; text-transform:uppercase;
  color:var(--muted); text-align:left; padding:11px 15px; border-bottom:1px solid var(--line-2); font-weight:400;
}
td{padding:12px 15px; border-bottom:1px solid var(--line); vertical-align:top; color:var(--mid)}
tr:last-child td{border-bottom:0}
td:first-child{font-family:var(--sans); font-weight:600; color:var(--ink); white-space:nowrap}
td code{font-family:var(--mono); font-size:12px; color:var(--mid); line-height:1.75}

.scope{display:grid; grid-template-columns:repeat(auto-fit,minmax(290px,1fr)); gap:1px; background:var(--line); border:1px solid var(--line); margin-top:20px}
.scope div{background:var(--surface); padding:16px 18px}
.scope h4{font-family:var(--sans); font-weight:600; font-size:14.5px; margin:0 0 5px; display:flex; gap:8px; align-items:baseline}
.scope h4::before{content:"—"; color:var(--accent); font-family:var(--mono)}
.scope p{margin:0; font-size:14.5px; color:var(--mid)}

.empty{padding:40px 0; color:var(--muted); font-family:var(--sans); font-size:14px}
.foot{max-width:1180px; margin:0 auto; padding:26px 32px 50px; border-top:1px solid var(--line); font-family:var(--mono); font-size:11px; color:var(--muted)}

@media (max-width:940px){
  .wrap{grid-template-columns:1fr; gap:0}
  .rail{position:static; max-height:none; padding-top:26px; border-bottom:1px solid var(--line); padding-bottom:20px}
  .mast-in,.wrap,.foot{padding-left:20px; padding-right:20px}
  .req{grid-template-columns:1fr; gap:6px}
  .req-id{padding-top:0}
  .rule{grid-template-columns:1fr; gap:4px}
}
</style>

<header class="masthead">
  <div class="mast-in">
    <div class="eyebrow">Especificação funcional &middot; v${D.meta.versao}</div>
    <h1>Requisitos do ${D.meta.produto}</h1>
    <p class="lede">${esc(D.meta.subtitulo)}. Especificação derivada do protótipo navegável de 50 telas — cada requisito aponta a tela que o originou.</p>
    <dl class="meta">
      <div><dt>Versão</dt><dd>${D.meta.versao}</dd></div>
      <div><dt>Data</dt><dd>${D.meta.data}</dd></div>
      <div><dt>Responsável</dt><dd>${esc(D.meta.autor)}</dd></div>
      <div><dt>Protótipo</dt><dd><a href="${D.meta.prototipo}">cosmosouza.github.io</a></dd></div>
      <div><dt>Repositório</dt><dd><a href="${D.meta.repo}">aliv-hub-prototipo</a></dd></div>
    </dl>
    <div class="counts">
      <div class="count"><b>${D.rf.length}</b><span>Funcionais</span></div>
      <div class="count"><b>${D.rnf.length}</b><span>Não funcionais</span></div>
      <div class="count"><b>${D.rn.length}</b><span>Regras de negócio</span></div>
      <div class="count"><b>${D.atores.length}</b><span>Papéis</span></div>
      <div class="count"><b>${D.foraEscopo.length}</b><span>Fora de escopo</span></div>
    </div>
  </div>
</header>

<div class="wrap">
  <aside class="rail">
    <input class="search" id="q" type="search" placeholder="Filtrar requisitos…" aria-label="Filtrar requisitos">
    <div class="chips" role="group" aria-label="Filtrar por prioridade">
      <button class="chip" data-p="1" aria-pressed="false">Essencial</button>
      <button class="chip" data-p="2" aria-pressed="false">Importante</button>
      <button class="chip" data-p="3" aria-pressed="false">Desejável</button>
    </div>
    <div class="nav-t">Funcionais</div>
    ${navMod}
    <div class="nav-t">Não funcionais</div>
    ${navCat}
    <div class="nav-t">Complementos</div>
    <a class="nav-l" href="#papeis"><span>Atores e papéis</span><b>${D.atores.length}</b></a>
    <a class="nav-l" href="#regras"><span>Regras de negócio</span><b>${D.rn.length}</b></a>
    <a class="nav-l" href="#dados"><span>Modelo de dados</span><b>${D.dados.length}</b></a>
    <a class="nav-l" href="#escopo"><span>Fora de escopo</span><b>${D.foraEscopo.length}</b></a>
  </aside>

  <main class="main">
    <h2 class="part" id="papeis">Atores e papéis</h2>
    <p class="part-note">As permissões são granulares por chave nomeada e avaliadas por rota e por ação. O cargo define apenas o conjunto padrão — uma chave pode ser concedida ou revogada individualmente.</p>
    <div class="tbl-wrap"><table>
      <thead><tr><th>Papel</th><th>Responsabilidade</th></tr></thead>
      <tbody>${D.atores.map((a) => `<tr><td>${esc(a.nome)}</td><td>${esc(a.desc)}</td></tr>`).join('')}</tbody>
    </table></div>

    <h2 class="part" id="rf">Requisitos funcionais</h2>
    <p class="part-note"><strong>Essencial</strong> — sem isso a operação não roda. <strong>Importante</strong> — a operação roda, mas com retrabalho. <strong>Desejável</strong> — ganho de eficiência ou conforto.</p>
    ${reqBlocks}

    <h2 class="part" id="rnf">Requisitos não funcionais</h2>
    <p class="part-note">Atributos de qualidade que valem para o sistema inteiro. Onde havia número verificável, ele está no texto — requisito sem métrica não é testável.</p>
    ${rnfBlocks}

    <h2 class="part" id="regras">Regras de negócio</h2>
    <p class="part-note">Regras que atravessam módulos e precisam valer igual em qualquer tela que as toque. Divergência entre telas aqui é defeito, não configuração.</p>
    <section class="sec">
      ${D.rn.map((r) => `<article class="rule"><div class="rule-id">${r.id}</div><div><h4>${esc(r.t)}</h4><p>${esc(r.d)}</p></div></article>`).join('')}
    </section>

    <h2 class="part" id="dados">Modelo de dados</h2>
    <p class="part-note">Entidades centrais inferidas a partir do comportamento das telas do protótipo.</p>
    <div class="tbl-wrap"><table>
      <thead><tr><th>Grupo</th><th>Entidades</th></tr></thead>
      <tbody>${D.dados.map((g) => `<tr><td>${esc(g.grupo)}</td><td><code>${esc(g.tabelas)}</code></td></tr>`).join('')}</tbody>
    </table></div>

    <h2 class="part" id="escopo">Fora de escopo</h2>
    <p class="part-note">O que o produto deliberadamente <strong>não</strong> faz nesta versão. Registrado para evitar expectativa equivocada em venda e implantação.</p>
    <div class="scope">
      ${D.foraEscopo.map((f) => `<div><h4>${esc(f.t)}</h4><p>${esc(f.d)}</p></div>`).join('')}
    </div>
  </main>
</div>

<footer class="foot">Gerado a partir de reqs-data.js — fonte única desta página e do REQUISITOS.md no repositório. ${D.meta.data}.</footer>

<script>
(function(){
  var q = document.getElementById('q');
  var chips = [].slice.call(document.querySelectorAll('.chip'));
  var reqs = [].slice.call(document.querySelectorAll('.req'));
  var secs = [].slice.call(document.querySelectorAll('.sec[data-sec]'));

  function apply(){
    var term = q.value.trim().toLowerCase();
    var on = chips.filter(function(c){ return c.getAttribute('aria-pressed') === 'true'; })
                  .map(function(c){ return c.dataset.p; });
    reqs.forEach(function(r){
      var okText = !term || r.dataset.t.indexOf(term) > -1;
      var okPrio = !on.length || !r.dataset.p || on.indexOf(r.dataset.p) > -1;
      r.hidden = !(okText && okPrio);
    });
    secs.forEach(function(s){
      var vis = s.querySelectorAll('.req:not([hidden])').length;
      s.hidden = vis === 0;
      var em = s.querySelector('.sec-h em');
      if (em) em.textContent = vis + (vis === 1 ? ' requisito' : ' requisitos');
    });
  }

  q.addEventListener('input', apply);
  chips.forEach(function(c){
    c.addEventListener('click', function(){
      c.setAttribute('aria-pressed', c.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
      apply();
    });
  });
})();
</script>`;
}

function reqItem(r) {
  return `<article class="req" data-p="${r.p}" data-t="${esc((r.id + ' ' + r.t + ' ' + r.d + ' ' + r.o).toLowerCase())}">
  <div class="req-id">${r.id}</div>
  <div class="req-b">
    <h4>${esc(r.t)}</h4>
    <p>${esc(r.d)}</p>
    ${r.crit ? `<ul class="crit"><li class="crit-t" style="padding:0;list-style:none">Critérios de aceite</li>${r.crit.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}
    <div class="req-f"><span class="prio p${r.p}">${PRIO[r.p]}</span><span class="origin">${esc(r.o)}</span></div>
  </div>
</article>`;
}

function slug(s) {
  return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

/* ---------------- saída ---------------- */
const repo = path.join(__dirname, '..');
fs.writeFileSync(path.join(repo, 'REQUISITOS.md'), markdown(), 'utf8');
fs.writeFileSync(path.join(__dirname, 'requisitos.html'), html(), 'utf8');
console.log('REQUISITOS.md   ->', fs.statSync(path.join(repo, 'REQUISITOS.md')).size, 'bytes');
console.log('requisitos.html ->', fs.statSync(path.join(__dirname, 'requisitos.html')).size, 'bytes');
console.log('RF', D.rf.length, '| RNF', D.rnf.length, '| RN', D.rn.length);
