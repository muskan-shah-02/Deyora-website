import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          950: "#090B10",
          900: "#10131A",
          850: "#151923",
          800: "#1C212D",
          700: "#2A3140",
          500: "#5C6475",
          400: "#8A91A1",
          300: "#B4BAC6",
          200: "#D7DBE3",
          100: "#ECEEF2",
        },
        // Design B (design.md, founder's pick of 19 Dec 2026): the product kit's colours, as on dokydoc.com.
        paper: {
          DEFAULT: "#F8F9FA",
          deep: "#F1F3F5",
          card: "#FFFFFF",
          line: "#E3E7EC",
        },
        text: {
          DEFAULT: "#161C26",
          soft: "#2A313C",
          mute: "#57606A",
        },
        brand: {
          700: "#063FA1",
          600: "#063FA1",
          500: "#3A63B8",
          300: "#9BB2D9",
          100: "#EAF0FA",
          50: "#F4F7FC",
        },
        rule: "#7D8794",
        live: { DEFAULT: "#047857", bg: "#E1F3EA" },
        dev: { DEFAULT: "#8A5A00", bg: "#FBF0D9" },
        warn: { DEFAULT: "#A3361F", bg: "#FBE7E1" },
        // a156: the one brand colour, Deyora blue, and its light tint for dark ground (app/globals.css).
        accent: {
          DEFAULT: "rgb(var(--accent) / <alpha-value>)",
          soft: "rgb(var(--accent-soft) / <alpha-value>)",
          ink: "rgb(var(--accent-ink) / <alpha-value>)",
        },
        alarm: "rgb(var(--alarm) / <alpha-value>)",
      },
      fontFamily: {
        // a150: one modern sans for everything; "serif" is kept as the name of the display style.
        serif: ["var(--font-sans)", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      maxWidth: { page: "1200px", prose: "68ch" },
      letterSpacing: { label: "0.12em" },
      boxShadow: {
        // Design B: no shadows; a hairline does the work.
        card: "none",
        lift: "none",
        glow: "0 0 0 1px rgba(255,255,255,0.06), 0 30px 80px -30px rgb(var(--accent) / 0.45)",
      },
      keyframes: {
        rise: { "0%": { opacity: "0", transform: "translateY(14px)" }, "100%": { opacity: "1", transform: "translateY(0)" } },
        pulse2: { "0%,100%": { opacity: "0.35" }, "50%": { opacity: "1" } },
        dash: { to: { strokeDashoffset: "0" } },
      },
      animation: {
        rise: "rise .7s cubic-bezier(.2,.7,.2,1) both",
        pulse2: "pulse2 2.4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
