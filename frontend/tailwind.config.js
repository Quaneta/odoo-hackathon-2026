/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          navy: '#0F2C59',
          teal: '#00A896',
          orange: '#F86F03',
          sand: '#F7F1E5',
          dark: '#1A1A1A',
        }
      }
    },
  },
  plugins: [],
}
