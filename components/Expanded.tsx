"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import Link from "next/link";
import { site } from "@/content/site";
import type { Category } from "@/content/site";
import { useStudioScroll } from "./SmoothScrollProvider";
import { AddCartButton, openCart } from "./Shop";

const pad2 = (n: number) => String(n).padStart(2, "0");
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/* ============================================================
   GLOBAL CHROME · 场景导轨 + 阅读进度
   ============================================================ */
const SCENES = [
  { id: "home", no: "I", label: "剧场首屏" },
  { id: "showreel", no: "II", label: "品牌形象片" },
  { id: "ai-atelier", no: "III", label: "墨算 AI" },
  { id: "sanctuary", no: "IV", label: "东西星殿" },
  { id: "philosophy", no: "V", label: "偏旁四象" },
  { id: "gateway", no: "VI", label: "偏旁六境" },
  { id: "home-works", no: "VII", label: "精选作品" },
  { id: "statement", no: "VIII", label: "品牌态度" },
  { id: "mirror", no: "IX", label: "机械镜面" },
  { id: "contact", no: "X", label: "东印西缄" },
];

export function SceneRail() {
  const { go } = useStudioScroll();
  const [active, setActive] = useState("home");
  const bar = useRef<HTMLElement>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      const max = Math.max(1, doc.scrollHeight - window.innerHeight);
      if (bar.current) bar.current.style.transform = `scaleX(${clamp(window.scrollY / max, 0, 1).toFixed(4)})`;
      const mid = window.scrollY + window.innerHeight * .5;
      let cur = SCENES[0].id;
      for (const s of SCENES) {
        const el = document.getElementById(s.id);
        if (el && el.offsetTop <= mid) cur = s.id;
      }
      setActive(prev => (prev === cur ? prev : cur));
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return <>
    <div className="scroll-progress" aria-hidden="true"><i ref={bar} /></div>
    <nav className="scene-rail" aria-label="场景导轨">
      <span className="scene-rail-cap mono" aria-hidden="true">INDEX</span>
      {SCENES.map(s => <button key={s.id} type="button" className={"scene-dot" + (active === s.id ? " is-on" : "")}
        onClick={() => go(s.id)} aria-label={`${s.no} ${s.label}`} aria-current={active === s.id ? "true" : undefined}>
        <span className="scene-dot-no mono">{s.no}</span>
        <span className="scene-dot-label mono">{s.label}</span>
        <i aria-hidden="true" />
      </button>)}
    </nav>
  </>;
}

/* ============================================================
   GLOBAL CHROME · 水下环境音（Web Audio 实时合成，无素材文件）
   ============================================================ */
export function Soundscape() {
  const [on, setOn] = useState(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const onRef = useRef(false);

  useEffect(() => () => {
    const ctx = ctxRef.current;
    if (ctx) { ctx.close().catch(() => { }); ctxRef.current = null; masterRef.current = null; }
  }, []);

  const build = () => {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AC();
    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    // 1) low pad with slowly sweeping low-pass
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.value = 380; lp.Q.value = .8;
    lp.connect(master);
    ([[55, "sine", .5], [82.4, "sine", .26], [110, "triangle", .16], [164.8, "sine", .06]] as [number, OscillatorType, number][]).forEach(([f, type, g], i) => {
      const osc = ctx.createOscillator(); osc.type = type; osc.frequency.value = f;
      const gain = ctx.createGain(); gain.gain.value = g;
      const lfo = ctx.createOscillator(); lfo.frequency.value = .04 + i * .017;
      const lg = ctx.createGain(); lg.gain.value = 3.2;
      lfo.connect(lg); lg.connect(osc.detune); lfo.start();
      osc.connect(gain); gain.connect(lp); osc.start();
    });
    const flfo = ctx.createOscillator(); flfo.frequency.value = .055;
    const fg = ctx.createGain(); fg.gain.value = 170;
    flfo.connect(fg); fg.connect(lp.frequency); flfo.start();

    // 2) deep current: brown noise through band-pass, breathing gain
    const len = ctx.sampleRate * 3;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + .02 * w) / 1.02; data[i] = last * 3.2; }
    const noise = ctx.createBufferSource(); noise.buffer = buf; noise.loop = true;
    const bp = ctx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 460; bp.Q.value = .5;
    const ng = ctx.createGain(); ng.gain.value = .16;
    const nlfo = ctx.createOscillator(); nlfo.frequency.value = .085;
    const nlg = ctx.createGain(); nlg.gain.value = .085;
    nlfo.connect(nlg); nlg.connect(ng.gain); nlfo.start();
    noise.connect(bp); bp.connect(ng); ng.connect(master); noise.start();

    // 3) far shimmer
    const sh = ctx.createOscillator(); sh.type = "triangle"; sh.frequency.value = 587.3;
    const shg = ctx.createGain(); shg.gain.value = 0;
    const shlfo = ctx.createOscillator(); shlfo.frequency.value = .12;
    const shlg = ctx.createGain(); shlg.gain.value = .011;
    shlfo.connect(shlg); shlg.connect(shg.gain); shlfo.start();
    sh.connect(shg); shg.connect(master); sh.start();

    ctxRef.current = ctx; masterRef.current = master;
  };

  const toggle = async () => {
    try {
      if (!ctxRef.current) build();
      const ctx = ctxRef.current; const master = masterRef.current;
      if (!ctx || !master) return;
      const next = !onRef.current;
      onRef.current = next; setOn(next);
      if (next) {
        await ctx.resume();
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setTargetAtTime(.8, ctx.currentTime, .7);
      } else {
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setTargetAtTime(0, ctx.currentTime, .16);
        window.setTimeout(() => { if (!onRef.current) ctx.suspend().catch(() => { }); }, 700);
      }
    } catch { /* audio unavailable — stay silent */ }
  };

  return <button type="button" className={"sound-toggle" + (on ? " is-on" : "")} onClick={toggle}
    aria-pressed={on} aria-label={on ? "关闭环境音" : "打开环境音"}>
    <span className="sound-bars" aria-hidden="true"><i /><i /><i /><i /></span>
    <span className="mono sound-toggle-text">{on ? "水下音 · ON" : "环境音 · OFF"}</span>
  </button>;
}

/* ============================================================
   SCENE 04 · 字形实验室 — 给品牌名造一副骨架
   ============================================================ */
const FACES = [
  { id: "serif", label: "宋", css: '"Songti SC","Noto Serif SC","Source Han Serif SC","SimSun",serif', canvas: '"Songti SC","SimSun",serif' },
  { id: "sans", label: "黑", css: '"Noto Sans SC Local","Inter Tight Local","Microsoft YaHei",sans-serif', canvas: '"Noto Sans SC Local","Microsoft YaHei",sans-serif' },
  { id: "mono", label: "等宽", css: '"JetBrains Mono Local","Noto Sans SC Local",Consolas,monospace', canvas: '"JetBrains Mono Local",Consolas,monospace' },
] as const;
type FaceId = typeof FACES[number]["id"];

const PALETTES = [
  { id: "ink", label: "夜航", bg: "#0c0c0d", fg: "#f4f1e9", accent: "#7c8cff" },
  { id: "paper", label: "纸墨", bg: "#f4f1e9", fg: "#0c0c0d", accent: "#1e35ff" },
  { id: "cobalt", label: "钴蓝", bg: "#1e35ff", fg: "#f4f1e9", accent: "#d8ff3e" },
  { id: "acid", label: "荧光", bg: "#d8ff3e", fg: "#0c0c0d", accent: "#1e35ff" },
  { id: "coral", label: "朱砂", bg: "#ff5a36", fg: "#0c0c0d", accent: "#f4f1e9" },
];

