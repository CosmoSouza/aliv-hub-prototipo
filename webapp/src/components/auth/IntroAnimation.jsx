import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Store } from 'lucide-react';

const SESSION_KEY = 'introShown';

/**
 * Animação de "câmera push-in" mostrada apenas na primeira visita da sessão
 * (controlado via sessionStorage). Ao terminar (ou ser pulada, por já ter
 * sido mostrada ou por prefers-reduced-motion), chama `onDone`.
 *
 * Lucide-react não tem um ícone chamado "Storefront" — `Store` é o
 * equivalente mais próximo do pacote.
 *
 * @param {{ onDone: () => void }} props
 */
export default function IntroAnimation({ onDone }) {
  const prefersReducedMotion = useReducedMotion();
  const [phase, setPhase] = useState('icon'); // 'icon' | 'icon-out' | 'done'
  const alreadyShown = sessionStorage.getItem(SESSION_KEY) === 'true';

  useEffect(() => {
    if (alreadyShown || prefersReducedMotion) {
      sessionStorage.setItem(SESSION_KEY, 'true');
      onDone();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (alreadyShown || prefersReducedMotion) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-slate-950">
      {phase === 'icon' && (
        <motion.div
          initial={{ scale: 0.3, opacity: 0 }}
          animate={{ scale: 1.4, opacity: 1 }}
          transition={{ duration: 1.05, ease: 'easeInOut' }}
          onAnimationComplete={() => setPhase('icon-out')}
        >
          <Store className="text-brand-500" size={72} strokeWidth={1.5} />
        </motion.div>
      )}
      {phase === 'icon-out' && (
        <motion.div
          initial={{ opacity: 1 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onAnimationComplete={() => {
            sessionStorage.setItem(SESSION_KEY, 'true');
            onDone();
          }}
        >
          <Store className="text-brand-500" size={72} strokeWidth={1.5} />
        </motion.div>
      )}
    </div>
  );
}
