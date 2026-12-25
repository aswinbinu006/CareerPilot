/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Core semantic tokens (Cobalt Manga Editorial V1.0)
        background: "rgb(var(--bg-rgb) / <alpha-value>)",
        secondary: "rgb(var(--secondary-rgb) / <alpha-value>)",
        surface: "rgb(var(--surface-rgb) / <alpha-value>)",
        surfaceLight: "rgb(var(--surface-light-rgb) / <alpha-value>)",
        borderMuted: "rgb(var(--border-muted-rgb) / <alpha-value>)",
        borderStrong: "rgb(var(--border-strong-rgb) / <alpha-value>)",
        textPrimary: "rgb(var(--text-primary-rgb) / <alpha-value>)",
        textSecondary: "rgb(var(--text-secondary-rgb) / <alpha-value>)",
        textMuted: "var(--text-muted)",
        accent: {
          DEFAULT: "rgb(var(--accent-rgb) / <alpha-value>)",
          hover: "var(--accent-hover)",
          light: "var(--accent-light)",
          dark: "var(--accent-dark)",
          text: "var(--accent-text)",
          secondary: "var(--accent-secondary)",
          mint: "var(--accent-gold)",
        },
        // Explicit editorial palette aliases
        paper: "#F5F3ED",
        paperGrey: "#D8D5CE",
        ink: "#171717",
        cobalt: {
          DEFAULT: "#2448D8",
          hover: "#1C39B0",
          soft: "#E9EDFC",
        },
        gold: {
          DEFAULT: "#F4C430",
          soft: "#FDF4D1",
        },
        graphite: "#555555",
        stream: {
          pcm: "#2448D8",
          pcb: "#397D54",
          commerce: "#F4C430",
          arts: "#B9363E",
        },
        darkBand: "var(--dark-section)",
        charcoal: "rgb(var(--charcoal-rgb) / <alpha-value>)",
        danger: {
          DEFAULT: "var(--danger)",
          light: "var(--danger-light)",
          border: "var(--danger-border)",
        },
        warning: {
          DEFAULT: "var(--warning)",
          light: "var(--warning-light)",
          border: "var(--warning-border)",
        },
      },
      fontFamily: {
        serif: ['"Bodoni Moda Variable"', '"Bodoni Moda"', 'Georgia', '"Times New Roman"', 'serif'],
        display: ['"Barlow Condensed"', '"Arial Narrow"', 'sans-serif'],
        sans: ['"Geist"', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      letterSpacing: {
        editorial: '-0.02em',
        tightest: '-0.035em',
        chapter: '0.12em',
      },
      boxShadow: {
        'subtle': '0 1px 2px rgba(23, 23, 23, 0.06)',
        'card': '3px 3px 0px 0px var(--ink-shadow)',
        'elevated': '5px 5px 0px 0px var(--ink-shadow)',
        'popover': '6px 6px 0px 0px var(--ink-shadow)',
        'panel-sm': '2px 2px 0px 0px var(--ink-shadow)',
        'panel': '4px 4px 0px 0px var(--ink-shadow)',
        'panel-lg': '6px 6px 0px 0px var(--ink-shadow)',
        'panel-cobalt': '4px 4px 0px 0px #2448D8',
        'luxury': '4px 4px 0px 0px var(--ink-shadow)',
        'luxury-dark': '4px 4px 0px 0px #2448D8',
      },
    },
  },
  plugins: [],
};
