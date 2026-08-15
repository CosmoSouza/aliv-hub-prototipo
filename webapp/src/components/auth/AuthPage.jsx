import { useEffect, useState } from 'react';
import IntroAnimation from './IntroAnimation.jsx';
import RoleSelector from './RoleSelector.jsx';
import LoginForm from './LoginForm.jsx';
import SignupOwnerForm from './SignupOwnerForm.jsx';
import SignupEmployeeForm from './SignupEmployeeForm.jsx';
import { PROTOTYPE_URL } from '../../lib/config.js';

// 'intro' | 'role' | 'login' | 'signup-owner' | 'signup-employee' | 'done'
const STEPS = {
  INTRO: 'intro',
  ROLE: 'role',
  LOGIN: 'login',
  SIGNUP_OWNER: 'signup-owner',
  SIGNUP_EMPLOYEE: 'signup-employee',
  DONE: 'done',
};

/**
 * Controla o fluxo entre animação de entrada, seleção de perfil, login e
 * cadastro. É o único lugar que decide "qual tela mostrar agora" — os
 * componentes filhos apenas emitem eventos (onBack, onSelectRole, etc.).
 */
export default function AuthPage() {
  const [step, setStep] = useState(STEPS.INTRO);

  // Pequena pausa antes de sair do app React de vez, só pra não trocar de
  // tela abruptamente assim que o "sucesso" acontece.
  useEffect(() => {
    if (step !== STEPS.DONE) return;
    const timer = setTimeout(() => { window.location.href = PROTOTYPE_URL; }, 700);
    return () => clearTimeout(timer);
  }, [step]);

  if (step === STEPS.DONE) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4">
        <p className="text-slate-200">Tudo certo — redirecionando para o painel…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      {step === STEPS.INTRO && <IntroAnimation onDone={() => setStep(STEPS.ROLE)} />}

      {step === STEPS.ROLE && (
        <RoleSelector
          onSelectRole={(role) => setStep(role === 'owner' ? STEPS.SIGNUP_OWNER : STEPS.SIGNUP_EMPLOYEE)}
          onGoToLogin={() => setStep(STEPS.LOGIN)}
        />
      )}

      {step === STEPS.LOGIN && (
        <LoginForm onBack={() => setStep(STEPS.ROLE)} onLoggedIn={() => setStep(STEPS.DONE)} />
      )}

      {step === STEPS.SIGNUP_OWNER && (
        <SignupOwnerForm onBack={() => setStep(STEPS.ROLE)} onSuccess={() => setStep(STEPS.DONE)} />
      )}

      {step === STEPS.SIGNUP_EMPLOYEE && (
        <SignupEmployeeForm onBack={() => setStep(STEPS.ROLE)} onSuccess={() => setStep(STEPS.DONE)} />
      )}
    </div>
  );
}
