/**
 * Tema padrão do SaaS + shape do tema de um estabelecimento.
 *
 * Sem dependência de React nem do colorthief: este módulo é lido tanto pelo
 * app React quanto pela ponte que leva o tema para o protótipo em JS puro.
 */

import { deriveBorder, hexToChannels, readableTextOn } from '../utils/colorExtraction.js';

/**
 * Cores padrão — o laranja "brand" que já existe no design system
 * (tailwind.config.js, brand-500 / brand-400) sobre o fundo slate padrão.
 *
 * `background`/`surface`/`text` entraram junto com as combinações de tema:
 * antes só primária e destaque eram personalizáveis, agora o fundo do painel
 * também é. Os valores aqui reproduzem exatamente o visual anterior
 * (slate-950 / slate-900 / slate-100), então "tema padrão" continua sendo
 * pixel a pixel o que já existia.
 */
export const DEFAULT_THEME = {
  primary: '#f8471c',
  accent: '#ff9670',
  background: '#020617', // slate-950
  surface: '#0f172a',    // slate-900
  text: '#f1f5f9',       // slate-100
  source: 'default', // 'default' | 'logo'
  degraded: false,
};

/**
 * Chave única de persistência. O protótipo (outro app, outro page load) lê
 * exatamente esta chave — por isso ela vive aqui e não inline em cada arquivo.
 */
export const THEME_STORAGE_KEY = 'aliv-hub:theme';

/**
 * Estados semânticos NUNCA são derivados da logo: erro sempre vermelho,
 * sucesso sempre verde, alerta sempre amarelo. Uma pizzaria com logo vermelha
 * não pode ter "sucesso" vermelho — o significado da cor precisa ser estável
 * entre estabelecimentos. Ficam aqui só como documentação do contrato; o
 * Tailwind já resolve via as escalas fixas red/emerald/amber.
 */
export const SEMANTIC_COLORS = Object.freeze({
  error: '#f43f5e',
  success: '#10b981',
  warning: '#f59e0b',
});

/**
 * Expande um tema (primary + accent) para o conjunto de CSS custom properties.
 *
 * Os valores são triplas de canais RGB ("248 71 28") e não hex, porque é esse
 * formato que permite ao Tailwind aplicar modificadores de opacidade:
 * `bg-primary/10` vira `rgb(var(--color-primary) / 0.1)`. Guardando hex, toda
 * classe com "/opacidade" quebraria silenciosamente.
 *
 * O `-fg` (foreground) é calculado por contraste, não escolhido: garante texto
 * legível em cima da cor primária seja ela clara ou escura.
 */
export function themeToCssVars(theme) {
  const primary = theme.primary || DEFAULT_THEME.primary;
  const accent = theme.accent || DEFAULT_THEME.accent;
  const background = theme.background || DEFAULT_THEME.background;
  const surface = theme.surface || DEFAULT_THEME.surface;
  // A cor de texto pode vir pronta da combinação; se não vier, é calculada
  // por contraste contra o fundo — nunca chutada.
  const text = theme.text || readableTextOn(background);
  const border = theme.border || deriveBorder(background);

  return {
    '--color-primary': hexToChannels(primary),
    '--color-primary-fg': hexToChannels(readableTextOn(primary)),
    '--color-accent': hexToChannels(accent),
    '--color-accent-fg': hexToChannels(readableTextOn(accent)),
    '--color-background': hexToChannels(background),
    '--color-surface': hexToChannels(surface),
    '--color-foreground': hexToChannels(text),
    '--color-border': hexToChannels(border),
    // Hex cru para consumidores fora do Tailwind (o protótipo em JS puro).
    '--color-primary-hex': primary,
    '--color-accent-hex': accent,
    '--color-background-hex': background,
    '--color-surface-hex': surface,
  };
}
