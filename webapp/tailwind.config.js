/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        /**
         * Cores do tema do estabelecimento, vindas das CSS custom properties.
         *
         * O formato `rgb(var(--x) / <alpha-value>)` é o que preserva os
         * modificadores de opacidade do Tailwind: `bg-primary/10` compila para
         * `rgb(var(--color-primary) / 0.1)`. Por isso as variáveis guardam
         * canais ("248 71 28") em vez de hex.
         */
        primary: {
          DEFAULT: 'rgb(var(--color-primary) / <alpha-value>)',
          fg: 'rgb(var(--color-primary-fg) / <alpha-value>)',
        },
        accent: {
          DEFAULT: 'rgb(var(--color-accent) / <alpha-value>)',
          fg: 'rgb(var(--color-accent-fg) / <alpha-value>)',
        },
        // Fundo do painel, fundo dos cards, texto e borda — passaram a ser
        // temáveis junto com as combinações de cor.
        background: 'rgb(var(--color-background) / <alpha-value>)',
        surface: 'rgb(var(--color-surface) / <alpha-value>)',
        foreground: 'rgb(var(--color-foreground) / <alpha-value>)',
        outline: 'rgb(var(--color-border) / <alpha-value>)',
        brand: {
          50: '#fff2ed',
          100: '#ffe1d4',
          200: '#ffc0a8',
          300: '#ff9670',
          400: '#ff6a3d',
          500: '#f8471c',
          600: '#e42f0f',
          700: '#bd220e',
          800: '#961d13',
          900: '#7a1c13',
        },
      },
    },
  },
  plugins: [],
};
