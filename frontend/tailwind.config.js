/** @type {import('tailwindcss').Config} */
export default {
  corePlugins: {
    preflight: false,
  },
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Playfair Display"', '"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', '-apple-system', 'sans-serif'],
      },
      colors: {
        canvas: 'var(--canvas)',
        'canvas-soft': 'var(--canvas-soft)',
        'canvas-muted': 'var(--canvas-muted)',
        'canvas-carrara': '#FAF9F6',
        field: 'var(--field)',
        ink: 'var(--ink)',
        'ink-soft': 'var(--ink-soft)',
        obsidian: '#141416',
        hairline: 'var(--hairline)',
        'hairline-soft': 'var(--hairline-soft)',
        accent: 'var(--accent)',
        'accent-rose': 'var(--accent-rose)',
        'accent-gold': 'var(--accent-gold)',
        champagne: '#D4AF37',
        'champagne-light': '#F4EBD9',
        cashmere: '#D98880',
        blush: '#FCE8EC',
        'blush-soft': '#FCE8EC',
        'blush-border': '#F6D8DF',
        cream: '#EFE4D6',
        'editorial-cream': '#EFE4D6',
        'hot-deal': '#F7D560',
        'rose-quartz': '#E56B85',
      },
      borderRadius: {
        'lg': 'var(--radius-lg)',
        'md': 'var(--radius-md)',
        'sm': 'var(--radius-sm)',
        'xs': 'var(--radius-xs)',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.95)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        'shimmer': {
          '100%': { transform: 'translateX(100%)' },
        },
        'pulse-subtle': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.6' },
        },
        'border-beam': {
          '100%': {
            'offset-distance': '100%',
          },
        },
        'marquee': {
          from: { transform: 'translateX(0)' },
          to: { transform: 'translateX(calc(-100% - var(--gap, 1.5rem)))' },
        },
        'marquee-vertical': {
          from: { transform: 'translateY(0)' },
          to: { transform: 'translateY(calc(-100% - var(--gap, 1.5rem)))' },
        },
        'shiny-text': {
          '0%, 90%, 100%': {
            'background-position': 'calc(-100% - var(--shiny-width, 100px)) 0',
          },
          '30%, 60%': {
            'background-position': 'calc(100% + var(--shiny-width, 100px)) 0',
          },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        'scale-in': 'scale-in 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        'shimmer': 'shimmer 2s infinite',
        'pulse-subtle': 'pulse-subtle 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'border-beam': 'border-beam calc(var(--duration)*1s) infinite linear',
        'marquee': 'marquee var(--duration, 35s) linear infinite',
        'marquee-vertical': 'marquee-vertical var(--duration, 35s) linear infinite',
        'shiny-text': 'shiny-text 6s infinite',
      }
    },
  },
  plugins: [],
}
