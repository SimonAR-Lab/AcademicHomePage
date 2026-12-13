/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './index.html',
    './*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        canvas: 'var(--surface)',
        ink: 'var(--text)',
        muted: 'var(--muted)',
        line: 'var(--line)',
        brand: {
          50: '#eef5ff', 100: '#dfecff', 200: '#bdd9ff', 300: '#92bcff',
          400: '#6399fe', 500: '#3478fc', 600: 'var(--blue)',
          700: 'var(--blue)', 800: 'var(--deep)', 900: 'var(--text)',
        },
      },
      fontFamily: {
        sans: [
          'Inter Variable',
          'ui-sans-serif',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'sans-serif',
        ],
        mono: [
          '"SFMono-Regular"',
          'Consolas',
          '"Liberation Mono"',
          'monospace',
        ],
      },
      boxShadow: {
        soft: '0 12px 34px rgba(30, 55, 53, 0.08)',
      },
    },
  },
  plugins: [],
};
