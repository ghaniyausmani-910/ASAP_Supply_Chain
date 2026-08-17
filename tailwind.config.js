const asap = require("./design-system/tailwind.preset.js");

/** @type {import('tailwindcss').Config} */
module.exports = {
  presets: [asap],
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./lib/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      maxWidth: {
        "container-text": "54rem",
      },
    },
  },
  plugins: [],
};
