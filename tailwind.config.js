/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        rush: {
          black: '#050505',
          dark: '#0a0a0a',
          card: '#111111',
          red: '#dc2626',
          lightRed: '#ef4444',
          gray: '#262626',
          text: '#e5e5e5'
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.4s ease-out forwards',
        'slide-in-right': 'slideInRight 0.3s ease-out forwards',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(15px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        slideInRight: {
          '0%': { transform: 'translateX(20px)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        }
      },
      boxShadow: {
        'glow-red': '0 0 20px rgba(220, 38, 38, 0.15)',
        'glow-red-strong': '0 0 25px rgba(220, 38, 38, 0.4)',
        'glow-sm': '0 0 10px rgba(255, 255, 255, 0.05)',
        'inner-light': 'inset 0 1px 0 0 rgba(255, 255, 255, 0.05)',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'glass': 'linear-gradient(180deg, rgba(255,255,255,0.03) 0%, rgba(255,255,255,0.01) 100%)',
        'rush-gradient': 'linear-gradient(135deg, #0a0a0a 0%, #171717 100%)',
        'red-gradient': 'linear-gradient(135deg, #dc2626 0%, #991b1b 100%)',
      }
    }
  },
  plugins: [],
}