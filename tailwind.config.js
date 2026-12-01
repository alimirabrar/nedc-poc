/** @type {import('tailwindcss').Config} */
/*
 * Nama design system tokens
 * ------------------------------------------------------------------
 * Derived from the Nama logo:
 *   - Brand Red   #EF3843  (logo mark & "POWER & WATER PROCUREMENT")
 *   - Ink Charcoal #2C2D2A (wordmark "nama" / Arabic logotype)
 * The neutral ramp ("slate" is re-pointed to a warm charcoal grey so every
 * existing surface, border and text colour inherits the brand neutrals).
 * Semantic colours (emerald = success, amber = warning, rose = danger) are
 * kept but tuned so they never compete with the brand red.
 */
const brand = {
  50: "#FFF3F4",
  100: "#FFE4E6",
  200: "#FECCD0",
  300: "#FCA4AB",
  400: "#F66D78",
  500: "#EF3843",
  600: "#DB1F2C",
  700: "#B81522",
  800: "#981621",
  900: "#7E1822",
  950: "#46070C",
};
const ink = {
  50: "#F8F8F6",
  100: "#F1F1EE",
  200: "#E5E5E1",
  300: "#D0D0CB",
  400: "#8F8F89",
  500: "#6F6F69",
  600: "#555551",
  700: "#40403C",
  800: "#2C2D2A",
  900: "#1E1F1C",
  950: "#131412",
};

module.exports = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand,
        ink,
        slate: ink,
        navy: { DEFAULT: "#2C2D2A", 800: "#1E1F1C", 700: "#40403C" },
        nama: { teal: "#EF3843", red: "#EF3843", emerald: "#0E9F6E", amber: "#D97706", crimson: "#EF3843", ink: "#2C2D2A" },
      },
      fontFamily: {
        sans: ["Inter", "IBM Plex Sans Arabic", "system-ui", "-apple-system", "Segoe UI", "Arial", "sans-serif"],
        arabic: ["IBM Plex Sans Arabic", "Inter", "Tahoma", "sans-serif"],
        mono: ["JetBrains Mono", "ui-monospace", "Cascadia Code", "Consolas", "monospace"],
      },
      borderRadius: {
        xl: "0.875rem",
        "2xl": "1.125rem",
      },
      boxShadow: {
        xs: "0 1px 2px 0 rgba(30,31,28,0.05)",
        card: "0 1px 2px rgba(30,31,28,0.04), 0 1px 3px rgba(30,31,28,0.06)",
        lift: "0 4px 6px -2px rgba(30,31,28,0.05), 0 12px 24px -6px rgba(30,31,28,0.10)",
        pop: "0 10px 15px -3px rgba(30,31,28,0.08), 0 24px 48px -12px rgba(30,31,28,0.22)",
        brand: "0 6px 16px -6px rgba(239,56,67,0.55)",
      },
      keyframes: {
        pulseRing: {
          "0%": { boxShadow: "0 0 0 0 rgba(239,56,67,0.55)" },
          "100%": { boxShadow: "0 0 0 10px rgba(239,56,67,0)" },
        },
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        scaleIn: {
          "0%": { opacity: "0", transform: "translateY(8px) scale(.98)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        fadeIn: { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
      },
      animation: {
        pulseRing: "pulseRing 1.2s ease-out infinite",
        fadeUp: "fadeUp .35s ease-out both",
        scaleIn: "scaleIn .22s cubic-bezier(.2,.8,.2,1) both",
        fadeIn: "fadeIn .2s ease-out both",
      },
    },
  },
  plugins: [],
};
