
import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./components/**/*.{js,ts,jsx,tsx,mdx}",
        "./app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ['var(--font-jakarta)', 'sans-serif'],
            },
            colors: {
                // Minime Palette
                background: "#F7F8FA",
                primary: "#7F56D9",
                "primary-hover": "#6941C6",
                "text-main": "#101828",
                "text-sub": "#667085",
                stroke: "#D0D5DD",
            },
            borderRadius: {
                xl: "12px",
                "2xl": "20px",
            },
        },
    },
    plugins: [],
};
export default config;
