"use client";

import { useEffect, useRef, useState } from "react";
import { asset } from "@/content/site";
import { useStudioScroll } from "./SmoothScrollProvider";

/* ============================================================
   丝路双契 · 中世纪古欧洲 × 中国古代 跨文明高定交互殿堂
   1. SilkRoadArchDivider：哥特三叶尖拱 × 华夏如意回纹建筑分隔带
   2. MedievalOrientalAtlas：教堂彩窗玫瑰花窗 × 宋式冰裂窗棂 × 羊皮朱丝栏对开手稿
      支持：四大跨文明器物切换 / 光影模式切换 / 双印合契封缄动画 / 1600×1000 典藏卷 PNG 导出
   ============================================================ */

export function SilkRoadArchDivider({
  roman = "II",
  label = "MEDIEVAL EUROPE × ANCIENT CHINA · 丝路双契",
}: {
  roman?: string;
  label?: string;
}) {
  return (
    <div className="silk-arch-divider" aria-hidden="true">
      <span className="sad-rail" />
      <span className="sad-cloud sad-cloud-l">回</span>
      <div className="sad-crest">
        <svg viewBox="0 0 36 28" className="sad-arch-icon" aria-hidden="true">
          <path d="M4 26 L4 15 Q4 6 18 2 Q32 6 32 15 L32 26" fill="none" stroke="currentColor" strokeWidth="1.2" />
          <path d="M10 26 L10 16 Q10 10 18 7 Q26 10 26 16 L26 26" fill="none" stroke="currentColor" strokeWidth="0.8" opacity="0.6" />
          <circle cx="18" cy="15" r="2.2" fill="#b82b22" />
        </svg>
        <span className="sad-roman">{roman}</span>
        <span className="sad-sep">·</span>
        <span className="sad-label mono">{label}</span>
      </div>
      <span className="sad-cloud sad-cloud-r">回</span>
      <span className="sad-rail" />
    </div>
  );
}

interface RelicEntry {
  id: string;
  roman: string;
  latin: string;
  latinCap: string;
  cnRadical: string;
  cnTitle: string;
  subtitle: string;
  folioRef: string;
  verticalNote: string;
  epigraph: string;
  narrative: string;
  europeCraft: string;
  chinaCraft: string;
  studioImpact: string;
  palette: [string, string, string];
  image: string;
  fallbackImage: string;
  sealWord: string;
  waxWord: string;
  target: string;
}

