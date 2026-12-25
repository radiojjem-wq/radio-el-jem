import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "Inter", "system-ui", "-apple-system", "sans-serif"],
        display: ['"Space Grotesk"', '"Plus Jakarta Sans"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        studio: {
          950: "#090B10",
          900: "#0E1118",
          850: "#131722",
          800: "#191E2D",
          700: "#252C40",
        },
        onair: {
          red: "#EF4444",
          amber: "#F59E0B",
          coral: "#F97316",
          emerald: "#10B981",
        },
      },
      keyframes: {
        equalizer: {
          "0%, 100%": { transform: "scaleY(0.25)" },
          "50%": { transform: "scaleY(1)" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: "0.45", transform: "scale(1.25)" },
        },
        spinSlow: {
          from: { transform: "rotate(0deg)" },
          to: { transform: "rotate(360deg)" },
        },
      },
      animation: {
        equalizer: "equalizer 0.9s ease-in-out infinite",
        pulseSoft: "pulseSoft 2s ease-in-out infinite",
        spinSlow: "spinSlow 16s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
