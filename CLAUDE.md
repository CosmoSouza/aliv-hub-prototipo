# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A navigable, high-fidelity HTML/CSS/JS prototype of "ALIV Hub" (ALIV SaaS) — an ERP + PDV + delivery
management system for pizzerias, seeded with mock data for a fictional store ("Benezi Pizzaria",
Joinville/SC). Pure HTML + vanilla JS + CSS, no build step, no package manager, no external
dependencies, no backend. All state lives in memory and resets on page reload.

## Running it

Open `index.html` directly in a browser (double-click works — scripts are classic `<script>` tags,
not ES modules). Or serve over HTTP:

```bash
python -m http.server 5178
```

There is no build, lint, test, or package install step — there is no `package.json`. Changes to any
file under `assets/` are visible on browser refresh.

## Architecture

### Global namespace, load order matters

There's no module system — every file attaches to `window` and later scripts depend on globals set
by earlier ones. `index.html` loads them in this fixed order:

```
data.js → ui.js → views-operacao.js → views-estoque.js → views-financeiro.js → views-outros.js → app.js
```

- `window.DB` (`assets/data.js`) — all mock data (orders, products, categories, suppliers, tables,
  KDS sectors, etc.) for the Benezi Pizzaria demo.
- `window.UI` (`assets/ui.js`) — stateless HTML-string builder helpers: `page`, `card`, `table`,
  `kpi`/`kpis`, `tabs`, `chips`, `btn`, `field`, `note`, `bars`, `esc`, `brl`/`num` formatters, plus
  imperative `openModal`/`closeModal`/`toast`. Every view is built by composing these.
- `window.VIEWS` — a route-string-keyed map of render functions, populated incrementally by each
  `views-*.js` file (each file wraps itself in an IIFE and does `const V = (window.VIEWS =
  window.VIEWS || {})`). A view function returns an HTML string, or `{ full: true, html }` for
  full-screen "satellite apps" (KDS monitor, Waiter app, Employee app, Checklist) that skip the
  sidebar/topbar shell entirely.
- `window.MODALS` (defined in `views-operacao.js`) — shared modal builders (PDV, order detail, taxas
  de entrega, radar da frota, lançamento de equipe, "quem errou", caixa fechado).
- `window.STATE` and the router/action dispatch (`assets/app.js`) — see below.

### Router

`app.js` implements a minimal hash router: `STATE.route` mirrors `location.hash`, and `render()`
looks up `VIEWS[STATE.route]`, calling it and injecting the result into `#app` wrapped in
`sidebar() + topbar() + content`. Unknown routes render a "rota não encontrada" placeholder instead
of erroring. The `NAV` array at the top of `app.js` is the single source of truth for the sidebar
structure and also feeds the `Ctrl+K` command palette (`ALL_ROUTES` is flattened from it).

### State and events

`STATE` (`app.js`) is one large mutable object holding all app/UI state: current route, theme,
loja/caixa toggles, per-module active tab (`prodFiltro`, `receberTab`, `histTab`, `segAtivo`, etc.),
and a mutable copy of `DB.orders` for the Kanban board. There is no reactivity system — every
mutation is followed by an explicit `render()` call (aliased as `rerender()`).

All interactivity goes through **one delegated click listener** on `document` that reads
`data-action`/`data-arg` attributes and dispatches into the `ACTIONS` map in `app.js`. When adding
a new interactive element in any view, give it `data-action="someKey"` (and optionally
`data-arg="..."`) and add `someKey` to `ACTIONS` rather than attaching a listener directly — direct
listeners will not survive re-renders since `render()` replaces `#app`'s innerHTML wholesale.

### View module layout (by domain, not by component)

Views are split across four files by business domain, not one-file-per-screen:

- `views-operacao.js` — Visão Geral, Central de Pedidos (Kanban + drag/drop), Cardápio (produtos,
  combos, categorias, bordas, complementos, bases, tamanhos, setores KDS), and `window.MODALS`.
- `views-estoque.js` — Estoque module, 13 tabs under one shared sub-nav.
- `views-financeiro.js` — Financeiro module, 11 tabs, plus NFC-e.
- `views-outros.js` — Relatórios, Clientes (CRM/RFM), satellite full-screen apps (KDS, Garçom,
  Extrato Equipe, Checklist), Marketing, Configurações.

Multi-tab modules (Estoque, Financeiro, and similar) follow a local `wrap(active, title, sub,
actions, body)` helper pattern that renders a shared tab bar (via `U.tabs`) plus the sub-view body;
look at the top of `views-estoque.js` or `views-financeiro.js` before adding a new tab to an
existing module.

### Adding a new route

1. Add the route + label to the relevant section/group in the `NAV` array in `app.js` (this also
   registers it in the command palette automatically).
2. Register `V['/your/route'] = function () { ... }` in the domain-appropriate `views-*.js` file,
   returning an HTML string built from `U.*` helpers (or `{ full: true, html }` for a full-screen
   app outside the sidebar shell).
3. Any user action inside that view should use `data-action`/`data-arg` and a corresponding entry
   in `ACTIONS` (`app.js`) — actions with no dedicated behavior can fall back to the generic
   `demo` action, which just shows a toast describing the effect.

## `webapp/` — React auth components (separate subproject)

`webapp/` is a standalone Vite + React + Tailwind app, unrelated to the vanilla-JS prototype above
except for sharing the repo. It exists because the auth screens (`webapp/src/components/auth/`)
need JSX, Tailwind, and Framer Motion, none of which the root prototype has any tooling for. It has
its own `package.json` — run everything from inside `webapp/`:

```bash
cd webapp
npm install
npm run dev      # Vite dev server, http://localhost:5179
npm run build    # production build to webapp/dist
```

`AuthPage.jsx` is the flow controller (intro animation → role selection → login/signup); each step
is a separate component under `src/components/auth/`. Mock/placeholder network calls (login,
account creation, ViaCEP address lookup, invite-code validation) live in `src/lib/mockApi.js` — swap
these for real API calls once a backend exists. `src/lib/masks.js` holds the phone/CNPJ/CEP input
masks and the email validator, reused across the signup forms.

**Redirect into the prototype:** on successful login/signup, `AuthPage` navigates (full page load,
not a router push — these are two separate apps) to `PROTOTYPE_URL` from `src/lib/config.js`,
defaulting to `/prototype/index.html`. That path only resolves in dev because `vite.config.js`
registers a `configureServer` middleware that mirrors the parent directory (the HTML prototype)
under `/prototype`, purely so the redirect has something real to land on while developing. There is
no equivalent in a production build — set `VITE_PROTOTYPE_URL` to wherever the prototype is actually
hosted before deploying, or replace the redirect once the two apps are unified for real.

## UX patterns intentionally preserved from the spec

These are referenced throughout the code and are worth knowing before changing related screens:
edit-lock ("Habilitar edição" gates inline editing on Produtos/Combos/Bordas/Complementos via
`STATE.unlocked`), pause-instead-of-delete for products/ingredients, cascade warnings when pausing
an ingredient used by other products, delete-requires-authorization prompts, and the caixa/loja
guard rail (`+ NOVO PEDIDO` is blocked with an explanatory modal when `STATE.caixaAberto` is false).
