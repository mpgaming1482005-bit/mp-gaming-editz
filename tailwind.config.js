/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['"Orbitron"', '"Rajdhani"', 'system-ui', 'sans-serif'],
        heading: ['"Rajdhani"', '"Orbitron"', 'system-ui', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        void: '#06060b',
        charcoal: '#0d0e17',
        obsidian: '#131524',
        'neon-purple': '#a855f7',
        'electric-blue': '#00d4ff',
        'crimson-red': '#ff2e4c',
      },
    },
  },
  plugins: [],
};
