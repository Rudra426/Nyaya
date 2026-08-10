/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        fast: '#16a34a',
        regular: '#ca8a04',
        complex: '#dc2626',
      },
    },
  },
  plugins: [],
}
