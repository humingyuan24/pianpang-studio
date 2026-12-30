"use client";

import { useEffect, useState } from "react";
import { PriceIndex, Packages } from "./Expanded";
import { Estimator, PlanMatrix } from "./Convert";

const TABS = [
  { id: "packages", label: "三档套餐", meta: "¥229 起" },
  { id: "matrix", label: "详细对比", meta: "轮次 / 周期" },
  { id: "estimator", label: "智能报价", meta: "实时算" },
  { id: "pricing", label: "完整价目", meta: "150 项" },
] as const;

export type PricingTabId = (typeof TABS)[number]["id"];

function isPricingTab(value: string | null | undefined): value is PricingTabId {
  return !!value && TABS.some(tab => tab.id === value);
}

export function PricingHub() {
  const [tab, setTab] = useState<PricingTabId>("packages");

  useEffect(() => {
    const fromHash = () => {
      const hash = window.location.hash.replace("#", "");
      if (isPricingTab(hash)) setTab(hash);
    };
    fromHash();

    const onRequest = (event: Event) => {
      const id = (event as CustomEvent<PricingTabId>).detail;
      if (!isPricingTab(id)) return;
      setTab(id);
      window.setTimeout(() => {
        window.dispatchEvent(new Event("resize"));
        window.ScrollTrigger?.refresh?.();
      }, 180);
    };

    window.addEventListener("pianpang:pricing-tab-request", onRequest);
    window.addEventListener("hashchange", fromHash);
    return () => {
      window.removeEventListener("pianpang:pricing-tab-request", onRequest);
      window.removeEventListener("hashchange", fromHash);
    };
  }, []);

  const change = (id: PricingTabId) => {
    setTab(id);
    window.history.replaceState(null, "", `#${id}`);
    window.setTimeout(() => {
      window.dispatchEvent(new Event("resize"));
      window.ScrollTrigger?.refresh?.();
    }, 180);
  };

  return (
    <section id="price-hub" className="price-hub" aria-label="价格中心">
      <div className="ph-intro page-pad">
        <div className="ph-intro-copy">
          <div className="section-tag mono"><i />PRICING HUB <span>/ 价格中心</span></div>
          <h2>几百块的预算，<br />也能花得明明白白。</h2>
        </div>
        <div className="ph-intro-side">
          <p>先看三档套餐差在哪，再用报价器算清加急、加轮和制作对接费用；看中后加入方案单，优惠、交付轮次和预约时间都能一起回填咨询单。</p>
          <div className="ph-trust">
            <span>明码起步价</span>
            <span>修改轮次写清</span>
            <span>源文件全交付</span>
          </div>
        </div>
      </div>

      <div className="ph-tabs-shell">
        <div className="ph-tabs page-pad" role="tablist" aria-label="价格模块切换">
          {TABS.map(item => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              className={"ph-tab" + (tab === item.id ? " is-active" : "")}
              onClick={() => change(item.id)}
            >
              <span>{item.label}</span>
              <small>{item.meta}</small>
            </button>
          ))}
        </div>
      </div>

      <div className="ph-panels">
        <div className="ph-panel" hidden={tab !== "packages"} role="tabpanel"><Packages /></div>
        <div className="ph-panel" hidden={tab !== "matrix"} role="tabpanel"><PlanMatrix /></div>
        <div className="ph-panel" hidden={tab !== "estimator"} role="tabpanel"><Estimator /></div>
        <div className="ph-panel" hidden={tab !== "pricing"} role="tabpanel"><PriceIndex /></div>
      </div>
    </section>
  );
}

declare global {
  interface Window {
    ScrollTrigger?: { refresh?: () => void };
  }
}
