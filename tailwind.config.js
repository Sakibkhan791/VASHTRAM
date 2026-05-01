/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        black: '#0A0A0A',
        'black-light': '#1A1A1A',
        'black-lighter': '#2A2A2A',
        gold: '#D4AF37',
        'gold-light': '#E5C158',
        'gold-dark': '#B8960C',
        'gold-darker': '#8B7355',
        'off-white': '#F5F5F0',
        'cream': '#FAF8F5',
        'charcoal': '#1C1C1C',
        'ivory': '#FFFFF0',
        white: '#FFFFFF',
      },
      fontFamily: {
        sans: ['Merriweather', 'Georgia', 'serif'],
        display: ['Merriweather', 'Georgia', 'serif'],
        body: ['Merriweather', 'Georgia', 'serif'],
      },
      animation: {
        'fade-in': 'fadeIn 1.5s ease-in-out',
        'scale-in': 'scaleIn 1.5s ease-in-out',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'slide-up': 'slideUp 0.8s ease-out',
        'float': 'float 6s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.8)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        glow: {
          '0%': { textShadow: '0 0 10px #D4AF37, 0 0 20px #D4AF37' },
          '100%': { textShadow: '0 0 20px #D4AF37, 0 0 30px #D4AF37, 0 0 40px #E5C158' },
        },
        slideUp: {
          '0%': { transform: 'translateY(30px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        },
      },
    },
  },
  plugins: [],
}
