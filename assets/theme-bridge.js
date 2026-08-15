/**
 * Ponte de tema: webapp React -> protótipo.
 *
 * O cadastro (app React, em /webapp) salva as cores extraídas da logo no
 * localStorage. Este script lê essas cores e as injeta nos design tokens do
 * protótipo. Os dois são aplicações separadas, com page loads separados — o
 * localStorage é o único canal compartilhado entre elas até existir backend.
 *
 * Sobrescreve SÓ os tokens de destaque (--accent*). Os tokens semânticos
 * (--ok, --warn, --danger, --info) ficam intocados de propósito: verde é
 * sucesso e vermelho é erro em qualquer estabelecimento, independente da logo.
 *
 * Carregado como primeiro script do index.html para as variáveis já estarem
 * no <html> antes de app.js pintar a primeira tela (evita flash de laranja).
 *
 * A matemática de contraste está duplicada aqui (existe também em
 * webapp/src/utils/colorExtraction.js) porque o protótipo usa <script>
 * clássico, sem bundler nem ES modules, e não consegue importar daquele
 * arquivo. São ~15 linhas estáveis — a alternativa seria dar build step ao
 * protótipo, que é justamente o que ele evita ter.
 */
(function () {
  'use strict';

  var STORAGE_KEY = 'aliv-hub:theme';

  function hexToRgb(hex) {
    var h = String(hex).replace('#', '').trim();
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    if (!/^[0-9a-fA-F]{6}$/.test(h)) return null;
    return {
      r: parseInt(h.slice(0, 2), 16),
      g: parseInt(h.slice(2, 4), 16),
      b: parseInt(h.slice(4, 6), 16),
    };
  }

  /* Luminância relativa WCAG — ver comentário longo em colorExtraction.js. */
  function luminance(rgb) {
    function ch(v) {
      var s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    }
    return 0.2126 * ch(rgb.r) + 0.7152 * ch(rgb.g) + 0.0722 * ch(rgb.b);
  }

  function contrast(rgbA, rgbB) {
    var a = luminance(rgbA);
    var b = luminance(rgbB);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  }

  /** Texto legível sobre a cor: o que tiver maior contraste. */
  function readableFg(rgb) {
    var white = { r: 255, g: 255, b: 255 };
    var black = { r: 0, g: 0, b: 0 };
    return contrast(rgb, white) >= contrast(rgb, black) ? '#ffffff' : '#000000';
  }

  function toHex(v) { return ('0' + Math.round(v).toString(16)).slice(-2); }

  /** Mistura uma cor em direção a branco (255) ou preto (0). */
  function mixToward(rgb, target, amount) {
    var m = function (c) { return c + (target - c) * amount; };
    return '#' + toHex(m(rgb.r)) + toHex(m(rgb.g)) + toHex(m(rgb.b));
  }

  /** Estado de hover: mistura a cor com branco (ou preto, se já for clara). */
  function hoverVariant(rgb) {
    return mixToward(rgb, luminance(rgb) < 0.4 ? 255 : 0, 0.22);
  }

  try {
    var raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;

    var theme = JSON.parse(raw);
    if (!theme || theme.source !== 'logo' || typeof theme.primary !== 'string') return;

    var rgb = hexToRgb(theme.primary);
    if (!rgb) return;

    var root = document.documentElement;
    root.style.setProperty('--accent', theme.primary);
    root.style.setProperty('--accent-2', hoverVariant(rgb));
    root.style.setProperty('--accent-fg', readableFg(rgb));

    /*
     * Fundo do painel e dos containers. Só é aplicado quando a combinação
     * escolhida trouxe essas cores — temas salvos antes das combinações
     * existirem têm só primary/accent e continuam válidos, mantendo o fundo
     * original do protótipo.
     *
     * Os tons intermediários (--bg-2, --panel-2, --panel-3, --border,
     * --muted) são DERIVADOS do fundo em vez de fixos: se ficassem com os
     * valores originais, um tema claro deixaria bordas escuras e texto
     * secundário ilegível sobre o fundo novo.
     */
    var bgRgb = hexToRgb(theme.background);
    var surfaceRgb = hexToRgb(theme.surface);
    if (!bgRgb || !surfaceRgb) return;

    var isDark = luminance(bgRgb) < 0.5;
    // Em fundo escuro, "mais claro" cria hierarquia; em fundo claro, o oposto.
    var lift = isDark ? 255 : 0;
    var textHex = typeof theme.text === 'string' ? theme.text : readableFg(bgRgb);

    root.style.setProperty('--bg', theme.background);
    root.style.setProperty('--bg-2', mixToward(bgRgb, lift, 0.04));
    root.style.setProperty('--panel', theme.surface);
    root.style.setProperty('--panel-2', mixToward(surfaceRgb, lift, 0.05));
    root.style.setProperty('--panel-3', mixToward(surfaceRgb, lift, 0.1));
    root.style.setProperty('--border', mixToward(bgRgb, lift, 0.16));
    root.style.setProperty('--border-2', mixToward(bgRgb, lift, 0.24));
    root.style.setProperty('--text', textHex);
    // Texto secundário: puxado do texto principal em direção ao fundo, para
    // continuar legível mas hierarquicamente abaixo.
    root.style.setProperty('--muted', mixToward(hexToRgb(textHex), isDark ? 0 : 255, 0.38));
    root.style.setProperty('--faint', mixToward(hexToRgb(textHex), isDark ? 0 : 255, 0.58));
  } catch (err) {
    /* localStorage bloqueado ou JSON corrompido: segue com o tema padrão. */
  }
})();
