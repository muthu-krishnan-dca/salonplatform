/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        champagne: {
          50: '#fdfbf7',
          100: '#fbf7ee',
          200: '#f6eedb',
          300: '#eeddbd',
          400: '#e3c696',
          500: '#c59b27', // Luxury Champagne Gold
          600: '#af801e',
          700: '#8c601b',
          800: '#734d1d',
          900: '#61401d',
        },
        stone: {
          50: '#faf9f6', // Main Warm Ivory BG
          100: '#f3f1eb',
          150: '#edeae2',
          200: '#e5e1d6',
          300: '#d1cbbd',
          400: '#a8a08f',
          500: '#7f7767',
          600: '#635c4e',
          700: '#4c463b',
          800: '#38332b',
          900: '#23201b',
          950: '#14120f',
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['Outfit', 'sans-serif'],
      },
      boxShadow: {
        'soft-sm': '0 2px 8px -2px rgba(35, 32, 27, 0.05), 0 1px 4px -1px rgba(35, 32, 27, 0.03)',
        'soft-md': '0 8px 24px -4px rgba(35, 32, 27, 0.08), 0 2px 6px -1px rgba(35, 32, 27, 0.04)',
        'soft-lg': '0 16px 40px -8px rgba(35, 32, 27, 0.12), 0 4px 12px -2px rgba(35, 32, 27, 0.06)',
        'gold-glow': '0 10px 30px -5px rgba(197, 155, 39, 0.25)',
      }
    },
  },
  plugins: [],
}
