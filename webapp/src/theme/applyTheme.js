/**
 * Aplicação do tema no DOM.
 *
 * Escreve as CSS custom properties no elemento raiz. Como todo o Tailwind
 * customizado aponta para essas variáveis, mudar aqui repinta a UI inteira
 * sem re-render de React — a troca acontece no CSS, não no VDOM.
 */

import { themeToCssVars } from './themeTokens.js';
import { loadTheme } from './themeStorage.js';

/**
 * @param {{ primary: string, accent: string }} theme
 * @param {HTMLElement} [root] útil para aplicar num container de preview
 */
export function applyTheme(theme, root = document.documentElement) {
  const vars = themeToCssVars(theme);
  for (const [name, value] of Object.entries(vars)) {
    root.style.setProperty(name, value);
  }
}

/**
 * Aplica o tema salvo ANTES do primeiro render.
 *
 * Chamado de main.jsx antes de createRoot: como `loadTheme` é síncrono, as
 * variáveis já estão no <html> quando o React pinta a primeira tela — é isso
 * que elimina o flash de cor padrão pedido no requisito.
 *
 * @returns {import('./themeStorage.js').StoredTheme} o tema aplicado
 */
export function bootstrapTheme() {
  const theme = loadTheme();
  applyTheme(theme);
  return theme;
}
