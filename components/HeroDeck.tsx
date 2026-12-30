"use client";

import { useEffect, useRef, useState } from "react";

/* ============================================================
   首屏动态组件
   1. FlipWords：关键词纵向翻转
   2. RadicalField：鼠标景深偏旁引力场
   3. HeroDeck：行业海报自动轮播 + 3D 价格反转卡
   ============================================================ */

const WORDS = ["海报抓人", "品牌立住", "短片带风", "文案接地气"];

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
    const timer = window.setInterval(() => setIndex(i => (i + 1) % WORDS.length), 2200);
    return () => window.clearInterval(timer);
  }, [reduced]);

  return (
    <p className="hero-flip-line">
      小预算也能
      <span className="fw-window" aria-label={WORDS[index]}>
        <span className="fw-track" style={reduced ? undefined : { transform: `translateY(-${index * 1.32}em)` }}>
          {WORDS.map(word => <i key={word}>{word}</i>)}
        </span>
      </span>，几百块也整得板正。
    </p>
  );
}

const FIELD_GLYPHS = ["偏", "旁", "品", "牌", "字", "锅", "甜", "雪", "店", "菜", "禾", "山", "水", "口", "心", "木", "火", "土", "门", "文"];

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
    const pointer = { x: 0.5, y: 0.42, tx: 0.5, ty: 0.42 };

    type Glyph = {
      ch: string; x: number; y: number; z: number; size: number;
      phase: number; drift: number; alpha: number;
    };
    let glyphs: Glyph[] = [];

    const seed = () => {
      const mobile = width < 768;
      const count = mobile ? 18 : 34;
      glyphs = Array.from({ length: count }, (_, i) => ({
        ch: FIELD_GLYPHS[i % FIELD_GLYPHS.length],
        x: Math.random() * width,
        y: Math.random() * height,
        z: 0.35 + Math.random() * 0.85,
        size: 18 + Math.random() * 54,
        phase: Math.random() * Math.PI * 2,
        drift: 0.12 + Math.random() * 0.28,
        alpha: 0.035 + Math.random() * 0.075,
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
      pointer.x += (pointer.tx - pointer.x) * 0.055;
      pointer.y += (pointer.ty - pointer.y) * 0.055;
      ctx.clearRect(0, 0, width, height);

      const px = pointer.x * width;
      const py = pointer.y * height;
      const glow = ctx.createRadialGradient(px, py, 0, px, py, Math.min(360, width * 0.32));
      glow.addColorStop(0, "rgba(116,145,255,.105)");
      glow.addColorStop(0.42, "rgba(116,145,255,.035)");
      glow.addColorStop(1, "rgba(116,145,255,0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      const t = now / 1000;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      for (const g of glyphs) {
        g.y -= g.drift * 12 * dt;
        if (g.y < -70) g.y = height + 70;
        const parallaxX = (pointer.x - 0.5) * 46 * g.z;
        const parallaxY = (pointer.y - 0.5) * 34 * g.z;
        const wave = Math.sin(t * g.drift + g.phase) * 9;
        const x = g.x + parallaxX + wave;
        const y = g.y + parallaxY;
        const dx = x - px;
        const dy = y - py;
        const near = Math.max(0, 1 - Math.hypot(dx, dy) / 260);
        const alpha = g.alpha + near * 0.13;
        ctx.font = `${Math.round(g.size * g.z)}px "Noto Sans SC Local","Microsoft YaHei",sans-serif`;
        ctx.fillStyle = `rgba(184,201,255,${alpha.toFixed(3)})`;
        ctx.fillText(g.ch, x, y);
      }

      raf = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointer, { passive: true });
    if (!reduced) raf = requestAnimationFrame(draw);
    else {
      pointer.x = 0.5; pointer.y = 0.42;
      raf = requestAnimationFrame(draw);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
    };
  }, []);

  return <canvas ref={canvasRef} className="radical-field" aria-hidden="true" />;
}

