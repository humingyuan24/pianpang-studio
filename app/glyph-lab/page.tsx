import type { Metadata } from "next";
import { StudioPage } from "@/components/StudioPage";
export const metadata: Metadata = { title: "字形实验室 — 偏旁广告" };
export default function Page() { return <StudioPage view="glyph-lab" />; }
