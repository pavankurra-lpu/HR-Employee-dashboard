/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['"Manrope"', 'system-ui', '-apple-system', 'sans-serif'],
        sans: ['"Manrope"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        navy: {
          DEFAULT: '#0F1B2D',
          soft: '#182840',
          muted: '#243652',
        },
        warmwhite: '#FAF9F7',
        cobalt: {
          DEFAULT: '#2457D6',
          hover: '#1C46B3',
          soft: '#EEF2FC',
        },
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
          DEFAULT: '#2457D6',
          hover: '#1C46B3',
          soft: 'var(--accent-soft)',
          text: 'var(--accent-text)',
        },
        // Keep existing tokens harmoniously mapped while we await approval for remaining pages
        brand: {
          50: 'var(--accent-soft)',
          100: 'var(--accent-soft)',
          200: 'var(--border-strong)',
          300: 'var(--accent-text)',
          400: '#2457D6',
          500: '#2457D6',
          600: '#2457D6',
          700: '#1C46B3',
          800: '#0F1B2D',
          900: '#0F1B2D',
          950: '#0F1B2D',
        },
        mint: { DEFAULT: '#15803D', soft: 'var(--success-soft)', ink: 'var(--success-text)' },
        moss: { DEFAULT: '#15803D', soft: 'var(--success-soft)', ink: 'var(--success-text)' },
        success: { soft: 'var(--success-soft)', text: 'var(--success-text)' },
        warning: { soft: 'var(--warning-soft)', text: 'var(--warning-text)' },
        danger: { soft: 'var(--danger-soft)', text: 'var(--danger-text)' },
        urgent: { DEFAULT: '#C02935', hover: '#A11F2A', soft: 'var(--danger-soft)', ink: 'var(--danger-text)' },
        coral: { DEFAULT: '#C02935', hover: '#A11F2A', soft: 'var(--danger-soft)', ink: 'var(--danger-text)' },
        marigold: { DEFAULT: '#9A6008', hover: '#7D4D06', soft: 'var(--warning-soft)', ink: 'var(--warning-text)' },
      },
      borderRadius: {
        control: '8px',
        panel: '10px',
        card: '10px',
      },
      boxShadow: {
        overlay: '0 12px 32px rgba(15, 27, 45, 0.14), 0 2px 8px rgba(15, 27, 45, 0.06)',
        menu: '0 8px 20px rgba(15, 27, 45, 0.12), 0 2px 4px rgba(15, 27, 45, 0.05)',
      },
    },
  },
  plugins: [],
}