const RELICS: RelicEntry[] = [
  {
    id: "heraldry-seal",
    roman: "I",
    latin: "HERALDRY × SIGILLUM",
    latinCap: "H",
    cnRadical: "印",
    cnTitle: "骑士盾徽 × 汉唐金石篆印",
    subtitle: "纹章与金石",
    folioRef: "FOLIO I · DE INSIGNIIS",
    verticalNote: "西铸盾徽 · 东刻朱印 · 传世立信",
    epigraph: "欧洲领主以盾徽确立家族荣耀，华夏君子以一方朱砂篆印定下千年信诺。",
    narrative:
      "中世纪欧洲纹章讲究几何分区、金属与宝石色对比（蓝底金狮、绯红银鹰），令旗帜在百步之外一眼可辨；中国古代金石篆刻讲究「疏可走马、密不透风」，于方寸之间藏纳山河气象。偏旁将二者融为品牌的超级识别徽记。",
    europeCraft: "中世纪盾徽分区法、卷草纹饰蔓、火漆封缄立体浮雕",
    chinaCraft: "秦汉缪篆结体、朱白文阴阳虚实、八宝印泥朱砂气韵",
    studioImpact: "打造兼具家族传承感与高定奢华辨识度的品牌徽章与 VI 核心标志",
    palette: ["#1C3D7A", "#D6AE66", "#A82420"],
    image: "/media/medieval-oriental-seals.jpg",
    fallbackImage: "/media/brand-cinnabar.jpg",
    sealWord: "偏旁造物",
    waxWord: "MMXIV",
    target: "categories",
  },
  {
    id: "rose-lattice",
    roman: "II",
    latin: "ROSA × FENESTRA",
    latinCap: "R",
    cnRadical: "窗",
    cnTitle: "哥特玫瑰花窗 × 宋式冰裂窗棂",
    subtitle: "彩窗与格律",
    folioRef: "FOLIO II · DE LUCE SACRA",
    verticalNote: "哥特借光 · 宋园框景 · 虚实相生",
    epigraph: "巴黎圣母院以十二瓣玫瑰花窗引天光入殿，苏州宋园以冰裂窗棂把四季收入画框。",
    narrative:
      "中世纪大教堂通过铅条镶嵌的群青、宝石红与鎏金彩窗，将自然光转化为神圣叙事；宋明建筑则以榫卯木作与冰裂纹、步步锦窗格，克制地分割空间与视线。我们在官网版式、礼盒镂空结构与线下快闪空间里复用这一光影母题。",
    europeCraft: "哥特尖拱肋架、辐射状玫瑰花窗几何、宝石群青透光层次",
    chinaCraft: "宋式冰裂纹与万字回纹窗棂、斗拱挑檐比例、借景留白美学",
    studioImpact: "赋予高端包装礼盒、展陈空间与数字界面建筑级光影骨架与空间纵深",
    palette: ["#1A417D", "#5EB8AD", "#D6AE66"],
    image: "/media/medieval-oriental-arch.jpg",
    fallbackImage: "/media/brand-tyndall.jpg",
    sealWord: "光影成格",
    waxWord: "LUX",
    target: "work",
  },
  {
    id: "folio-scroll",
    roman: "III",
    latin: "CODEX × VOLUMEN",
    latinCap: "C",
    cnRadical: "卷",
    cnTitle: "修道院泥金手稿 × 宋版朱丝栏宣卷",
    subtitle: "手抄与装裱",
    folioRef: "FOLIO III · DE SCRIPTORIO",
    verticalNote: "泥金首字 · 宋版行格 · 慢工成典",
    epigraph: "本笃会修道院在羊皮纸上以金箔点亮首字，宋代书坊以朱丝栏雕版印就传世善本。",
    narrative:
      "中世纪泥金装饰手抄本（Illuminated Manuscript）以华美首字框与页边藤蔓引导阅读仪式感；宋代善本与绫绢手卷则用朱红细栏、天地留白与竖排题跋营造呼吸感。每一份品牌手册、画册与数字叙事页，都该像善本一样值得珍藏。",
    europeCraft: "羊皮纸肌理、泥金首字装饰框（Drop Cap）、哥特边饰花纹",
    chinaCraft: "宋刻本朱丝栏行格、天头地脚留白比例、竖排落款与藏书印",
    studioImpact: "重构品牌画册、产品说明书、网站编辑部排版与视觉故事书的奢华阅读体验",
    palette: ["#8C6828", "#A82420", "#2A3E5C"],
    image: "/media/medieval-oriental-seals.jpg",
    fallbackImage: "/media/brand-cinnabar.jpg",
    sealWord: "善本传世",
    waxWord: "CODEX",
    target: "formats",
  },
  {
    id: "clock-armillary",
    roman: "IV",
    latin: "HOROLOGIUM × SPHAERA",
    latinCap: "A",
    cnRadical: "仪",
    cnTitle: "中世纪天文钟 × 汉代青铜浑天仪",
    subtitle: "星钟与浑天",
    folioRef: "FOLIO IV · DE TEMPORE",
    verticalNote: "黄铜星盘 · 青铜浑仪 · 执偏校准",
    epigraph: "布拉格古钟以黄铜齿轮刻录昼夜星轨，张衡浑天仪以赤道黄道环丈量宇宙四极。",
    narrative:
      "中世纪欧洲的机械天文钟与黄铜星盘，与中国古代的青铜浑天仪、二十八宿刻度，代表东西方对「秩序、时间与精准度」的共同迷恋。广告不是撞大运，而是像校准天体坐标一样，精准锚定目标客群与增长节点。",
    europeCraft: "中世纪黄铜天文钟刻度、十二宫星盘指针、机械精密秩序",
    chinaCraft: "青铜浑天仪三辰环、四象方位坐标、天人合一节律体系",
    studioImpact: "以透明价目、阶段交付节点与数据化社媒投放，打造精准可控的商业增长仪表盘",
    palette: ["#C89D52", "#20476A", "#5EB8AD"],
    image: "/media/medieval-oriental-arch.jpg",
    fallbackImage: "/media/brand-crystal.jpg",
    sealWord: "执偏校准",
    waxWord: "ORDO",
    target: "pricing",
  },
];

