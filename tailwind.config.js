/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#E23744',
          dark: '#c12733',
          light: '#fdebeb',
        },
        accent: {
          DEFAULT: '#FFD54F',
          dark: '#fbc02d',
          light: '#fff9c4',
        },
        dark: {
          DEFAULT: '#1c1c1c',
          light: '#2d2d2d',
        }
      },
      fontFamily: {
        sans: ['Poppins', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

