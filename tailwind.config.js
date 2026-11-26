/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./*.html",
    "./assets/js/**/*.js",
    "./assets/data/**/*.json"
  ],
  theme: {
    extend: {
      colors: {
        tiu: {
          navy: '#0A2540',
          darkNavy: '#061626',
          blue: '#0052CC',
          lightBlue: '#EBF3FF',
          accent: '#F59E0B',
          amberDark: '#D97706',
          slate: '#1E293B',
          grayBg: '#F8FAFC',
          border: '#E2E8F0'
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        heading: ['Plus Jakarta Sans', 'Montserrat', 'sans-serif']
      },
      animation: {
        'marquee': 'marquee 25s linear infinite',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        }
      }
    },
  },
  plugins: [],
}
