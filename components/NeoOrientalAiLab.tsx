"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useStudioScroll } from "./SmoothScrollProvider";
import { rememberInquiryPatch } from "@/lib/inquiryHandoff";

/* ============================================================
   墨算天工 · NEO-ORIENTAL × AI 互动实验室
   1. 实时「水墨 × 神经网络拓扑」Canvas 物理画布（鼠标引力、点击释放朱砂神经脉冲）
   2. 真实可交互「AI 偏旁品牌即时推演仪」（输入品牌名/选行业 → 实时生成偏旁基因、高定口号、东方色卡、电影分镜提示词 + 一键导出概念卡 PNG）
   ============================================================ */

type PresetKey = "tea" | "fashion" | "tech" | "space";

type SynthesisResult = {
  brand: string;
  radical: string;
  radicalName: string;
  greekAxis: string;
  slogan: string;
  manifesto: string;
  palette: { name: string; en: string; hex: string }[];
  filmPrompt: string;
  vectorScore: string;
  signatureSeal: string;
};

const PRESETS: { key: PresetKey; label: string; brand: string; industry: string; radical: string }[] = [
  { key: "tea", label: "东方新茶饮", brand: "山岚茶舍", industry: "东方新茶饮", radical: "氵" },
  { key: "fashion", label: "高定独立设计", brand: "素帛高定", industry: "独立东方服饰", radical: "纟" },
  { key: "tech", label: "AI 未来硬件", brand: "星穹智造", industry: "人工智能硬件", radical: "金" },
  { key: "space", label: "城市美学空间", brand: "既白美术馆", industry: "当代文化空间", radical: "门" },
];

const RADICAL_BANK = [
  {
    match: /茶|水|酒|饮|咖|海|雾|泉|酿|岚|溪|湖/,
    radical: "氵",
    radicalName: "水部 · 流动意境",
    greekAxis: "ΥΔΩΡ · FLUIDITY",
    sloganTpl: (b: string) => `「${b}」—— 以一滴山水留白，酿出时间的回甘。`,
    manifesto: "融合宋代点茶留白与 AI 流体力学粒子，将味觉体验转化为可感知的东方光影涟漪。",
    palette: [
      { name: "深渊墨蓝", en: "ABYSS INK", hex: "#07101E" },
      { name: "汝窑天青", en: "SONG CELADON", hex: "#5FE3D4" },
      { name: "秘色鎏金", en: "MOLTEN GOLD", hex: "#DFC082" },
    ],
    promptTpl: (b: string) =>
      `东方极简电影感广告首帧，品牌「${b}」，深海午夜蓝与汝窑天青水波微距，一缕流金光束穿透水雾，极细宋体留白构图，Anamorphic 8K`,
    seal: "润",
  },
  {
    match: /衣|服|织|帛|锦|绣|妆|香|美|奢|高定|饰|玉/,
    radical: "纟",
    radicalName: "丝部 · 经纬织造",
    greekAxis: "ΝΗΜΑ · TEXTURE",
    sloganTpl: (b: string) => `「${b}」—— 织一寸东方克制，披一身流动锋芒。`,
    manifesto: "用中世纪金箔经纬线对接东方丝绸肌理，以 AI 生成式纹样重塑高定品牌的感官边界。",
    palette: [
      { name: "玄漆夜黑", en: "OBSIDIAN LACQUER", hex: "#080B13" },
      { name: "宫墙朱砂", en: "VERMILION SEAL", hex: "#C83226" },
      { name: "香槟织金", en: "CHAMPAGNE SILK", hex: "#E6C78A" },
    ],
    promptTpl: (b: string) =>
      `高定东方时装大片，品牌「${b}」，逆光下玄黑与香槟金半透明丝绸在暗调空间中缓慢舒展，一滴朱砂光晕掠过织物纹理，电影级 8K`,
    seal: "织",
  },
  {
    match: /智|科|AI|数|电|星|穹|光|算|云|机|车|硬|工|码/i,
    radical: "金",
    radicalName: "金部 · 精密铸器",
    greekAxis: "ΤΕΧΝΗ · NEURAL CRAFT",
    sloganTpl: (b: string) => `「${b}」—— 让冰冷算力，长出东方器物的温度。`,
    manifesto: "告别廉价赛博紫蓝，以青铜器礼序 × 帕特农精密比例 × 神经天青光网，定义下一代科技审美。",
    palette: [
      { name: "星渊玄铁", en: "NEURAL OBSIDIAN", hex: "#060911" },
      { name: "天青神经", en: "CELADON PULSE", hex: "#5FE3D4" },
      { name: "古铜真金", en: "ASTROLABE GOLD", hex: "#D8B572" },
    ],
    promptTpl: (b: string) =>
      `未来新东方科技产品宣传片，品牌「${b}」，暗黑深渊中悬浮的液态琉璃与精密黄铜星盘结构，汝窑天青神经网络微光沿金线流动，Apple 级工业光影 8K`,
    seal: "铸",
  },
  {
    match: /书|馆|店|宿|居|屋|空间|建|城|院|展|艺|白|剧|影|画/,
    radical: "门",
    radicalName: "门部 · 空间场域",
    greekAxis: "ΤΟΠΟΣ · SANCTUARY",
    sloganTpl: (b: string) => `「${b}」—— 推开一扇静默之门，步入自有光影的场域。`,
    manifesto: "以雅典柱廊光影切割东方院落景深，让线上官网与线下空间成为同一场沉浸式展览。",
    palette: [
      { name: "温润宣纸", en: "MUSEUM XUAN", hex: "#F4F0E8" },
      { name: "黛墨石青", en: "DEEP SLATE", hex: "#132033" },
      { name: "鎏金檐光", en: "TEMPLE GOLD", hex: "#D4AF6A" },
    ],
    promptTpl: (b: string) =>
      `建筑美学电影空镜，品牌「${b}」，巨型深蓝石窟与雅典极简立柱间倾泻一束金色丁达尔天光，镜面水池倒映东方留白剪影，8K`,
    seal: "境",
  },
];

