import { Pizza, UtensilsCrossed } from 'lucide-react';

const OPTIONS = [
  {
    value: 'pizzaria',
    icon: Pizza,
    title: 'Pizzaria',
    description: 'Cardápio com sabores, bordas e tamanhos',
  },
  {
    value: 'restaurante',
    icon: UtensilsCrossed,
    title: 'Restaurante',
    description: 'Cardápio com mesas e comandas',
  },
];

/**
 * Seletor de tipo de estabelecimento (cards), usado apenas no cadastro do dono.
 * A escolha é definitiva — o aviso abaixo dos cards existe para deixar isso
 * claro antes do envio do formulário.
 *
 * @param {{ value: 'pizzaria' | 'restaurante' | null, onChange: (value: string) => void, error?: string }} props
 */
export default function BusinessTypeSelector({ value, onChange, error }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-200 mb-2">Tipo de estabelecimento</label>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {OPTIONS.map((opt) => {
          const Icon = opt.icon;
          const selected = value === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChange(opt.value)}
              aria-pressed={selected}
              className={`text-left p-4 rounded-xl border-2 transition-colors ${
                selected
                  ? 'border-brand-500 bg-brand-500/10'
                  : 'border-slate-700 bg-slate-800/50 hover:border-slate-500'
              }`}
            >
              <Icon className={selected ? 'text-brand-400' : 'text-slate-400'} size={28} />
              <div className="mt-2 font-semibold text-slate-100">{opt.title}</div>
              <div className="text-sm text-slate-400">{opt.description}</div>
            </button>
          );
        })}
      </div>
      {error && <p className="mt-1.5 text-sm text-red-400">{error}</p>}
      <p className="mt-2 text-xs text-amber-400/90 bg-amber-500/10 border border-amber-500/20 rounded-lg px-3 py-2">
        Essa escolha é definitiva e não poderá ser alterada depois.
      </p>
    </div>
  );
}
