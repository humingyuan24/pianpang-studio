import type { Metadata } from "next";
import { StudioPage } from "@/components/StudioPage";

export const metadata: Metadata = {
  title: "我的进度台 — 偏旁广告 PIANPANG",
  description: "本地保存的意向单、预约记录与优惠券。",
};

export default function PortalRoutePage() {
  return <StudioPage view="portal" />;
}
