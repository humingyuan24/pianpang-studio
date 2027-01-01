"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { asset } from "@/content/site";
import {
  PREVIEW_STYLES,
  extractMaterialDna,
  renderAiPreviewCanvas,
  type MaterialDna,
  type PreviewStyleId,
} from "@/lib/materialExtractor";
import { cartStore, openCart } from "./Shop";
import { useStudioScroll } from "./SmoothScrollProvider";

/* ============================================================
   偏旁天工 · 顾客素材提取与实时 AI 商业预览引擎
   - 支持：本地拖拽上传 / 点击选图 / Ctrl+V 粘贴剪贴板图片 / 4 组示例素材一键体验
   - 实时像素级解构：提取 5 大主色（HEX + 占比 + 东方色名）、明度/对比/饱和/色温、
     商业诊断建议与可直接用于即梦/可灵/LibTV 的 AI 商业生图 Prompt
   - 实时生成 6 套高定商业 AI 预览（东方海报 / 中世纪羊皮手稿 / 2.39:1 电影宽银幕 /
     暗室聚光静物 / 9:16 社媒封面 / 汝窑天青 AI 重构）+ 原图/成图拖拽对比滑块 + PNG 导出
   ============================================================ */

interface SampleAsset {
  id: string;
  label: string;
  brand: string;
  tagline: string;
  src: string;
}

const SAMPLE_ASSETS: SampleAsset[] = [
  { id: "beer", label: "精酿酒瓶", brand: "山外山精酿", tagline: "苦一点，才像大人 · 新品主视觉", src: "/media/beer.webp" },
  { id: "books", label: "空间书店", brand: "拾贝书店", tagline: "把阅读空间做成会呼吸的剧场", src: "/media/books.webp" },
  { id: "corn", label: "农产礼盒", brand: "北纬47°玉米", tagline: "把一根玉米讲成一座原产地", src: "/media/corn.webp" },
  { id: "live", label: "演出现场", brand: "回响 LIVE", tagline: "让每场演出都值得定格传播", src: "/media/live.webp" },
];

