/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ["var(--font-thai)", "system-ui", "sans-serif"] },
      colors: { ink: "#14213d", paper: "#f6f7f9" },
    },
  },
  plugins: [],
};
