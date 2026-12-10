import type { Config } from "tailwindcss";

// ─── Maroon Design System ────────────────────────────────────────────────────
//
//  MAROON     — primary accent
//  BURGUNDY   — dark page and card surfaces
//  ROSE       — lighter accent and muted text
//
// Quick reference:
//   Page bg        #1A0710   deep burgundy
//   Card bg        #2D0C19   dark maroon
//   Border         #4B1A2F   burgundy
//   Muted text     #C59BA8   muted rose
//   Body text      #EAD9DF   light rose
//   Heading        #FFF6F8   near white
//   Accent         #B9653F   burnt terracotta
//   Accent light   #D28A66   warm terracotta
//   Dark surface   #10040A   deepest burgundy

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./types/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        parchment: {
          50:  "#FFF6F8",
          100: "#EAD9DF",
          200: "#85465B",
          300: "#64263E",
          400: "#4B1A2F",
          500: "#2D0C19",
        },
        espresso: {
          50:  "#FFF6F8",
          100: "#EAD9DF",
          200: "#C59BA8",
          300: "#85465B",
          400: "#64263E",
          500: "#4B1A2F",
          600: "#2D0C19",
          700: "#1A0710",
          800: "#10040A",
        },
        rose: {
          100: "#F8E1E7",
          200: "#F1C0CC",
          300: "#E8A6B8",
          400: "#D15A7B",
          500: "#B9653F",
          600: "#761634",
        },
        gold: {
          300: "#E8A6B8",
          400: "#D15A7B",
          500: "#B9653F",
          600: "#8F472C",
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
