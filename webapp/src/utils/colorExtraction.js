/**
 * Extração de paleta a partir da logo do estabelecimento + matemática de
 * contraste (WCAG 2.1).
 *
 * Roda 100% no client: o colorthief desenha a imagem num canvas e quantiza os
 * pixels — nenhuma chamada a servidor. Este módulo é deliberadamente livre de
 * React para poder ser reaproveitado no cadastro, numa futura tela de
 * "configurações do estabelecimento" e em testes unitários.
 *
 * A biblioteca (colorthief v3) já expõe contraste pronto em `color.contrast`,
 * mas a matemática de contraste está reimplementada aqui de propósito: a
 * decisão de tema não deve ficar acoplada à API de uma lib específica, para
 * que trocar por node-vibrant seja só trocar `extractPaletteFromImage`.
 */

import { getPalette } from 'colorthief';

/** Quantas cores pedir ao quantizador. 5 dá variedade sem virar ruído. */
export const PALETTE_SIZE = 5;

/**
 * Contraste mínimo WCAG AA para texto normal. É o piso para qualquer cor que
 * vá receber texto em cima (botão primário, badge).
 */
export const MIN_CONTRAST_AA = 4.5;

/**
 * SVG não é decodificado de forma confiável via canvas (depende de o arquivo
 * ter width/height intrínsecos, e em vários navegadores "suja" o canvas,
 * bloqueando getImageData). Em vez de falhar de um jeito estranho, tratamos
 * como não suportado e caímos no tema padrão.
 */
const UNSUPPORTED_TYPES = ['image/svg+xml'];

/** Erro tipado para o chamador distinguir "falhou" de "deu certo mas ruim". */
export class PaletteExtractionError extends Error {
  constructor(message, cause) {
    super(message);
    this.name = 'PaletteExtractionError';
    this.cause = cause;
  }
}

/* ------------------------------------------------------------------ *
 * Conversões e matemática de contraste (WCAG 2.1)
 * ------------------------------------------------------------------ */

/** '#1a2b3c' -> { r: 26, g: 43, b: 60 }. Aceita com ou sem '#', 3 ou 6 dígitos. */
export function hexToRgb(hex) {
  let h = String(hex).replace('#', '').trim();
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  if (!/^[0-9a-fA-F]{6}$/.test(h)) throw new Error(`Hex inválido: ${hex}`);
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  };
}

/** { r, g, b } -> '#1a2b3c'. */
export function rgbToHex({ r, g, b }) {
  const toHex = (v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Luminância relativa (WCAG 2.1).
 *
 * Não é o mesmo que "brilho médio". Cada canal passa por uma expansão de gama
 * (desfaz a curva sRGB, aproximando o valor armazenado da luz física) e só
 * então os canais são somados com pesos perceptuais: o olho humano é muito
 * mais sensível ao verde (0.7152) do que ao azul (0.0722). Por isso um azul
 * puro e um verde puro, com o mesmo "valor" de cor, têm contrastes
 * completamente diferentes contra branco.
 *
 * @returns {number} 0 (preto) a 1 (branco)
 */
export function relativeLuminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  const channel = (value) => {
    const s = value / 255;
    // Trecho linear para valores muito escuros, curva de potência no resto.
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/**
 * Razão de contraste WCAG entre duas cores: (L_claro + 0.05) / (L_escuro + 0.05).
 *
 * O +0.05 representa a luz ambiente refletida na tela — é o que impede a razão
 * de explodir para infinito quando uma das cores é preto puro. O resultado vai
 * de 1:1 (cores idênticas) a 21:1 (preto sobre branco).
 */
export function contrastRatio(hexA, hexB) {
  const a = relativeLuminance(hexA);
  const b = relativeLuminance(hexB);
  const lighter = Math.max(a, b);
  const darker = Math.min(a, b);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Qual texto usar em cima desta cor: branco ou preto — o que tiver mais
 * contraste. É o que garante que um botão amarelo receba texto preto e um
 * botão azul-marinho receba texto branco, sem ninguém escolher na mão.
 */
export function readableTextOn(hex) {
  return contrastRatio(hex, '#ffffff') >= contrastRatio(hex, '#000000') ? '#ffffff' : '#000000';
}

/** Converte hex para o formato de canais usado nas CSS vars: '26 43 60'. */
export function hexToChannels(hex) {
  const { r, g, b } = hexToRgb(hex);
  return `${r} ${g} ${b}`;
}

/* ------------------------------------------------------------------ *
 * Extração
 * ------------------------------------------------------------------ */

/**
 * Carrega um File num <img> fora da tela, via object URL. Sempre revoga a URL
 * no final para não vazar memória quando o usuário troca de logo várias vezes.
 */
function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      URL.revokeObjectURL(url);
      // Imagem sem dimensão real não produz pixels para quantizar.
      if (!img.naturalWidth || !img.naturalHeight) {
        reject(new PaletteExtractionError('A imagem não tem dimensões utilizáveis.'));
        return;
      }
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(new PaletteExtractionError('Não foi possível decodificar a imagem.', err));
    };
    img.src = url;
  });
}

