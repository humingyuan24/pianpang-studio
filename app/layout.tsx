import type { Metadata, Viewport } from "next";
import "./globals.css";
const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: "偏旁广告 PIANPANG — 独立广告设计工作室",
  description: "给品牌造一个被记住的偏旁。25 类广告与设计服务，覆盖标语、图片、视频和演示文稿，支持查看产品与起步价格。",
  openGraph: {
    title: "偏旁广告 PIANPANG",
    description: "给品牌造一个被记住的偏旁。",
    images: [{ url: base + "/og.png", width: 1200, height: 630 }],
  },
  icons: { icon: base + "/icon.svg" },
  manifest: base + "/manifest.webmanifest",
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0c0c0d",
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-CN"><body>{children}</body></html>;
}
