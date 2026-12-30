import type { Metadata } from "next";
import { StudioPage } from "@/components/StudioPage";

export const metadata: Metadata = {
  title: "品牌实验室 — 偏旁广告 PIANPANG",
  description: "偏旁字典、字形实验室、品牌体检、品牌偏方与工作室年表。",
};

export default function StudioLabPage() {
  return <StudioPage view="studio" />;
}
