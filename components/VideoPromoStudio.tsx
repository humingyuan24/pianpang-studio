"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { asset } from "@/content/site";
import { useAuth, openAuthModal } from "@/lib/authStore";
import { usePersonalKyc } from "@/lib/kycStore";
import { cartStore, openCart } from "./Shop";
import { useStudioScroll } from "./SmoothScrollProvider";

/* ============================================================
   偏旁影像宣传与定制大厅（参考光厂 VJshi 需求大厅转化架构 × 偏旁高定电影美学）
   1. 上篇 · 多片源沉浸剧场：7 条真实成片一键切换播放、原声开关、全屏与「定制同款」
   2. 下篇 · 影像定制与需求大厅：
      - 顶部数据与「＋ 发布视频需求」主 CTA
      - 7 大视频类型胶囊筛选 + 排序（推荐/预算/周期）+ 状态筛选 + 档期提醒订阅
      - 结构化透明报价与交付周期面板（支持点击「试看样片」「加入方案单」「定制同款」）
      - 交互式「发布视频需求」弹窗：支持已登录手机号自动预填，提交后实时落板并持久化
   ============================================================ */

export type VideoType =
  | "全部类型"
  | "品牌形象片"
  | "AI商业广告"
  | "短视频剪辑"
  | "纪录片人物"
  | "发布会快闪"
  | "后期包装3D";

const VIDEO_TYPES: VideoType[] = [
  "全部类型",
  "品牌形象片",
  "AI商业广告",
  "短视频剪辑",
  "纪录片人物",
  "发布会快闪",
  "后期包装3D",
];

interface ReelItem {
  id: string;
  title: string;
  en: string;
  type: Exclude<VideoType, "全部类型">;
  duration: string;
  priceText: string;
  priceNum: number;
  cycle: string;
  src: string;
  poster: string;
  deliverables: string;
  summary: string;
  isVertical?: boolean;
}