export function GlyphLab() {
  const { go } = useStudioScroll();
  const [name, setName] = useState("偏旁");
  const [faceId, setFaceId] = useState<FaceId>("sans");
  const [paletteId, setPaletteId] = useState("ink");
  const [weight, setWeight] = useState(800);
  const [tracking, setTracking] = useState(.08);
  const [status, setStatus] = useState("");

  const face = FACES.find(f => f.id === faceId) || FACES[1];
  const pal = PALETTES.find(p => p.id === paletteId) || PALETTES[0];
  const text = (name.trim() || "偏旁").slice(0, 6);
  const previewSize = text.length >= 5 ? "clamp(44px, 8vw, 150px)" : text.length === 4 ? "clamp(56px, 10.4vw, 186px)" : "clamp(68px, 13.4vw, 232px)";

  const downloadPng = () => {
    try {
      const W = 1600, H = 900;
      const c = document.createElement("canvas"); c.width = W; c.height = H;
      const x = c.getContext("2d"); if (!x) return;
      x.fillStyle = pal.bg; x.fillRect(0, 0, W, H);
      // guides
      x.strokeStyle = pal.fg + "22"; x.lineWidth = 1;
      [H * .2, H * .5, H * .8].forEach(y => { x.beginPath(); x.moveTo(80, y); x.lineTo(W - 80, y); x.stroke(); });
      x.strokeRect(40.5, 40.5, W - 81, H - 81);
      // word
      const fontSize = text.length >= 5 ? 190 : text.length === 4 ? 240 : 310;
      x.font = `${weight} ${fontSize}px ${face.canvas}`;
      x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = pal.fg;
      const xc = x as CanvasRenderingContext2D & { letterSpacing?: string };
      if ("letterSpacing" in xc) xc.letterSpacing = (tracking * fontSize).toFixed(1) + "px";
      x.fillText(text, W / 2 + (tracking * fontSize) / 2, H / 2 + fontSize * .02);
      if ("letterSpacing" in xc) xc.letterSpacing = "0px";
      // caption
      x.font = "500 22px " + FACES[2].canvas; x.textAlign = "left"; x.textBaseline = "alphabetic";
      x.fillStyle = pal.fg; x.globalAlpha = .72;
      x.fillText("PIANPANG GLYPH LAB / 字形实验室", 80, H - 78);
      x.textAlign = "right";
      x.fillText(`${face.label} · ${weight} · ${tracking.toFixed(2)}em · ${pal.label}`, W - 80, H - 78);
      x.globalAlpha = 1;
      x.fillStyle = pal.accent; x.fillRect(80, 72, 18, 18);
      c.toBlob(blob => {
        if (!blob) { setStatus("导出失败，请换一个浏览器重试。"); return; }
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a"); a.href = url; a.download = `pianpang-glyph-${text}.png`;
        document.body.appendChild(a); a.click(); a.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 4000);
        setStatus(`已导出 PNG（1600 × 900）— pianpang-glyph-${text}.png`);
      }, "image/png");
    } catch { setStatus("导出失败，请换一个浏览器重试。"); }
  };
  const useInProject = () => {
    window.dispatchEvent(new CustomEvent("pianpang:prescribe", { detail: "品牌全案" }));
    go("contact");
  };

  return <section id="glyphlab" className="glyphlab paper page-pad" aria-labelledby="glyphlab-title">
    <div className="glyphlab-head">
      <div className="section-tag mono"><i />GLYPH LAB <span>/ 场景 04 · 字形实验室</span></div>
      <div className="glyphlab-title-row">
        <h2 id="glyphlab-title">给你的名字，<br />造一副骨架。</h2>
        <p>输入品牌名，换字形、调字重、挑一套颜色，实时看它长成字标的样子。<br />满意了，直接导出一张 1600 × 900 的 PNG。</p>
      </div>
    </div>
    <div className="gl-body">
      <div className="gl-stage" style={{ background: pal.bg, color: pal.fg, "--gl-accent": pal.accent } as CSSProperties}>
        <span className="gl-corner gl-c1" aria-hidden="true" /><span className="gl-corner gl-c2" aria-hidden="true" />
        <span className="gl-corner gl-c3" aria-hidden="true" /><span className="gl-corner gl-c4" aria-hidden="true" />
        <div className="gl-stage-top mono"><span>PIANPANG GLYPH LAB / 001</span><span>{face.label} · {weight} · {tracking.toFixed(2)}EM</span></div>
        <div className="gl-guides" aria-hidden="true"><i /><i /><i /></div>
        <div className="gl-preview" style={{ fontFamily: face.css, fontWeight: weight, letterSpacing: `${tracking}em`, fontSize: previewSize }}>{text}</div>
        <div className="gl-stage-bottom mono">
          <span className="gl-dot" style={{ background: pal.accent }} /><span>{pal.label} / {pal.bg}</span><span>{text.length} 字 · 1600 × 900</span>
        </div>
      </div>
      <div className="gl-panel">
        <label className="gl-field">
          <span className="mono">品牌名 / NAME — 最多 6 字</span>
          <input type="text" value={name} maxLength={6} onChange={e => setName(e.target.value)} placeholder="写下你的品牌名" aria-label="品牌名" />
        </label>
        <div className="gl-field">
          <span className="mono">字形 / FACE</span>
          <div className="gl-chips" role="group" aria-label="字形">
            {FACES.map(f => <button type="button" key={f.id} className={"gl-chip" + (f.id === faceId ? " is-on" : "")} onClick={() => setFaceId(f.id)} aria-pressed={f.id === faceId}>{f.label}</button>)}
          </div>
        </div>
        <div className="gl-field">
          <span className="mono">颜色 / PALETTE — {pal.label}</span>
          <div className="gl-swatches" role="group" aria-label="颜色">
            {PALETTES.map(p => <button type="button" key={p.id} className={"gl-swatch" + (p.id === paletteId ? " is-on" : "")} onClick={() => setPaletteId(p.id)}
              aria-pressed={p.id === paletteId} aria-label={`配色：${p.label}`} title={p.label}>
              <i style={{ background: p.bg }} /><b style={{ background: p.fg }} /><em style={{ background: p.accent }} />
            </button>)}
          </div>
        </div>
        <label className="gl-field">
          <span className="mono">字重 / WEIGHT — {weight}</span>
          <input type="range" min={300} max={900} step={50} value={weight} onChange={e => setWeight(Number(e.target.value))} />
        </label>
        <label className="gl-field">
          <span className="mono">字距 / TRACKING — {tracking.toFixed(2)}EM</span>
          <input type="range" min={-0.04} max={0.3} step={0.01} value={tracking} onChange={e => setTracking(Number(e.target.value))} />
        </label>
        <div className="gl-actions">
          <button type="button" className="gl-btn gl-btn-solid" onClick={useInProject}>把这款字标用进项目 <span>↗</span></button>
          <button type="button" className="gl-btn" onClick={downloadPng}>下载字标 PNG <span>↓</span></button>
        </div>
        <p className="gl-status" role="status">{status || "提示：这里的字标用于方向预览，正式交付会做字形修正与多尺寸适配。"}</p>
      </div>
    </div>
  </section>;
}

/* ============================================================
   SCENE 05 · 品牌体检 — 六题照见四维，生成偏方指数
   ============================================================ */
type DimId = "stand" | "recall" | "consist" | "act";
const DIMS: { id: DimId; label: string; en: string; cat: string; tip: string }[] = [
  { id: "stand", label: "辨识", en: "STAND OUT", cat: "visual", tip: "先把「一眼认出」交给视觉识别：一套能反复用的主色、符号与版式。" },
  { id: "recall", label: "记忆", en: "RECALL", cat: "content", tip: "你需要的是一句能被复述的话，和围绕它持续产出的内容。" },
  { id: "consist", label: "一致", en: "CONSISTENCY", cat: "brand", tip: "把散落的表达收拢成一套规范，让每个触点都像同一个人。" },
  { id: "act", label: "行动", en: "ACTION", cat: "commerce", tip: "补上最后一公里：让看到你的人知道下一步做什么，把心动变成咨询与下单。" },
];
const QUESTIONS: { q: string; options: { text: string; add: Partial<Record<DimId, number>> }[] }[] = [
  {
    q: "第一次见到你的人，最可能因为什么记住你？",
    options: [
      { text: "一个很抢眼的颜色或符号", add: { stand: 15, recall: 7 } },
      { text: "一句说得很准的话", add: { recall: 14, consist: 6 } },
      { text: "一个用了很久、很稳的名字", add: { consist: 11, act: 5 } },
    ],
  },
  {
    q: "把头像、招牌、包装、海报摆在一起，看起来像一家人吗？",
    options: [
      { text: "完全像，一眼就认得出是同一家", add: { consist: 16, stand: 6 } },
      { text: "有点像，但每次做出来都不太一样", add: { consist: 7, stand: 5 } },
      { text: "各长各的，全凭当时心情", add: { stand: 8 } },
    ],
  },
  {
    q: "客户看完你的介绍，知道下一步该做什么吗？",
    options: [
      { text: "很清楚：加微信 / 到店 / 下单", add: { act: 16 } },
      { text: "大概知道，但要多问几句", add: { act: 8, consist: 4 } },
      { text: "看情况，很多时候就滑走了", add: { stand: 6, recall: 4 } },
    ],
  },
  {
    q: "如果别人只能用一两个词形容你，你希望是哪一种？",
    options: [
      { text: "好看、有设计感", add: { stand: 12, recall: 6 } },
      { text: "靠谱、可以放心托付", add: { consist: 12, act: 6 } },
      { text: "有意思、和别人不一样", add: { recall: 12, stand: 8 } },
    ],
  },
  {
    q: "过去一年，你对外露出的内容是什么节奏？",
    options: [
      { text: "每个月都有，风格稳定", add: { consist: 10, recall: 8 } },
      { text: "偶尔发一发，看心情", add: { recall: 5, act: 4 } },
      { text: "几乎没怎么更新", add: { stand: 4, act: 3 } },
    ],
  },
  {
    q: "如果现在能补一块短板，你最想先解决哪个？",
    options: [
      { text: "让人一眼认出我", add: { stand: 16, recall: 4 } },
      { text: "让人记住我、还能复述给别人", add: { recall: 16 } },
      { text: "让人立刻来咨询、来下单", add: { act: 16 } },
    ],
  },
];

const lowestPriceOf = (cat: Category) => {
  const prices = cat.subcategories.flatMap(sub => sub.products)
    .map(p => Number(p.price.match(/[\d,]+/)?.[0].replace(/,/g, "")))
    .filter(Number.isFinite);
  return prices.length ? Math.min(...prices).toLocaleString("zh-CN") : null;
};

