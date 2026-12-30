import type { Metadata } from "next";
import { StudioPage } from "@/components/StudioPage";

export const metadata: Metadata = {
  title: "创意作品与改造对比 — 偏旁广告 PIANPANG",
  description: "概念海报、短片、门店改造对比与创意案例演示。",
};

export default function WorkPage() {
  return <StudioPage view="work" />;
}
