import type { NextConfig } from "next";
const pages = process.env.PAGES_BUILD === "1";
const config: NextConfig = {
  reactStrictMode: true,
  ...(pages ? { output: "export", basePath: process.env.NEXT_PUBLIC_BASE_PATH || "/pianpang-studio", trailingSlash: true } : {}),
};
export default config;