export function BrandCheck() {
  const { go } = useStudioScroll();
  const [stage, setStage] = useState<"intro" | "quiz" | "result">("intro");
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>(() => Array(QUESTIONS.length).fill(null));

  const scores = useMemo(() => {
    const base: Record<DimId, number> = { stand: 32, recall: 32, consist: 32, act: 32 };
    answers.forEach((optIdx, qi) => {
      if (optIdx == null) return;
      const add = QUESTIONS[qi].options[optIdx].add;
      (Object.keys(add) as DimId[]).forEach(k => { base[k] += add[k] || 0; });
    });
    (Object.keys(base) as DimId[]).forEach(k => { base[k] = clamp(Math.round(base[k]), 24, 98); });
    return base;
  }, [answers]);

  const ranked = DIMS.map(d => ({ ...d, score: scores[d.id] })).sort((a, b) => a.score - b.score);
  const low = ranked[0], high = ranked[ranked.length - 1];
  const spread = high.score - low.score;
  const typeName = low.score >= 74 ? "完整型品牌" : spread >= 30 ? "偏科型品牌" : "成长型品牌";
  const typeNote = low.score >= 74
    ? "四个维度都在线，你缺的不是补课，而是一次系统整合或一轮焕新，把已有的东西拧成一股绳。"
    : spread >= 30
      ? `有一味特别浓（${high.label} ${high.score} 分），也有一味明显偏淡（${low.label} ${low.score} 分）。先补短板，整体会立刻上一个台阶。`
      : `四维比较平均（${ranked.map(r => r.score).join(" / ")}），像一块还没刻字的石料——先立一个能被记住的符号，再谈扩张。`;
  const recCat = site.categories.find(c => c.id === low.cat);
  const recPrice = recCat ? lowestPriceOf(recCat) : null;

  const pick = (idx: number) => {
    setAnswers(prev => { const next = [...prev]; next[step] = idx; return next; });
    if (step === QUESTIONS.length - 1) setStage("result");
    else setStep(s => s + 1);
  };
  const restart = () => { setAnswers(Array(QUESTIONS.length).fill(null)); setStep(0); setStage("intro"); };
  const ask = () => {
    if (recCat) window.dispatchEvent(new CustomEvent("pianpang:prescribe", { detail: recCat.title }));
    go("contact");
  };

  // radar geometry: 4 axes (top/right/bottom/left)
  const R = 104, C = 150;
  const pt = (i: number, v: number) => {
    const a = (-90 + i * 90) * Math.PI / 180;
    return [C + Math.cos(a) * R * v, C + Math.sin(a) * R * v] as const;
  };
  const poly = (v: (i: number) => number) => DIMS.map((_, i) => pt(i, v(i)).join(",")).join(" ");
  const valPoly = poly(i => scores[DIMS[i].id] / 100);
  const labelsPos: { x: number; y: number; anchor: "middle" | "start" | "end" }[] = [{ x: C, y: C - R - 30, anchor: "middle" }, { x: C + R + 40, y: C, anchor: "start" }, { x: C, y: C + R + 40, anchor: "middle" }, { x: C - R - 40, y: C, anchor: "end" }];

  return <section id="checkup" className="checkup ink page-pad" aria-labelledby="checkup-title">
    <div className="checkup-head">
      <div className="section-tag mono"><i />BRAND CHECKUP <span>/ 场景 05 · 品牌体检</span></div>
      <div className="checkup-title-row">
        <h2 id="checkup-title">六个问题，<br />照见品牌四维。</h2>
        <p>辨识、记忆、一致、行动——四个维度各 100 分。<br />答完 6 题，得到一张偏方指数雷达图与一条调理建议。</p>
      </div>
    </div>
    <div className="ck-card">
      {stage === "intro" && <div className="ck-intro">
        <div className="ck-intro-dims">
          {DIMS.map((d, i) => <div className="ck-intro-dim" key={d.id}>
            <span className="mono">{pad2(i + 1)} / {d.en}</span>
            <strong>{d.label}</strong>
            <span className="ck-intro-bar"><i style={{ width: `${[72, 58, 46, 82][i]}%` }} /></span>
          </div>)}
        </div>
        <div className="ck-intro-cta">
          <div><span className="ck-big mono">06</span><span className="mono ck-big-note">QUESTIONS · ≈ 40 SEC</span></div>
          <p>没有标准答案，凭第一感觉选就好。结果只留在你的浏览器里。</p>
          <button type="button" className="ck-btn ck-btn-solid" onClick={() => { setStep(0); setStage("quiz"); }}>开始体检 <span>↗</span></button>
        </div>
      </div>}

      {stage === "quiz" && <div className="ck-quiz">
        <div className="ck-quiz-top">
          <span className="mono">QUESTION {pad2(step + 1)} / {pad2(QUESTIONS.length)}</span>
          <div className="ck-progress" aria-hidden="true"><i style={{ width: `${((step + (answers[step] != null ? 1 : 0)) / QUESTIONS.length) * 100}%` }} /></div>
        </div>
        <h3 key={step} className="ck-question">{QUESTIONS[step].q}</h3>
        <div className="ck-options" role="group" aria-label={QUESTIONS[step].q}>
          {QUESTIONS[step].options.map((o, i) => <button type="button" key={o.text} className={"ck-option" + (answers[step] === i ? " is-on" : "")} onClick={() => pick(i)}>
            <span className="mono ck-option-letter">{String.fromCharCode(65 + i)}</span>
            <span>{o.text}</span>
            <span className="ck-option-arrow" aria-hidden="true">→</span>
          </button>)}
        </div>
        <div className="ck-quiz-foot">
          <button type="button" className="ck-back" onClick={() => (step > 0 ? setStep(s => s - 1) : setStage("intro"))}>← 上一题</button>
          <button type="button" className="ck-back" onClick={restart}>重新开始</button>
        </div>
      </div>}

      {stage === "result" && <div className="ck-result">
        <div className="ck-radar">
          <svg viewBox="-60 -30 420 380" role="img" aria-label={`四维指数：${DIMS.map(d => `${d.label} ${scores[d.id]}`).join("，")}`}>
            {[.25, .5, .75, 1].map(v => <polygon key={v} points={poly(() => v)} fill="none" stroke="rgba(244,241,233,.16)" strokeWidth="1" />)}
            {DIMS.map((d, i) => { const [x, y] = pt(i, 1); return <line key={d.id} x1={C} y1={C} x2={x} y2={y} stroke="rgba(244,241,233,.16)" strokeWidth="1" />; })}
            <polygon points={valPoly} fill="rgba(124,140,255,.28)" stroke="#7c8cff" strokeWidth="1.6" strokeLinejoin="round" />
            {DIMS.map((d, i) => { const [x, y] = pt(i, scores[d.id] / 100); return <circle key={d.id} cx={x} cy={y} r="3.4" fill="#f4f1e9" stroke="#7c8cff" strokeWidth="1.6" />; })}
            {DIMS.map((d, i) => <text key={d.id} x={labelsPos[i].x} y={labelsPos[i].y} textAnchor={labelsPos[i].anchor} fill="rgba(244,241,233,.86)" fontSize="12" fontWeight="600">{d.label} {scores[d.id]}</text>)}
          </svg>
        </div>
        <div className="ck-diagnosis">
          <span className="mono ck-type-tag">DIAGNOSIS · {low.score >= 74 ? "BALANCED" : spread >= 30 ? "LOPSIDED" : "GROWING"}</span>
          <h3>{typeName}</h3>
          <p>{typeNote}</p>
          <div className="ck-bars">
            {DIMS.map(d => <div className="ck-bar-row" key={d.id}>
              <span className="mono">{d.label}</span>
              <span className="ck-bar"><i style={{ width: `${scores[d.id]}%`, background: d.id === low.id ? "#d8ff3e" : "#7c8cff" }} /></span>
              <b className="mono">{scores[d.id]}</b>
            </div>)}
          </div>
          <div className="ck-rx">
            <span className="mono">推荐偏方 / LOWEST DIMENSION</span>
            <strong>{low.tip}</strong>
            {recCat && <span className="ck-rx-meta mono">{recCat.title}{recPrice ? ` · 起步 ¥${recPrice}` : ""}</span>}
          </div>
          <div className="ck-actions">
            <button type="button" className="ck-btn ck-btn-solid" onClick={ask}>照这个方子聊聊 <span>↗</span></button>
            <button type="button" className="ck-btn" onClick={restart}>重新测一次</button>
          </div>
        </div>
      </div>}
    </div>
  </section>;
}

/* ============================================================
   工作室年表 — 十三年，一个字一个字写
   ============================================================ */
const TIMELINE = [
  { year: "2013", title: "一间小工作室", text: "三个人、两张桌子。在哈尔滨接下第一张海报，从此把「帮人把话讲清楚」当成一件正经事。" },
  { year: "2016", title: "第一个品牌全案", text: "从命名到包装，第一次把散落的偏旁拼成一个完整的字。客户说：终于像一家店了。" },
  { year: "2018", title: "成立影像小组", text: "买了第一台相机。开始自己拍片，发现 15 秒也能讲完一个完整的故事。" },
  { year: "2020", title: "搬进新办公室", text: "多了一面墙，专门放客户寄回来的成品：样册、瓶贴、菜单、门票。" },
  { year: "2022", title: "偏旁字典成型", text: "把十年做过的事归成八个偏旁——从「亻」到「囗」，服务第一次有了目录。" },
  { year: "2024", title: "合作第 200 个品牌", text: "从街角小店到全国连锁，变的是预算，不变的是那句「先搞清楚你是谁」。" },
  { year: "2025", title: "偏旁实验室", text: "开始把品牌做成可交互的网页与空间体验：声音、光、粒子，都成了传播的一部分。" },
  { year: "2026", title: "你在这里", text: "下一个字，想和你一起写。把想法带来，剩下的交给偏旁。" },
];

export function Timeline() {
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const nodes = listRef.current?.querySelectorAll<HTMLElement>(".tl-item");
    if (!nodes || !nodes.length) return;
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i)); });
    }, { rootMargin: "-42% 0px -42% 0px" });
    nodes.forEach(n => io.observe(n));
    return () => io.disconnect();
  }, []);
  return <section id="timeline" className="timeline ink page-pad" aria-labelledby="timeline-title">
    <div className="tl-head">
      <div className="section-tag mono"><i />THE LONG WALK <span>/ 工作室年表</span></div>
      <h2 id="timeline-title">一个字，<br />写了十三年。</h2>
    </div>
    <div className="tl-body">
      <aside className="tl-side" aria-hidden="true">
        <span className="tl-side-year">{TIMELINE[active].year}</span>
        <span className="mono">CHAPTER {pad2(active + 1)} / {pad2(TIMELINE.length)}</span>
        <div className="tl-side-bars">{TIMELINE.map((t, i) => <i key={t.year} className={i === active ? "is-on" : ""} />)}</div>
      </aside>
      <ol className="tl-list" ref={listRef}>
        {TIMELINE.map((t, i) => <li className={"tl-item" + (i === active ? " is-on" : "")} data-i={i} key={t.year}>
          <span className="tl-year mono">{t.year}</span>
          <div className="tl-copy"><h3>{t.title}</h3><p>{t.text}</p></div>
          <span className="tl-dot" aria-hidden="true" />
        </li>)}
      </ol>
    </div>
    <p className="tl-note mono">示例年表 · 仅作版式演示，以实际工作室历程为准</p>
  </section>;
}

