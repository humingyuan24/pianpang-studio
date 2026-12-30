import type { Metadata } from "next";
import { StudioPage } from "@/components/StudioPage";
export const metadata: Metadata = { title: "改造对比 — 偏旁广告" };
export default function Page() { return <StudioPage view="makeover" />; }
