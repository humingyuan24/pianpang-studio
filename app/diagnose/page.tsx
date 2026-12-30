import type { Metadata } from "next";
import { StudioPage } from "@/components/StudioPage";
export const metadata: Metadata = { title: "品牌偏方 — 偏旁广告" };
export default function Page() { return <StudioPage view="diagnose" />; }
