/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        danger: {
          1: '#78C244',
          2: '#F4E02B',
          3: '#F07F2D',
          4: '#E03020',
          5: '#1A1A1A',
        }
      }
    },
  },
  plugins: [],
}
