import { AnimatePresence, motion } from 'framer-motion';
import { TriangleAlert } from 'lucide-react';

const LABELS = { pizzaria: 'Pizzaria', restaurante: 'Restaurante' };

/**
 * Confirmação final antes de criar a conta do dono — última chance de revisar
 * o tipo de estabelecimento, já que essa escolha não pode ser alterada depois.
 *
 * @param {{ open: boolean, businessType: 'pizzaria' | 'restaurante', onCancel: () => void, onConfirm: () => void, loading?: boolean }} props
 */
export default function ConfirmBusinessTypeModal({ open, businessType, onCancel, onConfirm, loading }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => { if (e.target === e.currentTarget) onCancel(); }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-sm rounded-2xl bg-slate-900 border border-slate-700 p-6"
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.2 }}
          >
            <div className="w-11 h-11 rounded-full bg-amber-500/10 flex items-center justify-center mb-3">
              <TriangleAlert className="text-amber-400" size={22} />
            </div>
            <h2 className="text-lg font-semibold text-slate-100">Confirmar tipo de estabelecimento</h2>
            <p className="mt-2 text-sm text-slate-400">
              Você escolheu <span className="font-semibold text-slate-200">{LABELS[businessType]}</span> — essa
              escolha não poderá ser alterada depois. Confirmar?
            </p>
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 py-2.5 rounded-lg border border-slate-700 text-slate-300 hover:bg-slate-800 transition-colors"
              >
                Voltar e revisar
              </button>
              <button
                type="button"
                onClick={onConfirm}
                disabled={loading}
                className="flex-1 py-2.5 rounded-lg bg-brand-500 hover:bg-brand-600 disabled:opacity-60 text-white font-medium transition-colors"
              >
                {loading ? 'Confirmando…' : 'Confirmar'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
