import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { isValidEmail } from '../../lib/masks.js';
import { login } from '../../lib/mockApi.js';

const containerAnim = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 },
};

/**
 * @param {{ onBack: () => void, onLoggedIn: (session: { token: string, name: string }) => void }} props
 */
export default function LoginForm({ onBack, onLoggedIn }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [touched, setTouched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState('');

  const emailError = touched && !isValidEmail(email) ? 'Informe um e-mail válido.' : '';

  async function handleSubmit(e) {
    e.preventDefault();
    setTouched(true);
    if (!isValidEmail(email) || !password) return;

    setLoading(true);
    setFormError('');
    try {
      const session = await login({ email, password });
      onLoggedIn(session);
    } catch (err) {
      setFormError(err.message || 'Não foi possível entrar. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.div {...containerAnim} className="w-full max-w-sm mx-auto px-4 py-10">
      <button type="button" onClick={onBack} className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-200 mb-6">
        <ArrowLeft size={16} /> Voltar
      </button>

      <h1 className="text-2xl font-bold text-slate-100">Entrar</h1>
      <p className="text-slate-400 mt-1.5 mb-6">Acesse sua conta do ALIV Hub.</p>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="login-email" className="block text-sm font-medium text-slate-200 mb-1.5">E-mail</label>
          <input
            id="login-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={() => setTouched(true)}
            className="w-full rounded-lg bg-slate-800 border border-slate-700 px-3 py-2.5 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500"
            placeholder="voce@email.com"
          />
          {emailError && <p className="mt-1.5 text-sm text-red-400">{emailError}</p>}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="login-password" className="block text-sm font-medium text-slate-200">Senha</label>
            <button type="button" onClick={() => {}} className="text-xs text-slate-400 hover:text-slate-200">
              Esqueci minha senha
            </button>
          </div>
          <input
            id="login-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg bg-slate-800 border border-slate-700 px-3 py-2.5 text-slate-100 focus:outline-none focus:ring-2 focus:ring-brand-500"
            placeholder="••••••••"
          />
        </div>

        {formError && <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">{formError}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-brand-500 hover:bg-brand-600 disabled:opacity-60 text-white font-medium transition-colors"
        >
          {loading && <Loader2 size={16} className="animate-spin" />}
          {loading ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </motion.div>
  );
}
