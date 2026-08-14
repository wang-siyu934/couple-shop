/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
      padding: {
        DEFAULT: "1.25rem",
        sm: "1.5rem",
        lg: "2rem",
      },
    },
    extend: {
      colors: {
        cream: "#FFF8F3",
        paper: "#FFFCF7",
        sakura: {
          DEFAULT: "#FFB6C1",
          50: "#FFF0F3",
          100: "#FFE0E7",
          200: "#FFCCD8",
          300: "#FFB6C1",
          400: "#FF9CAD",
          500: "#FF7A8C",
        },
        lavender: {
          DEFAULT: "#C9A7E0",
          50: "#F4ECFA",
          100: "#E8D5F2",
          200: "#D5B8E5",
          300: "#C9A7E0",
          400: "#B689CC",
        },
        matcha: {
          DEFAULT: "#A8D5BA",
          50: "#EFFAF3",
          100: "#DFF2E6",
          200: "#C5E6D1",
          300: "#A8D5BA",
          400: "#8BC4A2",
        },
        coral: {
          DEFAULT: "#FF6B6B",
          50: "#FFE5E5",
          100: "#FFCCCC",
          400: "#FF8585",
          500: "#FF6B6B",
          600: "#E85C5C",
        },
        ink: {
          DEFAULT: "#4A3B47",
          soft: "#7A6B76",
          light: "#A89BA3",
        },
      },
      fontFamily: {
        cute: ['"ZCOOL KuaiLe"', "cursive"],
        hand: ['"Ma Shan Zheng"', "cursive"],
        body: ['"Noto Sans SC"', "sans-serif"],
        serif: ['"Noto Serif SC"', "serif"],
      },
      boxShadow: {
        soft: "0 8px 24px rgba(255, 107, 107, 0.12)",
        card: "0 12px 32px rgba(74, 59, 71, 0.08)",
        bubble: "0 6px 0 rgba(255, 122, 140, 0.25), 0 12px 24px rgba(255, 107, 107, 0.18)",
        pop: "0 4px 0 rgba(74, 59, 71, 0.12)",
        glow: "0 0 24px rgba(255, 182, 193, 0.55)",
      },
      borderRadius: {
        bubble: "28px",
        tag: "16px",
        pill: "999px",
      },
      keyframes: {
        floatUp: {
          "0%": { transform: "translateY(0) rotate(0deg)", opacity: "0" },
          "10%": { opacity: "0.8" },
          "90%": { opacity: "0.6" },
          "100%": { transform: "translateY(-120vh) rotate(360deg)", opacity: "0" },
        },
        wiggle: {
          "0%, 100%": { transform: "rotate(-2deg)" },
          "50%": { transform: "rotate(2deg)" },
        },
        bob: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
        twinkle: {
          "0%, 100%": { opacity: "0.4", transform: "scale(0.9)" },
          "50%": { opacity: "1", transform: "scale(1.1)" },
        },
        popIn: {
          "0%": { transform: "scale(0.6)", opacity: "0" },
          "60%": { transform: "scale(1.08)", opacity: "1" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        slideUp: {
          "0%": { transform: "translateY(16px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        heartbeat: {
          "0%, 100%": { transform: "scale(1)" },
          "15%": { transform: "scale(1.18)" },
          "30%": { transform: "scale(1)" },
          "45%": { transform: "scale(1.12)" },
        },
      },
      animation: {
        "float-up": "floatUp 18s linear infinite",
        wiggle: "wiggle 0.6s ease-in-out infinite",
        bob: "bob 3s ease-in-out infinite",
        twinkle: "twinkle 2.4s ease-in-out infinite",
        "pop-in": "popIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) both",
        "slide-up": "slideUp 0.5s ease-out both",
        heartbeat: "heartbeat 1.4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