function synthesizeBrand(rawName: string, rawIndustry: string): SynthesisResult {
  const brand = rawName.trim() || "偏旁实验品牌";
  const combined = `${brand} ${rawIndustry}`;
  const found = RADICAL_BANK.find(item => item.match.test(combined)) || RADICAL_BANK[2];

  // Deterministic pseudo-telemetry hash so each brand name produces a unique latent signature
  let hash = 0;
  for (let i = 0; i < combined.length; i++) {
    hash = ((hash << 5) - hash + combined.charCodeAt(i)) | 0;
  }
  const resonance = (91.4 + (Math.abs(hash) % 78) / 10).toFixed(1);

  return {
    brand,
    radical: found.radical,
    radicalName: found.radicalName,
    greekAxis: found.greekAxis,
    slogan: found.sloganTpl(brand),
    manifesto: found.manifesto,
    palette: found.palette,
    filmPrompt: found.promptTpl(brand),
    vectorScore: `${resonance}%`,
    signatureSeal: found.seal,
  };
}

export function NeoOrientalAiLab() {
  const { go } = useStudioScroll();
  const [brandInput, setBrandInput] = useState("星穹智造");
  const [industryInput, setIndustryInput] = useState("人工智能硬件");
  const [activePreset, setActivePreset] = useState<PresetKey>("tech");
  const [pulseCount, setPulseCount] = useState(0);
  const [synthesizing, setSynthesizing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const shockwavesRef = useRef<{ x: number; y: number; r: number; alpha: number; color: string }[]>([]);

  const result = useMemo(
    () => synthesizeBrand(brandInput, industryInput),
    [brandInput, industryInput]
  );

  const triggerPulse = useCallback((cx?: number, cy?: number, color = "#5FE3D4") => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    shockwavesRef.current.push({
      x: cx ?? rect.width * 0.5,
      y: cy ?? rect.height * 0.5,
      r: 12,
      alpha: 0.95,
      color,
    });
  }, []);

  const runSynthesis = (nextBrand?: string, nextIndustry?: string) => {
    if (nextBrand !== undefined) setBrandInput(nextBrand);
    if (nextIndustry !== undefined) setIndustryInput(nextIndustry);
    setSynthesizing(true);
    setPulseCount(c => c + 1);
    triggerPulse(undefined, undefined, "#C83226");
    window.setTimeout(() => triggerPulse(undefined, undefined, "#5FE3D4"), 160);
    window.setTimeout(() => setSynthesizing(false), 540);
  };

  /* Real-time Interactive Neural-Ink Constellation Canvas */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = true;
    let t = 0;

    type Node = {
      bx: number; by: number; x: number; y: number;
      vx: number; vy: number; r: number; ph: number; celadon: boolean;
    };
    let nodes: Node[] = [];
    const pointer = { x: -999, y: -999, active: false };

    const seed = () => {
      const count = w < 520 ? 48 : 82;
      const cx = w * 0.5;
      const cy = h * 0.5;
      const maxR = Math.min(w, h) * 0.41;
      nodes = Array.from({ length: count }, (_, i) => {
        // Arrange along golden-angle phyllotaxis spiral (φ = 1.618!) so Athens + Oriental + AI fuse mathematically
        const frac = (i + 0.5) / count;
        const radius = Math.sqrt(frac) * maxR;
        const angle = i * 2.399963229728653; // Golden Angle!
        const bx = cx + Math.cos(angle) * radius;
        const by = cy + Math.sin(angle) * radius;
        return {
          bx, by, x: bx, y: by,
          vx: 0, vy: 0,
          r: 1.4 + (i % 4) * 0.65,
          ph: i * 0.37,
          celadon: i % 3 === 0,
        };
      });
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };
    const onLeave = () => { pointer.active = false; };
    const onDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      shockwavesRef.current.push({ x, y, r: 8, alpha: 0.95, color: "#C83226" });
      shockwavesRef.current.push({ x, y, r: 2, alpha: 0.75, color: "#5FE3D4" });
      // Impart gentle outward velocity impulse to nearby nodes
      for (const n of nodes) {
        const dx = n.x - x;
        const dy = n.y - y;
        const dist = Math.hypot(dx, dy);
        if (dist < 180 && dist > 1) {
          const force = (1 - dist / 180) * 6.5;
          n.vx += (dx / dist) * force;
          n.vy += (dy / dist) * force;
        }
      }
    };

    canvas.addEventListener("pointermove", onMove, { passive: true });
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("pointerdown", onDown);

    const draw = () => {
      t += 0.014;
      ctx.clearRect(0, 0, w, h);

      const cx = w * 0.5;
      const cy = h * 0.5;

      // Subtle atmospheric Song-Celadon × Abyssal Gold core aura
      const aura = ctx.createRadialGradient(cx, cy, 8, cx, cy, Math.min(w, h) * 0.48);
      aura.addColorStop(0, "rgba(95, 227, 212, 0.13)");
      aura.addColorStop(0.45, "rgba(216, 181, 114, 0.065)");
      aura.addColorStop(1, "rgba(6, 9, 17, 0)");
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, w, h);

      // Subtle golden-ratio astrolabe reference rings
      ctx.strokeStyle = "rgba(216, 181, 114, 0.12)";
      ctx.lineWidth = 0.8;
      for (const mult of [0.22, 0.36, 0.45]) {
        ctx.beginPath();
        ctx.arc(cx, cy, Math.min(w, h) * mult, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Physics update for phyllotaxis neural nodes
      const rot = t * 0.12;
      const cosR = Math.cos(rot);
      const sinR = Math.sin(rot);
      for (const n of nodes) {
        const dx0 = n.bx - cx;
        const dy0 = n.by - cy;
        const tx = cx + dx0 * cosR - dy0 * sinR + Math.sin(t * 0.9 + n.ph) * 4;
        const ty = cy + dx0 * sinR + dy0 * cosR + Math.cos(t * 0.8 + n.ph) * 4;

        // Spring back to golden spiral target
        n.vx += (tx - n.x) * 0.045;
        n.vy += (ty - n.y) * 0.045;

        // Magnetic pointer gravity
        if (pointer.active) {
          const pdx = pointer.x - n.x;
          const pdy = pointer.y - n.y;
          const dist = Math.hypot(pdx, pdy);
          if (dist < 145 && dist > 2) {
            const pull = (1 - dist / 145) * 0.9;
            n.vx += (pdx / dist) * pull;
            n.vy += (pdy / dist) * pull;
          }
        }

        n.vx *= 0.84;
        n.vy *= 0.84;
        n.x += n.vx;
        n.y += n.vy;
      }

      // Draw neural ink synaptic links
      const linkDist = w < 520 ? 74 : 92;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < linkDist) {
            const alpha = (1 - d / linkDist) * 0.34;
            ctx.strokeStyle = (a.celadon || b.celadon)
              ? `rgba(95, 227, 212, ${(alpha * 0.85).toFixed(3)})`
              : `rgba(216, 181, 114, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 0.75;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Draw luminous nodes
      for (const n of nodes) {
        const pulse = 0.65 + 0.35 * Math.sin(t * 2.2 + n.ph);
        ctx.fillStyle = n.celadon
          ? `rgba(142, 245, 232, ${(0.55 + 0.4 * pulse).toFixed(3)})`
          : `rgba(243, 220, 168, ${(0.5 + 0.42 * pulse).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r * (0.85 + 0.25 * pulse), 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw Cinnabar & Celadon click shockwaves
      const waves = shockwavesRef.current;
      for (let i = waves.length - 1; i >= 0; i--) {
        const sw = waves[i];
        sw.r += 4.2;
        sw.alpha *= 0.945;
        if (sw.alpha < 0.02) {
          waves.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = sw.alpha;
        ctx.strokeStyle = sw.color;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    };

    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (visible && !reduced) draw();
    };
    draw();
    if (!reduced) loop();

    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: 0.05 });
    io.observe(canvas);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointerdown", onDown);
    };
  }, []);

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(`${result.slogan}\n\n[AI 电影分镜提示词]\n${result.filmPrompt}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const exportConceptCard = () => {
    const c = document.createElement("canvas");
    c.width = 1200;
    c.height = 675;
    const ctx = c.getContext("2d");
    if (!ctx) return;

    // Abyssal luxury background
    const bg = ctx.createLinearGradient(0, 0, 1200, 675);
    bg.addColorStop(0, "#0b1324");
    bg.addColorStop(1, "#060911");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1200, 675);

    // Song-celadon & gold glow
    const glow = ctx.createRadialGradient(900, 260, 20, 900, 260, 400);
    glow.addColorStop(0, "rgba(95,227,212,0.20)");
    glow.addColorStop(0.55, "rgba(216,181,114,0.10)");
    glow.addColorStop(1, "rgba(6,9,17,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 1200, 675);

    // Outer museum hairline border
    ctx.strokeStyle = "rgba(216,181,114,0.45)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(28, 28, 1144, 619);

    // Giant watermark radical on right
    ctx.fillStyle = "rgba(243,220,168,0.14)";
    ctx.font = '600 320px "STSong","Songti SC",serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(result.radical, 930, 340);

    // Celadon astrolabe circle around radical
    ctx.strokeStyle = "rgba(95,227,212,0.38)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(930, 330, 185, 0, Math.PI * 2);
    ctx.stroke();

    // Left typography
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = "#5FE3D4";
    ctx.font = '500 15px monospace';
    ctx.fillText(`PIANPANG AI ATELIER · ${result.greekAxis} · RESONANCE ${result.vectorScore}`, 72, 74);

    ctx.fillStyle = "#F4F0E8";
    ctx.font = '600 62px "STSong","Songti SC",serif';
    ctx.fillText(result.brand, 72, 126);

    ctx.fillStyle = "#F3DCA8";
    ctx.font = '500 26px "STSong","Songti SC",serif';
    ctx.fillText(result.slogan, 72, 224);

    ctx.fillStyle = "rgba(244,240,232,0.72)";
    ctx.font = '400 18px sans-serif';
    ctx.fillText(result.radicalName, 72, 290);

    // Color swatches
    result.palette.forEach((sw, idx) => {
      const sx = 72 + idx * 210;
      const sy = 365;
      ctx.fillStyle = sw.hex;
      ctx.fillRect(sx, sy, 185, 58);
      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.strokeRect(sx, sy, 185, 58);
      ctx.fillStyle = "#F4F0E8";
      ctx.font = '600 14px sans-serif';
      ctx.fillText(`${sw.name}  ${sw.hex}`, sx, sy + 70);
    });

    // Vermilion seal
    ctx.fillStyle = "#C83226";
    ctx.fillRect(72, 540, 44, 44);
    ctx.fillStyle = "#FFF6EA";
    ctx.font = '700 24px "STSong","Songti SC",serif';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(result.signatureSeal, 94, 563);

    ctx.textAlign = "left";
    ctx.fillStyle = "rgba(243,220,168,0.68)";
    ctx.font = '500 14px monospace';
    ctx.fillText("偏旁广告 PIANPANG · NEO-ORIENTAL × AI CONCEPT CARD · 2026", 136, 563);

    const url = c.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = `偏旁AI概念卡-${result.brand}.png`;
    a.click();
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2000);
  };

  const handoffToContact = () => {
    const text = [
      "【AI 墨算概念推演带入】",
      `品牌名：${result.brand}`,
      `所属行业：${industryInput || "待补充"}`,
      `推荐偏旁基因：${result.radical}（${result.radicalName}）`,
      `概念口号：${result.slogan}`,
      `推荐东方色板：${result.palette.map(p => `${p.name}(${p.hex})`).join(" / ")}`,
    ].join("\n");
    rememberInquiryPatch({ prescribe: "品牌全案", order: text });
    window.dispatchEvent(new CustomEvent("pianpang:order", { detail: text }));
    go("contact");
  };

  return (
    <section id="ai-atelier" className="ai-atelier ink page-pad" aria-labelledby="ai-atelier-title">
      <div className="aia-head">
        <div>
          <div className="section-tag mono aia-tag">
            <i />
            NEO-ORIENTAL × AI ATELIER <span>/ 墨算天工</span>
          </div>
          <h2 id="ai-atelier-title">
            古人以算筹推演天地，<br />
            我们以 AI 神经重构品牌偏旁。
          </h2>
        </div>
        <div className="aia-head-side">
          <p>
            这不是静态展示，而是一台实时运转的<strong>新东方 AI 创意引擎</strong>。输入你的品牌名，右侧黄金角神经网络即刻推演专属偏旁基因、东方色卡与电影分镜提示词，支持一键导出高清概念卡。
          </p>
          <div className="aia-status mono">
            <span className="aia-pulse-dot" aria-hidden="true" />
            NEURAL INK ENGINE · φ 1.618 ACTIVE
          </div>
        </div>
      </div>

      <div className="aia-grid">
        {/* LEFT: Interactive AI Synthesizer Control Panel & Output */}
        <div className="aia-console">
          <div className="aia-presets" role="group" aria-label="快捷行业样例">
            {PRESETS.map(p => (
              <button
                key={p.key}
                type="button"
                className={"aia-preset" + (activePreset === p.key ? " is-on" : "")}
                onClick={() => {
                  setActivePreset(p.key);
                  runSynthesis(p.brand, p.industry);
                }}
              >
                <span className="aia-preset-glyph">{p.radical}</span>
                <span>{p.label}</span>
              </button>
            ))}
          </div>

          <form
            className="aia-form"
            onSubmit={e => {
              e.preventDefault();
              runSynthesis();
            }}
          >
            <label className="aia-field">
              <span className="mono">01 / BRAND NAME · 输入你的品牌或工作室名</span>
              <input
                type="text"
                value={brandInput}
                maxLength={24}
                onChange={e => setBrandInput(e.target.value)}
                placeholder="例如：山岚茶舍 / 极光咖啡 / 你的品牌名"
              />
            </label>
            <label className="aia-field">
              <span className="mono">02 / DOMAIN · 行业或品类关键词</span>
              <input
                type="text"
                value={industryInput}
                maxLength={24}
                onChange={e => setIndustryInput(e.target.value)}
                placeholder="例如：茶饮 / 高定服饰 / AI 硬件 / 美学空间"
              />
            </label>
            <button type="submit" className="aia-submit">
              <span>{synthesizing ? "神经网络推演中…" : "AI 神经推演 · 铸造偏旁"}</span>
              <b aria-hidden="true">✦</b>
            </button>
          </form>

          <div className={"aia-output" + (synthesizing ? " is-pulsing" : "")} aria-live="polite">
            <div className="aia-out-top">
              <div>
                <span className="mono aia-celadon-label">{result.greekAxis} · RESONANCE {result.vectorScore}</span>
                <h3>{result.radicalName}</h3>
              </div>
              <span className="aia-out-seal" aria-hidden="true">{result.signatureSeal}</span>
            </div>

            <blockquote className="aia-slogan">{result.slogan}</blockquote>
            <p className="aia-manifesto">{result.manifesto}</p>

            <div className="aia-swatches">
              {result.palette.map(sw => (
                <div className="aia-swatch" key={sw.hex}>
                  <span className="aia-swatch-chip" style={{ background: sw.hex }} aria-hidden="true" />
                  <div>
                    <strong>{sw.name}</strong>
                    <small className="mono">{sw.hex}</small>
                  </div>
                </div>
              ))}
            </div>

            <div className="aia-prompt-box">
              <div className="aia-prompt-head mono">
                <span>AI CINEMA PROMPT · 可直接用于可灵 / 即梦 / Midjourney</span>
                <button type="button" onClick={copyPrompt}>{copied ? "已复制 ✓" : "复制提示词"}</button>
              </div>
              <p>{result.filmPrompt}</p>
            </div>

            <div className="aia-out-actions">
              <button type="button" className="aia-btn-primary" onClick={exportConceptCard}>
                {downloaded ? "已导出高清概念卡 ✓" : "下载 AI 品牌概念卡 (PNG) ↓"}
              </button>
              <button type="button" className="aia-btn-ghost" onClick={handoffToContact}>
                带这份推演去聊落地 <span>↗</span>
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT: Live Interactive Neural-Ink Phyllotaxis Sculpture Canvas */}
        <div className="aia-stage">
          <canvas ref={canvasRef} className="aia-canvas" aria-label="互动水墨神经网络拓扑画布，移动鼠标吸引节点，点击释放朱砂脉冲" />

          <div className="aia-stage-overlay" aria-hidden="true">
            <div className="aia-hud-top mono">
              <span>LATENT RADICAL TOPOLOGY</span>
              <span className="aia-hud-live">SYNAPSE #{String(pulseCount + 1).padStart(2, "0")}</span>
            </div>

            <div className="aia-stage-center">
              <span className="aia-stage-radical" key={result.radical + pulseCount}>{result.radical}</span>
              <span className="aia-stage-brand">{result.brand}</span>
              <span className="aia-stage-sub mono">{result.greekAxis}</span>
            </div>

            <div className="aia-hud-bottom mono">
              <span>MOVE CURSOR TO BEND FIELD</span>
              <span>CLICK CANVAS · 落朱砂神经脉冲</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
