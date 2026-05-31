/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        surface: '#111118',
        card: '#1a1a24',
        accent: '#7c3aed',
        accentLight: '#a78bfa',
        done: '#22c55e',
      },
    },
  },
  plugins: [],
}
