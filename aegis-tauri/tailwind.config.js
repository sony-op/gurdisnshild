/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        aegis: {
          teal: "#00c9a7",
          dark: "#0d1117",
          darker: "#161b22",
          card: "#21262d",
          border: "#30363d",
        },
      },
    },
  },
  plugins: [],
};
