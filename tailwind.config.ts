import type { Config } from 'tailwindcss'

/**
 * GeoVest Design Tokens
 * ─────────────────────
 * Core brand + surface colors live as CSS variables in app/globals.css
 * (RGB channels, so Tailwind opacity modifiers like gold/25 keep working).
 * The gray / red / emerald / orange ramps are redefined below as warm,
 * dark-terminal-tuned values — every existing utility class in the app
 * (text-gray-400, bg-red-500/10, …) picks them up automatically.
 */

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // ── Brand gold (champagne / brass — desaturated reads premium) ──
        gold: 'rgb(var(--gold-rgb) / <alpha-value>)',
        'gold-light': 'rgb(var(--gold-light-rgb) / <alpha-value>)',
        'gold-dark': 'rgb(var(--gold-dark-rgb) / <alpha-value>)',

        // ── Layered warm-black surfaces (depth without shadows) ──
        'dark-bg': 'rgb(var(--bg-rgb) / <alpha-value>)',
        'dark-card': 'rgb(var(--card-rgb) / <alpha-value>)',
        'dark-elevated': 'rgb(var(--elevated-rgb) / <alpha-value>)',
        'dark-border': 'rgb(var(--border-rgb) / <alpha-value>)',

        // ── Warm off-white: pure #FFF looks harsh/blue on warm blacks ──
        white: '#F4F1EA',

        // ── Warm neutral ramp (replaces Tailwind's blue-leaning grays) ──
        gray: {
          50: '#FAF9F6',
          100: '#F1EFE9',
          200: '#E0DCD2',
          300: '#C8C3B8',
          400: '#A6A095',
          500: '#8A8478',
          600: '#6E695F',
          700: '#57534A',
          800: '#3D3A33',
          900: '#2A2722',
          950: '#1A1814',
        },

        // ── Bear / risk red, tuned for dark surfaces (no neon vibration) ──
        red: {
          50: '#FEF2F3',
          100: '#FDE3E6',
          200: '#FAC6CD',
          300: '#F795A2',
          400: '#F6465D',
          500: '#E3344B',
          600: '#C42A3F',
          700: '#A02233',
          800: '#7C1C29',
          900: '#5C1620',
          950: '#380C13',
        },

        // ── Bull / tailwind green, terminal family ──
        emerald: {
          50: '#EFFAF5',
          100: '#D8F3E7',
          200: '#B0E6CF',
          300: '#75D6AC',
          400: '#2EBD85',
          500: '#1FA873',
          600: '#178A5F',
          700: '#126E4D',
          800: '#0F563D',
          900: '#0B4230',
          950: '#06281D',
        },

        // ── Amber-leaning orange for "High" severity (warm, not traffic-cone) ──
        orange: {
          50: '#FDF6EE',
          100: '#FAEAD6',
          200: '#F4D3AB',
          300: '#EFBC7F',
          400: '#ECA45A',
          500: '#DE8731',
          600: '#C06C22',
          700: '#9A551C',
          800: '#744017',
          900: '#553013',
          950: '#331B0A',
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'sans-serif'],
        serif: ['var(--font-playfair)', 'serif'],
        mono: ['var(--font-mono)', 'monospace'],
      },
      boxShadow: {
        // Gold glows — on near-black, borders + glow do the depth work
        // that drop shadows do on light UIs (black shadows are invisible here).
        'glow-gold': '0 0 24px rgb(var(--gold-rgb) / 0.10)',
        'glow-gold-md': '0 0 32px rgb(var(--gold-rgb) / 0.18)',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        marquee: 'marquee 35s linear infinite',
        'fade-up': 'fade-up 0.6s ease forwards',
      },
    },
  },
  plugins: [],
}

export default config