export function MaterialExtractLab({ standalone = false }: { standalone?: boolean }) {
  const { go } = useStudioScroll();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const loadedImgRef = useRef<HTMLImageElement | null>(null);

  const [sourceUrl, setSourceUrl] = useState<string>(asset(SAMPLE_ASSETS[0].src));
  const [sourceName, setSourceName] = useState<string>("示例素材 · 山外山精酿.webp");
  const [isCustomUpload, setIsCustomUpload] = useState(false);
  const [dragging, setDragging] = useState(false);

  const [dna, setDna] = useState<MaterialDna | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [styleId, setStyleId] = useState<PreviewStyleId>("oriental-poster");
  const [brandTitle, setBrandTitle] = useState(SAMPLE_ASSETS[0].brand);
  const [tagline, setTagline] = useState(SAMPLE_ASSETS[0].tagline);
  const [intensity, setIntensity] = useState(82);
  const [compareMode, setCompareMode] = useState(true);
  const [splitPct, setSplitPct] = useState(66);

  const [copiedKey, setCopiedKey] = useState("");
  const [exportToast, setExportToast] = useState("");

  // Load & extract pixel DNA whenever sourceUrl changes
  useEffect(() => {
    let cancelled = false;
    setAnalyzing(true);
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (cancelled) return;
      loadedImgRef.current = img;
      try {
        const extracted = extractMaterialDna(img);
        setDna(extracted);
      } catch {
        setDna(null);
      }
      setAnalyzing(false);
    };
    img.onerror = () => {
      if (!cancelled) setAnalyzing(false);
    };
    img.src = sourceUrl;
    return () => {
      cancelled = true;
    };
  }, [sourceUrl]);

  // Re-render live 1200x840 AI Preview canvas whenever parameters change
  useEffect(() => {
    const canvas = canvasRef.current;
    const img = loadedImgRef.current;
    if (!canvas || !img || !dna) return;
    renderAiPreviewCanvas(canvas, img, dna, styleId, { brandTitle, tagline, intensity });
  }, [dna, styleId, brandTitle, tagline, intensity]);

  // Cleanup custom object URLs
  const customUrlRef = useRef<string | null>(null);
  useEffect(() => {
    return () => {
      if (customUrlRef.current) URL.revokeObjectURL(customUrlRef.current);
    };
  }, []);

  const loadFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    if (customUrlRef.current) URL.revokeObjectURL(customUrlRef.current);
    customUrlRef.current = url;
    setSourceUrl(url);
    setSourceName(file.name);
    setIsCustomUpload(true);
    const baseName = file.name.replace(/\.[^.]+$/, "").slice(0, 10);
    if (baseName) setBrandTitle(baseName);
    setTagline("由偏旁天工 AI 引擎实时提取并重塑预览");
  }, []);

  // Support Ctrl+V pasting an image anywhere while on this section
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of Array.from(items)) {
        if (item.type.startsWith("image/")) {
          const f = item.getAsFile();
          if (f) {
            loadFile(f);
            break;
          }
        }
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [loadFile]);

  const chooseSample = (s: SampleAsset) => {
    setSourceUrl(asset(s.src));
    setSourceName(`示例素材 · ${s.label}`);
    setIsCustomUpload(false);
    setBrandTitle(s.brand);
    setTagline(s.tagline);
  };

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* noop */
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(""), 1800);
  };

  const exportPreviewPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const url = canvas.toDataURL("image/png");
      const a = document.createElement("a");
      a.href = url;
      a.download = `pianpang-ai-preview-${styleId}.png`;
      a.click();
      setExportToast("已导出 1200×840 高清 AI 商业预览图 PNG");
      window.setTimeout(() => setExportToast(""), 3000);
    } catch {
      setExportToast("当前浏览器暂不支持直接导出，请右键另存预览图");
    }
  };

  const addRecommendedToCart = () => {
    if (!dna) return;
    const styleDef = PREVIEW_STYLES.find(s => s.id === styleId);
    cartStore.add({
      id: `extract-${styleId}-${dna.recommendedService.categoryId}`,
      name: `${dna.recommendedService.title}（${styleDef?.name || "AI 视觉重塑"}）`,
      meta: `素材提取主色 ${dna.swatches[0]?.hex || ""} · 客户素材定制`,
      price: dna.recommendedService.priceNum,
    });
    openCart();
  };

  const currentStyle = PREVIEW_STYLES.find(s => s.id === styleId) ?? PREVIEW_STYLES[0];

  return (
    <section
      id="material-extract"
      className={"mel-section ink page-pad" + (standalone ? " is-standalone" : "")}
      aria-labelledby="mel-title"
    >
      <header className="mel-head">
        <div>
          <div className="section-tag mono mel-tag">
            <i />
            MATERIAL EXTRACTION & AI PREVIEW <span>/ 偏旁天工 · 素材提取系统</span>
          </div>
          <h2 id="mel-title">
            给我一张原始素材，<br />
            3 秒提取基因并生成 6 种 AI 商业预览。
          </h2>
        </div>
        <div className="mel-head-side">
          <p>
            拖入任意产品图、门店实拍、包装或 Logo（支持 Ctrl+V 直接粘贴），系统即刻在本地像素级解构色阶、影调与视觉基因，并实时合成 6 套高定商业 AI 预览效果与分屏对比。
          </p>
          <span className="mel-privacy mono">
            LOCAL PIXEL ENGINE · 客户原图仅在浏览器本地处理，零隐私外泄
          </span>
        </div>
      </header>

      <div className="mel-grid">
        {/* LEFT COLUMN: Upload Dropzone + Samples + Extracted Visual DNA */}
        <div className="mel-workbench">
          {/* 1. Drag & Drop / File Picker */}
          <div
            className={"mel-dropzone" + (dragging ? " is-drag" : "")}
            onDragOver={e => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={e => {
              e.preventDefault();
              setDragging(false);
              const f = e.dataTransfer.files?.[0];
              if (f) loadFile(f);
            }}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            aria-label="上传或拖拽客户原始素材图片"
            onKeyDown={e => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="mel-file-input"
              onChange={e => {
                const f = e.target.files?.[0];
                if (f) loadFile(f);
              }}
            />
            <div className="mel-dz-thumb">
              <img src={sourceUrl} alt="当前待提取素材" />
            </div>
            <div className="mel-dz-copy">
              <span className="mono">{isCustomUpload ? "UPLOADED ASSET · 已载入客户素材" : "DROP / PASTE IMAGE · 拖拽或点击上传"}</span>
              <strong>{sourceName}</strong>
              <small>支持 JPG / PNG / WebP · 也可按 Ctrl+V 直接粘贴截图</small>
            </div>
            <span className="mel-dz-btn">换一张素材 ↑</span>
          </div>

          {/* 2. Quick Sample Assets */}
          <div className="mel-samples">
            <span className="mono">或用示例素材秒测：</span>
            <div className="mel-sample-pills">
              {SAMPLE_ASSETS.map(s => (
                <button
                  key={s.id}
                  type="button"
                  className={!isCustomUpload && sourceUrl.endsWith(s.src) ? "is-on" : ""}
                  onClick={() => chooseSample(s)}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Custom Brand Overlay Controls */}
          <div className="mel-controls">
            <label>
              <span>预览主标题（品牌/产品名）</span>
              <input
                type="text"
                maxLength={14}
                value={brandTitle}
                onChange={e => setBrandTitle(e.target.value)}
                placeholder="输入您的品牌或产品名"
              />
            </label>
            <label>
              <span>副标语 / 卖点短句</span>
              <input
                type="text"
                maxLength={28}
                value={tagline}
                onChange={e => setTagline(e.target.value)}
                placeholder="输入一句话核心卖点"
              />
            </label>
            <label className="mel-slider-field">
              <div className="mel-sf-top">
                <span>AI 视觉光影重塑强度</span>
                <strong className="mono">{intensity}%</strong>
              </div>
              <input
                type="range"
                min={20}
                max={100}
                value={intensity}
                onChange={e => setIntensity(Number(e.target.value))}
              />
            </label>
          </div>

          {/* 4. Extracted Visual DNA Panel */}
          {dna && (
            <div className="mel-dna">
              <div className="mel-dna-top">
                <span className="mono">EXTRACTED DNA · 像素特征解构报告</span>
                <span className="mono mel-dna-dim">{analyzing ? "ANALYZING..." : dna.aspectLabel}</span>
              </div>

              {/* 5 Extracted Dominant Colors */}
              <div className="mel-swatches">
                {dna.swatches.map(sw => (
                  <button
                    key={sw.hex}
                    type="button"
                    className="mel-swatch"
                    onClick={() => void copyText(sw.hex, sw.hex)}
                    title={`点击复制 ${sw.hex}`}
                  >
                    <span className="mel-sw-chip" style={{ background: sw.hex }} />
                    <strong>{sw.poeticName}</strong>
                    <small className="mono">{copiedKey === sw.hex ? "已复制 ✓" : sw.hex}</small>
                  </button>
                ))}
              </div>

              {/* 4 Telemetry Meters */}
              <div className="mel-metrics">
                <div><span>明度</span><b>{dna.brightness}%</b></div>
                <div><span>对比度</span><b>{dna.contrast}%</b></div>
                <div><span>饱和度</span><b>{dna.saturation}%</b></div>
                <div><span>影调</span><b>{dna.moodLabel}</b></div>
              </div>

              <p className="mel-diagnosis">{dna.diagnosis}</p>

              {/* Copyable AI Commercial Prompt */}
              <div className="mel-prompt">
                <div className="mel-prompt-head">
                  <span className="mono">AI COMMERCIAL PROMPT（即梦 / 可灵 / LIBTV 通用）</span>
                  <button type="button" onClick={() => void copyText("prompt", dna.aiPrompt)}>
                    {copiedKey === "prompt" ? "已复制 ✓" : "复制提示词"}
                  </button>
                </div>
                <p>{dna.aiPrompt}</p>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: 6-Style Selector + Interactive Before/After AI Preview Stage */}
        <div className="mel-stage-col">
          {/* 6 AI Preview Style Tabs */}
          <div className="mel-style-tabs" role="tablist" aria-label="选择 AI 商业预览风格">
            {PREVIEW_STYLES.map((st, idx) => (
              <button
                key={st.id}
                type="button"
                role="tab"
                aria-selected={styleId === st.id}
                className={"mel-style-tab" + (styleId === st.id ? " is-on" : "")}
                onClick={() => setStyleId(st.id)}
              >
                <span className="mono">0{idx + 1} · {st.tag}</span>
                <strong>{st.name}</strong>
              </button>
            ))}
          </div>

          {/* Interactive Canvas Stage with Before / After Split Slider */}
          <div className="mel-canvas-shell">
            <div className="mel-canvas-topbar">
              <div>
                <span className="mono mel-ct-en">{currentStyle.en}</span>
                <p>{currentStyle.desc}</p>
              </div>
              <div className="mel-view-toggle" role="group" aria-label="切换对比视图">
                <button
                  type="button"
                  className={compareMode ? "is-on" : ""}
                  onClick={() => setCompareMode(true)}
                >
                  原图对比
                </button>
                <button
                  type="button"
                  className={!compareMode ? "is-on" : ""}
                  onClick={() => setCompareMode(false)}
                >
                  纯看 AI 预览
                </button>
              </div>
            </div>

            <div className="mel-viewport">
              {/* Layer 1: Live Rendered AI Preview Canvas */}
              <canvas ref={canvasRef} className="mel-canvas" aria-label={`AI 预览效果：${currentStyle.name}`} />

              {/* Layer 2: Original Customer Material Clipped on Left when Compare Mode Active */}
              {compareMode && (
                <>
                  <div
                    className="mel-before-layer"
                    style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
                    aria-hidden="true"
                  >
                    <img src={sourceUrl} alt="" />
                    <span className="mel-badge-before mono">BEFORE · 客户原素材</span>
                  </div>
                  <span className="mel-badge-after mono" aria-hidden="true">AFTER · AI 商业预览</span>
                  <div className="mel-split-line" style={{ left: `${splitPct}%` }} aria-hidden="true">
                    <span>⇄</span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={95}
                    value={splitPct}
                    onChange={e => setSplitPct(Number(e.target.value))}
                    className="mel-split-input"
                    aria-label="左右拖动对比原素材与 AI 预览效果"
                  />
                </>
              )}
            </div>

            {/* Bottom Conversion & Export Bar */}
            <div className="mel-stage-foot">
              <div className="mel-sf-btns">
                <button type="button" className="mel-btn-gold" onClick={exportPreviewPng}>
                  导出高清 AI 预览图 PNG <span>↓</span>
                </button>
                <button type="button" className="mel-btn-crimson" onClick={addRecommendedToCart}>
                  按此效果定制（{dna?.recommendedService.price || "¥229 起"}）<span>＋</span>
                </button>
                <button type="button" className="mel-btn-ghost" onClick={() => go("contact")}>
                  发给主理人精修 ↗
                </button>
              </div>
              {exportToast && <span className="mel-export-toast mono">{exportToast}</span>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
