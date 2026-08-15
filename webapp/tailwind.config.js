/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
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