/**
 * Extrai as cores dominantes da logo, já ordenadas da mais presente para a
 * menos presente na imagem.
 *
 * `ignoreWhite` evita que o fundo branco de um PNG de logo domine a paleta —
 * quase toda logo tem mais pixel de fundo do que de marca, e sem esse filtro a
 * "cor dominante" de praticamente todo mundo seria branco.
 *
 * @param {File} imageFile arquivo já validado (formato/tamanho) pelo LogoUpload
 * @returns {Promise<string[]>} cores em hex, ex: ['#1a2b3c', '#f4c430', ...]
 * @throws {PaletteExtractionError}
 */
export async function extractPaletteFromImage(imageFile) {
  if (!imageFile) throw new PaletteExtractionError('Nenhum arquivo informado.');
  if (UNSUPPORTED_TYPES.includes(imageFile.type)) {
    throw new PaletteExtractionError('SVG não é suportado para extração de cor.');
  }

  const img = await loadImageFromFile(imageFile);

  let colors;
  try {
    colors = await getPalette(img, {
      colorCount: PALETTE_SIZE,
      quality: 5,        // 1 = máxima; 5 equilibra precisão e tempo em logos grandes
      ignoreWhite: true, // ver comentário acima
    });
  } catch (err) {
    throw new PaletteExtractionError('Falha ao quantizar as cores da imagem.', err);
  }

  if (!colors || colors.length === 0) {
    throw new PaletteExtractionError('A imagem não produziu nenhuma cor utilizável.');
  }

  // `proportion` = fração de pixels que a cor representa. Ordenar por ele
  // garante que "índice 0" seja de fato a cor mais dominante da logo.
  return [...colors]
    .sort((a, b) => b.proportion - a.proportion)
    .map((c) => c.hex().toLowerCase());
}

/* ------------------------------------------------------------------ *
 * Avaliação das cores extraídas
 * ------------------------------------------------------------------ */

/**
 * @typedef {object} ColorCandidate
 * @property {string} hex
 * @property {number} rank        posição na paleta (0 = mais dominante)
 * @property {number} luminance   luminância relativa, 0–1
 * @property {number} onWhite     contraste contra fundo branco
 * @property {number} onDark      contraste contra o fundo escuro do painel
 * @property {number} bestContrast melhor dos dois contrastes acima
 * @property {string} textOn      '#ffffff' ou '#000000' para texto sobre ela
 * @property {boolean} usableAsAction atinge 4.5:1 em pelo menos um dos fundos
 */

/**
 * Fundo escuro real do painel (slate-950 do design system). Testar contra a
 * cor de fundo verdadeira, e não contra preto puro, evita aprovar uma cor que
 * passa no papel e some na tela.
 */
export const DARK_SURFACE = '#020617';

/**
 * Mede cada cor da paleta contra os dois fundos em que o tema pode aparecer.
 *
 * Só mede — não decide nada. A política de escolha fica separada de propósito:
 * é a parte que muda quando o time descobre que "ficou feio", e ela não
 * deveria arrastar a matemática junto.
 *
 * @param {string[]} palette hex ordenado por dominância
 * @returns {ColorCandidate[]}
 */
export function scoreCandidates(palette) {
  return palette.map((hex, rank) => {
    const onWhite = contrastRatio(hex, '#ffffff');
    const onDark = contrastRatio(hex, DARK_SURFACE);
    return {
      hex,
      rank,
      luminance: relativeLuminance(hex),
      onWhite,
      onDark,
      bestContrast: Math.max(onWhite, onDark),
      textOn: readableTextOn(hex),
      usableAsAction: Math.max(onWhite, onDark) >= MIN_CONTRAST_AA,
    };
  });
}

/**
 * Escolhe a cor primária: a mais dominante que sirva como cor de ação.
 *
 * "Servir como cor de ação" = atingir 4.5:1 contra pelo menos um dos fundos.
 * Uma cor quase branca ou quase preta tende a falhar aqui — é exatamente o
 * caso que a regra do produto descreve ("se a dominante for clara ou escura
 * demais, usa a segunda"). Como os candidatos já vêm ordenados por
 * dominância, basta pegar o primeiro aprovado.
 *
 * @param {ColorCandidate[]} candidates
 * @returns {ColorCandidate | null} null se nenhuma cor da logo for utilizável
 */
