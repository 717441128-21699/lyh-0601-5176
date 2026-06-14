/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        primary: {
          50: '#e8f0f8',
          100: '#c5d6eb',
          200: '#9eb9da',
          300: '#779cc9',
          400: '#5a86bc',
          500: '#3d70af',
          600: '#3768a7',
          700: '#2f5d9c',
          800: '#275392',
          900: '#1a4280',
          950: '#0F3460',
        },
        accent: {
          red: '#E74C3C',
          green: '#27AE60',
          orange: '#F39C12',
          blue: '#3498DB',
        },
        neutral: {
          dark: '#2C3E50',
          mid: '#7F8C8D',
          light: '#ECF0F1',
        },
      },
      fontFamily: {
        sans: ['"Noto Sans SC"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 2px 12px rgba(0, 0, 0, 0.08)',
        'card-hover': '0 8px 24px rgba(0, 0, 0, 0.12)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
