import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        border:      "hsl(var(--border))",
        input:       "hsl(var(--input))",
        ring:        "hsl(var(--ring))",
        background:  "hsl(var(--background))",
        foreground:  "hsl(var(--foreground))",
        primary: {
          DEFAULT:    "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT:    "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT:    "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT:    "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT:    "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        card: {
          DEFAULT:    "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT:    "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        success: {
          DEFAULT:    "hsl(var(--success))",
          foreground: "hsl(var(--success-foreground))",
          bg:         "hsl(var(--success-bg))",
        },
        warning: {
          DEFAULT:    "hsl(var(--warning))",
          foreground: "hsl(var(--warning-foreground))",
          bg:         "hsl(var(--warning-bg))",
        },
        info: {
          DEFAULT:    "hsl(var(--info))",
          foreground: "hsl(var(--info-foreground))",
          bg:         "hsl(var(--info-bg))",
        },
        danger: {
          DEFAULT:    "hsl(var(--danger))",
          foreground: "hsl(var(--danger-foreground))",
          bg:         "hsl(var(--danger-bg))",
        },
        purple: {
          DEFAULT:    "hsl(var(--purple))",
          foreground: "hsl(var(--purple-foreground))",
          bg:         "hsl(var(--purple-bg))",
        },
        sky: {
          DEFAULT:    "hsl(var(--sky))",
          foreground: "hsl(var(--sky-foreground))",
          bg:         "hsl(var(--sky-bg))",
        },
        /* ── Named navy (backward compat) ── */
        navy: {
          950: "#06101f",
          900: "#0a1628",
          800: "#0f172a",
          700: "#172033",
          600: "#1e293b",
          500: "#263348",
          400: "#334155",
          300: "#475569",
          200: "#64748b",
          100: "#94a3b8",
          50:  "#cbd5e1",
        },
      },

      borderRadius: {
        lg:    "var(--radius)",
        md:    "calc(var(--radius) - 2px)",
        sm:    "calc(var(--radius) - 4px)",
        xl:    "calc(var(--radius) + 4px)",
        "2xl": "calc(var(--radius) + 8px)",
        "3xl": "calc(var(--radius) + 12px)",
      },

      fontFamily: {
        sans:    ["Plus Jakarta Sans", "Inter", "system-ui", "sans-serif"],
        display: ["Plus Jakarta Sans", "Inter", "system-ui", "sans-serif"],
      },

      fontSize: {
        "2xs": ["10px", { lineHeight: "14px" }],
      },

      boxShadow: {
        /* light-theme cards */
        "card":     "0 1px 3px rgba(0,0,0,0.04), 0 4px 16px rgba(0,0,0,0.04)",
        "card-lg":  "0 4px 8px rgba(0,0,0,0.04), 0 16px 40px rgba(0,0,0,0.06)",
        "card-sm":  "0 1px 2px rgba(0,0,0,0.04), 0 2px 8px rgba(0,0,0,0.04)",
        "soft":     "0 4px 20px -2px rgba(0,0,0,0.05)",
        /* indigo glows */
        "glow-indigo": "0 0 0 1px rgba(79,70,229,0.2),  0 4px 16px rgba(79,70,229,0.15)",
        "glow-emerald":"0 0 0 1px rgba(16,185,129,0.2), 0 4px 16px rgba(16,185,129,0.15)",
        "glow-rose":   "0 0 0 1px rgba(244,63,94,0.2),  0 4px 16px rgba(244,63,94,0.15)",
        "glow-amber":  "0 0 0 1px rgba(245,158,11,0.2), 0 4px 16px rgba(245,158,11,0.15)",
        "glow-sky":    "0 0 0 1px rgba(14,165,233,0.2), 0 4px 16px rgba(14,165,233,0.15)",
        /* legacy */
        "glow-blue":   "0 0 12px rgba(79,70,229,0.2)",
        "glow-lg":     "0 0 24px rgba(79,70,229,0.15)",
        "inner-sm":    "inset 0 1px 0 rgba(255,255,255,0.8)",
      },

      animation: {
        "fade-in":    "fadeIn 0.2s ease-out",
        "slide-up":   "slideUp 0.25s ease-out",
        "pulse-soft": "pulseSoft 2s ease-in-out infinite",
        "float":      "float 3s ease-in-out infinite",
        "apps-in":    "appsIn 0.18s cubic-bezier(0.16,1,0.3,1) forwards",
      },

      keyframes: {
        fadeIn:   { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
        slideUp:  { "0%": { opacity: "0", transform: "translateY(8px)" }, "100%": { opacity: "1", transform: "translateY(0)" } },
        pulseSoft:{ "0%,100%": { opacity: "1" }, "50%": { opacity: "0.5" } },
        float:    { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-4px)" } },
        appsIn:   { "0%": { opacity: "0", transform: "translateY(-8px) scale(0.97)" }, "100%": { opacity: "1", transform: "translateY(0) scale(1)" } },
      },

      backgroundImage: {
        "grid-slate": "linear-gradient(rgba(148,163,184,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(148,163,184,0.08) 1px, transparent 1px)",
      },

      backgroundSize: {
        grid: "28px 28px",
      },
    },
  },
  plugins: [],
};

export default config;
