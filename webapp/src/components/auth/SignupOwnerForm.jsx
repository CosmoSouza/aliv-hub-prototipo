import { useEffect, useReducer, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { isValidEmail, maskCEP, maskCNPJ, maskPhone, onlyDigits } from '../../lib/masks.js';
import { createOwnerAccount, fetchAddressByCep } from '../../lib/mockApi.js';
import BusinessTypeSelector from './BusinessTypeSelector.jsx';
import LogoUpload from './LogoUpload.jsx';
import ConfirmBusinessTypeModal from './ConfirmBusinessTypeModal.jsx';
import ThemePreviewCard from '../theme/ThemePreviewCard.jsx';
import { useTheme } from '../../theme/ThemeContext.jsx';
import { useThemeCombinations } from '../../theme/useThemeCombinations.js';
import { DEFAULT_THEME } from '../../theme/themeTokens.js';

const containerAnim = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5 },
};

const initialState = {
  ownerName: '', email: '', password: '', confirmPassword: '', phone: '',
  businessName: '', businessType: null,
  cep: '', street: '', district: '', city: '', state: '',
  cnpj: '', logoFile: null,
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_FIELD':
      return { ...state, [action.field]: action.value };
    case 'SET_ADDRESS':
      return { ...state, street: action.street, district: action.district, city: action.city, state: action.state };
    case 'CLEAR_ADDRESS':
      return { ...state, street: '', district: '', city: '', state: '' };
    default:
      return state;
  }
}

function validate(form) {
  const errors = {};
  if (!form.ownerName.trim()) errors.ownerName = 'Informe seu nome.';
  if (!isValidEmail(form.email)) errors.email = 'Informe um e-mail válido.';
  if (form.password.length < 6) errors.password = 'A senha precisa ter ao menos 6 caracteres.';
  if (form.confirmPassword !== form.password) errors.confirmPassword = 'As senhas não conferem.';
  if (onlyDigits(form.phone).length < 10) errors.phone = 'Informe um telefone válido com DDD.';
  if (!form.businessName.trim()) errors.businessName = 'Informe o nome fantasia do estabelecimento.';
  if (!form.businessType) errors.businessType = 'Escolha o tipo de estabelecimento.';
  if (onlyDigits(form.cep).length !== 8) errors.cep = 'Informe um CEP válido.';
  if (form.cnpj && onlyDigits(form.cnpj).length !== 14) errors.cnpj = 'CNPJ incompleto.';
  return errors;
}

/**
 * Cadastro completo do dono do negócio: cria a conta do dono e o
 * estabelecimento em um único envio. O tipo de estabelecimento escolhido
 * aqui é definitivo, por isso passa por uma confirmação extra
 * (ConfirmBusinessTypeModal) antes do envio real.
 *
 * @param {{ onBack: () => void, onSuccess: () => void }} props
 */
