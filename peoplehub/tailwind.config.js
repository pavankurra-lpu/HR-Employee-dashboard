/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        sans: ['"Instrument Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        canvas: 'var(--bg-canvas)',
        surface: {
          DEFAULT: 'var(--bg-surface)',
          muted: 'var(--bg-surface-muted)',
          elevated: 'var(--bg-surface-elevated)',
        },
        sidebar: {
          DEFAULT: 'var(--bg-sidebar)',
          hover: 'var(--sidebar-hover)',
          active: 'var(--sidebar-active)',
          text: 'var(--sidebar-text)',
          muted: 'var(--sidebar-text-muted)',
          border: 'var(--sidebar-border)',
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
        evergreen: {
          DEFAULT: 'var(--evergreen)',
          hover: 'var(--evergreen-hover)',
          soft: 'var(--evergreen-soft)',
          fixed: '#123C35',
          deep: '#0C2924',
        },
        marigold: {
          DEFAULT: '#F2B33D',
          hover: '#E2A129',
          soft: 'var(--marigold-soft)',
          ink: 'var(--marigold-ink)',
        },
        coral: {
          DEFAULT: '#E4604E',
          hover: '#CF4D3B',
          soft: 'var(--coral-soft)',
          ink: 'var(--coral-ink)',
        },
        moss: {
          DEFAULT: 'var(--moss)',
          soft: 'var(--moss-soft)',
          ink: 'var(--moss-ink)',
        },
        // Keep legacy `brand` alias mapped strictly to evergreen so untouched pages stay cohesive before their dedicated pass
        brand: {
          50: '#EDF3F0',
          100: '#D9E5E0',
          200: '#B6CCC3',
          300: '#8BAEA1',
          400: '#4F8072',
          500: '#275E52',
          600: '#123C35',
          700: '#0E2F2A',
          800: '#0B2420',
          900: '#081A17',
          950: '#05110F',
        },
      },
      borderRadius: {
        control: '6px',
        panel: '12px',
        card: '12px',
      },
      boxShadow: {
        overlay: '0 10px 32px rgba(10, 22, 19, 0.16), 0 2px 6px rgba(10, 22, 19, 0.08)',
        drawer: '-8px 0 36px rgba(10, 22, 19, 0.16)',
        menu: '0 8px 24px rgba(10, 22, 19, 0.14), 0 1px 3px rgba(10, 22, 19, 0.08)',
      },
    },
  },
  plugins: [],
}