const REELS: ReelItem[] = [
  {
    id: "studio-60s",
    title: "偏旁 60s 渊深流金品牌形象大片",
    en: "AI FLAGSHIP BRAND FILM · 16:9",
    type: "品牌形象片",
    duration: "01:00",
    priceText: "¥829 起",
    priceNum: 829,
    cycle: "14天交付",
    src: "/media/studio-showreel.mp4",
    poster: "/media/brand-hero-bg.jpg",
    deliverables: "AI 电影分镜 · 16:9/9:16双版成片 · 定制立体声配乐",
    summary: "全程 AI 视觉创作与电影级精剪合成：渊深流金与东方金石光影，适合官网首屏、发布会开场与品牌招商。",
  },
  {
    id: "zhushaq-ep01",
    title: "《朱砂契 EP01》新东方 AI 悬疑短剧",
    en: "AI VERTICAL DRAMA · 9:16",
    type: "AI商业广告",
    duration: "00:52",
    priceText: "¥629 起",
    priceNum: 629,
    cycle: "5天交付",
    src: "/media/ai-drama-zhushaq-ep01.mp4",
    poster: "/media/ai-poster-zhushaq.jpg",
    deliverables: "LibTV 2K 角色锁定 · Wan 2.6 动态镜 · 中文配音与电影音效",
    summary: "原创 AI 竖屏悬疑反转短剧第 01 集〈典当三秒钟〉：0.42 秒真动态拍桌冷开场 + 全程配音字幕，红果/抖音级节奏示范。",
    isVertical: true,
  },
  {
    id: "silk-codex-15s",
    title: "丝路双契 · 哥特彩窗×宋明金石 AI 广告",
    en: "CROSS-CIVILIZATION AI TVC · 16:9",
    type: "品牌形象片",
    duration: "00:15",
    priceText: "¥569 起",
    priceNum: 569,
    cycle: "5天交付",
    src: "/media/ai-promo-silk-codex-15s.mp4",
    poster: "/media/medieval-oriental-arch.jpg",
    deliverables: "AI 高定场景生图 · 体积光动态合成 · 礼盒/文化品牌宣发片",
    summary: "融合中世纪教堂玫瑰花窗、火漆印章与宋代冰裂窗棂、青铜浑天仪，打造极具溢价感的跨文明高端品牌宣传片。",
  },
  {
    id: "cinnabar-craft-15s",
    title: "朱砂流金 · 高定奢品与文创微距 TVC",
    en: "MACRO LUXURY AI TVC · 16:9",
    type: "短视频剪辑",
    duration: "00:15",
    priceText: "¥459 起",
    priceNum: 459,
    cycle: "3天交付",
    src: "/media/ai-promo-cinnabar-craft-15s.mp4",
    poster: "/media/brand-cinnabar.jpg",
    deliverables: "AI 微距材质特写 · 流金光影动效 · 电商主图与信息流多版本",
    summary: "以狼毫朱砂落笔、琉璃折射与流金微尘呈现极致材质张力，让茶酒、美妆与文创礼盒在信息流 3 秒吸睛。",
  },
  {
    id: "tyndall-brand-15s",
    title: "入渊寻光 · 品牌空间与氛围 AI 概念片",
    en: "SPATIAL CONCEPT AI FILM · 16:9",
    type: "发布会快闪",
    duration: "00:15",
    priceText: "¥529 起",
    priceNum: 529,
    cycle: "4天交付",
    src: "/media/ai-promo-tyndall-brand-15s.mp4",
    poster: "/media/brand-tyndall.jpg",
    deliverables: "丁达尔光影空间预演 · 发布会巨幕开场 · 品牌世界观短片",
    summary: "用 AI 体积光与东方古阁建筑感快速可视化空间氛围，适用于快闪店预热、展陈提案与年度发布会开场。",
  },
  {
    id: "keyslam-05s",
    title: "雨夜拍桌 · Wan 2.6 真动态 AI 广告分镜",
    en: "WAN 2.6 LIVE AI SHOT · 9:16",
    type: "后期包装3D",
    duration: "00:05",
    priceText: "¥329 起",
    priceNum: 329,
    cycle: "3天交付",
    src: "/media/ai-motion-keyslam-05s.mp4",
    poster: "/media/ai-poster-keyslam.jpg",
    deliverables: "图生视频真动态镜头 · 水花物理细节 · 黄金前 3 秒开场钩子",
    summary: "基于 LibTV Wan 2.6 实测生成的雨夜拍桌溅水高能动态镜头，直观展示 AI 图生视频的电影级动作表现力。",
    isVertical: true,
  },
];

interface VideoBrief {
  id: string;
  title: string;
  budget: number;
  budgetLabel: string;
  type: Exclude<VideoType, "全部类型">;
  status: "档期可约" | "极速排期" | "需求已发布";
  deadlineDays: number;
  deadlineLabel: string;
  location: string;
  spec: string;
  publishedAt: string;
  verified: boolean;
  inquiries: number;
  reelId?: string;
  isUserCreated?: boolean;
  note?: string;
}