const POSTERS = [
  {
    theme: "food",
    no: "01",
    industry: "东北菜馆",
    tag: "开业海报 / 菜单 / 外卖视觉",
    line1: "锅气",
    line2: "不糊弄",
    sub: "现炒现卖，回头客的第二食堂。",
    meta: "巷口小馆 · 概念演示",
  },
  {
    theme: "bake",
    no: "02",
    industry: "社区烘焙",
    tag: "新店视觉 / 包装 / 朋友圈物料",
    line1: "甜得",
    line2: "有分寸",
    sub: "不齁不装，街坊每天都想来一口。",
    meta: "南风制菓 · 概念演示",
  },
  {
    theme: "stay",
    no: "03",
    industry: "雪乡民宿",
    tag: "品牌识别 / 房型海报 / 短视频封面",
    line1: "来东北",
    line2: "睡热炕",
    sub: "窗外是雪，屋里有热乎的人情。",
    meta: "青屿民宿 · 概念演示",
  },
] as const;

export function HeroDeck() {
  const [flipped, setFlipped] = useState(false);
  const [theme, setTheme] = useState(0);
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
    const timer = window.setInterval(() => setTheme(i => (i + 1) % POSTERS.length), 3400);
    return () => window.clearInterval(timer);
  }, [reduced, flipped]);

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || event.pointerType === "touch") return;
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty("--rx", `${(-y * 6).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(x * 8).toFixed(2)}deg`);
    el.style.setProperty("--mx", `${((x + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${((y + 0.5) * 100).toFixed(1)}%`);
  };

  const resetTilt = () => {
    const el = stageRef.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  const poster = POSTERS[theme];

  return (
    <div className="hero-deck" aria-label="偏旁广告动态海报与价格卡">
      <div className="hd-halo" aria-hidden="true" />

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
          aria-label={flipped ? "翻转到动态海报" : "翻转查看实在价格"}
        >
          <span className={"hd-face hd-front hp-theme-" + poster.theme}>
            <span className="hp-blob hp-blob-a" aria-hidden="true" />
            <span className="hp-blob hp-blob-b" aria-hidden="true" />
            <span className="hp-giant" aria-hidden="true">{poster.theme === "food" ? "锅" : poster.theme === "bake" ? "菓" : "雪"}</span>

            <span className="hd-top hp-top mono">
              <b>PIANPANG / LIVE POSTER</b>
              <i>{poster.no}</i>
            </span>

            <span key={poster.theme} className="hp-content">
              <span className="hp-tag mono">{poster.tag}</span>
              <strong className="hp-title">
                {poster.line1}
                <em>{poster.line2}</em>
              </strong>
              <span className="hp-sub">{poster.sub}</span>
            </span>

            <span className="hp-bottom">
              <span>{poster.meta}</span>
              <em className="mono">FLIP ↻</em>
            </span>
            <span className="hp-progress" aria-hidden="true">
              {POSTERS.map((p, i) => <i key={p.theme} className={i === theme ? "is-on" : ""}>
                {i === theme && !flipped && !reduced && <b key={theme} />}
              </i>)}
            </span>
          </span>

          <span className="hd-face hd-back">
            <span className="hd-sheen" aria-hidden="true" />
            <span className="hd-top mono">
              <b>REAL PRICE / NO ROUTINE</b>
              <i>¥229</i>
            </span>
            <span className="hd-back-title">小单也有<br /><strong>源文件。</strong></span>
            <span className="hd-price">几百块 <small>起步 · 明码算账</small></span>
            <span className="hd-bottom">
              <span>合同 / 发票 / 修改轮次写清楚</span>
              <em className="mono">BACK ↻</em>
            </span>
          </span>
        </button>
      </div>

      <div className="hd-caption mono">LIVE BRAND POSTERS · FROM ¥229</div>
    </div>
  );
}