/* ============================================================
   回声墙 — 客户说过的四句话
   ============================================================ */
const QUOTES = [
  { quote: "没有推翻重来，而是把我们十年的老品牌，翻译成了年轻人愿意拍照的样子。", name: "北纬47° 品牌负责人", tag: "品牌焕新", stars: 5 },
  { quote: "十五秒的片子，第一次让我们在展会上被陌生人主动提起。", name: "回响 LIVE 主理人", tag: "广告片", stars: 5 },
  { quote: "字体、色卡、贴纸、菜单——同一套东西，我们照着用了一年都没走样。", name: "慢慢咖啡 店长", tag: "视觉识别", stars: 5 },
  { quote: "他们问的问题比我们还较真，最后给的不是一叠方案，是一套能照着干的东西。", name: "山外山 品牌部", tag: "包装与内容", stars: 4 },
  { quote: "预算不高，本来只敢做一张海报，结果连朋友圈文案和菜单一起理顺了，进店的人明显多了。", name: "巷口小馆 老板", tag: "餐饮起步包", stars: 5 },
  { quote: "改到第三版我们自己都没方向了，他们反而把第一版的优点捡回来，成品比预期稳。", name: "青屿民宿 主理人", tag: "品牌视觉", stars: 5 },
];

function Stars({ n }: { n: number }) {
  return <span className="rv-stars" aria-label={`${n} 星评价`}>{Array.from({ length: 5 }, (_, i) => <i key={i} className={i < n ? "is-on" : ""}>★</i>)}</span>;
}

export function EchoWall() {
  const { go } = useStudioScroll();
  return <section id="echo" className="echo ink page-pad" aria-label="客户回声（示例）">
    <div className="echo-head">
      <div className="section-tag mono"><i />ECHO WALL <span>/ 客户评价</span></div>
      <div className="echo-title-row">
        <h2>他们说完，<br />我们才动笔。</h2>
        <div className="rv-summary">
          <strong>4.9<small>/5.0</small></strong>
          <Stars n={5} />
          <span className="mono">评价为版式示例 · 上线前替换为经授权的真实客户反馈</span>
        </div>
      </div>
    </div>
    <div className="echo-grid">
      {QUOTES.map((q, i) => <figure className={"echo-card rv-card" + (i % 2 ? " echo-card-alt" : "")} key={q.name}>
        <div className="rv-top"><Stars n={q.stars} /><span className="mono">{q.tag}</span></div>
        <span className="echo-mark" aria-hidden="true">“</span>
        <blockquote>{q.quote}</blockquote>
        <figcaption><strong>{q.name}</strong><span className="mono">示例评价 · 待真实授权替换</span></figcaption>
      </figure>)}
    </div>
    <div className="rv-cta">
      <p>下一条评价，希望来自你的品牌。</p>
      <button type="button" className="rv-btn" onClick={() => go("contact")}>免费聊一次需求 <span>↗</span></button>
    </div>
  </section>;
}

/* ============================================================
   价目总表 — 全部服务、全部明码标价，可搜索可筛选
   ============================================================ */
const money = (price: string) => {
  const m = price.match(/[\d,]+/);
  return m ? Number(m[0].replace(/,/g, "")) : 0;
};
const CATALOG = site.categories.map((cat, idx) => {
  const products = cat.subcategories.flatMap(sub => sub.products.map(p => ({ ...p, sub: sub.name })));
  const nums = products.map(p => money(p.price)).filter(n => n > 0);
  return { cat, idx, products, min: nums.length ? Math.min(...nums) : 0, from: lowestPriceOf(cat) };
});
const ALL_PRICES = CATALOG.flatMap(c => c.products.map(p => money(p.price))).filter(n => n > 0);
const PRICE_MIN = ALL_PRICES.length ? Math.min(...ALL_PRICES) : 0;
const PRICE_MAX = ALL_PRICES.length ? Math.max(...ALL_PRICES) : 0;
const PRICE_COUNT = CATALOG.reduce((n, c) => n + c.products.length, 0);

const BANDS = [
  { id: "all", label: "全部", lo: 0, hi: 999999 },
  { id: "low", label: "400 元以内", lo: 1, hi: 399 },
  { id: "mid", label: "400–599 元", lo: 400, hi: 599 },
  { id: "high", label: "600–799 元", lo: 600, hi: 799 },
  { id: "top", label: "800 元以上", lo: 800, hi: 999999 },
] as const;
type BandId = typeof BANDS[number]["id"];
const NEGOTIABLE = PRICE_COUNT - ALL_PRICES.length;

