/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // VSK Brand Palette
        primary: {
          50:  '#eff8ff',
          100: '#dbeffe',
          200: '#bfe3fd',
          300: '#93d0fc',
          400: '#60b4f8',
          500: '#3b97f3',
          600: '#2D7FCC',  // Brand primary
          700: '#1d64a8',
          800: '#1d5389',
          900: '#1e4571',
          950: '#172c4a',
        },
        teal: {
          50:  '#effefb',
          100: '#c7fef4',
          200: '#90fcea',
          300: '#51f5db',
          400: '#1de4c8',
          500: '#04c9af',
          600: '#0A9396',  // Brand teal
          700: '#077277',
          800: '#0a5b5f',
          900: '#0d4a4e',
          950: '#022c30',
        },
        brand: {
          blue: '#2D7FCC',
          teal: '#0A9396',
          dark: '#0D1B2A',
          surface: '#F8FAFC',
          'surface-dark': '#111827',
        },
        // Status colors
        status: {
          draft:    '#94a3b8',
          pending:  '#f59e0b',
          active:   '#10b981',
          rejected: '#ef4444',
          cancelled:'#6b7280',
        },
      },
      fontFamily: {
        sans:    ['Inter', 'system-ui', 'sans-serif'],
        display: ['Outfit', 'Inter', 'sans-serif'],
        mono:    ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      backgroundImage: {
        'hero-gradient': 'linear-gradient(135deg, #0D1B2A 0%, #1a3a5c 40%, #0A9396 100%)',
        'card-gradient': 'linear-gradient(135deg, rgba(45,127,204,0.05) 0%, rgba(10,147,150,0.05) 100%)',
        'glass': 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)',
        'shimmer': 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.4) 50%, transparent 100%)',
      },
      boxShadow: {
        'card':     '0 4px 24px rgba(0,0,0,0.06), 0 1px 4px rgba(0,0,0,0.04)',
        'card-hover':'0 8px 40px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.06)',
        'blue':     '0 8px 32px rgba(45,127,204,0.25)',
        'teal':     '0 8px 32px rgba(10,147,150,0.25)',
        'glass':    '0 8px 32px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.1)',
        'glow-blue':'0 0 24px rgba(45,127,204,0.4)',
        'glow-teal':'0 0 24px rgba(10,147,150,0.4)',
        'inner-glow':'inset 0 1px 0 rgba(255,255,255,0.1)',
        'lifted':   '0 20px 60px rgba(0,0,0,0.15)',
        'card-hover':'0 8px 40px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.06)',
      },
      borderRadius: {
        'xl':  '0.75rem',
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      animation: {
        'fade-in':      'fadeIn 0.5s ease-out',
        'fade-up':      'fadeUp 0.6s ease-out',
        'slide-in-right':'slideInRight 0.4s ease-out',
        'slide-in-left': 'slideInLeft 0.4s ease-out',
        'scale-in':     'scaleIn 0.3s ease-out',
        'shimmer':      'shimmer 2s infinite',
        'float':        'float 3s ease-in-out infinite',
        'pulse-slow':   'pulse 3s ease-in-out infinite',
        'spin-slow':    'spin 8s linear infinite',
        'bounce-gentle':'bounceGentle 2s ease-in-out infinite',
        'glow':         'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        fadeIn: {
          '0%':   { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeUp: {
          '0%':   { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideInRight: {
          '0%':   { opacity: '0', transform: 'translateX(20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        slideInLeft: {
          '0%':   { opacity: '0', transform: 'translateX(-20px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        scaleIn: {
          '0%':   { opacity: '0', transform: 'scale(0.9)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
        shimmer: {
          '0%':   { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%':      { transform: 'translateY(-10px)' },
        },
        bounceGentle: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%':      { transform: 'translateY(-5px)' },
        },
        glow: {
          '0%':   { boxShadow: '0 0 20px rgba(45,127,204,0.3)' },
          '100%': { boxShadow: '0 0 40px rgba(10,147,150,0.5)' },
        },
      },
      transitionTimingFunction: {
        'spring': 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
        'smooth': 'cubic-bezier(0.4, 0, 0.2, 1)',
      },
      backdropBlur: {
        xs: '2px',
      },
      screens: {
        'xs': '375px',
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
  ],
};
