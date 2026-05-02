import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        editor: {
          bg: "hsl(220 18% 9%)",
          panel: "hsl(220 16% 12%)",
          panel2: "hsl(220 14% 16%)",
          border: "hsl(220 12% 22%)",
          ink: "hsl(220 16% 90%)",
          muted: "hsl(220 12% 60%)",
          accent: "hsl(24 95% 58%)",
          ok: "hsl(150 60% 48%)",
          warn: "hsl(40 95% 58%)",
        },
      },
    },
  },
  plugins: [],
};

export default config;
