/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'radar-red': '#ef4444',
        'radar-green': '#22c55e',
        'radar-blue': '#3b82f6',
      },
    },
  },
  plugins: [],
}
