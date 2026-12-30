import type { Metadata } from "next";
import { StudioPage } from "@/components/StudioPage";

export const metadata: Metadata = {
  title: "咨询与合作 — 偏旁广告 PIANPANG",
  description: "留下项目需求、预算和期望时间，通过邮件或复制内容提交咨询。",
};

export default function ContactRoutePage() {
  return <StudioPage view="contact" />;
}
