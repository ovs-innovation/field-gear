import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/sections/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        fg: {
          black: "#0B0B0C",
          orange: "#FF4B1F",
          "orange-hover": "#EA451C",
          navy: "#0B1F3A",
          grey: "#F2F2F0",
          white: "#FFFFFF",
          slate: "#4A4F57",
          border: "#E2E2DE",
        },
      },
      fontFamily: {
        heading: ['"Barlow Condensed"', '"Arial Black"', "Arial", "sans-serif"],
        sans: ['"Plus Jakarta Sans"', '"Segoe UI"', "system-ui", "sans-serif"],
      },
      maxWidth: {
        container: "1280px",
        prose: "65ch",
      },
      spacing: {
        section: "88px",
      },
      borderRadius: {
        editorial: "28px",
        feature: "24px",
        category: "24px",
        product: "18px",
        panel: "12px",
      },
      aspectRatio: {
        category: "23 / 25",
      },
    },
  },
  plugins: [],
};

export default config;