export function pickPrimary(candidates) {
  return candidates.find((c) => c.usableAsAction) || null;
}

/**
 * Escolhe a cor de destaque: a cor utilizável mais dominante que não seja a
 * primária e que seja visualmente distinta dela.
 *
 * O teste de distinção usa contraste entre as duas cores: muitas logos têm
 * dois tons quase iguais do mesmo azul, e usá-los como primária + destaque
 * produz um tema que parece quebrado, não harmonioso.
 *
 * @param {ColorCandidate[]} candidates
 * @param {ColorCandidate} primary
 * @returns {ColorCandidate | null}
 */
export function pickAccent(candidates, primary) {
  if (!primary) return null;
  const MIN_SEPARATION = 1.3; // razão baixa = cores parecidas demais entre si
  return (
    candidates.find(
      (c) => c.hex !== primary.hex && c.usableAsAction && contrastRatio(c.hex, primary.hex) >= MIN_SEPARATION,
    ) || null
  );
}

/**
 * Decide o que fazer quando a paleta da logo NÃO rende um tema completo —
 * ou seja, quando `pickPrimary`/`pickAccent` não acharam cor utilizável.
 *
 * Esta é a regra de "não force uma paleta ruim": o produto pede para usar a
 * cor aceitável mais próxima e completar o resto com o padrão do sistema, mas
 * não define onde fica a linha entre "aproveitável" e "descarta tudo".
 *
 * TODO(human): implemente a política de degradação. Pontos a decidir:
 * - a partir de qual contraste vale a pena aproveitar uma cor da logo em vez
 *   de descartá-la (o piso AA é 4.5; aceitar 3.0 e usar só em elementos
 *   grandes é uma opção, assim como não aceitar nada abaixo de 4.5);
 * - se dá para aproveitar SÓ a primária e puxar o destaque do padrão, ou se
 *   um tema meio-a-meio fica pior que o padrão inteiro;
 * - o que devolver quando nada se aproveita.
 *
 * @param {ColorCandidate[]} candidates todos os candidatos medidos
 * @param {{ primary: string, accent: string }} defaults cores padrão do design system
 * @returns {{ primary: string, accent: string, degraded: boolean }}
 */
export function resolveDegradedTheme(candidates, defaults) {
  // TODO(pendente): implemente a política de degradação aqui.
}

/* ------------------------------------------------------------------ *
 * Combinações de tema (background + surface + primária + texto)
 *
 * NOTA DE REUSO: toda esta seção, junto com o hook useThemeCombinations e o
 * ThemePreviewCard, foi escrita para ser reaproveitada na futura tela de
 * "Configurações do estabelecimento", onde o dono poderá trocar ou remover o
 * tema personalizado depois do cadastro. Por isso nada aqui conhece o
 * formulário de cadastro: entra paleta, sai lista de temas válidos.
 * ------------------------------------------------------------------ */

/**
 * Contraste mínimo para componentes de UI não-textuais (WCAG 1.4.11).
 *
 * É mais baixo que o de texto (4.5) porque um botão é uma forma grande e
 * sólida: 3:1 já basta para ele se destacar do fundo. Aplicar 4.5 aqui
 * descartaria combinações perfeitamente utilizáveis.
 */
export const MIN_CONTRAST_UI = 3;

/** Quantas combinações no máximo oferecer ao usuário. */
const MAX_COMBINATIONS = 5;

/**
 * Mistura duas cores no espaço RGB. `amount` = 0 devolve `hexA`, 1 devolve
 * `hexB`. Usado para escurecer/clarear cores da logo sem sair do tom.
 *
 * Mistura em RGB (e não em OKLCH) é simplificação consciente: aqui as
 * misturas são sempre contra preto ou branco puros, caso em que o resultado
 * perceptual é previsível e a diferença para um espaço perceptual não
 * justificaria a complexidade extra.
 */
export function mixHex(hexA, hexB, amount) {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const t = Math.max(0, Math.min(1, amount));
  return rgbToHex({
    r: a.r + (b.r - a.r) * t,
    g: a.g + (b.g - a.g) * t,
    b: a.b + (b.b - a.b) * t,
  });
}

/** Saturação HSL (0–1). Serve para achar a cor "de marca" da paleta. */
export function saturationOf(hex) {
  const { r, g, b } = hexToRgb(hex);
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return 0; // cinza puro
  const d = max - min;
  return l > 0.5 ? d / (2 - max - min) : d / (max + min);
}

