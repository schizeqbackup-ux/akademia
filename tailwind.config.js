/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        game: ['"Fredoka"', '"Nunito"', 'system-ui', 'sans-serif'],
      },
      colors: {
        plum: {
          950: '#130D1E',
          900: '#1D132E',
          800: '#2B1B45',
          700: '#3D2663',
        },
        candy: {
          pink: '#FF5CA8',
          pinkDark: '#C92B76',
          purple: '#8B5CF6',
          purpleDark: '#6231D4',
          gold: '#FACC15',
          goldDark: '#CA8A04',
          mint: '#34D399',
          mintDark: '#059669',
        },
      },
    },
  },
  plugins: [],
};
