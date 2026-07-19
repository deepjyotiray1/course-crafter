import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: { sans: ["Google Sans", "Google Sans Text", "Product Sans", "Arial", "sans-serif"] },
      boxShadow: { glow: "0 0 50px rgba(74, 222, 128, .12)" },
    },
  },
  plugins: [],
};

export default config;