export function PriceIndex() {
  const [q, setQ] = useState("");
  const [band, setBand] = useState<BandId>("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const query = q.trim().toLowerCase();
  const bandDef = BANDS.find(b => b.id === band) || BANDS[0];
  const bandCount = (b: (typeof BANDS)[number]) => b.id === "all" ? PRICE_COUNT : ALL_PRICES.filter(n => n >= b.lo && n <= b.hi).length;

  const visible = CATALOG.map(entry => {
    const catText = `${entry.cat.title} ${entry.cat.en} ${entry.cat.tagline} ${entry.cat.subcategories.map(s => s.name).join(" ")}`.toLowerCase();
    const catHit = !!query && catText.includes(query);
    const products = entry.products.filter(p => {
      const price = money(p.price);
      if (price && (price < bandDef.lo || price > bandDef.hi)) return false;
      if (!price && band !== "all") return false;
      if (!query || catHit) return true;
      return `${p.name} ${p.desc} ${p.sub} ${p.price}`.toLowerCase().includes(query);
    });
    return { ...entry, products };
  }).filter(e => e.products.length > 0);
  const filtering = !!query || band !== "all";

  return <section id="pricing" className="pricing paper page-pad" aria-labelledby="pricing-title">
    <div className="pricing-head">
      <div className="section-tag mono"><i />PRICE INDEX <span>/ 价目总表</span></div>
      <div className="pricing-title-row">
        <h2 id="pricing-title">所有价格，<br />摊开来讲。</h2>
        <p>{site.categories.length} 类服务、{ALL_PRICES.length} 个明码标价{NEGOTIABLE > 0 ? `、${NEGOTIABLE} 项面议` : ""}，从 ¥{PRICE_MIN} 到 ¥{PRICE_MAX}。<br />按关键词或预算筛一筛，点开任意一类看明细。</p>
      </div>
    </div>
    <div className="pr-tools">
      <label className="pr-search">
        <span className="mono">SEARCH</span>
        <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="搜服务、小类或产品，如「海报」「短片」「包装」" aria-label="搜索价目" />
      </label>
      <div className="pr-bands" role="group" aria-label="按价格筛选">
        {BANDS.map(b => <button type="button" key={b.id} className={"pr-band" + (band === b.id ? " is-on" : "")} onClick={() => setBand(b.id)} aria-pressed={band === b.id}>
          {b.label}<span className="mono">{bandCount(b)}</span>
        </button>)}
      </div>
    </div>
    <div className="pr-list">
      {visible.map(entry => {
        const isOpen = filtering || openId === entry.cat.id;
        return <div className={"pr-cat" + (isOpen ? " is-open" : "") + (filtering ? " is-filtered" : "")} key={entry.cat.id} style={{ "--pc": entry.cat.color } as CSSProperties}>
          <button type="button" className="pr-row" onClick={() => setOpenId(openId === entry.cat.id ? null : entry.cat.id)} aria-expanded={isOpen}>
            <span className="mono pr-no">{pad2(entry.idx + 1)}</span>
            <span className="pr-swatch" aria-hidden="true" />
            <span className="pr-name"><strong>{entry.cat.title}</strong><small className="mono">{entry.cat.en} — {entry.cat.tagline}</small></span>
            <span className="pr-count mono">{entry.products.length} 项</span>
            <span className="pr-from mono">{entry.from ? `¥${entry.from} 起` : "面议"}</span>
            <span className="pr-plus" aria-hidden="true">+</span>
          </button>
          {isOpen && <div className="pr-body">
            {entry.products.map((p, i) => <div className="pr-prod" key={p.name + i}>
              <span className="mono pr-sub">{p.sub}</span>
              <strong className="pr-prod-name">{p.name}</strong>
              <span className="pr-desc">{p.desc}</span>
              <span className="pr-buy">
                <span className="pr-price"><b>{p.price}</b><small className="mono">{p.cycle}</small></span>
                {money(p.price) > 0 && <AddCartButton compact item={{
                  id: `price-${entry.cat.id}-${i}`,
                  name: p.name,
                  meta: `${entry.cat.title} / ${p.sub}`,
                  price: money(p.price),
                }} />}
              </span>
            </div>)}
            <Link className="pr-more" href={`/services/${entry.cat.id}`}>打开「{entry.cat.title}」完整页面 <span aria-hidden="true">↗</span></Link>
          </div>}
        </div>;
      })}
      {visible.length === 0 && <p className="pr-empty">没有匹配的价目。换个词试试，比如「品牌」「视频」「包装」，或点「全部」。</p>}
    </div>
    <p className="pr-note mono">价格均为起步参考，含修改轮次与交付范围以最终方案为准 · 共 {PRICE_COUNT} 项，{ALL_PRICES.length} 项明码标价{NEGOTIABLE > 0 ? `、${NEGOTIABLE} 项面议` : ""}</p>
  </section>;
}

/* ============================================================
   合作方式 — 单点 / 全案 / 年度陪跑
   ============================================================ */
export function Packages() {
  const { go } = useStudioScroll();
  const brand = site.categories.find(c => c.id === "brand");
  const brandFrom = brand ? lowestPriceOf(brand) : null;
  const plans = [
    {
      no: "01", name: "单点合作", en: "ONE THING", line: "先解决一个最要紧的问题。",
      fit: "已经有基础，只缺一个爆点，或一件能马上用的成品。",
      price: String(PRICE_MIN), unit: "起", cycle: "1–2 周", prefill: "其他", deep: false,
      items: ["任选 1 项服务，聚焦一个交付物", "2 轮修改 + 可编辑源文件", "1 次 30 分钟需求对齐", "附赠一份上线前检查清单"],
    },
    {
      no: "02", name: "标准全案", en: "THE FULL WORD", line: "把一个字，写完整。",
      fit: "品牌刚起步、要焕新，或者要推一个新品。",
      price: brandFrom || String(PRICE_MIN), unit: "起", cycle: "4–8 周", prefill: "品牌全案", deep: true,
      items: ["品牌策略、命名或口号", "视觉识别：主色、字体、版式", "3 件核心物料落地设计", "1 条 15 秒短片或 1 套主视觉", "全部源文件 + 品牌使用规范"],
    },
    {
      no: "03", name: "年度陪跑", en: "YEARLY PARTNER", line: "每个月，都有人替你盯着品牌。",
      fit: "需要持续内容与稳定输出的成长型品牌。",
      price: String(PRICE_MAX), unit: "起 / 月", cycle: "12 个月起", prefill: "文案与内容", deep: false,
      items: ["每月 1 个主选题 + 4 条短内容", "月度排期与数据复盘", "季度品牌体检与优化", "优先排期 + 专属沟通群", "年度交付一套品牌资产合集"],
    },
  ];
  const choose = (value: string) => {
    window.dispatchEvent(new CustomEvent("pianpang:prescribe", { detail: value }));
    go("contact");
  };
  return <section id="packages" className="packages page-pad" aria-labelledby="packages-title">
    <div className="packages-head">
      <div className="section-tag mono"><i />WAYS TO WORK TOGETHER <span>/ 合作方式</span></div>
      <div className="packages-title-row">
        <h2 id="packages-title">三种在一起<br />的方式。</h2>
        <p>不确定选哪种？先去做一次品牌体检，或者开一张偏方。<br />选定之后，会带着对应的项目类型进入咨询表单。</p>
      </div>
    </div>
    <div className="pk-grid">
      {plans.map(p => <article className={"pk-card" + (p.deep ? " pk-card-deep" : "")} key={p.name}>
        <div className="pk-top"><span className="mono">{p.no} / {p.en}</span><span className="mono pk-cycle">{p.cycle}</span></div>
        <h3>{p.name}</h3>
        <p className="pk-line">{p.line}</p>
        <p className="pk-fit"><span className="mono">适合</span>{p.fit}</p>
        <div className="pk-price"><span className="mono">¥</span><strong>{p.price}</strong><span className="mono">{p.unit}</span></div>
        <ul className="pk-items">
          {p.items.map(item => <li key={item}><i aria-hidden="true">✓</i>{item}</li>)}
        </ul>
        <div className="pk-actions">
          <button type="button" className="pk-cta" onClick={() => choose(p.prefill)}>选这个方式聊聊 <span aria-hidden="true">↗</span></button>
          <AddCartButton compact className="pk-add" item={{
            id: `pkg-${p.no}`,
            name: p.name,
            meta: p.cycle,
            price: Number(p.price) || PRICE_MIN,
          }} />
        </div>
      </article>)}
    </div>
    <p className="pk-note mono">以上为起步参考价，最终报价以需求范围与周期为准</p>
  </section>;
}

/* ============================================================
   团队 · 写字的人
   ============================================================ */
const TEAM = [
  { name: "林知远", en: "LIN ZHIYUAN", role: "创意总监", glyphs: ["讠", "心"], line: "先想清楚要说什么，再想怎么好看。", color: "#7c8cff" },
  { name: "苏晚", en: "SU WAN", role: "品牌设计", glyphs: ["目", "扌"], line: "一套系统要能被别人照着用，才算做完。", color: "#ff7a3e" },
  { name: "陈默", en: "CHEN MO", role: "影像导演", glyphs: ["耳", "足"], line: "十五秒，也要有一个完整的呼吸。", color: "#ff4fa0" },
  { name: "周一", en: "ZHOU YI", role: "内容与增长", glyphs: ["亻", "囗"], line: "发出去不是终点，被回应才是。", color: "#3ee6ff" },
];
const TEAM_FACTS: [string, string][] = [
  ["2013", "成立年份"],
  [String(site.radicals.length), "个偏旁 · 核心方法"],
  [String(site.categories.length), "类服务 · 明码标价"],
  ["3", "种合作方式"],
];

export function Team() {
  return <section id="team" className="team page-pad" aria-labelledby="team-title">
    <div className="team-head">
      <div className="section-tag mono"><i />THE PEOPLE <span>/ 团队</span></div>
      <div className="team-title-row">
        <h2 id="team-title">写字的人。</h2>
        <p>四个主理人，八块偏旁各有所长。项目由主理人亲自跟，<br />从第一句话到最后一版文件，不转手。</p>
      </div>
    </div>
    <div className="team-grid">
      {TEAM.map(m => <article className="team-card" key={m.name} style={{ "--tc": m.color } as CSSProperties}>
        <div className="team-avatar" aria-hidden="true">
          <span className="team-monogram">{m.name.slice(0, 1)}</span>
          <span className="team-glyphs">{m.glyphs.map(g => <i key={g}>{g}</i>)}</span>
        </div>
        <span className="mono team-role">{m.role} / {m.en}</span>
        <h3>{m.name}</h3>
        <p>{m.line}</p>
        <div className="team-tags mono">{m.glyphs.map(g => <span key={g}>负责「{g}」</span>)}</div>
      </article>)}
    </div>
    <div className="team-facts">
      {TEAM_FACTS.map(([n, label]) => <div key={label}><strong>{n}</strong><span className="mono">{label}</span></div>)}
    </div>
    <p className="team-note mono">示例团队 · 仅作版式演示，实际成员以工作室为准</p>
  </section>;
}

/* ============================================================
   ⌘K 命令面板 — 全站快速索引（场景 / 区块 / 服务 / 案例）
   ============================================================ */
const SECTION_LINKS = [
  { id: "categories", label: "服务分类", en: "SERVICES" },
  { id: "formats", label: "内容形态", en: "FORMATS" },
  { id: "ideas", label: "灵感拆解", en: "IDEAS" },
  { id: "radicals", label: "偏旁字典", en: "RADICALS" },
  { id: "glyphlab", label: "字形实验室", en: "GLYPH LAB" },
  { id: "checkup", label: "品牌体检", en: "CHECKUP" },
  { id: "prescription", label: "品牌偏方", en: "PRESCRIPTION" },
  { id: "slogan", label: "口号造句机", en: "SLOGAN FORGE" },
  { id: "pricing", label: "价目总表", en: "PRICE INDEX" },
  { id: "packages", label: "合作方式", en: "PACKAGES" },
  { id: "matrix", label: "套餐对比", en: "COMPARE" },
  { id: "estimator", label: "智能报价器", en: "ESTIMATOR" },
  { id: "makeover", label: "改造对比", en: "BEFORE / AFTER" },
  { id: "orderflow", label: "成交保障", en: "DEAL PROMISE" },
  { id: "fit", label: "合作筛选", en: "FIT CHECK" },
  { id: "booking", label: "预约沟通", en: "BOOK A CALL" },
  { id: "portal", label: "我的进度 / 意向单", en: "CLIENT CONSOLE" },
  { id: "timeline", label: "工作室年表", en: "TIMELINE" },
  { id: "team", label: "团队", en: "TEAM" },
  { id: "echo", label: "回声墙", en: "ECHO WALL" },
  { id: "contact", label: "联系 / 咨询", en: "CONTACT" },
];

type PaletteEntry = { key: string; group: string; label: string; sub?: string; hint: string; text: string; run: () => void };

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { go } = useStudioScroll();
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setQ(""); setActive(0);
    const t = window.setTimeout(() => inputRef.current?.focus(), 50);
    return () => window.clearTimeout(t);
  }, [open]);

  const entries = useMemo<PaletteEntry[]>(() => {
    const list: PaletteEntry[] = [];
    const jump = (id: string) => { onClose(); window.setTimeout(() => go(id), 90); };
    const coreSystems: PaletteEntry[] = [
      { key: "sys-services", group: "核心系统", label: "百宝典籍 · 25 大类明码", sub: "无卡片碑帖目录与悬浮羊皮报价卷", hint: "/services", text: "服务 价格 价目 25 百宝典籍 services", run: () => jump("categories") },
      { key: "sys-showreel", group: "核心系统", label: "AI 影像厅与定制需求大厅", sub: "6 条原创 AI 商业广告片 + 一键发需求", hint: "/showreel", text: "视频 宣传片 广告片 ai 短剧 朱砂契 showreel", run: () => jump("showreel") },
      { key: "sys-extract", group: "核心系统", label: "素材提取 · AI 商业预览引擎", sub: "上传图片 3 秒提取五色并出 6 套 AI 预览", hint: "/extract", text: "素材 提取 预览 ai 配色 海报 extract", run: () => jump("extract") },
      { key: "sys-portal", group: "核心系统", label: "会员印籍与个人实名认证中心", sub: "手机号一键注册登录 · GB 11643 实名凭证", hint: "/portal", text: "账号 登录 注册 手机 实名 认证 进度 portal kyc", run: () => jump("portal") },
      { key: "sys-support", group: "核心系统", label: "主理人微信 18382693016 / 在线客服", sub: "秒回智能客服 + 微信直连与留言工单", hint: "WECHAT", text: "微信 客服 联系 人工 18382693016 support wechat", run: () => { onClose(); window.dispatchEvent(new CustomEvent("pianpang:support-open", { detail: "chat" })); } },
    ];
    list.push(...coreSystems);
    SCENES.forEach(s => list.push({ key: "scene-" + s.id, group: "场景", label: s.label, sub: s.no, hint: "SCENE " + s.no, text: `${s.label} ${s.id} 场景 scene ${s.no}`, run: () => jump(s.id) }));
    SECTION_LINKS.forEach(s => {
      if (SCENES.some(x => x.id === s.id) || s.id === "categories") return;
      list.push({ key: "sec-" + s.id, group: "区块", label: s.label, hint: s.en, text: `${s.label} ${s.en} ${s.id}`, run: () => jump(s.id) });
    });
    site.categories.forEach(c => {
      const from = lowestPriceOf(c);
      list.push({
        key: "cat-" + c.id, group: "服务", label: c.title, sub: c.tagline, hint: from ? `¥${from} 起` : "面议",
        text: `${c.title} ${c.en} ${c.tagline} ${c.id} ${c.subcategories.map(s => s.name).join(" ")}`,
        run: () => window.dispatchEvent(new CustomEvent("pianpang:palette-category", { detail: c.id })),
      });
    });
    site.works.forEach((w, i) => list.push({
      key: "work-" + i, group: "案例", label: w.name, sub: w.title, hint: "CASE",
      text: `${w.name} ${w.title} ${w.tags.join(" ")} 案例 case work`,
      run: () => window.dispatchEvent(new CustomEvent("pianpang:palette-work", { detail: i })),
    }));
    return list;
  }, [go, onClose]);

  const query = q.trim().toLowerCase();
  const filtered = useMemo(() => query ? entries.filter(e => e.text.toLowerCase().includes(query)) : entries, [entries, query]);
  useEffect(() => { setActive(0); }, [query]);
  useEffect(() => {
    if (!open) return;
    const node = document.querySelector<HTMLElement>(".palette-item.is-on");
    node?.scrollIntoView({ block: "nearest" });
  }, [active, open]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive(a => Math.min(Math.max(0, filtered.length - 1), a + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive(a => Math.max(0, a - 1)); }
    else if (e.key === "Enter") { e.preventDefault(); filtered[active]?.run(); }
    else if (e.key === "Escape") { e.preventDefault(); onClose(); }
  };

  return <div className="palette" role="dialog" aria-modal="true" aria-label="全站快速索引"
    onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}>
    <div className="palette-panel">
      <div className="palette-input-row">
        <span className="mono palette-tag">⌘K INDEX</span>
        <input ref={inputRef} value={q} onChange={e => setQ(e.target.value)} onKeyDown={onKeyDown}
          placeholder="搜索场景、区块、服务、案例…" aria-label="搜索全站" />
        <button type="button" className="mono palette-esc" onClick={onClose}>ESC</button>
      </div>
      <div className="palette-list" role="listbox" aria-label="搜索结果">
        {filtered.length === 0 && <p className="palette-empty">没有找到「{q}」——试试「品牌」「视频」「价目」或「团队」。</p>}
        {filtered.map((item, i) => <button type="button" role="option" aria-selected={i === active} key={item.key}
          className={"palette-item" + (i === active ? " is-on" : "")} onMouseEnter={() => setActive(i)} onClick={() => item.run()}>
          <span className="mono palette-item-group">{item.group}</span>
          <span className="palette-item-label">{item.label}{item.sub && <small>{item.sub}</small>}</span>
          <span className="mono palette-item-hint">{item.hint}</span>
        </button>)}
      </div>
      <div className="palette-foot mono"><span>↑↓ 选择</span><span>↵ 打开</span><span>ESC 关闭</span><span>{filtered.length} 条结果</span></div>
    </div>
  </div>;
}


