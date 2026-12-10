/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      // Charcoal and coral, taken from the reference.
      colors: {
        night: "#313035",
        raise: "#3A393F",
        line: "#57545C",
        paper: "#F4EEEB",
        muted: "#B8B1B2",
        coral: "#EF5546",
        "coral-lit": "#FF7466",
        amber: "#F2B25C",
        deep: "#232227",
      },
      fontFamily: {
        display: ['"Quicksand Variable"', "sans-serif"],
        sans: ['"Figtree Variable"', "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
