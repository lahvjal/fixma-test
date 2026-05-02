import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Demo brand palette — kept tiny so the plan's
        // "edit `--primary`" workflow has something to bite on.
        primary: "hsl(var(--primary) / <alpha-value>)",
        ink: "hsl(var(--ink) / <alpha-value>)",
        canvas: "hsl(var(--canvas) / <alpha-value>)",
      },
    },
  },
  plugins: [],
};

export default config;