/* ============================================================
   口号造句机 — 选行业 / 语气，实时生成可复制的口号
   ============================================================ */
const FORGE_WORDS: Record<string, string[]> = {
  brand: ["好名字", "清晰定位", "品牌底气", "被记住的样子"],
  visual: ["标志", "配色", "整套视觉", "门面"],
  film: ["镜头", "短片", "故事感", "画面"],
  social: ["爆款选题", "日常更新", "粉丝互动", "网感"],
  offline: ["门店形象", "空间体验", "导视", "氛围感"],
  digital: ["小程序", "网页体验", "交互细节", "线上门面"],
  content: ["文案", "好故事", "心里话", "表达"],
  campaign: ["整合传播", "大事件", "声量", "节奏"],
  culture: ["文创", "IP 形象", "伴手礼", "文化味"],
  photo: ["照片", "美术指导", "质感", "光影"],
  artwork: ["插画", "海报", "手绘", "设计稿"],
  government: ["政策表达", "形象展示", "宣传物料", "公信力"],
  education: ["课件", "招生内容", "校园形象", "知识表达"],
  industry: ["产品手册", "工厂形象", "B 端信任", "硬实力"],
  fmcg: ["包装", "货架表现", "促销物料", "复购理由"],
  medical: ["专业形象", "科普内容", "信任感", "清晰说明"],
  automotive: ["车型亮点", "试驾内容", "门店物料", "速度感"],
  tech: ["产品发布", "技术表达", "发布会视觉", "科技感"],
  food: ["锅气", "招牌菜", "实在味道", "烟火气"],
  hotel: ["入住体验", "好环境", "回头客", "人情味"],
  motion: ["动态视觉", "3D 画面", "片头片尾", "节奏感"],
  media: ["投放策略", "媒介组合", "曝光", "转化"],
  events: ["发布会", "现场氛围", "活动视觉", "排面"],
  audio: ["播客", "声音标识", "配音", "听觉记忆"],
  commerce: ["详情页", "转化话术", "主图", "下单理由"],
};
const FORGE_FALLBACK = ["真本事", "好口碑", "过硬质量", "用心服务"];

type ToneId = "local" | "premium" | "warm" | "punch";
const FORGE_TONES: { id: ToneId; label: string; en: string }[] = [
  { id: "local", label: "东北实在嗑", en: "LOCAL" },
  { id: "premium", label: "高级感", en: "PREMIUM" },
  { id: "warm", label: "人情味", en: "WARM" },
  { id: "punch", label: "短平快", en: "PUNCH" },
];

const FORGE_TEMPLATES: Record<ToneId, ((n: string, w: string, c: string) => string)[]> = {
  local: [
    (n, w) => `${n}的${w}，这一块拿捏得死死的。`,
    (n, w) => `不整虚的，${n}只拿${w}说话。`,
    (n, w) => `东北人的实在，全在${n}的${w}里。`,
    (n, w) => `别的不敢说，${w}这方面，${n}是真不含糊。`,
    (n, w) => `来了就是自家人，${w}管够，${n}管到位。`,
    (n, w, c) => `在东北做${c}，靠的就是${w}和回头客。`,
    (n, w) => `日子要红火，${n}的${w}得先到位。`,
    (n, w) => `${n}不玩套路，${w}就是最大的排面。`,
  ],
  premium: [
    (n, w) => `${n}｜让每一次${w}，都值得被记住。`,
    (n, w) => `把${w}做到极致，是${n}给出的答案。`,
    (n, w, c) => `${c}的下一种可能，从${n}的${w}开始。`,
    (n, w) => `少即是多，${n}把${w}留给真正懂的人。`,
    (n, w) => `${n}，以克制的设计，放大${w}的价值。`,
    (n, w) => `时间会筛选${w}，而${n}选择长期主义。`,
    (n, w) => `不止是${w}，更是一套完整的品牌表达。`,
    (n, w) => `${n}——让品牌的每一面，都保持同一口气。`,
  ],
  warm: [
    (n, w) => `${n}知道，你要的不只是${w}，更是一份放心。`,
    (n, w) => `每一个认真生活的人，都值得被${n}认真对待。`,
    (n, w) => `${w}有温度，${n}有老朋友。`,
    (n) => `从第一次到每一次，${n}都在。`,
    (n, w) => `把${w}做好，把人放在心上，这是${n}的笨办法。`,
    (n, w) => `你负责好好生活，${n}负责把${w}安排明白。`,
    (n) => `熟悉的味道没变，${n}一直都在。`,
    (n, w) => `愿这份${w}，陪你走过很多个平常日子。`,
  ],
  punch: [
    (n, w) => `${n}：${w}到位，价格不废话。`,
    (n, w) => `好${w}，自己会说话。`,
    (n) => `选${n}，省心、省时、不花冤枉钱。`,
    (n, w) => `${w}拉满，就在${n}。`,
    (n, w) => `${n}一出手，${w}就有。`,
    (n, w) => `同样的预算，${n}给你更能打的${w}。`,
    (n) => `先解决问题，再谈好看——${n}。`,
    (n, w) => `${w}不将就，${n}不凑合。`,
  ],
};

const forgePick = <T,>(arr: T[], seed: number, salt: number): T =>
  arr[Math.abs(Math.floor(Math.sin(seed * 9973 + salt * 131) * 1e9)) % arr.length];

