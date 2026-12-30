import type { Metadata } from "next";
import { StudioPage } from "@/components/StudioPage";

export const metadata: Metadata = {
  title: "服务与价目 — 偏旁广告 PIANPANG",
  description: "25 类广告设计服务、明码起步价、服务小类与产品周期。",
};

export default function ServicesPage() {
  return <StudioPage view="services" />;
}
