// In production builds class lists are replaced with generated names (see scripts/class-mangle),
// so Tailwind scans the transformed source and only emits utilities that are still used directly.
const mangle = () => require('./scripts/class-mangle');
const mangleEnabled = process.env.NODE_ENV === 'production' && process.env.MANGLE_CLASSES !== 'false';

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: {
    files: [
      './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
      './src/components/**/*.{js,ts,jsx,tsx,mdx}',
      './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    transform: mangleEnabled
      ? {
        tsx: (code) => mangle().transform(code, 'Content.tsx').code,
        jsx: (code) => mangle().transform(code, 'Content.jsx').code,
      }
      : {},
  },
  theme: {
    fontFamily: {
      sans: ['Jost', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      display: ['"Bebas Neue"', 'Jost', 'ui-sans-serif', 'sans-serif']
    },
    extend: {
      colors: {
        ink: {
          950: '#08090d',
          900: '#0e0f16',
          850: '#13141d',
          800: '#191a25',
          700: '#232433'
        }
      },
      animation: {
        marquee: 'marquee 10s linear infinite',
        'fade-in': 'fade-in 200ms ease-out both',
        'fade-up': 'fade-up 400ms cubic-bezier(0.16, 1, 0.3, 1) both',
        'modal-in': 'modal-in 280ms cubic-bezier(0.16, 1, 0.3, 1) both',
        'card-progress': 'card-progress 7500ms linear both'
      },
      keyframes: {
        marquee: {
          '0%, 20%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' }
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        },
        'modal-in': {
          '0%': { opacity: '0', transform: 'translateY(24px) scale(0.98)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' }
        },
        'card-progress': {
          '0%': { transform: 'scaleX(0)' },
          '100%': { transform: 'scaleX(1)' }
        }
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))'
      }
    },
  },
  plugins: [],
}
