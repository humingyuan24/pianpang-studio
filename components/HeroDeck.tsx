"use client";

import { useEffect, useRef, useState } from "react";
import { asset } from "@/content/site";

/* ============================================================
   首屏高定交互组件（渊蓝流金 × 一点朱砂）
   1. FlipWords：克制诗意的关键词轮换
   2. RadicalField：深渊流金微尘与四象偏旁（亻/耳/目/匕/偏）
   3. HeroDeck：品牌四象影像档案卡（四图常驻零闪白交叉淡化）
   ============================================================ */

const WORDS = ["品牌偏旁", "视觉记忆", "影像美学", "增长支点"];

export function FlipWords() {
  const [index, setIndex] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  useEffect(() => {
    if (reduced) return;
    const timer = window.setInterval(() => setIndex(i => (i + 1) % WORDS.length), 2800);
    return () => window.clearInterval(timer);
  }, [reduced]);

  return (
    <p className="hero-flip-line">
      以偏见破平庸，为认真做产品的品牌造一个
      <span className="fw-window" aria-label={WORDS[index]}>
        <span className="fw-track" style={reduced ? undefined : { transform: `translateY(-${index * 1.32}em)` }}>
          {WORDS.map(word => <i key={word}>{word}</i>)}
        </span>
      </span>。
    </p>
  );
}

const FIELD_GLYPHS = ["偏", "亻", "耳", "目", "匕", "旁", "光", "渊", "墨", "金", "言", "心"];

export function RadicalField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    let raf = 0;
    let last = performance.now();
    const pointer = { x: 0.56, y: 0.44, tx: 0.56, ty: 0.44 };

    type Glyph = {
      ch: string; x: number; y: number; z: number; size: number;
      phase: number; drift: number; alpha: number; gold: boolean;
    };
    let glyphs: Glyph[] = [];

    const seed = () => {
      const mobile = width < 768;
      const count = mobile ? 14 : 24;
      glyphs = Array.from({ length: count }, (_, i) => ({
        ch: FIELD_GLYPHS[i % FIELD_GLYPHS.length],
        x: Math.random() * width,
        y: Math.random() * height,
        z: 0.35 + Math.random() * 0.85,
        size: 16 + Math.random() * 44,
        phase: Math.random() * Math.PI * 2,
        drift: 0.08 + Math.random() * 0.18,
        alpha: 0.028 + Math.random() * 0.052,
        gold: i % 3 !== 0,
      }));
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    };

    const onPointer = (event: PointerEvent) => {
      pointer.tx = event.clientX / Math.max(1, window.innerWidth);
      pointer.ty = event.clientY / Math.max(1, window.innerHeight);
    };

    const draw = (now: number) => {
      const dt = Math.min(40, now - last) / 1000;
      last = now;
      pointer.x += (pointer.tx - pointer.x) * 0.045;
      pointer.y += (pointer.ty - pointer.y) * 0.045;
      ctx.clearRect(0, 0, width, height);

      const px = pointer.x * width;
      const py = pointer.y * height;
      const glow = ctx.createRadialGradient(px, py, 0, px, py, Math.min(420, width * 0.36));
      glow.addColorStop(0, "rgba(222,184,114,.11)");
      glow.addColorStop(0.45, "rgba(124,162,216,.04)");
      glow.addColorStop(1, "rgba(6,9,17,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      const t = now / 1000;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      for (const g of glyphs) {
        g.y -= g.drift * 10 * dt;
        if (g.y < -60) g.y = height + 60;
        const parallaxX = (pointer.x - 0.5) * 34 * g.z;
        const parallaxY = (pointer.y - 0.5) * 24 * g.z;
        const wave = Math.sin(t * g.drift + g.phase) * 7;
        const x = g.x + parallaxX + wave;
        const y = g.y + parallaxY;
        const near = Math.max(0, 1 - Math.hypot(x - px, y - py) / 280);
        const alpha = g.alpha + near * 0.14;
        ctx.font = `300 ${Math.round(g.size * g.z)}px "STSong","Songti SC","Noto Serif SC","SimSun",serif`;
        ctx.fillStyle = g.gold
          ? `rgba(235,204,142,${alpha.toFixed(3)})`
          : `rgba(176,204,238,${(alpha * 0.85).toFixed(3)})`;
        ctx.fillText(g.ch, x, y);
      }

      if (!reduced) raf = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointer, { passive: true });
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
    };
  }, []);

  return <canvas ref={canvasRef} className="radical-field" aria-hidden="true" />;
}

