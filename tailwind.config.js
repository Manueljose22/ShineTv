/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}", "./App.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: { extend: { colors: { shinetv: {
    background: "#080D18", surface: "#111A2B", elevated: "#18243A",
    primary: "#287BFF", accent: "#45B7FF", text: "#F5F8FF", muted: "#8996AD"
  } } } },
  plugins: []
};