/* 整套文案包：副标语 / 海报标题 / 正文 / CTA / 朋友圈 / 短视频开头 */
type KitFns = {
  sub: ((n: string, w: string, c: string) => string)[];
  hero: ((n: string, w: string) => string)[];
  body: ((n: string, w: string, c: string) => string)[];
  cta: ((n: string) => string)[];
  moments: ((n: string, w: string) => string)[];
  hook: ((n: string, w: string, c: string) => string)[];
};
const KIT_COPY: Record<ToneId, KitFns> = {
  local: {
    sub: [(n, w) => `${n}，一家把${w}当回事的店。`, (n, w, c) => `在${c}这条街上，${n}靠实在攒口碑。`],
    hero: [(n, w) => `${w}到位，价格不废话`, (n, w) => `东北人的${w}，就认${n}`],
    body: [(n, w) => `不整花哨套路，${n}把${w}做扎实，让你花的每一分钱都看得见。`, (n, w) => `从进门到离开，${n}想让你感受到的就俩字：踏实。${w}管够，服务不糊弄。`],
    cta: [n => `现在就来${n}，尝一口实在的。`, n => `有需要直接招呼${n}，给你安排明白。`],
    moments: [(n, w) => `今天的${w}已就位，就等懂行的你。——${n}`, (n, w) => `老规矩：${w}不糊弄，价格不玩套路。${n}等你。`],
    hook: [(n, w, c) => `在东北做${c}，凭啥回头客越来越多？就靠${w}。`, (n, w) => `别划走，看看${n}家的${w}，是不是你想要的那口。`],
  },
  premium: {
    sub: [(n, w) => `${n}｜以克制的表达，重新定义${w}。`, (n, w, c) => `属于${c}的高级感，从${n}的每一处细节开始。`],
    hero: [(n, w) => `让${w}，成为一种审美`, (n) => `少即是多，${n}的长期主义`],
    body: [(n, w) => `${n}相信，真正的高级来自取舍。我们把${w}提炼成统一的视觉与语言，让品牌在每个触点都保持同一口气。`, (n, w) => `从第一印象到长期陪伴，${n}用系统的方法管理${w}，让一次选择成为可被反复验证的信任。`],
    cta: [n => `预约一次品牌沟通，看看${n}的答案。`, n => `与${n}一起，把下一次表达做到位。`],
    moments: [(n, w) => `关于${w}，${n}选择把时间花在细节里。`, (n, w) => `好的品牌不必大声，${w}自会被看见。——${n}`],
    hook: [(n, w) => `为什么越成熟的品牌，越在${w}上做减法？`, (n, w) => `30 秒，看${n}如何把${w}讲成一个完整的品牌故事。`],
  },
  warm: {
    sub: [(n) => `${n}，把你当老朋友的那家店。`, (n, w) => `关于${w}，${n}更在意你过得好不好。`],
    hero: [(n, w) => `${w}有温度，${n}有老朋友`, n => `从第一次，到每一次`],
    body: [(n, w) => `${n}记得你的偏好，也珍惜每一次相遇。我们把${w}做好，更把你放在心上。`, (n, w) => `日子由小事组成，${n}愿意把${w}这件小事，认真陪你做很久。`],
    cta: [n => `来坐坐，${n}给你留了位置。`, n => `有任何需要，随时找${n}，我们一直在。`],
    moments: [(n, w) => `熟悉的${w}，熟悉的位置，${n}等你回来。`, (n) => `被人放在心上的感觉，从${n}的一句问候开始。`],
    hook: [(n) => `你有多久，没被一家店认真记住了？`, (n) => `这一次，${n}想先听听你的故事。`],
  },
  punch: {
    sub: [(n, w) => `${n}：${w}能打，价格不废话。`, (n, w, c) => `做${c}，${n}只看结果。`],
    hero: [(n, w) => `${w}拉满，就在${n}`, n => `先解决问题，再谈好看`],
    body: [(n, w) => `同样的预算，${n}把${w}做到更能打。不绕弯、不注水，交付能直接用的结果。`, (n, w) => `从需求到成品，${n}砍掉无效环节，让${w}更快上线、更快被看见。`],
    cta: [n => `现在咨询，马上开干。`, n => `点这里，让${n}帮你搞定。`],
    moments: [(n, w) => `${w}到位，价格到位，${n}不墨迹。`, n => `别等同行先出圈——${n}，今天就能启动。`],
    hook: [(n, c) => `${c}的钱该怎么花？30 秒给你讲明白。`, (n, w) => `预算几百块，${n}能帮你解决什么？`],
  },
};

type KitRow = { key: string; label: string; en: string; text: string };

export function SloganForge() {
  const { go } = useStudioScroll();
  const [catId, setCatId] = useState("food");
  const [tone, setTone] = useState<ToneId>("local");
  const [name, setName] = useState("");
  const [seed, setSeed] = useState(1);
  const [mode, setMode] = useState<"lines" | "kit">("lines");
  const [copied, setCopied] = useState<string | null>(null);

  const cat = site.categories.find(c => c.id === catId) || site.categories[0];
  const words = FORGE_WORDS[cat.id] || FORGE_FALLBACK;
  const brand = name.trim() || (tone === "local" ? "咱这家店" : cat.title);

  const slogans = useMemo(() => {
    const tpls = FORGE_TEMPLATES[tone];
    const out: string[] = [];
    const used = new Set<number>();
    for (let i = 0; i < 6; i++) {
      let ti = Math.abs(Math.floor(Math.sin(seed * 7919 + i * 104729 + tone.length * 13) * 1e9)) % tpls.length;
      let guard = 0;
      while (used.has(ti) && guard++ < 12) ti = (ti + 1) % tpls.length;
      used.add(ti);
      const w = forgePick(words, seed, i + 3);
      out.push(tpls[ti](brand, w, cat.title));
    }
    return out;
  }, [tone, seed, brand, words, cat.title]);

  const kit = useMemo<KitRow[]>(() => {
    const k = KIT_COPY[tone];
    const w = forgePick(words, seed, 21);
    const pick = (fns: ((...a: string[]) => string)[], salt: number, ...args: string[]) =>
      forgePick(fns, seed, salt)(...args);
    return [
      { key: "slogan", label: "主 Slogan", en: "HEADLINE", text: slogans[0] },
      { key: "sub", label: "品牌副标语", en: "SUBLINE", text: pick(k.sub, 1, brand, w, cat.title) },
      { key: "hero", label: "海报主标题", en: "POSTER TITLE", text: pick(k.hero, 2, brand, w) },
      { key: "body", label: "海报 / 详情正文", en: "BODY COPY", text: pick(k.body, 3, brand, w, cat.title) },
      { key: "cta", label: "行动号召", en: "CALL TO ACTION", text: pick(k.cta, 4, brand) },
      { key: "moments", label: "朋友圈文案", en: "MOMENTS", text: pick(k.moments, 5, brand, w) },
      { key: "hook", label: "短视频前 3 秒", en: "VIDEO HOOK", text: pick(k.hook, 6, brand, w, cat.title) },
    ];
  }, [tone, seed, brand, words, cat.title, slogans]);

  const kitFullText = useMemo(
    () => `【${brand} · 整套文案初稿 / ${FORGE_TONES.find(t => t.id === tone)?.label}】\n` +
      kit.map(r => `\n${r.label}：\n${r.text}`).join("\n") +
      `\n\n——由偏旁广告「口号造句机」生成，正式交付以真人策划为准。`,
    [kit, brand, tone],
  );

  const copy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch { /* noop */ }
      ta.remove();
    }
    setCopied(key);
    window.setTimeout(() => setCopied(c => (c === key ? null : c)), 1600);
  };

  const askHuman = () => {
    window.dispatchEvent(new CustomEvent("pianpang:prescribe", { detail: cat.title }));
    go("contact");
  };

  return <section id="slogan" className="forge ink page-pad" aria-labelledby="forge-title">
    <div className="forge-head">
      <div className="section-tag mono"><i />SLOGAN FORGE <span>/ 口号造句机</span></div>
      <div className="forge-title-row">
        <h2 id="forge-title">好句子，<br />先造一炉。</h2>
        <p>选个行当、挑个语气，输入你的店名或产品名，先出 6 句找感觉。<br />机器写的是毛坯，真人文案还能接着打磨。</p>
      </div>
    </div>

    <div className="forge-panel">
      <div className="forge-modes" role="tablist" aria-label="生成模式">
        <button type="button" role="tab" aria-selected={mode === "lines"}
          className={"forge-mode" + (mode === "lines" ? " is-on" : "")} onClick={() => setMode("lines")}>
          灵感口号 <small className="mono">6 LINES</small>
        </button>
        <button type="button" role="tab" aria-selected={mode === "kit"}
          className={"forge-mode" + (mode === "kit" ? " is-on" : "")} onClick={() => setMode("kit")}>
          整套文案包 <small className="mono">FULL KIT · 7 个位置</small>
        </button>
      </div>
      <div className="forge-controls">
        <label className="forge-field">
          <span className="mono">行业 / 服务</span>
          <select value={catId} onChange={e => setCatId(e.target.value)} aria-label="选择行业">
            {site.categories.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
        </label>
        <label className="forge-field forge-name">
          <span className="mono">店名 / 产品名（可不填）</span>
          <input value={name} onChange={e => setName(e.target.value.slice(0, 18))} placeholder="比如：巷口修理铺" maxLength={18} />
        </label>
        <div className="forge-tones" role="group" aria-label="选择语气">
          {FORGE_TONES.map(t => <button type="button" key={t.id}
            className={"forge-tone" + (tone === t.id ? " is-on" : "")}
            onClick={() => { setTone(t.id); setSeed(s => s + 1); }} aria-pressed={tone === t.id}>
            {t.label}<small className="mono">{t.en}</small>
          </button>)}
        </div>
        <button type="button" className="forge-shuffle" onClick={() => setSeed(s => s + 1)}>换一批 <span aria-hidden="true">↻</span></button>
      </div>

      {mode === "lines" ? (
        <div className="forge-grid">
          {slogans.map((s, i) => <article className="forge-card" key={`${tone}-${seed}-${i}`}>
            <span className="mono forge-no">{String(i + 1).padStart(2, "0")}</span>
            <p>{s}</p>
            <button type="button" className="forge-copy" onClick={() => copy(s, "line-" + i)} aria-label={`复制第 ${i + 1} 句`}>
              {copied === "line-" + i ? "已复制 ✓" : "复制"}
            </button>
          </article>)}
        </div>
      ) : (
        <div className="kit">
          <div className="kit-bar">
            <span className="mono">已按「{cat.title} · {FORGE_TONES.find(t => t.id === tone)?.label}」生成 {kit.length} 个常用位置，店名与行业可继续调整。</span>
            <button type="button" className="kit-copy-all" onClick={() => copy(kitFullText, "all")}>
              {copied === "all" ? "整套已复制 ✓" : "一键复制整套文案"}
            </button>
          </div>
          <div className="kit-grid">
            {kit.map((row, i) => <article className="kit-row" key={row.key}>
              <div className="kit-label"><span className="mono">{String(i + 1).padStart(2, "0")} / {row.en}</span><strong>{row.label}</strong></div>
              <p>{row.text}</p>
              <button type="button" className="forge-copy" onClick={() => copy(row.text, row.key)}>
                {copied === row.key ? "已复制 ✓" : "复制"}
              </button>
            </article>)}
          </div>
        </div>
      )}

      <div className="forge-foot">
        <p className="mono">概念生成结果，可免费找灵感；正式命名、口号与商标可用性以真人交付为准。</p>
        <button type="button" className="forge-cta" onClick={askHuman}>让真人文案改一版 <span aria-hidden="true">↗</span></button>
      </div>
    </div>
  </section>;
}

