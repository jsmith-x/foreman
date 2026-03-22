import type { Config } from "tailwindcss";

export default {
  content: ["./src/renderer/index.html", "./src/renderer/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#08111f",
        night: "#0d1728",
        panel: "#10233b",
        panelSoft: "#163151",
        line: "#274a70",
        mist: "#9fb5cc",
        signal: "#f97316",
        mint: "#7dd3a5",
        alert: "#fda4af"
      },
      fontFamily: {
        sans: ["Space Grotesk", "Avenir Next", "Segoe UI", "sans-serif"],
        mono: ["IBM Plex Mono", "ui-monospace", "monospace"]
      },
      boxShadow: {
        glow: "0 24px 80px rgba(8, 17, 31, 0.35)"
      }
    }
  },
  plugins: []
} satisfies Config;
