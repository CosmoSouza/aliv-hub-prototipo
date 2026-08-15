/**
 * Orquestra o caminho completo: arquivo de logo -> tema pronto para aplicar.
 *
 * Fica separado de `colorExtraction.js` (que só mede cor) e de
 * `applyTheme.js` (que só escreve no DOM) para que a regra de negócio de
 * "como a logo vira tema" tenha um lugar único e óbvio para ser alterada.
 */

import {
  extractPaletteFromImage,
  pickAccent,
  pickPrimary,
  resolveDegradedTheme,
  scoreCandidates,
} from '../utils/colorExtraction.js';
import { DEFAULT_THEME } from './themeTokens.js';

/**
 * @typedef {object} ThemeBuildResult
 * @property {string} primary
 * @property {string} accent
 * @property {'default'|'logo'} source
 * @property {boolean} degraded  true se parte do tema veio do padrão do sistema
 * @property {string[]} palette  paleta crua extraída, para exibir no preview
 */

/**
 * Extrai a paleta da logo e devolve o tema resultante.
 *
 * Nunca lança: qualquer falha (formato não suportado, canvas sujo, imagem sem
 * cor aproveitável) vira o tema padrão. O cadastro não pode travar porque a
 * extração de cor deu errado — a logo é opcional e o tema é cosmético.
 *
 * @param {File} logoFile
 * @returns {Promise<ThemeBuildResult>}
 */
export async function buildThemeFromLogo(logoFile) {
  const fallback = { ...DEFAULT_THEME, palette: [] };

  let palette;
  try {
    palette = await extractPaletteFromImage(logoFile);
  } catch {
    return fallback;
  }

  const candidates = scoreCandidates(palette);
  const primary = pickPrimary(candidates);
  const accent = pickAccent(candidates, primary);

  // Caminho feliz: a logo rendeu primária E destaque com contraste suficiente.
  if (primary && accent) {
    return {
      primary: primary.hex,
      accent: accent.hex,
      source: 'logo',
      degraded: false,
      palette,
    };
  }

  // Caminho degradado: a política de quanto aproveitar é decidida à parte.
  const resolved = resolveDegradedTheme(candidates, {
    primary: DEFAULT_THEME.primary,
    accent: DEFAULT_THEME.accent,
  });

  if (!resolved) return fallback;

  return {
    primary: resolved.primary,
    accent: resolved.accent,
    source: resolved.degraded ? 'logo' : 'default',
    degraded: Boolean(resolved.degraded),
    palette,
  };
}
