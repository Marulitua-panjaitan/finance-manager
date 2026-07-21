import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#0E1116",
          900: "#0B0E12",
          800: "#0E1116",
          700: "#141922",
        },
        surface: {
          DEFAULT: "#161B22",
          hover: "#1C222B",
          border: "#262D38",
        },
        paper: "#F4F1E8",
        brass: {
          DEFAULT: "#C08A3E",
          light: "#D9A85E",
          dark: "#9C6D2C",
        },
        signal: {
          green: "#4E9A6B",
          greenSoft: "#294A38",
          red: "#B5533C",
          redSoft: "#4A2E27",
        },
        line: "#2A313C",
        ink50: "#8993A3",
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      backgroundImage: {
        blueprint:
          "linear-gradient(rgba(192,138,62,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(192,138,62,0.06) 1px, transparent 1px)",
      },
      backgroundSize: {
        grid: "28px 28px",
      },
      borderRadius: {
        card: "10px",
      },
      boxShadow: {
        panel: "0 1px 0 0 rgba(255,255,255,0.03) inset, 0 8px 24px -8px rgba(0,0,0,0.5)",
      },
    },
  },
  plugins: [],
};
export default config;