/* ============================================================
   改造对比 — 概念版「改造前 / 改造后」拖拽对比
   说明：视觉为代码绘制的概念演示，非真实客户稿件；接入真实案例后
   可把 before/after 节点替换为图片。
   ============================================================ */
type Makeover = {
  id: string;
  industry: string;
  name: string;
  color: string;
  beforeTitle: string;
  beforeLines: string[];
  afterKicker: string;
  afterTitle: [string, string];
  afterSub: string;
  afterCta: string;
  points: string[];
};

const MAKEOVERS: Makeover[] = [
  {
    id: "eat", industry: "餐饮小馆", name: "巷口小馆", color: "#d07a49",
    beforeTitle: "开业大酬宾",
    beforeLines: ["全场 8 折", "啤酒买一送一", "充 500 送 100", "招牌菜特价 19.9", "地址：XX 路 XX 号"],
    afterKicker: "巷口小馆 · 东北家常菜",
    afterTitle: ["锅气", "不糊弄"],
    afterSub: "现炒现卖 · 回头客的第二食堂",
    afterCta: "今日营业中 11:00–21:00",
    points: ["一句主张替代五条促销堆砌，先让人记住", "暖棕 + 米白统一门头、菜单与外卖视觉", "营业时间与招牌菜前置，降低到店决策成本"],
  },
  {
    id: "shop", industry: "零售门店", name: "南风制菓", color: "#d9567d",
    beforeTitle: "周年庆 全场特惠",
    beforeLines: ["满 199 减 50", "会员双倍积分", "礼盒 8.8 折", "扫码进群领券", "限时 3 天"],
    afterKicker: "南风制菓 · 手作点心",
    afterTitle: ["一口", "回到小时候"],
    afterSub: "当日现烤 · 城市伴手礼",
    afterCta: "到店试吃 / 礼盒可预订",
    points: ["把折扣海报换成有温度的品牌主张", "包装、价签、手提袋形成同一套识别", "礼盒场景明确，提升客单价与送礼转化"],
  },
  {
    id: "stay", industry: "民宿文旅", name: "青屿民宿", color: "#4e9c88",
    beforeTitle: "特价房 欢迎预订",
    beforeLines: ["标准间 268 起", "免费 WiFi", "独立卫浴", "接送服务", "电话 138-XXXX-XXXX"],
    afterKicker: "青屿民宿 · 山野小院",
    afterTitle: ["把日子", "过慢一点"],
    afterSub: "山景房 · 庭院早餐 · 团建包院",
    afterCta: "本周房态可约 · 点击咨询",
    points: ["从参数罗列改为可感知的度假场景", "统一摄影色调与房型命名，提升点击欲", "包院/早餐等溢价服务被清楚看见"],
  },
];

function BeforePoster({ m }: { m: Makeover }) {
  return <div className="mk-poster mk-before-poster">
    <span className="mk-poster-tag mono">BEFORE / 改造前</span>
    <div className="mk-before-head">{m.beforeTitle}</div>
    <div className="mk-before-lines">
      {m.beforeLines.map((t, i) => <p key={t} className={i === 0 ? "is-hot" : ""} style={{ fontSize: i % 2 ? "clamp(9px,1.5vw,15px)" : "clamp(11px,1.9vw,19px)" }}>{t}</p>)}
    </div>
    <div className="mk-before-qr" aria-hidden="true" />
  </div>;
}

function AfterPoster({ m }: { m: Makeover }) {
  return <div className="mk-poster mk-after-poster" style={{ "--mk": m.color } as CSSProperties}>
    <span className="mk-poster-tag mono">AFTER / 改造后</span>
    <div className="mk-after-kicker mono">{m.afterKicker}</div>
    <div className="mk-after-title">
      <span>{m.afterTitle[0]}</span>
      <span>{m.afterTitle[1]}</span>
      <i aria-hidden="true" />
    </div>
    <p className="mk-after-sub">{m.afterSub}</p>
    <span className="mk-after-cta">{m.afterCta}</span>
    <span className="mk-after-seal" aria-hidden="true">偏</span>
  </div>;
}

export function MakeoverCompare() {
  const { go } = useStudioScroll();
  const [activeId, setActiveId] = useState(MAKEOVERS[0].id);
  const [pos, setPos] = useState(50);
  const m = MAKEOVERS.find(x => x.id === activeId) || MAKEOVERS[0];

  const choose = (id: string) => { setActiveId(id); setPos(50); };
  const ask = () => {
    window.dispatchEvent(new CustomEvent("pianpang:prescribe", { detail: "视觉识别" }));
    go("contact");
  };

  return <section id="makeover" className="makeover paper page-pad" aria-labelledby="makeover-title">
    <div className="mk-head">
      <div className="section-tag mono"><i />BEFORE / AFTER <span>/ 改造对比</span></div>
      <div className="mk-title-row">
        <h2 id="makeover-title">同样的预算，<br />换一种被看见的方式。</h2>
        <p>拖动中间的分隔线，对比「信息堆砌」和「品牌表达」的差别。<br />以下为代码绘制的概念演示，正式案例可替换为你的真实稿件。</p>
      </div>
    </div>

    <div className="mk-tabs" role="tablist" aria-label="选择行业示例">
      {MAKEOVERS.map(x => <button type="button" role="tab" aria-selected={x.id === activeId} key={x.id}
        className={"mk-tab" + (x.id === activeId ? " is-on" : "")} onClick={() => choose(x.id)}>
        <small className="mono">{x.industry}</small>{x.name}
      </button>)}
    </div>

    <div className="mk-body">
      <div className="mk-compare">
        <BeforePoster m={m} />
        <div className="mk-after-layer" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <AfterPoster m={m} />
        </div>
        <div className="mk-divider" style={{ left: `${pos}%` }} aria-hidden="true">
          <span>⇆</span>
        </div>
        <input className="mk-range" type="range" min={4} max={96} value={pos}
          onChange={e => setPos(Number(e.target.value))} aria-label="拖动对比改造前后" />
      </div>
      <aside className="mk-notes">
        <span className="mono">WHAT CHANGED / 改造要点</span>
        <h3>{m.name} · {m.industry}</h3>
        <ul>
          {m.points.map((p, i) => <li key={p}><i className="mono">{pad2(i + 1)}</i>{p}</li>)}
        </ul>
        <button type="button" className="mk-cta" onClick={ask}>我也要这样改造 <span>↗</span></button>
        <p className="mono mk-disclaimer">概念演示 · 非真实客户数据；效果因行业与执行范围而异。</p>
      </aside>
    </div>
  </section>;
}

/* ============================================================
   下单流程可视化 — 从方案单到交付的六步
   ============================================================ */
const ORDER_STEPS = [
  { no: "01", title: "挑选服务", desc: "在价目表、套餐或方案单里选定内容，价格公开透明。" },
  { no: "02", title: "生成意向单", desc: "填写称呼与联系方式，不产生任何扣款，先把需求说清楚。" },
  { no: "03", title: "确认范围", desc: "主理人沟通确认交付清单、工期、修改轮次与最终报价。" },
  { no: "04", title: "签约启动", desc: "合同与发票齐全，按阶段支付启动金，项目排期开工。" },
  { no: "05", title: "初稿与修改", desc: "按节点同步初稿，在约定轮次内修改，不无限拉扯。" },
  { no: "06", title: "验收交付", desc: "结清尾款，交付可编辑源文件、字体规范与使用说明。" },
];
const ORDER_TRUST = ["明码标价", "约定修改轮次", "源文件交付", "合同 / 发票", "分阶段付款", "资料保密"];

export function OrderFlow() {
  const { go } = useStudioScroll();
  return <section id="orderflow" className="orderflow ink page-pad" aria-labelledby="orderflow-title">
    <div className="of-head">
      <div className="section-tag mono"><i />HOW TO ORDER <span>/ 成交流程</span></div>
      <div className="of-title-row">
        <h2 id="orderflow-title">从挑选项到拿到文件，<br />六步走完。</h2>
        <p>几百元的小单也按同一套流程走：先确认、再开工，每一步都有交代。</p>
      </div>
    </div>

    <ol className="of-steps">
      {ORDER_STEPS.map((s, i) => <li className="of-step" key={s.no}>
        <div className="of-dot"><span className="mono">{s.no}</span>{i < ORDER_STEPS.length - 1 && <i aria-hidden="true" />}</div>
        <h3>{s.title}</h3>
        <p>{s.desc}</p>
      </li>)}
    </ol>

    <div className="of-trust">
      {ORDER_TRUST.map(t => <span key={t}><i aria-hidden="true">✓</i>{t}</span>)}
    </div>

    <div className="of-actions">
      <button type="button" className="of-primary" onClick={() => go("packages")}>去选套餐 <span>↗</span></button>
      <button type="button" className="of-ghost" onClick={openCart}>打开我的方案单</button>
    </div>
    <p className="of-note mono">
      当前为「意向订单 + 人工确认」：提交后由主理人对接付款与合同；接入微信 / 支付宝商户号后可升级为在线直接下单支付。
    </p>
  </section>;
}