export default function SignupOwnerForm({ onBack, onSuccess }) {
  const [form, dispatch] = useReducer(reducer, initialState);
  const [errors, setErrors] = useState({});
  const [cepStatus, setCepStatus] = useState('idle'); // idle | loading | done | not-found | error
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // Tema derivado da logo. `null` = nenhuma logo enviada ainda.
  const [themeResult, setThemeResult] = useState(null);
  const [extractingTheme, setExtractingTheme] = useState(false);
  // Escape hatch: o dono pode preferir o tema padrão mesmo tendo logo.
  const [useDefaultTheme, setUseDefaultTheme] = useState(false);

  const { commitTheme } = useTheme();

  // Combinações geradas a partir da paleta da logo. `enabled: false` quando o
  // dono marca "usar tema padrão" — o hook devolve lista vazia e o botão de
  // alternância some, sem precisar de nenhum if extra no JSX.
  const palette = themeResult?.palette ?? [];
  const combos = useThemeCombinations(palette, { enabled: !useDefaultTheme });

  /**
   * Tema que será realmente salvo, em ordem de prioridade:
   * 1. checkbox marcado -> padrão do sistema (comportamento existente, intacto)
   * 2. combinação ativa -> inclui background/surface/text
   * 3. sem combinação válida -> primária/destaque extraídos, fundo padrão
   *    (é o caso de logo cuja paleta não gerou nenhuma combinação aprovada
   *    no contraste; ainda assim dá para personalizar botão e destaque)
   * 4. sem logo -> padrão
   */
  let effectiveTheme;
  if (useDefaultTheme || !themeResult) {
    effectiveTheme = { ...DEFAULT_THEME };
  } else if (combos.current) {
    effectiveTheme = {
      ...combos.current,
      source: 'logo',
      degraded: Boolean(themeResult.degraded),
    };
  } else {
    effectiveTheme = {
      ...DEFAULT_THEME,
      primary: themeResult.primary,
      accent: themeResult.accent,
      source: themeResult.source,
      degraded: themeResult.degraded,
    };
  }

  const setField = (field, value) => dispatch({ type: 'SET_FIELD', field, value });

  // Autocomplete de endereço: dispara só quando o CEP atinge 8 dígitos,
  // com debounce para não bater na API a cada tecla.
  useEffect(() => {
    const digits = onlyDigits(form.cep);
    if (digits.length !== 8) {
      setCepStatus('idle');
      return;
    }
    let cancelled = false;
    setCepStatus('loading');
    const timer = setTimeout(async () => {
      try {
        const address = await fetchAddressByCep(digits);
        if (cancelled) return;
        if (!address) {
          dispatch({ type: 'CLEAR_ADDRESS' });
          setCepStatus('not-found');
          return;
        }
        dispatch({ type: 'SET_ADDRESS', ...address });
        setCepStatus('done');
      } catch {
        if (!cancelled) setCepStatus('error');
      }
    }, 500);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [form.cep]);

  function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = validate(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) setConfirmOpen(true);
  }

  async function handleConfirm() {
    setSubmitting(true);
    setSubmitError('');
    try {
      // As cores vão junto com o payload do estabelecimento (mock por
      // enquanto): é um dado do negócio, não uma preferência de UI local.
      await createOwnerAccount({ ...form, theme: effectiveTheme });
      // Só persiste o tema depois que a conta foi criada com sucesso — assim
      // um cadastro que falhou não deixa a cor de outro estabelecimento presa.
      commitTheme(effectiveTheme);
      setConfirmOpen(false);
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
    <motion.div {...containerAnim} className="w-full max-w-xl mx-auto px-4 py-10">
      <button type="button" onClick={onBack} className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-slate-200 mb-6">
        <ArrowLeft size={16} /> Voltar
      </button>

      <h1 className="text-2xl font-bold text-slate-100">Cadastre seu estabelecimento</h1>
      <p className="text-slate-400 mt-1.5 mb-6">Você será o administrador da conta.</p>

      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <div>
          <label className="block text-sm font-medium text-slate-200 mb-1.5">Nome do dono</label>
          <input className={inputCls} value={form.ownerName} onChange={(e) => setField('ownerName', e.target.value)} placeholder="Seu nome completo" />
          {errors.ownerName && <p className={errCls}>{errors.ownerName}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-200 mb-1.5">E-mail</label>
          <input type="email" className={inputCls} value={form.email} onChange={(e) => setField('email', e.target.value)} placeholder="voce@email.com" />
          {errors.email && <p className={errCls}>{errors.email}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-200 mb-1.5">Senha</label>
            <input type="password" className={inputCls} value={form.password} onChange={(e) => setField('password', e.target.value)} placeholder="••••••••" />
            {errors.password && <p className={errCls}>{errors.password}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-200 mb-1.5">Confirmar senha</label>
            <input type="password" className={inputCls} value={form.confirmPassword} onChange={(e) => setField('confirmPassword', e.target.value)} placeholder="••••••••" />
            {errors.confirmPassword && <p className={errCls}>{errors.confirmPassword}</p>}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-200 mb-1.5">Telefone/WhatsApp</label>
          <input className={inputCls} value={form.phone} onChange={(e) => setField('phone', maskPhone(e.target.value))} placeholder="(47) 99999-9999" inputMode="numeric" />
          {errors.phone && <p className={errCls}>{errors.phone}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-200 mb-1.5">Nome fantasia do estabelecimento</label>
          <input className={inputCls} value={form.businessName} onChange={(e) => setField('businessName', e.target.value)} placeholder="Ex: Benezi Pizzaria" />
          {errors.businessName && <p className={errCls}>{errors.businessName}</p>}
        </div>

        <BusinessTypeSelector value={form.businessType} onChange={(v) => setField('businessType', v)} error={errors.businessType} />

        <div>
          <label className="block text-sm font-medium text-slate-200 mb-1.5">CEP</label>
          <input className={inputCls} value={form.cep} onChange={(e) => setField('cep', maskCEP(e.target.value))} placeholder="00000-000" inputMode="numeric" />
          {cepStatus === 'loading' && <p className="mt-1.5 text-sm text-slate-400">Buscando endereço…</p>}
          {cepStatus === 'not-found' && <p className={errCls}>CEP não encontrado.</p>}
          {cepStatus === 'error' && <p className={errCls}>Não foi possível consultar o CEP agora.</p>}
          {errors.cep && cepStatus === 'idle' && <p className={errCls}>{errors.cep}</p>}
          {form.street && (
            <p className="mt-1.5 text-sm text-slate-400">{form.street}, {form.district} — {form.city}/{form.state}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-200 mb-1.5">CNPJ <span className="text-slate-500 font-normal">(opcional)</span></label>
          <input className={inputCls} value={form.cnpj} onChange={(e) => setField('cnpj', maskCNPJ(e.target.value))} placeholder="00.000.000/0000-00" inputMode="numeric" />
          {errors.cnpj && <p className={errCls}>{errors.cnpj}</p>}
        </div>

        <LogoUpload
          file={form.logoFile}
          onChange={(f) => {
            setField('logoFile', f);
            if (f) setExtractingTheme(true);
          }}
          onThemeExtracted={(result) => {
            setThemeResult(result);
            setExtractingTheme(false);
          }}
        />

        {/*
          Preview + toggle só aparecem depois que existe uma logo: sem imagem
          não há decisão de tema a tomar, e mostrar o card vazio só adicionaria
          ruído a um formulário que já é longo.
        */}
        {(form.logoFile || extractingTheme) && (
          <div className="space-y-3">
            <ThemePreviewCard
              theme={effectiveTheme}
              palette={useDefaultTheme ? [] : palette}
              loading={extractingTheme}
              degraded={!useDefaultTheme && Boolean(themeResult?.degraded)}
              onShuffle={combos.next}
              onSelectCombination={combos.goTo}
              combinationIndex={combos.index}
              combinationCount={combos.count}
              shuffleDisabled={useDefaultTheme}
            />

            <label className="flex items-start gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={useDefaultTheme}
                onChange={(e) => setUseDefaultTheme(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-600 bg-slate-800 accent-brand-500"
              />
              <span className="text-sm text-slate-300">
                Usar o tema padrão em vez das cores da logo
                <span className="block text-xs text-slate-500">
                  Mantém o visual original do ALIV Hub, independente da paleta extraída.
                </span>
              </span>
            </label>
          </div>
        )}

        {submitError && <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">{submitError}</p>}

        <button type="submit" className="w-full py-2.5 rounded-lg bg-brand-500 hover:bg-brand-600 text-white font-medium transition-colors">
          Criar minha conta
        </button>
      </form>

      <ConfirmBusinessTypeModal
        open={confirmOpen}
        businessType={form.businessType}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleConfirm}
        loading={submitting}
      />
    </motion.div>
  );
}