/**
 * Deriva a cor dos cards a partir do fundo do painel.
 *
 * Cards precisam se separar do fundo sem virar outra cor. A regra é empurrar
 * o fundo levemente na direção CONTRÁRIA à sua luminância: fundo escuro gera
 * card um pouco mais claro, fundo claro gera card um pouco mais escuro. É o
 * que mantém a hierarquia visual em qualquer combinação, clara ou escura.
 */
export function deriveSurface(backgroundHex) {
  return relativeLuminance(backgroundHex) < 0.5
    ? mixHex(backgroundHex, '#ffffff', 0.07)
    : mixHex(backgroundHex, '#000000', 0.05);
}

/**
 * Deriva a cor de borda: mesma ideia do surface, com um empurrão maior para a
 * borda ficar perceptível sem competir com o conteúdo.
 */
export function deriveBorder(backgroundHex) {
  return relativeLuminance(backgroundHex) < 0.5
    ? mixHex(backgroundHex, '#ffffff', 0.16)
    : mixHex(backgroundHex, '#000000', 0.14);
}

/**
 * @typedef {object} ThemeCombination
 * @property {string} background fundo do painel
 * @property {string} surface    fundo de cards/containers
 * @property {string} primary    botões de ação e destaques
 * @property {string} accent     destaque secundário (badges)
 * @property {string} text       cor de texto, validada contra background E surface
 * @property {string} border     borda derivada do fundo
 * @property {number} textContrast contraste real obtido texto/fundo
 */

/**
 * Monta e VALIDA uma combinação. Devolve null se ela não passar no contraste —
 * é isso que faz combinações ruins simplesmente não aparecerem para o usuário,
 * em vez de aparecerem e ficarem ilegíveis.
 *
 * Três checagens, cada uma por um motivo diferente:
 * 1. texto x background >= 4.5  — legibilidade do texto no painel (WCAG AA)
 * 2. texto x surface    >= 4.5  — o card é outro fundo; passar em um não
 *                                 garante passar no outro
 * 3. primária x background >= 3 — o botão precisa se destacar do fundo, senão
 *                                 some (ex: primária escura em fundo escuro)
 */
/**
 * Escolhe um destaque que realmente se diferencie da primária.
 *
 * Existe porque a cor mais saturada e a cor mais clara de uma paleta costumam
 * ser a MESMA cor — sem este passo, o badge de destaque saía idêntico ao
 * botão primário na maioria das logos, e a distinção primária/destaque virava
 * decorativa. Aqui a preferida da estratégia é testada primeiro e, se ela
 * colidir com a primária, procura-se a próxima cor utilizável da paleta.
 *
 * @param {string[]} palette
 * @param {string} primary
 * @param {string} background
 * @param {string} [preferred] cor que a estratégia gostaria de usar
 * @returns {string | null} null se a paleta não tem nenhuma alternativa
 */
export function pickDistinctAccent(palette, primary, background, preferred) {
  const MIN_SEPARATION = 1.3; // abaixo disso as duas cores se confundem
  const isUsable = (hex) =>
    Boolean(hex) &&
    hex !== primary &&
    contrastRatio(hex, background) >= MIN_CONTRAST_UI &&
    contrastRatio(hex, primary) >= MIN_SEPARATION;

  if (isUsable(preferred)) return preferred;
  // Ordem por saturação: entre as sobras, a mais "de marca" primeiro.
  return [...palette].sort((a, b) => saturationOf(b) - saturationOf(a)).find(isUsable) || null;
}

export function buildCombination({ background, primary, accent }) {
  const surface = deriveSurface(background);
  const text = readableTextOn(background);

  const textOnBg = contrastRatio(text, background);
  const textOnSurface = contrastRatio(text, surface);
  const primaryOnBg = contrastRatio(primary, background);

  if (textOnBg < MIN_CONTRAST_AA) return null;
  if (textOnSurface < MIN_CONTRAST_AA) return null;
  if (primaryOnBg < MIN_CONTRAST_UI) return null;

  return {
    background,
    surface,
    primary,
    // Se o destaque proposto não se separa do fundo, cai para a primária:
    // melhor repetir uma cor do que ter um badge invisível.
    accent: accent && contrastRatio(accent, background) >= MIN_CONTRAST_UI ? accent : primary,
    text,
    border: deriveBorder(background),
    textContrast: textOnBg,
  };
}

