/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        canvas: 'var(--bg-canvas)',
        surface: {
          DEFAULT: 'var(--bg-surface)',
          muted: 'var(--bg-surface-muted)',
          elevated: 'var(--bg-surface)',
        },
        sidebar: {
          DEFAULT: 'var(--bg-sidebar)',
        },
        ink: {
          DEFAULT: 'var(--text-primary)',
          secondary: 'var(--text-secondary)',
          muted: 'var(--text-muted)',
        },
        line: {
          DEFAULT: 'var(--border-subtle)',
          strong: 'var(--border-strong)',
        },
        accent: {
          DEFAULT: '#2563EB',
          hover: '#1D4ED8',
          soft: 'var(--accent-soft)',
          text: 'var(--accent-text)',
        },
        // Remap legacy color tokens cleanly to neutral/accent so zero stray colors remain anywhere
        brand: {
          50: 'var(--accent-soft)',
          100: 'var(--accent-soft)',
          200: 'var(--border-strong)',
          300: 'var(--accent-text)',
          400: '#2563EB',
          500: '#2563EB',
          600: '#2563EB',
          700: '#1D4ED8',
          800: '#1D4ED8',
          900: '#111827',
          950: '#111827',
        },
        evergreen: {
          DEFAULT: '#2563EB',
          hover: '#1D4ED8',
          soft: 'var(--accent-soft)',
          fixed: '#2563EB',
          deep: '#1D4ED8',
        },
        plum: {
          DEFAULT: 'var(--bg-surface)',
          deep: 'var(--bg-canvas)',
          soft: 'var(--bg-surface-muted)',
          line: 'var(--border-subtle)',
        },
        apricot: {
          DEFAULT: '#2563EB',
          hover: '#1D4ED8',
          soft: 'var(--accent-soft)',
          ink: 'var(--accent-text)',
        },
        orchid: {
          DEFAULT: '#2563EB',
          hover: '#1D4ED8',
          soft: 'var(--accent-soft)',
          ink: 'var(--accent-text)',
        },
        mint: {
          DEFAULT: '#15803D',
          hover: '#166534',
          soft: 'var(--success-soft)',
          ink: 'var(--success-text)',
        },
        moss: {
          DEFAULT: '#15803D',
          soft: 'var(--success-soft)',
          ink: 'var(--success-text)',
        },
        marigold: {
          DEFAULT: '#B45309',
          hover: '#92400E',
          soft: 'var(--warning-soft)',
          ink: 'var(--warning-text)',
        },
        coral: {
          DEFAULT: '#B91C1C',
          hover: '#991B1B',
          soft: 'var(--danger-soft)',
          ink: 'var(--danger-text)',
        },
        urgent: {
          DEFAULT: '#B91C1C',
          hover: '#991B1B',
          soft: 'var(--danger-soft)',
          ink: 'var(--danger-text)',
        },
        porcelain: 'var(--bg-canvas)',
      },
      borderRadius: {
        control: '8px',
        panel: '10px',
        card: '10px',
      },
    },
  },
  plugins: [],
}
