/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['Nunito', 'ui-rounded', 'system-ui', 'sans-serif'],
        display: ['Fredoka', 'Nunito', 'ui-rounded', 'sans-serif'],
      },
      colors: {
        ink: {
          50: '#fbf6ff', 100: '#f3e9fb', 200: '#e5d5f1', 300: '#cfb7e2', 400: '#ab90c3', 500: '#8c71a6',
          600: '#6f5788', 700: '#513f66', 800: '#3b2d4c', 900: '#2c2139', 950: '#1e1628',
        },
        // "amber" = bubblegum pink, "sage" = mint, "coral" = soft red (names kept so classes stay stable)
        amber: { 300: '#ffc4de', 400: '#ff8fc4', 500: '#f76aa9' },
        coral: { 400: '#ff8a80', 500: '#f46b61' },
        sage: { 400: '#86dfbd', 500: '#4fc597' },
        sky: { 300: '#b9dcff', 400: '#8cc4ff' },
        butter: { 300: '#ffe9a8', 400: '#ffd86b' },
      },
      keyframes: {
        'fade-up': { from: { opacity: 0, transform: 'translateY(6px)' }, to: { opacity: 1, transform: 'none' } },
        'bar': { '0%,100%': { transform: 'scaleY(.35)' }, '50%': { transform: 'scaleY(1)' } },
        'slide-in': { from: { transform: 'translateX(100%)' }, to: { transform: 'none' } },
        'pop': { from: { opacity: 0, transform: 'scale(.9)' }, '60%': { opacity: 1, transform: 'scale(1.03)' }, to: { opacity: 1, transform: 'none' } },
        'float': { '0%,100%': { transform: 'translateY(0) rotate(var(--r,0deg))' }, '50%': { transform: 'translateY(-8px) rotate(var(--r,0deg))' } },
        'wiggle': { '0%,100%': { transform: 'rotate(0)' }, '25%': { transform: 'rotate(-6deg)' }, '75%': { transform: 'rotate(6deg)' } },
      },
      animation: {
        'fade-up': 'fade-up .35s ease-out both',
        'bar': 'bar 1.1s ease-in-out infinite',
        'slide-in': 'slide-in .3s cubic-bezier(.2,.8,.2,1) both',
        'pop': 'pop .35s cubic-bezier(.2,.9,.3,1.3) both',
        'float': 'float 4s ease-in-out infinite',
        'wiggle': 'wiggle .5s ease-in-out',
      },
    },
  },
  plugins: [],
};