const DEFAULT_BRIEFS: VideoBrief[] = [
  {
    id: "VD-01",
    title: "品牌 60 秒高定形象宣传片整包",
    budget: 829,
    budgetLabel: "¥829 起",
    type: "品牌形象片",
    status: "档期可约",
    deadlineDays: 14,
    deadlineLabel: "14天内交付",
    location: "全国远程 / 驻场可选",
    spec: "16:9 横屏 + 9:16 竖屏 · 4K/1080P · 含配乐字幕",
    publishedAt: "2027-01-01",
    verified: true,
    inquiries: 38,
    reelId: "studio-60s",
  },
  {
    id: "VD-02",
    title: "AI 商业广告及品牌短剧定制",
    budget: 629,
    budgetLabel: "¥629 起",
    type: "AI商业广告",
    status: "极速排期",
    deadlineDays: 5,
    deadlineLabel: "5天内交付",
    location: "全国远程协作",
    spec: "AI 电影级分镜 + 实景合成 + 声效配音全包",
    publishedAt: "2027-01-01",
    verified: true,
    inquiries: 52,
    reelId: "zhushaq-ep01",
  },
  {
    id: "VD-03",
    title: "抖音 / 小红书高转化短视频剪辑",
    budget: 329,
    budgetLabel: "¥329 起",
    type: "短视频剪辑",
    status: "极速排期",
    deadlineDays: 3,
    deadlineLabel: "3天内交付",
    location: "全国远程协作",
    spec: "15–60 秒竖屏硬切 · 黄金前 3 秒钩子 + 爆款字幕",
    publishedAt: "2027-01-01",
    verified: true,
    inquiries: 64,
    reelId: "cinnabar-craft-15s",
  },
  {
    id: "VD-04",
    title: "跨文明高定文化 / 礼盒 AI 品牌宣传片",
    budget: 569,
    budgetLabel: "¥569 起",
    type: "品牌形象片",
    status: "档期可约",
    deadlineDays: 5,
    deadlineLabel: "5天内交付",
    location: "全国远程协作",
    spec: "东西合璧 AI 高定视觉 + 定制古琴交响声景成片",
    publishedAt: "2027-01-01",
    verified: true,
    inquiries: 29,
    reelId: "silk-codex-15s",
  },
  {
    id: "VD-05",
    title: "年会 / 发布会开场大片与空间概念预演",
    budget: 529,
    budgetLabel: "¥529 起",
    type: "发布会快闪",
    status: "极速排期",
    deadlineDays: 4,
    deadlineLabel: "4天内交付",
    location: "全国远程 / 现场监制",
    spec: "巨幕宽屏开场视效 + 丁达尔体积光空间氛围预演",
    publishedAt: "2026-12-31",
    verified: true,
    inquiries: 41,
    reelId: "tyndall-brand-15s",
  },
  {
    id: "VD-06",
    title: "Wan 2.6 AI 图生视频高能动态分镜定制",
    budget: 329,
    budgetLabel: "¥329 起",
    type: "后期包装3D",
    status: "档期可约",
    deadlineDays: 3,
    deadlineLabel: "3天内交付",
    location: "全国远程协作",
    spec: "电影级动态动作镜 + 水花/光影物理细节 + 音效对齐",
    publishedAt: "2026-12-30",
    verified: true,
    inquiries: 33,
    reelId: "keyslam-05s",
  },
];

const USER_BRIEFS_KEY = "pianpang-video-demands-v1";

