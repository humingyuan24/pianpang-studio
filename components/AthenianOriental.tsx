"use client";

import { useEffect, useRef, useState } from "react";
import { asset } from "@/content/site";
import { useStudioScroll } from "./SmoothScrollProvider";

/* ============================================================
   东方金石 × 雅典古典 × 中世纪手抄本 · 跨文明建筑视觉组件
   1. MeanderDivider：商周云雷纹 × 古希腊雅典回纹（Meander）饰带
   2. AthenianOrientalSanctuary：中世纪黄铜星盘 × 帕特农柱廊 × 东西三卷典籍
   ============================================================ */

export function MeanderDivider({
  roman = "I",
  label = "EAST MEETS ATHENS",
  theme = "dark",
}: {
  roman?: string;
  label?: string;
  theme?: "dark" | "paper";
}) {
  return (
    <div className={"meander-divider meander-" + theme} aria-hidden="true">
      <div className="md-fret md-fret-left" />
      <div className="md-emblem">
        <span className="md-diamond" />
        <span className="md-roman">{roman}</span>
        <span className="md-sep">·</span>
        <span className="md-label mono">{label}</span>
        <span className="md-diamond" />
      </div>
      <div className="md-fret md-fret-right" />
    </div>
  );
}

const CODEX_VOLUMES = [
  {
    id: "kosmos",
    roman: "I",
    greek: "ΚΟΣΜΟΣ",
    greekNote: "秩序与比例",
    cnTitle: "雅典柱式 × 东方回纹",
    epigraph: "帕特农的黄金比例，与汉字偏旁的间架结构同源。",
    body: "古希腊人以 φ = 1.618 建起帕特农神庙的永恒秩序，东方匠人以云雷回纹与汉字偏旁定下千年法度。我们为品牌搭建同样经得起时间审视的底层视觉骨架——克制、挺拔、一眼立住。",
    radical: "目",
    radicalWord: "矩",
    motifs: ["φ 1.618 柱式网格", "云雷 × Meander 同源回纹", "可延展百年标识骨架"],
    image: "/media/brand-tyndall.jpg",
    target: "categories",
    cta: "探索品牌视觉体系",
  },
  {
    id: "codex",
    roman: "II",
    greek: "CODEX",
    greekNote: "泥金与宣纸",
    cnTitle: "中世纪手抄本 × 东方朱印",
    epigraph: "修道院的金箔手稿，与宋代宣纸题跋共享同一种慢工执念。",
    body: "中世纪抄写员用金箔与群青雕琢传世典籍，东方文人以宣纸留白与一点朱砂印章落款风骨。每一条商业广告、每一页画册与官网，我们都按传世手稿的工艺标准逐帧打磨。",
    radical: "耳",
    radicalWord: "韵",
    motifs: ["泥金尖拱构图", "宋式竖排留白题跋", "东印西缄仪式感落款"],
    image: "/media/brand-cinnabar.jpg",
    target: "works",
    cta: "品鉴概念作品手稿",
  },
  {
    id: "astrolabe",
    roman: "III",
    greek: "ΑΣΤΡΟΛΑΒΟΣ",
    greekNote: "星盘与破局",
    cnTitle: "天体星盘 × 执偏见光",
    epigraph: "在信息深海里校准坐标，让小预算品牌发出恒星级引力。",
    body: "中世纪航海者借黄铜星盘在无尽黑夜里寻找北极星，当代品牌亦需在同质化洪流中锚定唯一坐标。我们以偏锋策略切入、以透明价目落地，让每一分投入都指向真实增长。",
    radical: "匕",
    radicalWord: "锋",
    motifs: ["四象偏旁坐标定位", "电影级 60s 感官叙事", "¥229 起透明商业闭环"],
    image: "/media/brand-crystal.jpg",
    target: "pricing",
    cta: "开启透明预算推演",
  },
] as const;

