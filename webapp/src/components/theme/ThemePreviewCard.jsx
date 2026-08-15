import { useEffect, useRef } from 'react';
import { AlertTriangle, CheckCircle2, LayoutDashboard, Loader2, Shuffle, XCircle } from 'lucide-react';
import { applyTheme } from '../../theme/applyTheme.js';

/**
 * Miniatura do painel com as cores do tema, para o dono confirmar visualmente
 * ANTES de salvar.
 *
 * Ponto central: o preview aplica as CSS vars no PRÓPRIO container, não no
 * <html>. Como custom properties são herdadas, tudo dentro desta div enxerga
 * as cores do tema candidato enquanto o resto da página continua no tema
 * atual. É isso que permite pré-visualizar sem "sujar" a aplicação.
 *
 * REUSO PLANEJADO: mesmo componente será usado na futura tela de
 * "Configurações do estabelecimento". Por isso ele não sabe nada sobre
 * cadastro — recebe tema e callbacks por prop, e não fala com o ThemeContext
 * diretamente. Lá, `onShuffle` virá do mesmo useThemeCombinations.
 *
 * @param {{
 *   theme: { background: string, surface: string, primary: string, accent: string, text: string },
 *   palette?: string[],
 *   loading?: boolean,
 *   degraded?: boolean,
 *   title?: string,
 *   onShuffle?: () => void,
 *   onSelectCombination?: (index: number) => void,
 *   combinationIndex?: number,
 *   combinationCount?: number,
 *   shuffleDisabled?: boolean,
 * }} props
 */
export default function ThemePreviewCard({
  theme,
  palette = [],
  loading = false,
  degraded = false,
  title = 'Prévia do tema',
  onShuffle,
  onSelectCombination,
  combinationIndex = 0,
  combinationCount = 0,
  shuffleDisabled = false,
}) {
  const scopeRef = useRef(null);

  useEffect(() => {
    if (scopeRef.current && theme) applyTheme(theme, scopeRef.current);
  }, [theme]);

  // O controle só faz sentido com mais de uma combinação: com uma só, o botão
  // não teria para onde alternar.
  const showShuffle = Boolean(onShuffle) && combinationCount > 1;

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900/60 p-4">
      <div className="flex items-center justify-between gap-3 mb-3">
        <span className="text-sm font-medium text-slate-200">{title}</span>
        {loading && (
          <span className="flex items-center gap-1.5 text-xs text-slate-400">
            <Loader2 size={13} className="animate-spin" /> Extraindo cores…
          </span>
        )}
        {!loading && showShuffle && (
          <button
            type="button"
            onClick={onShuffle}
            disabled={shuffleDisabled}
            className="flex items-center gap-1.5 rounded-md border border-slate-600 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700/60 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <Shuffle size={13} /> Testar outra combinação
          </button>
        )}
      </div>

      {/*
        Escopo do tema candidato — as vars valem só daqui para dentro.
        `theme-surface` liga a transição suave de cor (index.css), para a troca
        de combinação não ser um corte seco.
      */}
      <div ref={scopeRef} className="theme-surface rounded-lg overflow-hidden border border-outline">
        <div className="flex">
          {/* Sidebar em miniatura — usa `surface` (fundo de container) */}
          <div className="w-24 bg-surface p-2.5 space-y-1.5 shrink-0">
            <div className="flex items-center gap-1.5 rounded-md bg-primary/15 px-2 py-1.5">
              <LayoutDashboard size={12} className="text-primary" />
              <span className="text-[10px] font-medium text-primary">Painel</span>
            </div>
            <div className="px-2 py-1.5 text-[10px] text-foreground/50">Pedidos</div>
            <div className="px-2 py-1.5 text-[10px] text-foreground/50">Estoque</div>
          </div>

          {/* Conteúdo — usa `background` (fundo do painel) */}
          <div className="flex-1 bg-background p-3.5 space-y-3 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-foreground">Visão geral</span>
              <span className="rounded-full bg-accent/20 px-2 py-0.5 text-[10px] font-medium text-accent">
                Destaque
              </span>
            </div>

            {/* Card interno, para mostrar surface sobre background */}
            <div className="rounded-md bg-surface border border-outline px-2.5 py-2">
              <div className="text-[10px] text-foreground/60">Pedidos hoje</div>
              <div className="text-sm font-semibold text-foreground">R$ 4.812,90</div>
            </div>

            <div className="flex gap-2">
              <button type="button" className="rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-fg">
                Ação primária
              </button>
              <button type="button" className="rounded-md border border-primary/50 px-3 py-1.5 text-xs font-medium text-primary">
                Secundária
              </button>
            </div>

            {/*
              Estados semânticos ficam FIXOS: mesmo com tema personalizado,
              erro é vermelho, sucesso é verde e alerta é amarelo. Estão no
              preview justamente para o dono ver que a paleta dele não
              sequestra o significado dessas cores.
            */}
            <div className="flex flex-wrap gap-2 pt-0.5">
              <span className="flex items-center gap-1 text-[10px] text-emerald-400">
                <CheckCircle2 size={11} /> Sucesso
              </span>
              <span className="flex items-center gap-1 text-[10px] text-amber-400">
                <AlertTriangle size={11} /> Alerta
              </span>
              <span className="flex items-center gap-1 text-[10px] text-red-400">
                <XCircle size={11} /> Erro
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Indicador de posição, estilo carrossel. */}
      {showShuffle && (
        <div className="mt-3 flex items-center gap-2">
          <div className="flex gap-1.5">
            {Array.from({ length: combinationCount }, (_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => onSelectCombination?.(i)}
                aria-label={`Combinação ${i + 1} de ${combinationCount}`}
                aria-current={i === combinationIndex}
                className={`h-1.5 rounded-full transition-all ${
                  i === combinationIndex ? 'w-4 bg-slate-200' : 'w-1.5 bg-slate-600 hover:bg-slate-500'
                }`}
              />
            ))}
          </div>
          <span className="text-[11px] text-slate-500">
            {combinationIndex + 1} de {combinationCount}
          </span>
        </div>
      )}

      {/* Paleta crua extraída da logo, para o dono entender de onde veio a cor. */}
      {palette.length > 0 && (
        <div className="mt-3">
          <div className="text-[11px] text-slate-500 mb-1.5">Cores encontradas na logo</div>
          <div className="flex gap-1.5">
            {palette.map((hex) => (
              <span
                key={hex}
                title={hex}
                className="h-6 w-6 rounded border border-slate-700"
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
        </div>
      )}

      {degraded && (
        <p className="mt-3 text-xs text-amber-400">
          A logo não rendeu uma paleta completa com contraste suficiente — parte das cores veio do tema padrão.
        </p>
      )}
    </div>
  );
}