function loadUserBriefs(): VideoBrief[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(USER_BRIEFS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as VideoBrief[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function VideoPromoStudio({ expanded = false }: { expanded?: boolean }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const { go } = useStudioScroll();
  const session = useAuth();
  const kyc = usePersonalKyc(session?.user.phone);

  const [activeReelId, setActiveReelId] = useState(REELS[0].id);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);

  const [typeFilter, setTypeFilter] = useState<VideoType>("全部类型");
  const [sortBy, setSortBy] = useState<"default" | "budget-asc" | "budget-desc" | "fast">("default");
  const [statusFilter, setStatusFilter] = useState<"全部" | "极速排期" | "档期可约">("全部");
  const [subscribed, setSubscribed] = useState(false);
  const [userBriefs, setUserBriefs] = useState<VideoBrief[]>([]);
  const [toast, setToast] = useState("");

  // Publish Demand Modal state
  const [publishOpen, setPublishOpen] = useState(false);
  const [formTitle, setFormTitle] = useState("");
  const [formType, setFormType] = useState<Exclude<VideoType, "全部类型">>("AI商业广告");
  const [formBudget, setFormBudget] = useState("629");
  const [formDays, setFormDays] = useState("5");
  const [formCity, setFormCity] = useState("全国远程协作");
  const [formNote, setFormNote] = useState("");

  useEffect(() => {
    setUserBriefs(loadUserBriefs());
  }, []);

  const activeReel = useMemo(
    () => REELS.find(r => r.id === activeReelId) ?? REELS[0],
    [activeReelId],
  );

  // Auto-play flagship reel smoothly when entering viewport
  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const io = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && window.innerWidth >= 768 && !reduced.matches && !connection?.saveData) {
          el.play().then(() => setPlaying(true)).catch(() => {});
        } else {
          el.pause();
          setPlaying(false);
        }
      },
      { threshold: 0.18 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [activeReel.src]);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(""), 3200);
  };

  const selectReel = (reelId: string, scrollToPlayer = false) => {
    setActiveReelId(reelId);
    window.setTimeout(() => {
      const el = videoRef.current;
      if (el) {
        el.load();
        el.play().then(() => setPlaying(true)).catch(() => {});
      }
      if (scrollToPlayer) {
        document.getElementById("vp-theater")?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 40);
  };

  const togglePlay = () => {
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) el.play().then(() => setPlaying(true)).catch(() => {});
    else { el.pause(); setPlaying(false); }
  };

  const toggleSound = () => {
    const el = videoRef.current;
    if (!el) return;
    const next = !muted;
    el.muted = next;
    setMuted(next);
    if (!next && el.paused) el.play().then(() => setPlaying(true)).catch(() => {});
  };

  const openFullscreen = () => {
    const el = videoRef.current;
    if (el?.requestFullscreen) el.requestFullscreen().catch(() => {});
  };

  const openPublishWithPreset = (preset?: { title?: string; type?: Exclude<VideoType, "全部类型">; budget?: number }) => {
    if (preset?.title) setFormTitle(`定制同款：${preset.title}`);
    if (preset?.type) setFormType(preset.type);
    if (preset?.budget) setFormBudget(String(preset.budget));
    setPublishOpen(true);
  };

  const handlePublishSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const title = formTitle.trim() || `${formType}定制需求`;
    const budgetNum = Math.max(100, Number(formBudget) || 529);
    const daysNum = Math.max(1, Number(formDays) || 5);
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

    const newBrief: VideoBrief = {
      id: `USR-${Date.now().toString(36).toUpperCase().slice(-4)}`,
      title,
      budget: budgetNum,
      budgetLabel: `¥${budgetNum.toLocaleString("zh-CN")}`,
      type: formType,
      status: "需求已发布",
      deadlineDays: daysNum,
      deadlineLabel: `${daysNum}天内交付`,
      location: formCity.trim() || "全国远程协作",
      spec: formNote.trim() || "按客户需求定制分镜、剪辑、配乐与成片交付",
      publishedAt: dateStr,
      verified: Boolean(kyc || session),
      inquiries: 1,
      isUserCreated: true,
      note: kyc
        ? `个人实名已核实 · ${kyc.maskedName}`
        : session
          ? `发布账号：${session.user.maskedPhone}`
          : "访客快速需求单",
    };

    const next = [newBrief, ...userBriefs].slice(0, 12);
    setUserBriefs(next);
    try {
      window.localStorage.setItem(USER_BRIEFS_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
    setPublishOpen(false);
    setFormTitle("");
    setFormNote("");
    setTypeFilter("全部类型");
    setStatusFilter("全部");
    showToast(`需求「${title}」已发布至影像大厅，可随时同步主理人排期`);
  };

  const addBriefToCart = (b: VideoBrief) => {
    cartStore.add({
      id: `video-${b.id}`,
      name: b.title,
      meta: `${b.type} · ${b.deadlineLabel}`,
      price: b.budget,
    });
    openCart();
  };

  const allBriefs = useMemo(() => [...userBriefs, ...DEFAULT_BRIEFS], [userBriefs]);

  const visibleBriefs = useMemo(() => {
    let list = allBriefs.filter(b => {
      if (typeFilter !== "全部类型" && b.type !== typeFilter) return false;
      if (statusFilter !== "全部" && b.status !== statusFilter && !b.isUserCreated) return false;
      return true;
    });
    if (sortBy === "budget-asc") list = [...list].sort((a, b) => a.budget - b.budget);
    else if (sortBy === "budget-desc") list = [...list].sort((a, b) => b.budget - a.budget);
    else if (sortBy === "fast") list = [...list].sort((a, b) => a.deadlineDays - b.deadlineDays);
    return expanded ? list : list.slice(0, 6);
  }, [allBriefs, typeFilter, statusFilter, sortBy, expanded]);

  return (
    <section id="showreel" className="vp-section ink page-pad" aria-labelledby="vp-title">
      {/* PART 1: CINEMATIC MULTI-FILM THEATER STAGE */}
      <div className="vp-theater-head">
        <div>
          <div className="section-tag mono vp-tag">
            <i />
            AI COMMERCIAL FILMS & DEMAND HALL <span>/ 原创 AI 广告片与定制大厅</span>
          </div>
          <h2 id="vp-title">
            先看 6 条原创 AI 商业成片，<br />
            再一键定制你的品牌大片。
          </h2>
        </div>
        <div className="vp-head-right">
          <p>
            融合高转化视频定制大厅与电影级多片源放映厅：直接切播不同商业品类的真实成片，按视频类型、预算与交付周期透明选品或一键发布定制需求。
          </p>
          <div className="vp-head-ctas">
            <button
              type="button"
              className="vp-publish-btn"
              onClick={() => openPublishWithPreset()}
            >
              <span>＋</span> 发布视频需求
            </button>
            <button
              type="button"
              className="vp-ghost-btn"
              onClick={() => {
                if (session) {
                  setSubscribed(v => !v);
                  showToast(subscribed ? "已取消档期提醒" : `已为 ${session.user.maskedPhone} 开启档期空位提醒`);
                } else {
                  openAuthModal("订阅视频档期通知");
                }
              }}
            >
              {subscribed ? "已订阅档期提醒 ✓" : "订阅空档期通知"}
            </button>
          </div>
        </div>
      </div>

      {/* Widescreen Cinema Player + Interactive Reel Playlist */}
      <div id="vp-theater" className="vp-theater-grid">
        <div className={"vp-player-box" + (activeReel.isVertical ? " is-vertical" : "")}>
          {activeReel.isVertical && (
            <img src={asset(activeReel.poster)} alt="" className="vp-vertical-ambient" aria-hidden="true" />
          )}
          <video
            ref={videoRef}
            key={activeReel.src}
            muted={muted}
            loop
            playsInline
            preload="metadata"
            poster={asset(activeReel.poster)}
            aria-label={activeReel.title}
            onLoadedMetadata={e => {
              if (activeReel.id === "studio-60s" && e.currentTarget.currentTime < 0.2) {
                e.currentTarget.currentTime = 2.2;
              }
            }}
          >
            <source src={asset(activeReel.src)} type="video/mp4" />
          </video>

          <div className="vp-player-top">
            <span className="vp-live-pill mono">
              <i aria-hidden="true" /> {activeReel.type} · {activeReel.duration}
            </span>
            <span className="vp-price-pill">{activeReel.priceText} · {activeReel.cycle}</span>
          </div>

          <div className="vp-player-bar">
            <div className="vp-player-info">
              <span className="mono">{activeReel.en}</span>
              <h3>{activeReel.title}</h3>
              <p>{activeReel.summary}</p>
            </div>
            <div className="vp-player-controls">
              <button type="button" onClick={togglePlay}>
                {playing ? "PAUSE ❚❚" : "PLAY ▶"}
              </button>
              <button type="button" className={!muted ? "is-sound" : ""} onClick={toggleSound}>
                {muted ? "开启原声 ♪" : "原声中 ♪"}
              </button>
              <button type="button" onClick={openFullscreen}>FULL ↗</button>
              <button
                type="button"
                className="vp-same-btn"
                onClick={() => openPublishWithPreset({ title: activeReel.title, type: activeReel.type, budget: activeReel.priceNum })}
              >
                定制同款 ↗
              </button>
            </div>
          </div>
        </div>

        {/* Right Side: 6-Film Curated Reel Selector Rail */}
        <aside className="vp-playlist" aria-label="切换播放原创 AI 广告样片">
          <div className="vp-playlist-head">
            <span className="mono">AI REEL ARCHIVE · 06 ORIGINALS</span>
            <small>全站自研 AI 成片 · 点击即播</small>
          </div>
          <div className="vp-playlist-list">
            {REELS.map((reel, idx) => {
              const isOn = reel.id === activeReel.id;
              return (
                <button
                  key={reel.id}
                  type="button"
                  className={"vp-reel-item" + (isOn ? " is-on" : "")}
                  onClick={() => selectReel(reel.id)}
                >
                  <span className="vp-ri-thumb">
                    <img src={asset(reel.poster)} alt="" loading="lazy" />
                    <em className="mono">{reel.duration}</em>
                  </span>
                  <span className="vp-ri-copy">
                    <span className="vp-ri-top">
                      <small className="mono">0{idx + 1} · {reel.type}</small>
                      <b>{reel.priceText}</b>
                    </span>
                    <strong>{reel.title}</strong>
                    <span className="vp-ri-deliv">{reel.deliverables}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </aside>
      </div>

      {/* PART 2: VJSHI-INSPIRED VIDEO DEMAND & CUSTOM PRODUCTION HALL */}
      <div className="vp-hall">
        <div className="vp-hall-head">
          <div>
            <div className="vp-hall-title-row">
              <h3>影像定制需求大厅</h3>
              <span className="vp-hall-badge mono">DIRECT STUDIO HALL</span>
            </div>
            <p className="vp-hall-stats">
              已沉淀 <strong>150+</strong> 透明交付项 · 当前 <strong>6 大影像导演组</strong> 档期开放 · 全部合同分阶段验收
            </p>
          </div>
          <button
            type="button"
            className="vp-hall-cta"
            onClick={() => openPublishWithPreset()}
          >
            ＋ 发布我的视频需求 <span>↗</span>
          </button>
        </div>

        {/* Row 1: Video Type Filter Pills (inspired by VJshi radiogroup) */}
        <div className="vp-type-pills" role="radiogroup" aria-label="按视频服务类型筛选">
          {VIDEO_TYPES.map(t => (
            <button
              key={t}
              type="button"
              role="radio"
              aria-checked={typeFilter === t}
              className={"vp-type-pill" + (typeFilter === t ? " is-on" : "")}
              onClick={() => setTypeFilter(t)}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Row 2: Sort + Status + Quick Info Bar */}
        <div className="vp-subbar">
          <div className="vp-subbar-left">
            <label className="vp-select-wrap">
              <span className="mono">排序</span>
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value as typeof sortBy)}
                aria-label="排序方式"
              >
                <option value="default">推荐档期</option>
                <option value="budget-asc">预算从低到高</option>
                <option value="budget-desc">预算从高到低</option>
                <option value="fast">交付周期最快</option>
              </select>
            </label>

            <div className="vp-status-tabs" role="group" aria-label="按排期状态筛选">
              {(["全部", "极速排期", "档期可约"] as const).map(s => (
                <button
                  key={s}
                  type="button"
                  className={statusFilter === s ? "is-on" : ""}
                  onClick={() => setStatusFilter(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <span className="vp-subbar-count mono">
            SHOWING {visibleBriefs.length} OF {allBriefs.length} BRIEFS
          </span>
        </div>

        {toast && (
          <div className="vp-toast" role="status" aria-live="polite">
            ✦ {toast}
          </div>
        )}

        {/* Demand & Production Briefs Grid (VJshi clarity × Pianpang luxury dark-gold craftsmanship) */}
        <div className="vp-brief-grid">
          {visibleBriefs.map(brief => (
            <article
              key={brief.id}
              className={"vp-brief-card" + (brief.isUserCreated ? " is-user-created" : "")}
            >
              <div className="vp-bc-top">
                <span className="vp-bc-id mono">{brief.id}</span>
                <div className="vp-bc-pills">
                  <span className={"vp-bc-status " + (brief.status === "极速排期" ? "is-fast" : brief.status === "需求已发布" ? "is-new" : "")}>
                    {brief.status}
                  </span>
                  <span className="vp-bc-deadline">{brief.deadlineLabel}</span>
                </div>
              </div>

              <h4>{brief.title}</h4>
              <div className="vp-bc-price">{brief.budgetLabel}</div>

              <dl className="vp-bc-meta">
                <div>
                  <dt>服务类型</dt>
                  <dd>{brief.type}</dd>
                </div>
                <div>
                  <dt>协作方式</dt>
                  <dd>{brief.location}</dd>
                </div>
                <div>
                  <dt>交付规格</dt>
                  <dd>{brief.spec}</dd>
                </div>
                <div>
                  <dt>更新日期</dt>
                  <dd className="mono">{brief.publishedAt}</dd>
                </div>
              </dl>

              <div className="vp-bc-actions">
                <button
                  type="button"
                  className="vp-bc-primary"
                  onClick={() => addBriefToCart(brief)}
                >
                  加入方案单 <span>＋</span>
                </button>
                {brief.reelId ? (
                  <button
                    type="button"
                    className="vp-bc-play"
                    onClick={() => selectReel(brief.reelId!, true)}
                  >
                    ▶ 试看样片
                  </button>
                ) : (
                  <button
                    type="button"
                    className="vp-bc-play"
                    onClick={() => go("contact")}
                  >
                    对接主理人 ↗
                  </button>
                )}
              </div>

              <footer className="vp-bc-foot">
                <span className="vp-bc-verified">
                  {brief.verified ? "✓ 已核实 · 分阶段验收" : "待主理人核对"}
                </span>
                <span className="mono">{brief.note ? brief.note : `${brief.inquiries} 次咨询参考`}</span>
              </footer>
            </article>
          ))}
        </div>
      </div>

      {/* INTERACTIVE PUBLISH VIDEO DEMAND MODAL */}
      {publishOpen && (
        <div className="vp-modal-backdrop" onClick={() => setPublishOpen(false)}>
          <div
            className="vp-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="vp-modal-title"
            onClick={e => e.stopPropagation()}
          >
            <div className="vp-modal-head">
              <div>
                <span className="mono">POST A VIDEO BRIEF · 发布视频需求</span>
                <h3 id="vp-modal-title">30 秒提交您的视频定制需求</h3>
              </div>
              <button type="button" onClick={() => setPublishOpen(false)} aria-label="关闭弹窗">关闭 ×</button>
            </div>

            <form className="vp-modal-form" onSubmit={handlePublishSubmit}>
              <label>
                <span>需求标题</span>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={e => setFormTitle(e.target.value)}
                  placeholder="例如：新品上市 30 秒 AI 电影感广告片"
                />
              </label>

              <div className="vp-modal-row">
                <label>
                  <span>视频类型</span>
                  <select
                    value={formType}
                    onChange={e => setFormType(e.target.value as Exclude<VideoType, "全部类型">)}
                  >
                    {VIDEO_TYPES.filter(t => t !== "全部类型").map(t => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </label>

                <label>
                  <span>预计预算（元）</span>
                  <input
                    type="number"
                    min={100}
                    step={1}
                    value={formBudget}
                    onChange={e => setFormBudget(e.target.value)}
                  />
                </label>
              </div>

              <div className="vp-modal-row">
                <label>
                  <span>期望交付周期（天）</span>
                  <input
                    type="number"
                    min={1}
                    max={90}
                    value={formDays}
                    onChange={e => setFormDays(e.target.value)}
                  />
                </label>

                <label>
                  <span>协作城市 / 方式</span>
                  <input
                    type="text"
                    value={formCity}
                    onChange={e => setFormCity(e.target.value)}
                    placeholder="全国远程协作 / 上海 / 北京..."
                  />
                </label>
              </div>

              <label>
                <span>画面风格与成片要求（选填）</span>
                <textarea
                  rows={3}
                  value={formNote}
                  onChange={e => setFormNote(e.target.value)}
                  placeholder="例如：9:16 竖屏，需要配音字幕、突出东方质感与产品微距细节..."
                />
              </label>

              <div className="vp-modal-foot">
                <span className="vp-modal-account">
                  {session
                    ? `已绑定会员：${session.user.nickname}（${session.user.maskedPhone}）`
                    : "提示：登录后发布自动点亮「已核实」印记"}
                </span>
                <button type="submit" className="vp-modal-submit">
                  立即发布至需求大厅 <span>↗</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
