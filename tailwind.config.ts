import type { Config } from "tailwindcss";
import daisyui from "daisyui";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/providers/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "var(--bg-canvas)",
        surface: "var(--bg-surface)",
        "surface-2": "var(--bg-surface-2)",
        inset: "var(--bg-inset)",
        hairline: "var(--border-hairline)",
        "border-strong": "var(--border-strong)",
        ink: "var(--ink-primary)",
        silver: "var(--ink-secondary)",
        muted: "var(--ink-muted)",
        ember: "var(--accent)",
        "ember-hover": "var(--accent-hover)",
        "ember-text": "var(--accent-text)",
        "ember-subtle": "var(--accent-subtle)",
        "status-success": "var(--status-success)",
        "status-warning": "var(--status-warning)",
        "status-danger": "var(--status-danger)",
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [daisyui],
};

export default config;
