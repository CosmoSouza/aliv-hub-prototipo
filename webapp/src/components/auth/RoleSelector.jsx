import { motion } from 'framer-motion';
import { Crown, IdCard } from 'lucide-react';

const containerAnim = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 },
};

/**
 * Primeira decisão do visitante: dono de negócio ou funcionário. Aparece
 * depois da IntroAnimation e antes de qualquer formulário.
 *
 * @param {{ onSelectRole: (role: 'owner' | 'employee') => void, onGoToLogin: () => void }} props
 */
export default function RoleSelector({ onSelectRole, onGoToLogin }) {
  return (
    <motion.div {...containerAnim} className="w-full max-w-2xl mx-auto px-4 py-10">
      <div className="text-center mb-8">
        <h1 className="text-2xl font-bold text-slate-100">Bem-vindo ao ALIV Hub</h1>
        <p className="text-slate-400 mt-1.5">Como você quer entrar?</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => onSelectRole('owner')}
          className="text-left p-6 rounded-2xl border-2 border-slate-700 bg-slate-800/50 hover:border-brand-500 hover:bg-brand-500/5 transition-colors"
        >
          <Crown className="text-brand-400" size={32} />
          <div className="mt-3 text-lg font-semibold text-slate-100">Sou dono do negócio</div>
          <div className="text-sm text-slate-400 mt-1">Vou cadastrar meu estabelecimento</div>
        </button>

        <button
          type="button"
          onClick={() => onSelectRole('employee')}
          className="text-left p-6 rounded-2xl border-2 border-slate-700 bg-slate-800/50 hover:border-brand-500 hover:bg-brand-500/5 transition-colors"
        >
          <IdCard className="text-brand-400" size={32} />
          <div className="mt-3 text-lg font-semibold text-slate-100">Sou funcionário</div>
          <div className="text-sm text-slate-400 mt-1">Já fui convidado por um estabelecimento</div>
        </button>
      </div>

      <div className="text-center mt-6">
        <button type="button" onClick={onGoToLogin} className="text-sm text-slate-400 hover:text-slate-200 underline underline-offset-2">
          Já tenho conta? Fazer login
        </button>
      </div>
    </motion.div>
  );
}
