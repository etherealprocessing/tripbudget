import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./content/**/*.{md,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Minimal Tropical design system — surfaces are theme-driven CSS vars
        // (see globals.css :root / .dark) so light/dark flips globally.
        sand: "rgb(var(--bg) / <alpha-value>)", // page background
        ink: "rgb(var(--text) / <alpha-value>)", // primary text
        muted: "rgb(var(--muted) / <alpha-value>)", // muted text
        card: "rgb(var(--card) / <alpha-value>)", // card / input surface
        line: "rgb(var(--line) / <alpha-value>)", // borders
        brand: "rgb(var(--brand) / <alpha-value>)", // heading / link accent
        jungle: {
          DEFAULT: "#1B4D3E", // deep jungle green (fixed brand surface)
          50: "#EAF1EE", // fixed: used as light text on bg-jungle (footer/hero)
          100: "#CFE0D9",
          600: "#1B4D3E",
          700: "#163E32",
          800: "#102C24",
        },
        sun: {
          DEFAULT: "#E8C547", // warm gold / sun (accent)
          dark: "#C9A82F",
        },
      },
      fontFamily: {
        display: ["var(--font-playfair)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains)", "ui-monospace", "monospace"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(26,26,26,0.04), 0 8px 24px -12px rgba(27,77,62,0.12)",
        "card-hover":
          "0 2px 4px rgba(26,26,26,0.05), 0 16px 40px -16px rgba(27,77,62,0.22)",
      },
      borderRadius: {
        xl: "0.875rem",
        "2xl": "1.25rem",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.4s ease-out both",
      },
    },
  },
  plugins: [],
};
export default config;
