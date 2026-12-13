/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Noto Sans Thai"', 'Roboto', 'sans-serif'],
        mono: ['Roboto', 'monospace'],
      },
      colors: {
        dmh: {
          navy: '#102631',
          'navy-light': '#193847',
          green: '#08752b',
          'green-bright': '#16a63a',
          orange: '#ff730f',
          bg: '#cfd9df',
          border: '#e0e7eb',
          'risk-high': '#c91c1c',
          'risk-med': '#e27822',
          'risk-low': '#12ad49',
          'risk-none': '#64748b',
        },
      },
    },
  },
  plugins: [],
}

