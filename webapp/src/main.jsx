import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import { ThemeProvider } from './theme/ThemeContext.jsx';
import { bootstrapTheme } from './theme/applyTheme.js';
import './index.css';

// Aplica o tema salvo ANTES de montar o React. Leitura síncrona do
// localStorage + escrita das CSS vars no <html>: quando o primeiro frame é
// pintado as cores já são as do estabelecimento, sem flash do padrão.
bootstrapTheme();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <App />
    </ThemeProvider>
  </StrictMode>,
);
