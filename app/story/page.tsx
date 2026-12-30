import type { Metadata } from "next";
import { StudioPage } from "@/components/StudioPage";
export const metadata: Metadata = { title: "工作室年表与团队 — 偏旁广告" };
export default function Page() { return <StudioPage view="story" />; }
