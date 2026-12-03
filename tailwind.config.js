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
  50: "#FEF2F2",
  100: "#FEE2E2",
  200: "#FECACA",
  300: "#FCA5A5",
  400: "#F87171",
  500: "#D71920",
  600: "#B01218",
  700: "#991B1B",
  800: "#7F1D1D",
  900: "#651015",
  950: "#450A0A",
};
const ink = {
  50: "#F7F8FA",
  100: "#F1F5F9",
  200: "#E5E7EB",
  300: "#CBD5E1",
  400: "#64748B",
  500: "#475569",
  600: "#334155",
  700: "#1E293B",
  800: "#0F172A",
  900: "#0F172A",
  950: "#020617",
};

module.exports = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand,
        ink,
        slate: ink,
        navy: { DEFAULT: "#0F172A", 800: "#0F172A", 700: "#1E293B" },
        nama: { teal: "#D71920", red: "#D71920", emerald: "#059669", amber: "#D97706", crimson: "#D71920", ink: "#0F172A" },
      },
      fontFamily: {
        sans: ["Inter", "IBM Plex Sans Arabic", "system-ui", "-apple-system", "Segoe UI", "Arial", "sans-serif"],
        arabic: ["IBM Plex Sans Arabic", "Inter", "Tahoma", "sans-serif"],
        mono: ["JetBrains Mono", "IBM Plex Mono", "ui-monospace", "Cascadia Code", "Consolas", "monospace"],
      },
      borderRadius: {
        xl: "0.5rem",
        "2xl": "0.5rem",
      },
      boxShadow: {
        xs: "0 1px 2px 0 rgba(15, 23, 42, 0.03)",
        card: "none",
        lift: "0 1px 2px rgba(15, 23, 42, 0.04)",
        pop: "0 4px 16px rgba(15, 23, 42, 0.08)",
        brand: "0 1px 2px rgba(215, 25, 32, 0.25)",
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