const PLATES = [
  {
    id: "human",
    radical: "亻",
    short: "洞察",
    no: "01",
    en: "HUMAN INSIGHT",
    title: "执偏见光",
    sub: "不随大流，沉入信息深海，替品牌提炼唯一不可替代的人文洞察。",
    image: "/media/brand-avatar.jpg",
    meta: "PIANPANG · 琉璃主标",
  },
  {
    id: "light",
    radical: "目",
    short: "视觉",
    no: "02",
    en: "VISUAL DIRECTION",
    title: "入渊寻光",
    sub: "以电影级构图与极简东方秩序，让品牌在第一眼就建立高定辨识度。",
    image: "/media/brand-tyndall.jpg",
    meta: "DIRECTION · 视觉体系",
  },
  {
    id: "voice",
    radical: "耳",
    short: "影像",
    no: "03",
    en: "CINEMA & STORY",
    title: "朱砂落印",
    sub: "从 15 秒短片到 60 秒品牌形象片，用声音、留白与克制叙事打动人心。",
    image: "/media/brand-cinnabar.jpg",
    meta: "FILM · 品牌影像",
  },
  {
    id: "edge",
    radical: "匕",
    short: "破局",
    no: "04",
    en: "SHARP BREAKTHROUGH",
    title: "琉璃重塑",
    sub: "一刀切开同质化表达，交付可直接落地且带源文件的完整商业武器。",
    image: "/media/brand-crystal.jpg",
    meta: "CRAFT · 破局交付",
  },
] as const;

export function HeroDeck() {
  const [flipped, setFlipped] = useState(false);
  const [active, setActive] = useState(0);
  const [reduced, setReduced] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  useEffect(() => {
    if (reduced || flipped) return;
    const timer = window.setInterval(() => setActive(i => (i + 1) % PLATES.length), 4800);
    return () => window.clearInterval(timer);
  }, [reduced, flipped]);

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || event.pointerType === "touch") return;
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty("--rx", `${(-y * 4.2).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(x * 5.5).toFixed(2)}deg`);
    el.style.setProperty("--mx", `${((x + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${((y + 0.5) * 100).toFixed(1)}%`);
  };

  const resetTilt = () => {
    const el = stageRef.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  const plate = PLATES[active];

  return (
    <div className="hero-deck hero-monograph" aria-label="偏旁四象品牌视觉档案">
      <div className="hd-radical-tabs" role="tablist" aria-label="偏旁四象哲学">
        {PLATES.map((item, i) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={i === active && !flipped}
            className={"hd-rtab" + (i === active && !flipped ? " is-on" : "")}
            onClick={() => { setFlipped(false); setActive(i); }}
          >
            <span className="hd-rtab-glyph">{item.radical}</span>
            <span className="hd-rtab-label">{item.short}</span>
          </button>
        ))}
      </div>

      <div
        ref={stageRef}
        className={"hd-stage" + (reduced ? " is-reduced" : "")}
        onPointerMove={onPointerMove}
        onPointerLeave={resetTilt}
      >
        <button
          type="button"
          className={"hd-card hd-live-card" + (flipped ? " is-flipped" : "")}
          onClick={() => setFlipped(v => !v)}
          aria-pressed={flipped}
          aria-label={flipped ? "翻转查看四象影像" : "翻转查看透明合作承诺"}
        >
          <span className="hd-face hd-front hd-editorial-plate">
            {PLATES.map((item, i) => (
              <img
                key={item.id}
                src={asset(item.image)}
                alt={i === active ? item.title : ""}
                aria-hidden={i !== active}
                className={"hd-plate-img" + (i === active ? " is-active" : "")}
              />
            ))}
            <span className="hd-plate-vignette" aria-hidden="true" />
            <span className="hd-plate-border" aria-hidden="true" />

            <span className="hd-top hp-top mono">
              <b>PLATE {plate.no} / {plate.en}</b>
              <span className="hd-seal" aria-hidden="true">偏</span>
            </span>

            <span key={plate.id} className="hp-content">
              <span className="hd-plate-radical" aria-hidden="true">{plate.radical}</span>
              <strong className="hp-title">{plate.title}</strong>
              <span className="hp-sub">{plate.sub}</span>
            </span>

            <span className="hp-bottom">
              <span className="mono">{plate.meta}</span>
              <em className="mono">PRINCIPLES ↻</em>
            </span>
            <span className="hp-progress" aria-hidden="true">
              {PLATES.map((p, i) => (
                <i key={p.id} className={i === active ? "is-on" : ""}>
                  {i === active && !flipped && !reduced && <b key={active} />}
                </i>
              ))}
            </span>
          </span>

          <span className="hd-face hd-back hd-editorial-back">
            <span className="hd-plate-border" aria-hidden="true" />
            <span className="hd-top mono">
              <b>TRANSPARENT CRAFT</b>
              <span className="hd-seal" aria-hidden="true">印</span>
            </span>
            <span className="hd-back-title">
              高定审美，<br />
              <strong>透明算账。</strong>
            </span>
            <span className="hd-price">
              ¥229 <small>轻量项起步 · 全部交付可编辑源文件</small>
            </span>
            <ul className="hd-back-list">
              <li><span>01</span>25 类公开价目，无隐藏增项</li>
              <li><span>02</span>合同 / 发票 / 分阶段验收</li>
              <li><span>03</span>小预算同样享受主理人直控品质</li>
            </ul>
            <span className="hd-bottom">
              <span className="mono">EST. 2014 · PIANPANG</span>
              <em className="mono">PLATES ↻</em>
            </span>
          </span>
        </button>
      </div>

      <div className="hd-caption mono">FOUR RADICALS · CLICK PLATE TO FLIP</div>
    </div>
  );
}
