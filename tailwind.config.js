/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        fg: 'var(--fg)',
        accent: 'var(--accent)',
        dim: 'var(--dim)',
        faint: 'var(--faint)',
        line: 'var(--line)',
        surface: 'var(--surface)',
        ink: 'var(--ink)',
        paper: 'var(--paper)',
        ember: 'var(--ember)',
        copper: 'var(--copper)',
      },
      fontFamily: {
        sans: ['var(--font-sans)'],
        serif: ['var(--font-serif)'],
        display: ['var(--font-display)'],
        mono: ['var(--font-mono)'],
      },
      screens: {
        xs: '420px',
      },
    },
  },
  plugins: [],
}
