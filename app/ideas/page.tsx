import type { Metadata } from "next";
import { StudioPage } from "@/components/StudioPage";
export const metadata: Metadata = { title: "创意方案 — 偏旁广告" };
export default function Page() { return <StudioPage view="ideas" />; }
