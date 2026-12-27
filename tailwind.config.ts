import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: { colors: { ink: "#0A0A0B", paper: "#F2EFE8", electric: "#1E38FF" } } },
  plugins: [],
};
export default config;
