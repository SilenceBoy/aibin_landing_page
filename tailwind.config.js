/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        fg: 'var(--fg)',
        accent: 'var(--accent)',
        ai: 'var(--ai)',
        hu: 'var(--hu)',
        dim: 'var(--dim)',
        faint: 'var(--faint)',
        line: 'var(--line)',
        panel: 'var(--panel)',
      },
      fontFamily: {
        sans: ['var(--font-sans)'],
        serif: ['var(--font-serif)'],
        display: ['var(--font-serif)'],
        mono: ['var(--font-mono)'],
      },
      screens: {
        xs: '420px',
      },
    },
  },
  plugins: [],
}
