/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Brand
        primary: {
          DEFAULT: "#6C63FF",
          50:  "#F0EFFF",
          100: "#E1DFFF",
          200: "#C3BFFF",
          300: "#A49FFF",
          400: "#867FFF",
          500: "#6C63FF",
          600: "#4E44FF",
          700: "#3029E0",
          800: "#1E199B",
          900: "#0D0C57",
        },
        accent: {
          DEFAULT: "#FF6584",
          light:   "#FFB3C1",
        },
        trust: {
          high:   "#22C55E",
          medium: "#EAB308",
          low:    "#EF4444",
        },
        // Dark theme surface palette
        dark: {
          bg:       "#0F0F1A",
          surface:  "#1A1A2E",
          card:     "#16213E",
          border:   "#2D2D4A",
          muted:    "#6B6B8A",
          text:     "#E8E8F0",
          subtext:  "#9B9BC0",
        },
        // Light theme surface palette
        light: {
          bg:       "#F5F5FF",
          surface:  "#FFFFFF",
          card:     "#FAFAFF",
          border:   "#E8E8F5",
          muted:    "#C0C0D8",
          text:     "#1A1A2E",
          subtext:  "#6B6B8A",
        },
      },
      fontFamily: {
        sans:  ["Inter_400Regular"],
        medium:["Inter_500Medium"],
        semi:  ["Inter_600SemiBold"],
        bold:  ["Inter_700Bold"],
      },
      borderRadius: {
        "2xl": "16px",
        "3xl": "24px",
        "4xl": "32px",
      },
    },
  },
  plugins: [],
};
