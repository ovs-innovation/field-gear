import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/layouts/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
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
        heading: ["var(--font-heading)", "Arial", "sans-serif"],
        sans: ["var(--font-sans)", "Calibri", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
