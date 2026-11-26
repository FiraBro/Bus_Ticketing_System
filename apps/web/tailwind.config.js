/** @type {import('tailwindcss').Config} */

// Brand orange (#FF8A00 is shade 500)
const brand = {
  50: '#FFF7EB', 100: '#FFEBCC', 200: '#FFD699', 300: '#FFBD61',
  400: '#FFA329', 500: '#FF8A00', 600: '#DB7600', 700: '#B26000',
  800: '#8A4B00', 900: '#663700', 950: '#3D2100',
};

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: '#071B3A',
        brand,
        // existing primary-* classes now use the brand orange too
        primary: brand,
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
};