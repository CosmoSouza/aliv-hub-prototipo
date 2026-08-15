import { useCallback, useEffect, useMemo, useState } from 'react';
import { generateThemeCombinations, rankCombinations } from '../utils/colorExtraction.js';

/**
 * Estado de navegação entre as combinações de tema geradas a partir da logo.
 *
 * REUSO PLANEJADO: este hook é o coração da futura tela de "Configurações do
 * estabelecimento", onde o dono vai poder trocar ou remover o tema
 * personalizado depois do cadastro. Ele não conhece formulário, nem cadastro,
 * nem ThemeContext — recebe uma paleta e devolve "qual combinação está ativa
 * e como ir para a próxima". Quem decide o que fazer com `current` é o
 * chamador: no cadastro vira preview + payload; nas configurações vai virar
 * um commit direto. Por isso o hook NÃO chama commitTheme sozinho.
 *
 * @param {string[]} palette cores hex extraídas da logo
 * @param {{ enabled?: boolean }} [options] enabled=false zera as combinações
 *        (usado quando o dono marca "usar tema padrão")
 */
export function useThemeCombinations(palette, { enabled = true } = {}) {
  const combinations = useMemo(() => {
    if (!enabled) return [];
    const generated = generateThemeCombinations(palette);
    // A ordenação é opcional: se `rankCombinations` não devolver nada, fica a
    // ordem de geração. Assim a feature funciona sem depender dela.
    return rankCombinations(generated) || generated;
  }, [palette, enabled]);

  const [index, setIndex] = useState(0);

  // Paleta nova (outra logo) ou toggle do tema padrão: volta para a primeira
  // combinação. Sem isso, um índice antigo apontaria para fora da lista nova.
  useEffect(() => {
    setIndex(0);
  }, [combinations]);

  /** Avança ciclicamente; no fim da lista volta para o começo. */
  const next = useCallback(() => {
    setIndex((i) => (combinations.length === 0 ? 0 : (i + 1) % combinations.length));
  }, [combinations.length]);

  /** Salto direto — usado pelos dots do indicador. */
  const goTo = useCallback(
    (target) => {
      if (target >= 0 && target < combinations.length) setIndex(target);
    },
    [combinations.length],
  );

  return {
    combinations,
    /** Combinação ativa, ou null se não há nenhuma válida. */
    current: combinations[index] ?? null,
    index,
    count: combinations.length,
    hasCombinations: combinations.length > 0,
    next,
    goTo,
  };
}
