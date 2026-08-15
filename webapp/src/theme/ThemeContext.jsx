import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { applyTheme } from './applyTheme.js';
import { loadTheme, saveTheme } from './themeStorage.js';
import { DEFAULT_THEME } from './themeTokens.js';

/**
 * Guarda o tema do estabelecimento ativo e mantém as CSS vars sincronizadas.
 *
 * O contexto guarda o tema como *dado*; quem pinta é o CSS. Componentes não
 * leem cor daqui para passar em `style={{}}` — eles usam `bg-primary`,
 * `text-accent` etc. e o valor chega pela variável. Isso evita ter dois
 * caminhos de cor concorrendo (um via React, outro via CSS).
 */
const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  // Estado inicial lido de forma síncrona: o tema já foi aplicado no
  // bootstrap (main.jsx), então aqui só espelhamos o mesmo valor para não
  // renderizar um primeiro frame divergente do que está no <html>.
  const [theme, setTheme] = useState(() => loadTheme());

  // Toda mudança de tema reescreve as variáveis no elemento raiz.
  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  /** Troca o tema em memória (sem persistir) — usado pelo preview. */
  const previewTheme = useCallback((next) => {
    setTheme((prev) => ({ ...prev, ...next }));
  }, []);

  /** Troca e persiste — usado ao concluir o cadastro. */
  const commitTheme = useCallback((next) => {
    const merged = { ...DEFAULT_THEME, ...next };
    setTheme(merged);
    saveTheme(merged);
  }, []);

  /** Volta ao tema padrão do SaaS e persiste a escolha. */
  const resetToDefault = useCallback(() => {
    setTheme({ ...DEFAULT_THEME });
    saveTheme({ ...DEFAULT_THEME });
  }, []);

  const value = useMemo(
    () => ({ theme, previewTheme, commitTheme, resetToDefault }),
    [theme, previewTheme, commitTheme, resetToDefault],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme precisa estar dentro de um <ThemeProvider>.');
  return ctx;
}