export function MedievalOrientalAtlas() {
  const [active, setActive] = useState(0);
  const [lightMode, setLightMode] = useState<"cathedral" | "scriptorium">("cathedral");
  const [stamped, setStamped] = useState(false);
  const [stampCount, setStampCount] = useState(0);
  const [exportStatus, setExportStatus] = useState("");
  const [imgFallback, setImgFallback] = useState<Record<string, boolean>>({});
  const stageRef = useRef<HTMLDivElement>(null);
  const { go } = useStudioScroll();

  const relic = RELICS[active];

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = el.getBoundingClientRect();
      const px = ((e.clientX - r.left) / Math.max(1, r.width)) * 100;
      const py = ((e.clientY - r.top) / Math.max(1, r.height)) * 100;
      el.style.setProperty("--ray-x", `${px.toFixed(1)}%`);
      el.style.setProperty("--ray-y", `${py.toFixed(1)}%`);
    };
    const onLeave = () => {
      el.style.setProperty("--ray-x", "50%");
      el.style.setProperty("--ray-y", "32%");
    };
    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  const triggerDualSeal = () => {
    setStamped(false);
    requestAnimationFrame(() => {
      setStamped(true);
      setStampCount(c => c + 1);
    });
  };

  const exportIlluminatedFolio = () => {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 1600;
      canvas.height = 1000;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Left half: Abyssal Cathedral Arch dark matte
      ctx.fillStyle = "#080C15";
      ctx.fillRect(0, 0, 740, 1000);
      // Right half: Warm Medieval Vellum × Song Xuan Parchment
      ctx.fillStyle = "#F3EBD8";
      ctx.fillRect(740, 0, 860, 1000);

      // Cathedral light radial glow on left
      const g = ctx.createRadialGradient(370, 440, 30, 370, 440, 380);
      g.addColorStop(0, "rgba(214, 174, 102, 0.28)");
      g.addColorStop(0.55, "rgba(28, 61, 122, 0.22)");
      g.addColorStop(1, "rgba(8, 12, 21, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 740, 1000);

      // Gothic pointed arch border on left
      ctx.strokeStyle = "rgba(214, 174, 102, 0.72)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(78, 910);
      ctx.lineTo(78, 370);
      ctx.quadraticCurveTo(78, 145, 370, 74);
      ctx.quadraticCurveTo(662, 145, 662, 370);
      ctx.lineTo(662, 910);
      ctx.closePath();
      ctx.stroke();

      // Inner Rose Window Ring + Heraldic Shield
      ctx.strokeStyle = "rgba(243, 220, 168, 0.45)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(370, 460, 195, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(370, 460, 152, 0, Math.PI * 2);
      ctx.stroke();

      // Shield crest
      ctx.fillStyle = "rgba(12, 19, 34, 0.85)";
      ctx.strokeStyle = "#D6AE66";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(280, 360);
      ctx.lineTo(460, 360);
      ctx.lineTo(460, 470);
      ctx.quadraticCurveTo(460, 560, 370, 595);
      ctx.quadraticCurveTo(280, 560, 280, 470);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Center Chinese Radical inside Shield
      ctx.fillStyle = "#F5DFB0";
      ctx.font = "700 120px 'STSong', 'Songti SC', Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(relic.cnRadical, 370, 466);

      ctx.fillStyle = "rgba(243, 220, 168, 0.72)";
      ctx.font = "600 18px Georgia, serif";
      ctx.fillText(`${relic.folioRef}  ·  ${relic.latin}`, 370, 825);

      // Right parchment Song red silk column lines (朱丝栏)
      ctx.strokeStyle = "rgba(168, 36, 32, 0.28)";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(788, 56, 756, 888);
      ctx.strokeRect(798, 66, 736, 868);

      // Illuminated Drop Cap box
      ctx.fillStyle = "#1C3D7A";
      ctx.fillRect(844, 130, 96, 96);
      ctx.strokeStyle = "#D6AE66";
      ctx.lineWidth = 3;
      ctx.strokeRect(844, 130, 96, 96);
      ctx.fillStyle = "#F5DFB0";
      ctx.font = "700 58px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(relic.latinCap, 892, 182);

      // Title & copy on parchment
      ctx.textAlign = "left";
      ctx.fillStyle = "#7D5A20";
      ctx.font = "600 17px Georgia, serif";
      ctx.fillText(`PIANPANG STUDIO · SILK ROAD CODEX VOL. ${relic.roman}`, 966, 154);

      ctx.fillStyle = "#171411";
      ctx.font = "700 38px 'STSong', 'Songti SC', serif";
      ctx.fillText(relic.cnTitle, 966, 206);

      ctx.fillStyle = "#7A231E";
      ctx.font = "600 23px 'STSong', 'Songti SC', serif";
      ctx.fillText(relic.epigraph.slice(0, 26), 844, 294);
      if (relic.epigraph.length > 26) {
        ctx.fillText(relic.epigraph.slice(26), 844, 330);
      }

      // Three craft synthesis lines
      const rows: [string, string][] = [
        ["中世纪欧洲古法", relic.europeCraft],
        ["中国古代匠艺", relic.chinaCraft],
        ["偏旁商业落地", relic.studioImpact],
      ];
      let ry = 420;
      for (const [k, v] of rows) {
        ctx.fillStyle = "#8C6828";
        ctx.font = "700 18px 'Microsoft YaHei', sans-serif";
        ctx.fillText(k, 844, ry);
        ctx.fillStyle = "#2E2923";
        ctx.font = "400 21px 'Microsoft YaHei', sans-serif";
        ctx.fillText(v, 844, ry + 34);
        ctx.strokeStyle = "rgba(140, 104, 40, 0.22)";
        ctx.beginPath();
        ctx.moveTo(844, ry + 62);
        ctx.lineTo(1488, ry + 62);
        ctx.stroke();
        ry += 108;
      }

      // Dual Seal at bottom right of parchment: Medieval Wax Seal + Chinese Cinnabar Seal
      // 1) Wax seal circle
      ctx.fillStyle = "#8F1D1B";
      ctx.beginPath();
      ctx.arc(1340, 822, 46, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#E7C47D";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(1340, 822, 36, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#F5DFB0";
      ctx.font = "700 14px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText(relic.waxWord, 1340, 826);

      // 2) Chinese cinnabar square seal
      ctx.fillStyle = "#B82B22";
      ctx.fillRect(1414, 778, 86, 86);
      ctx.strokeStyle = "#F3EBD8";
      ctx.lineWidth = 2;
      ctx.strokeRect(1420, 784, 74, 74);
      ctx.fillStyle = "#FFF5E8";
      ctx.font = "700 24px 'STSong', 'Songti SC', serif";
      ctx.fillText(relic.sealWord.slice(0, 2), 1457, 808);
      ctx.fillText(relic.sealWord.slice(2, 4), 1457, 840);

      // Footer note
      ctx.textAlign = "left";
      ctx.fillStyle = "rgba(23, 20, 17, 0.52)";
      ctx.font = "500 15px Georgia, serif";
      ctx.fillText("ANNO MMXIV — MMXXVI · 偏旁广告工作室 · 东西合璧典藏手稿", 844, 834);

      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `pianpang-silk-codex-${relic.id}.png`;
      a.click();
      setExportStatus("已导出 1600×1000 东西双契手稿 PNG");
      window.setTimeout(() => setExportStatus(""), 3200);
    } catch {
      setExportStatus("当前浏览器暂不支持导出");
    }
  };

  const currentSrc = imgFallback[relic.id] ? asset(relic.fallbackImage) : asset(relic.image);

  return (
    <section
      id="silk-codex"
      className={"silk-codex page-pad mode-" + lightMode}
      aria-labelledby="silk-codex-title"
    >
      <div className="sc-head">
        <div className="sc-head-copy">
          <div className="section-tag mono sc-tag">
            <i />
            MEDIEVAL EUROPE × ANCIENT CHINA <span>/ 丝路双契殿</span>
          </div>
          <h2 id="silk-codex-title">
            当哥特玫瑰花窗与骑士盾徽，<br />
            遇上宋代朱丝栏与金石篆印。
          </h2>
        </div>

        <div className="sc-head-controls">
          <p>
            这不是生硬的符号拼贴，而是两套巅峰手工艺文明的底层对话——以中世纪欧洲大教堂与羊皮手抄本的厚重仪式感，承载中国宋明金石、窗棂与宣纸留白的东方风骨。
          </p>
          <div className="sc-light-switch" role="group" aria-label="光影氛围切换">
            <button
              type="button"
              className={lightMode === "cathedral" ? "is-on" : ""}
              onClick={() => setLightMode("cathedral")}
            >
              <span className="sc-dot sc-dot-lapis" aria-hidden="true" />
              教堂彩窗光
            </button>
            <button
              type="button"
              className={lightMode === "scriptorium" ? "is-on" : ""}
              onClick={() => setLightMode("scriptorium")}
            >
              <span className="sc-dot sc-dot-amber" aria-hidden="true" />
              烛火羊皮夜
            </button>
          </div>
        </div>
      </div>

      {/* Relic Selector Ribbon — 4 Cross-Civilization Artifacts */}
      <div className="sc-relic-nav" role="tablist" aria-label="中世纪欧洲与中国古代器物融合">
        {RELICS.map((item, i) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={i === active}
            className={"sc-relic-tab" + (i === active ? " is-on" : "")}
            onClick={() => {
              setActive(i);
              setStamped(false);
            }}
          >
            <span className="sc-rt-top">
              <em className="sc-rt-roman">FOLIO {item.roman}</em>
              <span className="sc-rt-radical" aria-hidden="true">{item.cnRadical}</span>
            </span>
            <strong>{item.subtitle}</strong>
            <small className="mono">{item.latin}</small>
          </button>
        ))}
      </div>

      {/* Main Split Diptych: Left Gothic Arch × Song Lattice Sanctuary / Right Illuminated Vellum Manuscript */}
      <div className="sc-diptych">
        {/* LEFT STAGE: Gothic Pointed Arch × Song Ice-Crackle Lattice × Interactive Heraldic Crest */}
        <div className="sc-arch-stage" ref={stageRef}>
          <img
            key={"photo-" + relic.id + (imgFallback[relic.id] ? "-fb" : "")}
            src={currentSrc}
            alt={relic.cnTitle}
            className="sc-stage-photo"
            onError={() => setImgFallback(prev => ({ ...prev, [relic.id]: true }))}
          />
          <div className="sc-stained-rays" aria-hidden="true" />
          <div className="sc-stage-scrim" aria-hidden="true" />

          {/* Architectural SVG Overlay: Gothic Pointed Arch + Song Lattice Corners + Rose Tracery & Shield */}
          <svg viewBox="0 0 520 660" className="sc-arch-svg" aria-hidden="true">
            <defs>
              <linearGradient id="brassArchGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fff2cf" stopOpacity="0.92" />
                <stop offset="48%" stopColor="#d6ae66" stopOpacity="0.72" />
                <stop offset="100%" stopColor="#825d22" stopOpacity="0.38" />
              </linearGradient>
              <linearGradient id="shieldBg" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#121e38" stopOpacity="0.88" />
                <stop offset="100%" stopColor="#070b14" stopOpacity="0.94" />
              </linearGradient>
            </defs>

            {/* Outer Song-style Fretwork Frame */}
            <rect x="14" y="14" width="492" height="632" fill="none" stroke="rgba(214,174,102,0.24)" strokeWidth="1" />
            {/* Song Ice-Crackle / Key-Fret Top Corner Brackets */}
            <path d="M14 68 L14 14 L68 14 M24 58 L24 24 L58 24 L58 40 L40 40" fill="none" stroke="rgba(214,174,102,0.55)" strokeWidth="1.1" />
            <path d="M506 68 L506 14 L452 14 M496 58 L496 24 L462 24 L462 40 L480 40" fill="none" stroke="rgba(214,174,102,0.55)" strokeWidth="1.1" />

            {/* Gothic Pointed Lancet Arch */}
            <path
              d="M44 624 L44 252 Q44 96 260 32 Q476 96 476 252 L476 624 Z"
              fill="none"
              stroke="url(#brassArchGrad)"
              strokeWidth="1.5"
            />
            <path
              d="M58 612 L58 256 Q58 112 260 50 Q462 112 462 256 L462 612 Z"
              fill="none"
              stroke="rgba(214,174,102,0.28)"
              strokeWidth="0.9"
              strokeDasharray="4 6"
            />

            {/* 12-Petal Gothic Rose Window Tracery */}
            <g className="sc-rose-spin">
              <circle cx="260" cy="306" r="150" fill="none" stroke="rgba(243,220,168,0.34)" strokeWidth="1.1" />
              <circle cx="260" cy="306" r="126" fill="none" stroke="rgba(94,184,173,0.26)" strokeWidth="0.8" />
              {Array.from({ length: 12 }, (_, idx) => {
                const deg = idx * 30;
                const rad = (deg * Math.PI) / 180;
                const x1 = 260 + Math.cos(rad) * 76;
                const y1 = 306 + Math.sin(rad) * 76;
                const x2 = 260 + Math.cos(rad) * 150;
                const y2 = 306 + Math.sin(rad) * 150;
                const cx = 260 + Math.cos(rad) * 138;
                const cy = 306 + Math.sin(rad) * 138;
                return (
                  <g key={idx}>
                    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(214,174,102,0.26)" strokeWidth="0.9" />
                    <circle cx={cx} cy={cy} r="5.5" fill="none" stroke="rgba(243,220,168,0.42)" strokeWidth="0.9" />
                  </g>
                );
              })}
            </g>

            {/* Song Ice-Crackle Geometric Diamond Lattice Interlock */}
            <polygon
              points="260,166 400,306 260,446 120,306"
              fill="none"
              stroke="rgba(94,184,173,0.28)"
              strokeWidth="0.9"
            />

            {/* Medieval Heraldic Escutcheon Shield Centerpiece */}
            <path
              d="M196 232 L324 232 L324 316 Q324 384 260 412 Q196 384 196 316 Z"
              fill="url(#shieldBg)"
              stroke="url(#brassArchGrad)"
              strokeWidth="1.8"
            />
            <path
              d="M206 242 L314 242 L314 314 Q314 374 260 400 Q206 374 206 314 Z"
              fill="none"
              stroke="rgba(214,174,102,0.34)"
              strokeWidth="0.9"
            />
            {/* Red Cinnabar Crown Point at Arch Apex */}
            <circle cx="260" cy="50" r="4.5" fill="#b82b22" stroke="#f3dca8" strokeWidth="1" />
          </svg>

          {/* Center Emblem Overlay (Morphs per Relic) */}
          <div className="sc-shield-core" key={"core-" + relic.id}>
            <span className="sc-core-latin">{relic.latinCap}</span>
            <span className="sc-core-radical">{relic.cnRadical}</span>
            <span className="sc-core-sub mono">{relic.folioRef}</span>
          </div>

          {/* Stage Footer: Pigment Swatches + Dual-Seal Action */}
          <div className="sc-stage-foot">
            <div className="sc-pigments" aria-label="矿物与彩窗色阶">
              {relic.palette.map(hex => (
                <span key={hex} className="sc-pigment-dot" style={{ background: hex }} title={hex} />
              ))}
              <span className="mono">{lightMode === "cathedral" ? "LAPIS · GOLD · CINNABAR" : "VELVET · AMBER · SEAL"}</span>
            </div>
            <div className="sc-stage-btns">
              <button type="button" className="sc-stamp-btn" onClick={triggerDualSeal}>
                双印合契 · 落印封缄 <span>印</span>
              </button>
              <button type="button" className="sc-export-btn" onClick={exportIlluminatedFolio}>
                导出典藏卷 PNG <span>↓</span>
              </button>
            </div>
            {exportStatus && <div className="sc-export-toast mono" role="status">{exportStatus}</div>}
          </div>
        </div>

        {/* RIGHT FOLIO: Tactile Warm Aged-Vellum Parchment × Song Red-Silk Ruling (朱丝栏对开卷) */}
        <article className="sc-parchment" key={relic.id}>
          {/* Song-dynasty Vermilion Silk Border Frame (朱丝栏) */}
          <div className="sc-silk-frame" aria-hidden="true" />
          <span className="sc-fleuron sc-f-tl" aria-hidden="true">❖</span>
          <span className="sc-fleuron sc-f-tr" aria-hidden="true">❖</span>
          <span className="sc-fleuron sc-f-bl" aria-hidden="true">❖</span>
          <span className="sc-fleuron sc-f-br" aria-hidden="true">❖</span>

          <div className="sc-folio-top">
            <span className="mono">{relic.folioRef} · {relic.latin}</span>
            <span className="sc-vertical-colophon" aria-hidden="true">{relic.verticalNote}</span>
          </div>

          <div className="sc-folio-header">
            {/* Illuminated Drop Cap fusing Latin Initial + Oriental Seal */}
            <div className="sc-illuminated-cap" aria-hidden="true">
              <span className="sc-cap-latin">{relic.latinCap}</span>
              <span className="sc-cap-cn">{relic.cnRadical}</span>
            </div>
            <div>
              <h3>{relic.cnTitle}</h3>
              <p className="sc-folio-epigraph">{relic.epigraph}</p>
            </div>
          </div>

          <p className="sc-folio-body">{relic.narrative}</p>

          {/* Dual Craftsmanship Synthesis Ledger */}
          <div className="sc-ledger">
            <div className="sc-ledger-row">
              <span className="sc-ledger-k">中世纪欧洲古法</span>
              <p>{relic.europeCraft}</p>
            </div>
            <div className="sc-ledger-row">
              <span className="sc-ledger-k">中国古代匠艺</span>
              <p>{relic.chinaCraft}</p>
            </div>
            <div className="sc-ledger-row is-highlight">
              <span className="sc-ledger-k">偏旁商业转译</span>
              <p>{relic.studioImpact}</p>
            </div>
          </div>

          {/* Bottom Colophon & Interactive Dual-Civilization Seal Impression */}
          <div className="sc-folio-foot">
            <div className="sc-folio-cta-wrap">
              <button type="button" className="sc-folio-cta" onClick={() => go(relic.target)}>
                以此美学定制方案 <span>↗</span>
              </button>
              <span className="sc-folio-note">ANNO MMXIV · 东印西缄</span>
            </div>

            <div className={"sc-dual-seals" + (stamped ? " is-stamped" : "")} key={stampCount} aria-label="中世纪火漆印与中国朱砂印">
              <div className="sc-wax-imprint" title="中世纪火漆封缄">
                <span>{relic.waxWord}</span>
              </div>
              <div className="sc-cinnabar-imprint" title="中国传统朱砂篆印">
                <span>{relic.sealWord.slice(0, 2)}</span>
                <span>{relic.sealWord.slice(2, 4)}</span>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
