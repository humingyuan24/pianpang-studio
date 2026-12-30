import type { Metadata } from "next";
import { StudioPage } from "@/components/StudioPage";
export const metadata: Metadata = { title: "影像片段 — 偏旁广告" };
export default function Page() { return <StudioPage view="showreel" />; }
