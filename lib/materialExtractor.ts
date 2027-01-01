"use client";

/* ============================================================
   偏旁天工 · 素材像素级特征提取与 6 大商业 AI 预览合成引擎
   - 纯前端零依赖实时运行（支持任意本地上传图片 / 拖拽 / 粘贴 / 示例素材）
   - 实时提取：5 大主色调（HEX + 占比 + 东方色名）、明度/色温/对比度/饱和度指标、
     商业 AI 生图 Prompt（即梦 / 可灵 / LibTV / Midjourney 通用）
   - 实时合成 6 套高定商业 AI 预览效果并支持原图/成图分屏对比与高清 PNG 导出
   ============================================================ */

export interface ExtractedSwatch {
  hex: string;
  rgb: [number, number, number];
  ratio: number;
  poeticName: string;
}

export interface MaterialDna {
  width: number;
  height: number;
  aspectLabel: string;
  brightness: number; // 0-100
  saturation: number; // 0-100
  contrast: number;   // 0-100
  warmth: number;     // -100 (cool) to +100 (warm)
  moodLabel: string;
  tempLabel: string;
  swatches: ExtractedSwatch[];
  diagnosis: string;
  aiPrompt: string;
  recommendedService: {
    categoryId: string;
    title: string;
    price: string;
    priceNum: number;
  };
}

export type PreviewStyleId =
  | "oriental-poster"
  | "medieval-codex"
  | "cinema-scope"
  | "studio-spotlight"
  | "social-cover"
  | "neo-celadon";

export interface PreviewStyleDef {
  id: PreviewStyleId;
  name: string;
  en: string;
  tag: string;
  desc: string;
}

export const PREVIEW_STYLES: PreviewStyleDef[] = [
  {
    id: "oriental-poster",
    name: "东方高定主视觉海报",
    en: "ORIENTAL POSTER",
    tag: "平面 / 品牌主KV",
    desc: "渊黑鎏金光环 + 竖排金石题跋 + 朱砂方印，一键看商品变身杂志级主视觉。",
  },
  {
    id: "medieval-codex",
    name: "中世纪泥金羊皮手稿",
    en: "MEDIEVAL CODEX",
    tag: "礼盒 / 画册典籍",
    desc: "将素材嵌入哥特尖拱与宋版朱丝栏羊皮对开卷，附主色卡与火漆朱砂双印。",
  },
  {
    id: "cinema-scope",
    name: "2.39:1 电影宽银幕广告",
    en: "CINEMA ANAMORPHIC",
    tag: "品牌片 / TVC 分镜",
    desc: "电影宽画幅遮幅 + 青金暗调影院级调色 + 镜头参数 HUD 与字幕条预览。",
  },
  {
    id: "studio-spotlight",
    name: "暗室聚光奢品静物大片",
    en: "STUDIO SPOTLIGHT",
    tag: "电商主图 / 包装",
    desc: "顶部体积聚光束 + 暗石展台倒影 + 提取主色边缘轮廓光，瞬间拉开货架质感。",
  },
  {
    id: "social-cover",
    name: "小红书 / 抖音高点击封面",
    en: "SOCIAL 9:16 COVER",
    tag: "社媒爆款 / 短视频",
    desc: "9:16 竖屏强钩子排版 + 吸睛角标 + 底部安全区构图，直观看社媒首图转化力。",
  },
  {
    id: "neo-celadon",
    name: "汝窑天青 · AI 神经重构",
    en: "NEO-AI CELADON",
    tag: "科技 / 未来东方",
    desc: "天青神经光环 + 黄金角几何标尺 + 东方科幻数字展陈质感预览。",
  },
];

function rgbToHex(r: number, g: number, b: number): string {
  return (
    "#" +
    [r, g, b]
      .map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  let h = 0, s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn: h = (gn - bn) / d + (gn < bn ? 6 : 0); break;
      case gn: h = (bn - rn) / d + 2; break;
      default: h = (rn - gn) / d + 4; break;
    }
    h *= 60;
  }
  return [h, s * 100, l * 100];
}

