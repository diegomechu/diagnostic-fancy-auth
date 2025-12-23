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
          dark: '#4F345A',
          medium: '#5D4E6D',
        },
        accent: {
          dark: '#8FA998',
          medium: '#9CBFA7',
          light: '#C9F299',
        },
      },
    },
  },
  plugins: [],
}

