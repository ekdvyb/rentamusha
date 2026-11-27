/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        green: {
          50: '#EAF5F0',
          100: '#D2EBE0',
          200: '#A6D6C1',
          300: '#6FBBA0',
          400: '#389C7D',
          500: '#157F5F',
          600: '#0B6E4F',
          700: '#09583F',
          800: '#07422F',
          900: '#052D20',
          950: '#031B13'
        },
        gold: {
          50: '#FEF8E7',
          100: '#FDEEC2',
          200: '#FBDD88',
          300: '#F8C94E',
          400: '#F2B134',
          500: '#E19A1B',
          600: '#C07C0F',
          700: '#9A5F0C',
          800: '#7A4A0D',
          900: '#5F3A0E'
        },
        cream: '#FAF7F0',
        sand: '#F1EADF',
        ink: '#152019',
        muted: '#5D6B63'
      },
      fontFamily: {
        sans: ['Manrope Variable', 'Manrope', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        display: ['Fraunces Variable', 'Fraunces', 'Georgia', 'serif']
      },
      boxShadow: {
        card: '0 1px 2px rgba(21,32,25,.06), 0 8px 24px -12px rgba(21,32,25,.18)',
        lift: '0 12px 40px -12px rgba(11,110,79,.35)',
        soft: '0 2px 10px rgba(21,32,25,.06)'
      },
      screens: {
        xs: '420px'
      },
      borderRadius: {
        xl2: '1.25rem',
        '4xl': '2rem'
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' }
        }
      },
      animation: {
        'fade-up': 'fade-up .45s ease both',
        'scale-in': 'scale-in .2s ease both'
      }
    }
  },
  plugins: []
}
