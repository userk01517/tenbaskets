import type { Config } from "tailwindcss";

// ─── Espresso Café Design System ─────────────────────────────────────────────
//
//  PARCHMENT  — warm paper backgrounds
//  ESPRESSO   — deep rich browns, headings, dark surfaces
//  ROSE DUST  — warm pink-terracotta accent
//  CREAM TAN  — mid warm neutrals, borders, muted text
//
// Quick reference:
//   Page bg        #F5ECD7   parchment
//   Card bg        #FDF6EC   cream
//   Border soft    #E8D5B7   tan light
//   Border mid     #D4B896   tan mid
//   Muted text     #8B6F5E   warm brown muted
//   Body text      #4A3728   espresso body
//   Heading        #2C1810   espresso dark
//   Accent         #C4846A   dusty rose / terracotta
//   Accent light   #E8C4A8   blush
//   Gold           #C49A4A   warm gold
//   Dark surface   #1A0F08   near-black espresso (navbar/footer)

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        parchment: {
          50:  "#FDF8F0",
          100: "#F5ECD7",
          200: "#EDD9BA",
          300: "#E0C49A",
          400: "#D4B07A",
          500: "#C49A5A",
        },
        espresso: {
          50:  "#F2EBE5",
          100: "#D9C4B8",
          200: "#B89880",
          300: "#8B6F5E",
          400: "#6B4F3E",
          500: "#4A3728",
          600: "#2C1810",
          700: "#1A0F08",
          800: "#120A05",
        },
        rose: {
          100: "#F5DDD4",
          200: "#E8C4A8",
          300: "#D4A07A",
          400: "#C4846A",
          500: "#A86848",
          600: "#8C5038",
        },
        gold: {
          300: "#E8C87A",
          400: "#D4A84A",
          500: "#C49A4A",
          600: "#A87830",
        },
        background: "var(--background)",
        foreground: "var(--foreground)",
      },
      fontFamily: {
        display: ["var(--font-display)", "'Playfair Display'", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};
export default config;
