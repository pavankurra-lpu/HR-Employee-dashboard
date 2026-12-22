/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['"Sora"', 'system-ui', 'sans-serif'],
        sans: ['"Manrope"', 'system-ui', 'sans-serif'],
      },
      colors: {
        plum: {
          DEFAULT: '#1C1224',
          deep: '#110B17',
          soft: '#2A1B36',
          line: 'rgba(255, 255, 255, 0.09)',
        },
        porcelain: 'var(--bg-canvas)',
        canvas: 'var(--bg-canvas)',
        surface: {
          DEFAULT: 'var(--bg-surface)',
          muted: 'var(--bg-surface-muted)',
          elevated: 'var(--bg-surface-elevated)',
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
        apricot: {
          DEFAULT: '#FF9A62',
          hover: '#F2864B',
          soft: 'var(--apricot-soft)',
          ink: 'var(--apricot-ink)',
        },
        orchid: {
          DEFAULT: '#B65FCF',
          hover: '#A04AB8',
          soft: 'var(--orchid-soft)',
          ink: 'var(--orchid-ink)',
        },
        mint: {
          DEFAULT: '#35B58A',
          hover: '#299B75',
          soft: 'var(--mint-soft)',
          ink: 'var(--mint-ink)',
        },
        urgent: {
          DEFAULT: '#D9424E',
          hover: '#BE323D',
          soft: 'var(--urgent-soft)',
          ink: 'var(--urgent-ink)',
        },
        // Remap legacy aliases to plum/orchid so untouched pages inherit the new palette until redesigned
        brand: {
          50: '#F6EFF9',
          100: '#EAD8F2',
          200: '#D8B2E7',
          300: '#C78BD9',
          400: '#B65FCF',
          500: '#9B48B3',
          600: '#76318C',
          700: '#532265',
          800: '#311740',
          900: '#1C1224',
          950: '#110B17',
        },
        evergreen: {
          DEFAULT: '#1C1224',
          hover: '#2B1B38',
          soft: 'var(--orchid-soft)',
          fixed: '#1C1224',
          deep: '#110B17',
        },
        marigold: {
          DEFAULT: '#FF9A62',
          hover: '#F2864B',
          soft: 'var(--apricot-soft)',
          ink: 'var(--apricot-ink)',
        },
        coral: {
          DEFAULT: '#D9424E',
          hover: '#BE323D',
          soft: 'var(--urgent-soft)',
          ink: 'var(--urgent-ink)',
        },
        moss: {
          DEFAULT: '#35B58A',
          soft: 'var(--mint-soft)',
          ink: 'var(--mint-ink)',
        },
      },
      borderRadius: {
        control: '10px',
        panel: '18px',
        card: '18px',
      },
      boxShadow: {
        panel: 'var(--shadow-panel)',
        glass: 'var(--shadow-glass)',
        apricot: '0 10px 28px rgba(255, 154, 98, 0.28)',
        orchid: '0 10px 28px rgba(182, 95, 207, 0.24)',
        drawer: '-12px 0 44px rgba(17, 11, 23, 0.28)',
      },
    },
  },
  plugins: [],
}
