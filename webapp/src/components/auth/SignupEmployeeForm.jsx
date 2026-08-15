import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, CheckCircle2, Loader2, XCircle } from 'lucide-react';
import { isValidEmail } from '../../lib/masks.js';
import { joinAsEmployee, validateInviteCode } from '../../lib/mockApi.js';

const containerAnim = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 },
};

/**
 * Cadastro simplificado do funcionário: sem dados de estabelecimento, apenas
 * um código (ou link) de convite fornecido pelo dono. O código é validado
 * (mock) ao perder o foco, mostrando o nome do estabelecimento encontrado
 * para o funcionário confirmar que é o lugar certo antes de enviar.
 *
 * @param {{ onBack: () => void, onSuccess: () => void }} props
 */
export default function SignupEmployeeForm({ onBack, onSuccess }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [inviteInput, setInviteInput] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // 'idle' | 'checking' | 'valid' | 'invalid'
  const [codeStatus, setCodeStatus] = useState('idle');
  const [codeResult, setCodeResult] = useState(null); // { businessName } | { reason }

  async function handleInviteBlur() {
    const code = inviteInput.trim();
    if (!code) {
      setCodeStatus('idle');
      setCodeResult(null);
      return;
    }
    setCodeStatus('checking');
    try {
      const result = await validateInviteCode(code);
      if (result?.valid) {
        setCodeStatus('valid');
        setCodeResult({ businessName: result.businessName });
      } else {
        setCodeStatus('invalid');
        setCodeResult({ reason: result?.reason || 'Código inválido ou expirado.' });
      }
    } catch {
      setCodeStatus('invalid');
      setCodeResult({ reason: 'Não foi possível validar o código agora.' });
    }
  }

  function validate() {
    const next = {};
    if (!name.trim()) next.name = 'Informe seu nome.';
    if (!isValidEmail(email)) next.email = 'Informe um e-mail válido.';
    if (password.length < 6) next.password = 'A senha precisa ter ao menos 6 caracteres.';
    if (confirmPassword !== password) next.confirmPassword = 'As senhas não conferem.';
    if (codeStatus !== 'valid') next.invite = 'Confirme um código de convite válido.';
    return next;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    setSubmitError('');
    try {
      await joinAsEmployee({ name, email, password, inviteCode: inviteInput.trim() });
      onSuccess();
    } catch (err) {
      setSubmitError(err.message || 'Não foi possível concluir o cadastro. Tente novamente.');
    } finally {
      setSubmitting(false);
    }
  }

  const inputCls = 'w-full rounded-lg bg-slate-800 border border-slate-700 px-3 py-2.5 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-500';
  const errCls = 'mt-1.5 text-sm text-red-400';

  return (
    <motion.div {...containerAnim} className="w-full max-w-sm mx-auto px-4 py-10">
      <button type="button" onClick={onBack} className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-200 mb-6">
        <ArrowLeft size={16} /> Voltar
      </button>

      <h1 className="text-2xl font-bold text-slate-100">Entrar como funcionário</h1>
      <p className="text-slate-400 mt-1.5 mb-6">Use o código de convite que seu gestor te enviou.</p>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label className="block text-sm font-medium text-slate-200 mb-1.5">Nome</label>
          <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="Seu nome completo" />
          {errors.name && <p className={errCls}>{errors.name}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-200 mb-1.5">E-mail</label>
          <input type="email" className={inputCls} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@email.com" />
          {errors.email && <p className={errCls}>{errors.email}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-200 mb-1.5">Senha</label>
            <input type="password" className={inputCls} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
            {errors.password && <p className={errCls}>{errors.password}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-200 mb-1.5">Confirmar senha</label>
            <input type="password" className={inputCls} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="••••••••" />
            {errors.confirmPassword && <p className={errCls}>{errors.confirmPassword}</p>}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-200 mb-1.5">Código do estabelecimento ou link de convite</label>
          <input
            className={inputCls}
            value={inviteInput}
            onChange={(e) => { setInviteInput(e.target.value); setCodeStatus('idle'); setCodeResult(null); }}
            onBlur={handleInviteBlur}
            placeholder="Ex: BENEZI-2K9F ou o link recebido"
          />
          {codeStatus === 'checking' && (
            <p className="mt-1.5 text-sm text-slate-400 flex items-center gap-1.5">
              <Loader2 size={14} className="animate-spin" /> Verificando código…
            </p>
          )}
          {codeStatus === 'valid' && (
            <p className="mt-1.5 text-sm text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 size={14} /> Convite de <b>{codeResult.businessName}</b> — confira se é o lugar certo.
            </p>
          )}
          {codeStatus === 'invalid' && (
            <p className={`${errCls} flex items-center gap-1.5`}>
              <XCircle size={14} /> {codeResult?.reason}
            </p>
          )}
          {errors.invite && codeStatus !== 'invalid' && <p className={errCls}>{errors.invite}</p>}
        </div>

        {submitError && <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">{submitError}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg bg-brand-500 hover:bg-brand-600 disabled:opacity-60 text-white font-medium transition-colors"
        >
          {submitting && <Loader2 size={16} className="animate-spin" />}
          {submitting ? 'Enviando…' : 'Entrar no estabelecimento'}
        </button>
      </form>
    </motion.div>
  );
}
