/** @type {import('tailwindcss').Config} */

// Brand Orange (#FF8A00 is 500; use 600/700 for white-text buttons to ensure readable contrast)
const brand = {
  50: '#FFF7EB',
  100: '#FFEBCC',
  200: '#FFD699',
  300: '#FFBD61',
  400: '#FFA329',
  500: '#FF8A00',
  600: '#DB7600',
  700: '#B26000',
  800: '#8A4B00',
  900: '#663700',
  950: '#3D2100',
};

// Deep Navy (#071B3A is 900) for headers, dark surfaces, and high-contrast text
const navy = {
  50: '#F0F4FA',
  100: '#DCE5F2',
  200: '#B9CBE5',
  300: '#8CA8D4',
  400: '#5C82BE',
  500: '#3860A3',
  600: '#264782',
  700: '#193363',
  800: '#0F244A',
  900: '#071B3A',
  950: '#040F21',
};

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand,
        primary: brand,
        navy: {
          DEFAULT: '#071B3A',
          ...navy,
        },
        // Explicit semantic tokens so seat states & alerts stay distinct from brand orange
        status: {
          available: '#15803D',   // green-700 (open seats, confirmed/paid)
          locked: '#CA8A04',      // yellow-600 (5-min temporary lock, distinct from brand orange)
          booked: '#DC2626',      // red-600 (sold/unavailable, failed/cancelled)
          info: '#0284C7',        // sky-600 (informational notices)
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};