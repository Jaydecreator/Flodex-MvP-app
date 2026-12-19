import type { Config } from 'tailwindcss';

// Colours are CSS variables (see globals.css) so light and dark themes swap in one place.
const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    screens: { sm: '640px', md: '768px', nav: '900px', lg: '1024px', xl: '1280px' },
    extend: {
      colors: {
        bg: 'var(--bg)',
        surface: 'var(--surface)',
        ink: 'var(--ink)',
        muted: 'var(--muted)',
        line: 'var(--line)',
        brand: 'var(--brand)',
        'on-brand': 'var(--on-brand)',
        tint: 'var(--tint)',
        spark: 'var(--spark)',
        'on-spark': 'var(--on-spark)',
        'spark-tint': 'var(--spark-tint)',
        danger: 'var(--danger)',
      },
      fontFamily: {
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
        sans: ['system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
