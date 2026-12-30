import type { Metadata } from "next";
import { StudioPage } from "@/components/StudioPage";

export const metadata: Metadata = {
  title: "预约沟通 — 偏旁广告 PIANPANG",
  description: "选择日期和时段，自动填入咨询单，主理人确认后锁定沟通时间。",
};

export default function BookingRoutePage() {
  return <StudioPage view="booking" />;
}
