/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'soc-dark': '#0f172a',
        'soc-darker': '#020617',
        'soc-blue': '#3b82f6',
        'soc-red': '#ef4444',
        'soc-yellow': '#f59e0b',
        'soc-green': '#10b981',
      },
    },
  },
  plugins: [],
}