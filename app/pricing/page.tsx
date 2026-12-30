import type { Metadata } from "next";
import { StudioPage } from "@/components/StudioPage";

export const metadata: Metadata = {
  title: "套餐、报价与完整价目 — 偏旁广告 PIANPANG",
  description: "229 元起套餐、详细对比、智能报价、优惠券与成交保障。",
};

export default function PricingRoutePage() {
  return <StudioPage view="pricing" />;
}