function poeticColorName(r: number, g: number, b: number): string {
  const [h, s, l] = rgbToHsl(r, g, b);
  if (l < 15) return "玄墨黑";
  if (l > 88 && s < 22) return "宣纸白";
  if (s < 14) return l > 55 ? "烟岚灰" : "青石黛";
  if (h < 18 || h >= 342) return l < 42 ? "朱砂绛" : "胭脂红";
  if (h < 42) return l > 52 ? "琥珀金" : "赤陶褐";
  if (h < 68) return "泥金黄";
  if (h < 155) return s > 35 ? "石绿青" : "松烟绿";
  if (h < 200) return "汝窑天青";
  if (h < 252) return l < 40 ? "群青深蓝" : "霁蓝";
  if (h < 305) return "紫檀黛";
  return "海棠绯";
}

export function extractMaterialDna(img: HTMLImageElement): MaterialDna {
  const sampleW = 96;
  const sampleH = Math.max(48, Math.round((img.naturalHeight / Math.max(1, img.naturalWidth)) * sampleW));
  const c = document.createElement("canvas");
  c.width = sampleW;
  c.height = sampleH;
  const ctx = c.getContext("2d");
  if (!ctx) {
    throw new Error("Canvas context unavailable");
  }
  ctx.drawImage(img, 0, 0, sampleW, sampleH);
  const { data } = ctx.getImageData(0, 0, sampleW, sampleH);

  // Histogram quantization into 5-bit buckets (32x32x32)
  const buckets = new Map<number, { r: number; g: number; b: number; count: number }>();
  let totalLuma = 0;
  let totalLumaSq = 0;
  let totalSat = 0;
  let totalWarmth = 0;
  let count = 0;

  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3];
    if (a < 80) continue;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const luma = 0.299 * r + 0.587 * g + 0.114 * b;
    const [, sat] = rgbToHsl(r, g, b);
    totalLuma += luma;
    totalLumaSq += luma * luma;
    totalSat += sat;
    totalWarmth += r - b;
    count++;

    const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
    const cur = buckets.get(key);
    if (cur) {
      cur.r += r;
      cur.g += g;
      cur.b += b;
      cur.count += 1;
    } else {
      buckets.set(key, { r, g, b, count: 1 });
    }
  }

  const safeCount = Math.max(1, count);
  const meanLuma = totalLuma / safeCount;
  const variance = Math.max(0, totalLumaSq / safeCount - meanLuma * meanLuma);
  const stdLuma = Math.sqrt(variance);

  const brightness = Math.round((meanLuma / 255) * 100);
  const contrast = Math.min(100, Math.round((stdLuma / 82) * 100));
  const saturation = Math.min(100, Math.round(totalSat / safeCount));
  const warmth = Math.max(-100, Math.min(100, Math.round((totalWarmth / safeCount) * 0.9)));

  // Pick 5 visually distinct dominant colors
  const sorted = Array.from(buckets.values()).sort((a, b) => b.count - a.count);
  const chosen: { r: number; g: number; b: number; count: number }[] = [];
  for (const item of sorted) {
    const ar = item.r / item.count;
    const ag = item.g / item.count;
    const ab = item.b / item.count;
    const tooClose = chosen.some(ch => {
      const dr = ch.r - ar, dg = ch.g - ag, db = ch.b - ab;
      return Math.sqrt(dr * dr + dg * dg + db * db) < 42;
    });
    if (!tooClose) {
      chosen.push({ r: ar, g: ag, b: ab, count: item.count });
      if (chosen.length >= 5) break;
    }
  }
  while (chosen.length < 5) {
    const fallbacks: [number, number, number][] = [
      [18, 24, 38],
      [214, 174, 102],
      [168, 36, 32],
      [95, 227, 212],
      [243, 235, 216],
    ];
    const fb = fallbacks[chosen.length];
    chosen.push({ r: fb[0], g: fb[1], b: fb[2], count: 1 });
  }

  const chosenSum = chosen.reduce((acc, c) => acc + c.count, 0) || 1;
  const swatches: ExtractedSwatch[] = chosen.map(ch => ({
    hex: rgbToHex(ch.r, ch.g, ch.b),
    rgb: [Math.round(ch.r), Math.round(ch.g), Math.round(ch.b)],
    ratio: Math.max(4, Math.round((ch.count / chosenSum) * 100)),
    poeticName: poeticColorName(ch.r, ch.g, ch.b),
  }));

  const w = img.naturalWidth || 1200;
  const h = img.naturalHeight || 900;
  const ratio = w / Math.max(1, h);
  const aspectLabel =
    ratio > 1.35 ? `横屏 ${w}×${h}` : ratio < 0.8 ? `竖屏 ${w}×${h}` : `近方幅 ${w}×${h}`;

  const moodLabel = brightness < 38 ? "暗调电影感" : brightness > 68 ? "明亮通透感" : "平衡商业影调";
  const tempLabel = warmth > 16 ? "暖金人文色温" : warmth < -16 ? "冷冽精致色温" : "中性高级灰调";

  const mainColor = swatches[0];
  const accentColor = swatches[1];

  const diagnosis =
    contrast < 42
      ? `原素材整体反差偏柔和（对比度 ${contrast}%），主体视觉锚点不够锐利。建议以「${mainColor.poeticName} ${mainColor.hex}」压暗背景纵深，叠加「${accentColor.poeticName} ${accentColor.hex}」体积轮廓光，并补齐高定版式秩序。`
      : `原素材已具备良好光影层级（${moodLabel} · ${tempLabel}），核心色相集中在「${mainColor.poeticName}」与「${accentColor.poeticName}」。可直接延展为电影级海报、品牌主视觉或 15s 社媒爆款短片。`;

  const aiPrompt = `高定商业视觉重塑，保留上传主体真实结构与质感，主色调采用${mainColor.poeticName}（${mainColor.hex}）与${accentColor.poeticName}（${accentColor.hex}），${moodLabel}，${tempLabel}，东方留白与中世纪鎏金框景构图，电影级丁达尔体积光、微距材质肌理、极浅景深，8K 写实广告大片质感，画面无多余杂字与水印。`;

  const recommendedService =
    ratio < 0.85
      ? { categoryId: "film", title: "社媒竖屏短片 / 爆款封面", price: "¥529 起", priceNum: 529 }
      : contrast < 42
        ? { categoryId: "artwork", title: "高定主视觉海报重塑", price: "¥229 起", priceNum: 229 }
        : { categoryId: "visual", title: "品牌视觉与包装升级", price: "¥569 起", priceNum: 569 };

  return {
    width: w,
    height: h,
    aspectLabel,
    brightness,
    saturation,
    contrast,
    warmth,
    moodLabel,
    tempLabel,
    swatches,
    diagnosis,
    aiPrompt,
    recommendedService,
  };
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const ir = img.naturalWidth / Math.max(1, img.naturalHeight);
  const tr = w / Math.max(1, h);
  let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
  if (ir > tr) {
    sw = img.naturalHeight * tr;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / tr;
    sy = (img.naturalHeight - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

/** Render real-time high-res AI Preview onto a target 1200x840 canvas */
export function renderAiPreviewCanvas(
  canvas: HTMLCanvasElement,
  img: HTMLImageElement,
  dna: MaterialDna,
  styleId: PreviewStyleId,
  options: { brandTitle: string; tagline: string; intensity: number },
) {
  const W = 1200;
  const H = 840;
  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W;
    canvas.height = H;
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const title = options.brandTitle.trim() || "偏旁造物";
  const tagline = options.tagline.trim() || "以偏见，破平庸 · AI 视觉预览";
  const k = Math.max(0.2, Math.min(1, options.intensity / 100));
  const c0 = dna.swatches[0]?.hex || "#1C3D7A";
  const c1 = dna.swatches[1]?.hex || "#D6AE66";

  ctx.clearRect(0, 0, W, H);

  if (styleId === "oriental-poster") {
    // 1. Oriental Luxury Editorial Poster
    ctx.fillStyle = "#080B13";
    ctx.fillRect(0, 0, W, H);

    // Extracted ambient halo
    const g = ctx.createRadialGradient(480, 420, 40, 480, 420, 560);
    g.addColorStop(0, c1 + "55");
    g.addColorStop(0.5, c0 + "33");
    g.addColorStop(1, "rgba(8,11,19,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Framed customer material on left-center with cinematic contrast boost
    ctx.save();
    ctx.filter = `contrast(${1 + 0.16 * k}) saturate(${1 + 0.18 * k}) brightness(${0.92 + 0.08 * (1 - k)})`;
    drawImageCover(ctx, img, 84, 84, 680, 672);
    ctx.restore();

    // Dark editorial vignette & gold frame
    const vig = ctx.createLinearGradient(84, 84, 764, 756);
    vig.addColorStop(0, "rgba(8,11,19,0.08)");
    vig.addColorStop(1, `rgba(8,11,19,${0.55 * k})`);
    ctx.fillStyle = vig;
    ctx.fillRect(84, 84, 680, 672);

    ctx.strokeStyle = "rgba(214,174,102,0.72)";
    ctx.lineWidth = 2;
    ctx.strokeRect(84, 84, 680, 672);
    ctx.strokeStyle = "rgba(214,174,102,0.28)";
    ctx.strokeRect(96, 96, 656, 648);

    // Right Oriental Typography Column
    ctx.fillStyle = "#D6AE66";
    ctx.font = "600 16px Georgia, serif";
    ctx.fillText("PIANPANG AI ATELIER · ORIENTAL EDITION", 812, 128);

    // Vertical main title
    ctx.fillStyle = "#FAF4E6";
    ctx.font = "700 64px 'STSong','Songti SC','Microsoft YaHei',serif";
    const chars = Array.from(title).slice(0, 6);
    chars.forEach((ch, idx) => {
      ctx.fillText(ch, 824, 224 + idx * 74);
    });

    // Tagline & red cinnabar seal
    ctx.fillStyle = "rgba(244,240,232,0.76)";
    ctx.font = "400 20px 'Microsoft YaHei',sans-serif";
    ctx.fillText(tagline.slice(0, 16), 812, 690);
    if (tagline.length > 16) ctx.fillText(tagline.slice(16, 32), 812, 720);

    // Extracted swatch dots
    dna.swatches.slice(0, 5).forEach((sw, i) => {
      ctx.fillStyle = sw.hex;
      ctx.fillRect(812 + i * 38, 744, 28, 12);
    });

    // Cinnabar stamp
    ctx.fillStyle = "#B82B22";
    ctx.fillRect(1056, 178, 66, 66);
    ctx.strokeStyle = "#F5DFB0";
    ctx.lineWidth = 2;
    ctx.strokeRect(1062, 184, 54, 54);
    ctx.fillStyle = "#FFF5EA";
    ctx.font = "700 28px 'STSong','Songti SC',serif";
    ctx.textAlign = "center";
    ctx.fillText(title.slice(0, 1), 1089, 221);
    ctx.textAlign = "left";
  } else if (styleId === "medieval-codex") {
    // 2. Medieval Illuminated Vellum × Song Red-Silk Folio
    ctx.fillStyle = "#F3EBD8";
    ctx.fillRect(0, 0, W, H);

    // Warm parchment radial shading
    const pg = ctx.createRadialGradient(600, 420, 120, 600, 420, 700);
    pg.addColorStop(0, "rgba(255,250,238,0.6)");
    pg.addColorStop(1, "rgba(182,146,88,0.22)");
    ctx.fillStyle = pg;
    ctx.fillRect(0, 0, W, H);

    // Double Song Red-Silk border (朱丝栏)
    ctx.strokeStyle = "rgba(168,36,32,0.42)";
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 36, W - 72, H - 72);
    ctx.strokeRect(46, 46, W - 92, H - 92);

    // Left Gothic Pointed-Arch Mask clipping customer material!
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(92, 738);
    ctx.lineTo(92, 310);
    ctx.quadraticCurveTo(92, 118, 344, 86);
    ctx.quadraticCurveTo(596, 118, 596, 310);
    ctx.lineTo(596, 738);
    ctx.closePath();
    ctx.clip();
    ctx.filter = `sepia(${0.22 * k}) contrast(${1 + 0.12 * k})`;
    drawImageCover(ctx, img, 92, 86, 504, 652);
    ctx.restore();

    // Brass Gothic Arch Outline
    ctx.strokeStyle = "#B88B3E";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(92, 738);
    ctx.lineTo(92, 310);
    ctx.quadraticCurveTo(92, 118, 344, 86);
    ctx.quadraticCurveTo(596, 118, 596, 310);
    ctx.lineTo(596, 738);
    ctx.closePath();
    ctx.stroke();

    // Right Folio Manuscript Panel
    ctx.fillStyle = "#1C3D7A";
    ctx.fillRect(654, 108, 86, 86);
    ctx.strokeStyle = "#D6AE66";
    ctx.lineWidth = 3;
    ctx.strokeRect(654, 108, 86, 86);
    ctx.fillStyle = "#F5DFB0";
    ctx.font = "700 44px 'STSong','Songti SC',serif";
    ctx.textAlign = "center";
    ctx.fillText(title.slice(0, 1), 697, 166);
    ctx.textAlign = "left";

    ctx.fillStyle = "#8C6828";
    ctx.font = "600 15px Georgia, serif";
    ctx.fillText("FOLIO · ILLUMINATED AI PREVIEW", 764, 134);
    ctx.fillStyle = "#17130F";
    ctx.font = "700 42px 'STSong','Songti SC',serif";
    ctx.fillText(title.slice(0, 9), 764, 186);

    ctx.fillStyle = "#8E221D";
    ctx.font = "600 22px 'STSong','Songti SC',serif";
    ctx.fillText(tagline.slice(0, 20), 654, 256);

    // Pigment extraction swatches inside parchment
    ctx.fillStyle = "#7D5B22";
    ctx.font = "700 15px 'Microsoft YaHei',sans-serif";
    ctx.fillText("提取原素材矿物色谱", 654, 330);
    dna.swatches.forEach((sw, i) => {
      const y = 358 + i * 52;
      ctx.fillStyle = sw.hex;
      ctx.fillRect(654, y, 36, 32);
      ctx.strokeStyle = "rgba(28,24,19,0.22)";
      ctx.strokeRect(654, y, 36, 32);
      ctx.fillStyle = "#1C1813";
      ctx.font = "700 17px 'Microsoft YaHei',sans-serif";
      ctx.fillText(`${sw.poeticName}  ${sw.hex}`, 706, y + 22);
      ctx.fillStyle = "rgba(28,24,19,0.55)";
      ctx.font = "500 14px Georgia, serif";
      ctx.fillText(`${sw.ratio}%`, 1040, y + 22);
    });

    // Dual wax + cinnabar seal at bottom right
    ctx.fillStyle = "#8F1D1B";
    ctx.beginPath();
    ctx.arc(980, 694, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#E8C680";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(980, 694, 29, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#F5DFB0";
    ctx.font = "700 12px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("CODEX", 980, 698);

    ctx.fillStyle = "#B82B22";
    ctx.fillRect(1044, 658, 72, 72);
    ctx.strokeStyle = "#F3EBD8";
    ctx.lineWidth = 2;
    ctx.strokeRect(1050, 664, 60, 60);
    ctx.fillStyle = "#FFF5EA";
    ctx.font = "700 22px 'STSong','Songti SC',serif";
    ctx.fillText("天工", 1080, 689);
    ctx.fillText("预览", 1080, 717);
    ctx.textAlign = "left";
  } else if (styleId === "cinema-scope") {
    // 3. Anamorphic 2.39:1 Cinema Commercial Frame
    ctx.fillStyle = "#04060A";
    ctx.fillRect(0, 0, W, H);

    // Cinema frame area (y: 112..728)
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 112, W, 616);
    ctx.clip();
    ctx.filter = `contrast(${1.08 + 0.18 * k}) saturate(${0.86 + 0.25 * k}) brightness(${0.88})`;
    drawImageCover(ctx, img, 0, 112, W, 616);
    ctx.restore();

    // Cinema teal-amber color grade wash
    const cg = ctx.createLinearGradient(0, 112, W, 728);
    cg.addColorStop(0, `rgba(14, 48, 76, ${0.34 * k})`);
    cg.addColorStop(0.55, "rgba(0,0,0,0.08)");
    cg.addColorStop(1, `rgba(196, 132, 48, ${0.28 * k})`);
    ctx.fillStyle = cg;
    ctx.fillRect(0, 112, W, 616);

    // Horizontal anamorphic gold lens flare streak
    const flare = ctx.createLinearGradient(0, 405, W, 405);
    flare.addColorStop(0, "rgba(214,174,102,0)");
    flare.addColorStop(0.5, `rgba(243,220,168,${0.32 * k})`);
    flare.addColorStop(1, "rgba(95,227,212,0)");
    ctx.fillStyle = flare;
    ctx.fillRect(0, 404, W, 4);

    // Camera viewfinder corners
    ctx.strokeStyle = "rgba(243,220,168,0.65)";
    ctx.lineWidth = 2;
    const drawCorner = (x: number, y: number, dx: number, dy: number) => {
      ctx.beginPath();
      ctx.moveTo(x + dx * 28, y);
      ctx.lineTo(x, y);
      ctx.lineTo(x, y + dy * 28);
      ctx.stroke();
    };
    drawCorner(48, 146, 1, 1);
    drawCorner(W - 48, 146, -1, 1);
    drawCorner(48, 694, 1, -1);
    drawCorner(W - 48, 694, -1, -1);

    // Top & Bottom Cinema Letterbox Metadata
    ctx.fillStyle = "#E74C3C";
    ctx.beginPath();
    ctx.arc(64, 58, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(244,240,232,0.82)";
    ctx.font = "600 16px Consolas, monospace";
    ctx.fillText("REC  4K · 24FPS · ANAMORPHIC 2.39:1", 82, 64);
    ctx.textAlign = "right";
    ctx.fillStyle = "#D6AE66";
    ctx.fillText(`LUT: ${dna.moodLabel} / ${dna.swatches[0].hex}`, W - 54, 64);

    // Cinema Subtitle inside lower safe zone
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(220, 648, W - 440, 56);
    ctx.fillStyle = "#FAF4E6";
    ctx.font = "600 28px 'STSong','Songti SC','Microsoft YaHei',serif";
    ctx.fillText(`「${title}」 ${tagline}`, W / 2, 686);

    ctx.fillStyle = "rgba(244,240,232,0.55)";
    ctx.font = "500 14px Consolas, monospace";
    ctx.fillText("PIANPANG FILM STUDIO · AI COMMERCIAL STORYBOARD PREVIEW", W / 2, 792);
    ctx.textAlign = "left";
  } else if (styleId === "studio-spotlight") {
    // 4. Luxury Dark-Room Product Spotlight Stage
    ctx.fillStyle = "#06080E";
    ctx.fillRect(0, 0, W, H);

    // Dramatic top-down volumetric spotlight cone
    const cone = ctx.createRadialGradient(W / 2, 60, 20, W / 2, 420, 580);
    cone.addColorStop(0, `rgba(243,220,168,${0.48 * k})`);
    cone.addColorStop(0.55, c1 + "30");
    cone.addColorStop(1, "rgba(6,8,14,0)");
    ctx.fillStyle = cone;
    ctx.fillRect(0, 0, W, H);

    // Dark obsidian gallery plinth floor
    const floor = ctx.createLinearGradient(0, 620, 0, H);
    floor.addColorStop(0, "#141A28");
    floor.addColorStop(1, "#05070B");
    ctx.fillStyle = floor;
    ctx.fillRect(0, 620, W, H - 620);
    ctx.strokeStyle = "rgba(214,174,102,0.45)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(120, 620);
    ctx.lineTo(W - 120, 620);
    ctx.stroke();

    // Elevated hero frame of customer material + soft mirror reflection
    const fw = 540, fh = 450, fx = (W - fw) / 2, fy = 148;
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.75)";
    ctx.shadowBlur = 46;
    ctx.shadowOffsetY = 26;
    ctx.filter = `contrast(${1.06 + 0.14 * k}) saturate(${1.08 + 0.16 * k})`;
    drawImageCover(ctx, img, fx, fy, fw, fh);
    ctx.restore();

    ctx.strokeStyle = "rgba(243,220,168,0.68)";
    ctx.lineWidth = 2;
    ctx.strokeRect(fx, fy, fw, fh);

    // Floor reflection
    ctx.save();
    ctx.globalAlpha = 0.22 * k;
    ctx.translate(0, (fy + fh) * 2 + 24);
    ctx.scale(1, -1);
    drawImageCover(ctx, img, fx, fy, fw, fh);
    ctx.restore();

    // Reflection fade mask
    const rfade = ctx.createLinearGradient(0, 622, 0, 810);
    rfade.addColorStop(0, "rgba(6,8,14,0.18)");
    rfade.addColorStop(0.65, "rgba(6,8,14,0.92)");
    ctx.fillStyle = rfade;
    ctx.fillRect(0, 622, W, 218);

    // Title & luxury spec bar
    ctx.textAlign = "center";
    ctx.fillStyle = "#F5DFB0";
    ctx.font = "700 40px 'STSong','Songti SC',serif";
    ctx.fillText(title, W / 2, 718);
    ctx.fillStyle = "rgba(244,240,232,0.72)";
    ctx.font = "400 18px 'Microsoft YaHei',sans-serif";
    ctx.fillText(tagline, W / 2, 760);
    ctx.fillStyle = "rgba(214,174,102,0.62)";
    ctx.font = "500 13px Consolas, monospace";
    ctx.fillText(`STUDIO SPOTLIGHT · KEY ${dna.swatches[0].hex} · ACCENT ${dna.swatches[1].hex}`, W / 2, 800);
    ctx.textAlign = "left";
  } else if (styleId === "social-cover") {
    // 5. High-CTR 9:16 Xiaohongshu / Douyin Vertical Cover Mockup
    ctx.fillStyle = "#0B0F1A";
    ctx.fillRect(0, 0, W, H);

    // Blurred background wash of customer material
    ctx.save();
    ctx.filter = "blur(26px) brightness(0.36)";
    drawImageCover(ctx, img, -40, -40, W + 80, H + 80);
    ctx.restore();

    // Center 9:16 Phone Cover Stage
    const pw = 420, ph = 746, px = 110, py = 47;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 28);
    ctx.clip();
    ctx.filter = `contrast(${1.05 + 0.14 * k}) saturate(${1.1 + 0.18 * k})`;
    drawImageCover(ctx, img, px, py, pw, ph);
    const sg = ctx.createLinearGradient(0, py, 0, py + ph);
    sg.addColorStop(0, "rgba(0,0,0,0.45)");
    sg.addColorStop(0.35, "rgba(0,0,0,0.04)");
    sg.addColorStop(0.68, "rgba(0,0,0,0.18)");
    sg.addColorStop(1, "rgba(6,9,17,0.92)");
    ctx.fillStyle = sg;
    ctx.fillRect(px, py, pw, ph);
    ctx.restore();

    ctx.strokeStyle = "rgba(243,220,168,0.68)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 28);
    ctx.stroke();

    // Top viral tag pill inside 9:16 cover
    ctx.fillStyle = "#B82B22";
    ctx.beginPath();
    ctx.roundRect(px + 26, py + 28, 152, 34, 999);
    ctx.fill();
    ctx.fillStyle = "#FFF7EA";
    ctx.font = "700 14px 'Microsoft YaHei',sans-serif";
    ctx.fillText("✦ 偏旁高定视觉", px + 44, py + 50);

    // Bottom viral cover headline inside safe zone
    ctx.fillStyle = "#FFE3A6";
    ctx.font = "800 42px 'Microsoft YaHei',sans-serif";
    ctx.fillText(title.slice(0, 8), px + 28, py + 618);
    ctx.fillStyle = "#FAF4E6";
    ctx.font = "600 20px 'Microsoft YaHei',sans-serif";
    ctx.fillText(tagline.slice(0, 16), px + 28, py + 662);

    // Right-side breakdown callouts
    ctx.fillStyle = "#D6AE66";
    ctx.font = "600 15px Consolas, monospace";
    ctx.fillText("SOCIAL 9:16 COVER PREVIEW", 596, 154);
    ctx.fillStyle = "#FAF4E6";
    ctx.font = "700 38px 'STSong','Songti SC',serif";
    ctx.fillText("3 秒抓眼竖屏爆款构图", 596, 214);

    const bullets = [
      ["黄金视觉焦点", "自动裁切 9:16 满屏主体，避开抖音/小红书底部遮挡区"],
      ["提取色系强反差", `主色 ${dna.swatches[0].poeticName} 与朱砂角标形成高点击对比`],
      ["一键延展整套素材", "可直接延展为信息流首图、详情页头图与 15s 竖版短片"],
    ];
    bullets.forEach(([h, p], i) => {
      const by = 296 + i * 118;
      ctx.fillStyle = "#F5DFB0";
      ctx.font = "700 20px 'Microsoft YaHei',sans-serif";
      ctx.fillText(`0${i + 1} · ${h}`, 596, by);
      ctx.fillStyle = "rgba(244,240,232,0.74)";
      ctx.font = "400 16px 'Microsoft YaHei',sans-serif";
      ctx.fillText(p, 596, by + 34);
    });
  } else {
    // 6. Neo-Oriental AI Celadon Holographic Stage
    ctx.fillStyle = "#050A12";
    ctx.fillRect(0, 0, W, H);

    // Celadon neural grid
    ctx.strokeStyle = "rgba(95,227,212,0.10)";
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 48) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y < H; y += 48) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    // Center circular celadon portal showing customer material
    const cx = W / 2, cy = 400, rad = 258;
    const glow = ctx.createRadialGradient(cx, cy, rad * 0.5, cx, cy, rad * 1.45);
    glow.addColorStop(0, `rgba(95,227,212,${0.32 * k})`);
    glow.addColorStop(0.6, `rgba(214,174,102,${0.16 * k})`);
    glow.addColorStop(1, "rgba(5,10,18,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.clip();
    ctx.filter = `contrast(${1.08 + 0.14 * k}) saturate(${1.05 + 0.12 * k})`;
    drawImageCover(ctx, img, cx - rad, cy - rad, rad * 2, rad * 2);
    ctx.restore();

    // Celadon & Gold orbital geometry rings
    ctx.strokeStyle = "#5FE3D4";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "rgba(214,174,102,0.58)";
    ctx.lineWidth = 1.2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath(); ctx.arc(cx, cy, rad + 26, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);

    // Left/Right Telemetry HUD
    ctx.fillStyle = "#5FE3D4";
    ctx.font = "600 14px Consolas, monospace";
    ctx.fillText("NEO-ORIENTAL AI ENGINE", 56, 86);
    ctx.fillStyle = "rgba(244,240,232,0.72)";
    ctx.fillText(`LUMA: ${dna.brightness}%  CONTRAST: ${dna.contrast}%`, 56, 114);
    ctx.fillText(`SAT: ${dna.saturation}%   TEMP: ${dna.tempLabel}`, 56, 140);

    ctx.textAlign = "right";
    ctx.fillStyle = "#F5DFB0";
    ctx.fillText("φ = 1.618 · CELADON MATRIX", W - 56, 86);
    ctx.fillStyle = "rgba(95,227,212,0.78)";
    ctx.fillText(`DOMINANT: ${dna.swatches[0].hex} / ${dna.swatches[1].hex}`, W - 56, 114);

    // Bottom title
    ctx.textAlign = "center";
    ctx.fillStyle = "#FAF4E6";
    ctx.font = "700 44px 'STSong','Songti SC',serif";
    ctx.fillText(title, cx, 742);
    ctx.fillStyle = "#9BF3E9";
    ctx.font = "500 18px 'Microsoft YaHei',sans-serif";
    ctx.fillText(tagline, cx, 782);
    ctx.textAlign = "left";
  }
}
