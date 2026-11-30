/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Fraunces', 'ui-serif', 'Georgia', 'serif'],
      },
      colors: {
        ink: {
          50: '#f6f6f4', 100: '#ecebe7', 200: '#d8d6cf', 300: '#b5b2a8', 400: '#8a877d',
          500: '#66635a', 600: '#4a4842', 700: '#2f2e2a', 800: '#1c1c1a', 900: '#121211', 950: '#0b0b0a',
        },
        amber: { 300: '#f8cd85', 400: '#f5b14c', 500: '#e8962a' },
        coral: { 400: '#ff7a66', 500: '#f25a45' },
        sage: { 400: '#7fc8a9', 500: '#55a985' },
      },
      keyframes: {
        'fade-up': { from: { opacity: 0, transform: 'translateY(6px)' }, to: { opacity: 1, transform: 'none' } },
        'bar': { '0%,100%': { transform: 'scaleY(.35)' }, '50%': { transform: 'scaleY(1)' } },
        'slide-in': { from: { transform: 'translateX(100%)' }, to: { transform: 'none' } },
        'pop': { from: { opacity: 0, transform: 'scale(.97)' }, to: { opacity: 1, transform: 'none' } },
      },
      animation: {
        'fade-up': 'fade-up .35s ease-out both',
        'bar': 'bar 1.1s ease-in-out infinite',
        'slide-in': 'slide-in .3s cubic-bezier(.2,.8,.2,1) both',
        'pop': 'pop .25s ease-out both',
      },
    },
  },
  plugins: [],
};