/**
 * Gera combinações de tema variando qual cor da paleta assume cada papel.
 *
 * A ideia central: a paleta da logo raramente traz uma cor que sirva como
 * fundo de painel inteiro — cores de marca são saturadas e cansam em área
 * grande. Por isso os fundos aqui são quase sempre DERIVADOS (a cor da marca
 * puxada fortemente para preto ou branco), preservando o tom da marca sem a
 * saturação. As cores cruas da paleta ficam para primária e destaque, que
 * ocupam pouca área.
 *
 * @param {string[]} paletteColors hex ordenados por dominância
 * @returns {ThemeCombination[]} só as combinações que passaram no contraste
 */
export function generateThemeCombinations(paletteColors) {
  const palette = (paletteColors || []).filter(Boolean);
  if (palette.length === 0) return [];

  const dominant = palette[0];
  const second = palette[1] || palette[0];
  // Cor mais saturada = a que mais "parece" a marca, independente de quanto
  // espaço ela ocupa na logo. Um detalhe amarelo pequeno costuma ser mais
  // identidade da marca do que um cinza que cobre metade da imagem.
  const vivid = [...palette].sort((a, b) => saturationOf(b) - saturationOf(a))[0];
  const darkest = [...palette].sort((a, b) => relativeLuminance(a) - relativeLuminance(b))[0];
  const lightest = [...palette].sort((a, b) => relativeLuminance(b) - relativeLuminance(a))[0];

  // Cada estratégia é um par (fundo, primária). O fundo carrega o tom da
  // marca; a primária carrega a cor da marca.
  const strategies = [
    // 1. Escuro tingido pela cor dominante — o mais próximo do painel atual.
    { background: mixHex(dominant, '#000000', 0.86), primary: vivid, accent: lightest },
    // 2. Escuro mais profundo, com a dominante como cor de ação.
    { background: mixHex(second, '#000000', 0.9), primary: dominant, accent: vivid },
    // 3. Claro: fundo quase branco tingido, ação na cor mais escura da logo.
    { background: mixHex(dominant, '#ffffff', 0.92), primary: darkest, accent: vivid },
    // 4. Neutro escuro, sem tingimento — deixa a cor da marca isolada.
    { background: '#0b0f14', primary: vivid, accent: dominant },
    // 5. Invertida: tom da cor viva no fundo, dominante na ação.
    { background: mixHex(vivid, '#000000', 0.88), primary: lightest, accent: dominant },
  ];

  const seen = new Set();
  const combinations = [];

  for (const strategy of strategies) {
    // O destaque preferido pela estratégia só é aceito se não colidir com a
    // primária — ver pickDistinctAccent.
    const combo = buildCombination({
      ...strategy,
      accent: pickDistinctAccent(palette, strategy.primary, strategy.background, strategy.accent),
    });
    if (!combo) continue; // reprovou no contraste: descartada silenciosamente
    // Duas estratégias podem convergir para as mesmas cores em logos de
    // poucas cores — mostrar a mesma combinação duas vezes faria o botão
    // "alternar" parecer quebrado.
    const key = `${combo.background}|${combo.primary}|${combo.accent}`;
    if (seen.has(key)) continue;
    seen.add(key);
    combinations.push(combo);
    if (combinations.length >= MAX_COMBINATIONS) break;
  }

  return combinations;
}

/**
 * Define em que ORDEM as combinações são apresentadas.
 *
 * Importa porque a primeira é a que o dono vê antes de clicar em qualquer
 * coisa — é a que a maioria vai aceitar sem alternar. `generateThemeCombinations`
 * devolve na ordem em que as estratégias foram escritas, que é uma ordem
 * arbitrária, não uma decisão de produto.
 *
 * TODO(human): implemente a ordenação. Pontos a decidir:
 * - liderar com a combinação mais SEGURA (maior `textContrast`, tende a ser
 *   fundo quase preto com texto branco) ou com a mais EXPRESSIVA (primária
 *   mais saturada, mostra a cor da marca logo de cara);
 * - se combinações claras devem vir antes ou depois das escuras, lembrando
 *   que o painel hoje é escuro e uma prévia clara é uma mudança grande;
 * - se vale desempatar por algo (ex: preferir quem usa mais cores distintas
 *   da paleta, em vez de repetir a mesma cor em primária e destaque).
 *
 * Pode devolver um array reordenado. Retornar algo falsy é aceitável e mantém
 * a ordem original — o chamador trata esse caso.
 *
 * @param {ThemeCombination[]} combinations
 * @returns {ThemeCombination[] | null}
 */
export function rankCombinations(combinations) {
  // TODO(human): implemente a ordenação aqui.
}
