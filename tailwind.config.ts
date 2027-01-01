import type { Config } from "tailwindcss";
export default {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      // Every value is a token from app/tokens.css.
      colors: {
        paper: { DEFAULT: "var(--color-paper)", 2: "var(--color-paper-2)", 3: "var(--color-paper-3)" },
        ink: { DEFAULT: "var(--color-ink)", 2: "var(--color-ink-2)" },
        muted: "var(--color-muted)",
        rule: "var(--color-rule)",
        brand: { DEFAULT: "var(--color-accent)", deep: "var(--color-accent-deep)", tint: "var(--color-accent-tint)" },
        error: "var(--color-error)",
      },
      borderRadius: { card: "var(--radius-card)" },
    },
  },
  plugins: [],
} satisfies Config;
