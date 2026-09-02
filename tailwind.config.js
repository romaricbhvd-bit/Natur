/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: "#1A6B3C", light: "#2D9B5A", dark: "#124F2C" },
        gold: { DEFAULT: "#C8922A", light: "#E0AC4C" },
        surface: "#F8FBF9",
        ink: { DEFAULT: "#1A1A1A", secondary: "#666666" },
        success: "#2D9B5A",
        track: "#EAEAEA",
        danger: "#D64545",
        admin: { bg: "#F5F6F8", ink: "#14181F", line: "#E7E9EC" },
      },
      borderRadius: { card: "12px", input: "8px", button: "24px" },
      maxWidth: { app: "430px", appwide: "1040px" },
      boxShadow: { soft: "0 2px 12px rgba(0,0,0,0.08)" },
      fontFamily: { sans: ["Inter", "system-ui", "sans-serif"] },
    },
  },
  plugins: [],
};