export function AthenianOrientalSanctuary() {
  const [active, setActive] = useState(0);
  const { go } = useStudioScroll();
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const rect = el.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
      el.style.setProperty("--astro-rx", `${(-ny * 7).toFixed(2)}deg`);
      el.style.setProperty("--astro-ry", `${(nx * 9).toFixed(2)}deg`);
    };
    const onLeave = () => {
      el.style.setProperty("--astro-rx", "0deg");
      el.style.setProperty("--astro-ry", "0deg");
    };
    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const vol = CODEX_VOLUMES[active];

  return (
    <section id="sanctuary" className="sanctuary ink page-pad" aria-labelledby="sanctuary-title">
      {/* Subtle architectural fluted Athenian columns framing left & right edges */}
      <div className="sanc-column sanc-column-left" aria-hidden="true" />
      <div className="sanc-column sanc-column-right" aria-hidden="true" />

      <div className="sanc-head">
        <div className="sanc-head-main">
          <div className="section-tag mono">
            <i />
            ATHENS · MEDIEVAL · ORIENT <span>/ 东西星殿</span>
          </div>
          <h2 id="sanctuary-title">
            当东方偏旁，<br />
            遇见雅典神庙与中世纪星盘。
          </h2>
        </div>
        <div className="sanc-head-side">
          <p>
            跨越两千年的两大美学巅峰在此交汇：以古希腊黄金秩序立骨、以中世纪泥金手抄本雕纹、以东方水墨朱砂铸魂，淬炼出独一无二的品牌高定气场。
          </p>
          <span className="sanc-vertical-note" aria-hidden="true">东西合璧 · 偏旁星仪 · 甲午至丙午</span>
        </div>
      </div>

      <div className="sanc-grid">
        {/* LEFT: Interactive Celestial Astrolabe × Gothic Rose Window × Oriental Radicals */}
        <div className="sanc-astrolabe-panel" ref={stageRef}>
          <div className="sanc-arch-frame" aria-hidden="true">
            <svg viewBox="0 0 420 540" preserveAspectRatio="none" className="sanc-arch-svg">
              <path d="M16 524 L16 200 Q16 54 210 16 Q404 54 404 200 L404 524 Z" fill="none" stroke="rgba(216,181,114,0.28)" strokeWidth="1" />
              <path d="M26 514 L26 204 Q26 68 210 30 Q394 68 394 204 L394 514 Z" fill="none" stroke="rgba(216,181,114,0.12)" strokeWidth="1" strokeDasharray="3 5" />
            </svg>
          </div>

          <div className="sanc-bg-wash" aria-hidden="true">
            {CODEX_VOLUMES.map((item, i) => (
              <img
                key={item.id}
                src={asset(item.image)}
                alt=""
                className={"sanc-wash-img" + (i === active ? " is-on" : "")}
              />
            ))}
          </div>

          <div className="sanc-astrolabe-stage" aria-hidden="true">
            <svg viewBox="0 0 420 420" className="astrolabe-svg">
              <defs>
                <radialGradient id="astroGlow" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#f3dca8" stopOpacity="0.22" />
                  <stop offset="55%" stopColor="#d8b572" stopOpacity="0.06" />
                  <stop offset="100%" stopColor="#060911" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="goldStroke" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fff4d6" stopOpacity="0.92" />
                  <stop offset="50%" stopColor="#d8b572" stopOpacity="0.68" />
                  <stop offset="100%" stopColor="#8f6b2d" stopOpacity="0.35" />
                </linearGradient>
              </defs>

              <circle cx="210" cy="210" r="196" fill="url(#astroGlow)" />

              {/* Outer Medieval Celestial Ring with Roman Numerals & Tick Marks */}
              <g className="astro-ring-slow">
                <circle cx="210" cy="210" r="188" fill="none" stroke="url(#goldStroke)" strokeWidth="1.1" />
                <circle cx="210" cy="210" r="172" fill="none" stroke="rgba(216,181,114,0.32)" strokeWidth="0.8" />
                <circle cx="210" cy="210" r="168" fill="none" stroke="rgba(216,181,114,0.18)" strokeWidth="0.7" strokeDasharray="2 6" />
                {Array.from({ length: 36 }, (_, i) => {
                  const a = (i * 10 * Math.PI) / 180;
                  const r1 = i % 3 === 0 ? 172 : 178;
                  const r2 = 188;
                  return (
                    <line
                      key={i}
                      x1={210 + Math.cos(a) * r1}
                      y1={210 + Math.sin(a) * r1}
                      x2={210 + Math.cos(a) * r2}
                      y2={210 + Math.sin(a) * r2}
                      stroke="rgba(243,220,168,0.45)"
                      strokeWidth={i % 3 === 0 ? "1.1" : "0.6"}
                    />
                  );
                })}
                {/* Four Cardinal Greek & Medieval Symbols */}
                <text x="210" y="34" textAnchor="middle" fill="#f3dca8" fontSize="11" fontFamily="Georgia, serif" letterSpacing="2">Α · XII</text>
                <text x="386" y="214" textAnchor="middle" fill="#f3dca8" fontSize="11" fontFamily="Georgia, serif" letterSpacing="2">Β · III</text>
                <text x="210" y="394" textAnchor="middle" fill="#f3dca8" fontSize="11" fontFamily="Georgia, serif" letterSpacing="2">Γ · VI</text>
                <text x="34" y="214" textAnchor="middle" fill="#f3dca8" fontSize="11" fontFamily="Georgia, serif" letterSpacing="2">Δ · IX</text>
              </g>

              {/* Middle Gothic Rose-Window Geometry & Oriental 4-Radical Compass */}
              <g className="astro-ring-counter">
                <circle cx="210" cy="210" r="136" fill="none" stroke="rgba(243,220,168,0.42)" strokeWidth="1" />
                {/* 8-Point Medieval Star Polygon */}
                <polygon
                  points="210,74 246,162 346,210 246,258 210,346 174,258 74,210 174,162"
                  fill="none"
                  stroke="rgba(216,181,114,0.34)"
                  strokeWidth="0.9"
                />
                <rect
                  x="114" y="114" width="192" height="192"
                  fill="none"
                  stroke="rgba(216,181,114,0.24)"
                  strokeWidth="0.8"
                  transform="rotate(45 210 210)"
                />
                {/* Oriental Four Radicals at intercardinal compass points */}
                <text x="306" y="122" textAnchor="middle" fill="#f3dca8" fontSize="19" fontFamily="'STSong','Songti SC',serif">亻</text>
                <text x="306" y="308" textAnchor="middle" fill="#f3dca8" fontSize="19" fontFamily="'STSong','Songti SC',serif">目</text>
                <text x="114" y="308" textAnchor="middle" fill="#f3dca8" fontSize="19" fontFamily="'STSong','Songti SC',serif">耳</text>
                <text x="114" y="122" textAnchor="middle" fill="#f3dca8" fontSize="19" fontFamily="'STSong','Songti SC',serif">匕</text>
              </g>

              {/* Inner Golden Reticle + Center Glyph */}
              <circle cx="210" cy="210" r="82" fill="rgba(6,9,17,0.72)" stroke="url(#goldStroke)" strokeWidth="1.2" />
              <circle cx="210" cy="210" r="72" fill="none" stroke="rgba(216,181,114,0.26)" strokeWidth="0.8" strokeDasharray="4 4" />
              <line x1="210" y1="128" x2="210" y2="146" stroke="#c83226" strokeWidth="1.5" />
              <line x1="210" y1="274" x2="210" y2="292" stroke="#d8b572" strokeWidth="1" />
              <line x1="128" y1="210" x2="146" y2="210" stroke="#d8b572" strokeWidth="1" />
              <line x1="274" y1="210" x2="292" y2="210" stroke="#d8b572" strokeWidth="1" />
            </svg>

            <div className="astro-center-core">
              <span className="astro-core-glyph">{vol.radical}</span>
              <span className="astro-core-roman">{vol.roman} · {vol.greek}</span>
            </div>
          </div>

          <div className="sanc-astrolabe-foot mono">
            <span>ASTROLABIUM · φ 1.618</span>
            <span className="sanc-wax-seal" aria-hidden="true">偏</span>
          </div>
        </div>

        {/* RIGHT: Illuminated Codex — Interactive Three-Volume Manuscript */}
        <div className="sanc-codex">
          <div className="sanc-vol-tabs" role="tablist" aria-label="东西美学三卷典籍">
            {CODEX_VOLUMES.map((item, i) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={i === active}
                className={"sanc-vol-tab" + (i === active ? " is-on" : "")}
                onClick={() => setActive(i)}
              >
                <span className="sanc-vol-roman">VOL. {item.roman}</span>
                <strong>{item.greek}</strong>
                <small>{item.greekNote}</small>
              </button>
            ))}
          </div>

          <article className="sanc-manuscript" key={vol.id}>
            {/* Medieval Gold-Leaf Filigree Corners */}
            <span className="filigree f-tl" aria-hidden="true" />
            <span className="filigree f-tr" aria-hidden="true" />
            <span className="filigree f-bl" aria-hidden="true" />
            <span className="filigree f-br" aria-hidden="true" />

            <div className="sanc-ms-top">
              <span className="mono">CODEX {vol.roman} / {vol.greek} · {vol.greekNote}</span>
              <span className="sanc-ms-seal" aria-hidden="true">{vol.radicalWord}</span>
            </div>

            <div className="sanc-ms-headline">
              <span className="sanc-dropcap" aria-hidden="true">{vol.radical}</span>
              <div>
                <h3>{vol.cnTitle}</h3>
                <p className="sanc-epigraph">{vol.epigraph}</p>
              </div>
            </div>

            <p className="sanc-ms-body">{vol.body}</p>

            <ul className="sanc-motif-list">
              {vol.motifs.map((m, idx) => (
                <li key={m}>
                  <span className="mono">0{idx + 1}</span>
                  <span>{m}</span>
                </li>
              ))}
            </ul>

            <div className="sanc-ms-foot">
              <button type="button" className="sanc-ms-cta" onClick={() => go(vol.target)}>
                {vol.cta} <span>↗</span>
              </button>
              <span className="mono sanc-ms-colophon">ANNO MMXIV — MMXXVI · 东方 × 雅典</span>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
