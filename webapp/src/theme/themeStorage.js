/**
 * Persistência do tema do estabelecimento — mock por enquanto (localStorage).
 *
 * Quando existir backend, só estas duas funções mudam: `saveTheme` vira um
 * PATCH no estabelecimento e `loadTheme` passa a ler do payload da sessão.
 * O resto do app não sabe de onde o tema veio.
 *
 * Leitura é SÍNCRONA de propósito: o tema precisa estar aplicado antes do
 * primeiro paint, senão o usuário vê o laranja padrão piscar e virar a cor
 * dele. Uma leitura assíncrona aqui reintroduziria exatamente esse flash.
 */

import { DEFAULT_THEME, THEME_STORAGE_KEY } from './themeTokens.js';

/**
 * @typedef {object} StoredTheme
 * @property {string} primary  hex
 * @property {string} accent   hex
 * @property {'default'|'logo'} source de onde as cores vieram
 * @property {boolean} degraded true se a paleta da logo só foi aproveitada em parte
 */

/**
 * @returns {StoredTheme} o tema salvo, ou o padrão se não houver nada válido
 */
export function loadTheme() {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_THEME };
    const parsed = JSON.parse(raw);
    // Um localStorage corrompido ou de uma versão antiga do formato não pode
    // derrubar o boot do app — na dúvida, tema padrão.
    if (!parsed || typeof parsed.primary !== 'string' || typeof parsed.accent !== 'string') {
      return { ...DEFAULT_THEME };
    }
    return {
      primary: parsed.primary,
      accent: parsed.accent,
      // Campos da combinação. Temas salvos antes das combinações existirem
      // não têm essas chaves — o fallback para o padrão mantém esses temas
      // antigos válidos em vez de quebrá-los.
      background: typeof parsed.background === 'string' ? parsed.background : DEFAULT_THEME.background,
      surface: typeof parsed.surface === 'string' ? parsed.surface : DEFAULT_THEME.surface,
      text: typeof parsed.text === 'string' ? parsed.text : DEFAULT_THEME.text,
      border: typeof parsed.border === 'string' ? parsed.border : undefined,
      source: parsed.source === 'logo' ? 'logo' : 'default',
      degraded: Boolean(parsed.degraded),
    };
  } catch {
    return { ...DEFAULT_THEME };
  }
}

/**
 * @param {StoredTheme} theme
 */
export function saveTheme(theme) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(theme));
  } catch {
    // Modo privado / quota estourada: o tema só não sobrevive ao reload.
    // Não é motivo para quebrar o cadastro.
  }
}

export function clearTheme() {
  try {
    localStorage.removeItem(THEME_STORAGE_KEY);
  } catch {
    /* idem */
  }
}
