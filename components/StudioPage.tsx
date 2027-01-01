"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { flushSync } from "react-dom";
import { asset, caseImage, contrastOn, site } from "@/content/site";
import type { Category, ContentFormat } from "@/content/site";
import { SmoothScrollProvider, useStudioScroll } from "./SmoothScrollProvider";
import { ParticleCanvas, LightFieldCanvas, OrbitWorks, MirrorField } from "./ArtScenes";
import { SceneRail, Soundscape, GlyphLab, BrandCheck, Timeline, EchoWall, Team, CommandPalette, SloganForge, MakeoverCompare } from "./Expanded";
import { CartDrawer, CartIcon, PortalIcon } from "./Shop";
import { BookingSlots } from "./Convert";
import { OrderConsole } from "./Portal";
import { FlipWords, HeroDeck, RadicalField } from "./HeroDeck";
import { AthenianOrientalSanctuary, MeanderDivider } from "./AthenianOriental";
import { MedievalOrientalAtlas, SilkRoadArchDivider } from "./MedievalOrientalAtlas";
import { NeoOrientalAiLab } from "./NeoOrientalAiLab";
import { DealPromise, FitFilter } from "./Campaign";
import { PricingHub } from "./PricingHub";
import { consumeInquiryHandoff, clearInquiryHandoff } from "@/lib/inquiryHandoff";
import { routeForSection, SUB_NAV, takeScrollTarget, VIEW_PATHS, type StudioView } from "@/lib/routes";

gsap.registerPlugin(ScrollTrigger);
const num = (n: number) => String(n + 1).padStart(2, "0");
const useIsoLayout = typeof window !== "undefined" ? useLayoutEffect : useEffect;

function Mark({ className = "" }: { className?: string }) {
  return <span className={"brand-crest " + className} aria-hidden="true">
    <img src={asset("/media/brand-avatar.jpg")} alt="" />
  </span>;
}


function Nav({ menu, setMenu, openPalette }: { menu: boolean; setMenu: (v: boolean) => void; openPalette: () => void }) {
  const { go } = useStudioScroll();
  const pathname = usePathname();
  const nav = useRef<HTMLElement>(null);
  const normalizedPath = pathname.replace(/\/+$/, "") || "/";
  const isActive = (id: string) => {
    const route = routeForSection(id);
    return route === normalizedPath || (route === "/services" && normalizedPath.startsWith("/services/"));
  };
  useEffect(() => {
    const trigger = ScrollTrigger.create({
      start: 0, end: "max",
      onUpdate: self => {
        const el = nav.current;
        if (!el) return;
        el.classList.toggle("nav-paper", self.scroll() > window.innerHeight * .8);
        el.classList.toggle("nav-hidden", self.direction === 1 && self.scroll() > window.innerHeight * .8 && !menu);
      },
    });
    return () => trigger.kill();
  }, [menu]);
  const visit = (id: string) => { setMenu(false); go(id); };
  return <>
    <header ref={nav} className="site-nav">
      <a className="brand" href="#home" onClick={e => { e.preventDefault(); visit("home"); }}>
        <Mark /><span>偏旁<sup>®</sup><small>PIANPANG STUDIO</small></span>
      </a>
      <nav className="desktop-nav" aria-label="主导航">
        {site.nav.map(n => <a key={n.id} className={isActive(n.id) ? "is-active" : ""} href={"#" + n.id} aria-current={isActive(n.id) ? "page" : undefined} onClick={e => { e.preventDefault(); visit(n.id); }}>{n.label}</a>)}
        <button type="button" className="nav-search" onClick={openPalette} aria-label="搜索全站（⌘K）">索引<kbd className="mono">⌘K</kbd></button>
        <PortalIcon />
        <CartIcon />
        <a className="nav-cta" href="#contact" onClick={e => { e.preventDefault(); visit("contact"); }}>开启对话 <span>↗</span></a>
      </nav>
      <button className="menu-toggle" aria-expanded={menu} aria-controls="mobile-menu" onClick={() => setMenu(!menu)}>{menu ? "关闭" : "菜单"} <span>{menu ? "×" : "+"}</span></button>
    </header>
    {menu && <div id="mobile-menu" className="mobile-menu">
      {site.nav.map((n, i) => <a key={n.id} className={isActive(n.id) ? "is-active" : ""} href={"#" + n.id} onClick={e => { e.preventDefault(); visit(n.id); }}><small>{num(i)}</small>{n.label}<span>↗</span></a>)}
      <button type="button" className="mobile-search" onClick={() => { setMenu(false); openPalette(); }}><small className="mono">⌘K</small>搜索全站<span aria-hidden="true">⌕</span></button>
      <button type="button" className="mobile-search" onClick={() => visit("portal")}><small className="mono">YOU</small>我的进度 / 意向单<span aria-hidden="true">↗</span></button>
    </div>}
  </>;
}

function SectionTag({ en, cn }: { en: string; cn: string }) {
  return <div className="section-tag mono"><i />{en} <span>/ {cn}</span></div>;
}

function ConversionDock() {
  const { go } = useStudioScroll();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let scrolled = false;
    let nearAction = false;
    const update = () => setVisible(scrolled && !nearAction);
    const onScroll = () => {
      scrolled = window.scrollY > window.innerHeight * 0.72;
      update();
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const observer = new IntersectionObserver(entries => {
      nearAction = entries.some(entry => entry.isIntersecting);
      update();
    }, { rootMargin: "-72px 0px -42% 0px" });
    ["price-hub", "booking", "inquiry"].forEach(id => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => {
      window.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };
  }, []);

  return (
    <div className={"conv-dock" + (visible ? " is-show" : "")} aria-label="快速算价与咨询">
      <button type="button" className="cd-price" onClick={() => go("estimator")} aria-label="从229元开始算价">
        <b>¥229</b><span>起 / 明码算账</span>
      </button>
      <i className="cd-sep" aria-hidden="true" />
      <button type="button" className="cd-btn" onClick={() => go("matrix")}>看套餐</button>
      <button type="button" className="cd-btn" onClick={() => go("booking")}>约时间</button>
      <button type="button" className="cd-primary" onClick={() => go("inquiry")}>免费聊方案 <span>↗</span></button>
    </div>
  );
}

function Hero() {
  const lines = ["给品牌", "造一个", "被记住的偏旁"];
  const { go } = useStudioScroll();
  const scrollToFilm = () => {
    const el = document.getElementById("showreel");
    if (el) el.scrollIntoView({ behavior: "smooth" });
    else go("showreel");
  };
  return <section id="home" className="hero" aria-labelledby="hero-title">
    <div className="hero-stage">
      <div className="hero-brand-backdrop" aria-hidden="true">
        <img src={asset("/media/brand-hero-bg.jpg")} alt="" />
      </div>
      <ParticleCanvas className="hero-particles" />
      <RadicalField />
      <div className="hero-shafts" aria-hidden="true"><i /><i /><i /><i /></div>
      <div className="hero-ghost" aria-hidden="true">偏</div>
      <div className="hero-inner page-pad">
        <div className="hero-oriental-marginalia" aria-hidden="true">
          <span>中世纪纹章</span>
          <i />
          <span>宋明金石</span>
          <i />
          <span>东印西缄</span>
        </div>
        <div className="hero-main hero-main-prelude">
          <div className="hero-copy">
            <div className="hero-kicker mono">
              <i /> PIANPANG STUDIO · MMXIV — MMXXVI
              <span className="hero-ai-pill"><b aria-hidden="true" />MEDIEVAL CODEX × ORIENTAL SEAL</span>
            </div>
            <h1 id="hero-title">{lines.map((line, i) => <span className={"hero-line line-" + i} key={line}>
              <span className="line-mask">{Array.from(line).map((c, j) => <span className={i === 2 && j >= 4 ? "char accent" : "char"} key={j}>{c}</span>)}</span>
            </span>)}</h1>
            <FlipWords />
            <div className="hero-actions">
              <button type="button" className="hero-cta hero-cta-gold" onClick={scrollToFilm}>观看 60s 品牌片 <span>▶</span></button>
              <button type="button" className="hero-cta hero-cta-crimson" onClick={() => {
                const el = document.getElementById("silk-codex");
                if (el) el.scrollIntoView({ behavior: "smooth" });
                else go("categories");
              }}>品鉴东西古卷殿 <span>❖</span></button>
              <button type="button" className="hero-cta hero-cta-celadon" onClick={() => {
                const el = document.getElementById("ai-atelier");
                if (el) el.scrollIntoView({ behavior: "smooth" });
                else go("categories");
              }}>AI 墨算推演 <span>✦</span></button>
              <button type="button" className="hero-cta hero-cta-ghost" onClick={() => go("categories")}>公开价目 <span>↗</span></button>
            </div>
            <div className="hero-trust">
              <span><i>·</i>¥229 起明码标价</span>
              <span><i>·</i>交付可编辑源文件</span>
              <span><i>·</i>合同发票分阶段验收</span>
            </div>
          </div>
          <HeroDeck />
        </div>
        <div className="hero-foot">
          <div className="hero-services">品牌全案 <b>·</b> 视觉识别 <b>·</b> 广告影像 <b>·</b> 社媒增长 <b>·</b> 线下空间</div>
          <a className="scroll-cue mono" href="#showreel" onClick={e => {
            e.preventDefault(); scrollToFilm();
          }}>SCROLL <span className="scroll-line"><i /></span></a>
        </div>
      </div>
    </div>
  </section>;
}

function OpeningCurtain() {
  const [stage, setStage] = useState<"idle" | "show" | "exit" | "done">("idle");
  useEffect(() => {
    try {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const seen = window.sessionStorage.getItem("pianpang-curtain-v5");
      if (reduced || seen) {
        setStage("done");
        return;
      }
      window.sessionStorage.setItem("pianpang-curtain-v5", "1");
      setStage("show");
      const t1 = window.setTimeout(() => setStage("exit"), 950);
      const t2 = window.setTimeout(() => setStage("done"), 1680);
      return () => { window.clearTimeout(t1); window.clearTimeout(t2); };
    } catch {
      setStage("done");
    }
  }, []);
  if (stage === "done" || stage === "idle") return null;
  return (
    <div className={"opening-curtain" + (stage === "exit" ? " is-exit" : "")} aria-hidden="true">
      <div className="oc-inner">
        <div className="oc-mark">
          <span className="oc-glyph">偏</span>
          <span className="oc-seal">印</span>
        </div>
        <div className="oc-poem">东印西缄 · 执偏见光</div>
        <div className="oc-bar"><i /></div>
        <div className="oc-sub mono">PIANPANG · MEDIEVAL CODEX × ORIENTAL SEAL · MMXIV</div>
      </div>
    </div>
  );
}

function HomeBrandPhilosophy() {
  const [active, setActive] = useState(0);
  const { go } = useStudioScroll();
  const chapters = [
    {
      radical: "亻",
      no: "01",
      en: "HUMAN INSIGHT",
      title: "人文洞察",
      poem: "先读懂人，再动笔做设计",
      desc: "沉入真实消费场景与行业深水区，剥离空洞口号，只提炼一句能让消费者秒懂并记住的品牌偏旁。",
      image: "/media/brand-avatar.jpg",
      target: "categories",
      cta: "探索品牌策略",
    },
    {
      radical: "目",
      no: "02",
      en: "VISUAL ORDER",
      title: "视觉秩序",
      poem: "以极简克制，立高定辨识",
      desc: "融合东方留白气韵与瑞士网格精密秩序，从标志、字体、色彩到包装，让品牌在第一眼即显不凡。",
      image: "/media/brand-tyndall.jpg",
      target: "works",
      cta: "浏览视觉作品",
    },
    {
      radical: "耳",
      no: "03",
      en: "CINEMA & SOUND",
      title: "影像声景",
      poem: "用电影级镜头与留白叙事",
      desc: "无论是 15 秒社媒短片还是 60 秒品牌形象片，都以微距质感与宏大光影构建令人屏息的感官记忆。",
      image: "/media/brand-cinnabar.jpg",
      target: "showreel",
      cta: "回看品牌大片",
    },
    {
      radical: "匕",
      no: "04",
      en: "SHARP CRAFT",
      title: "商业破局",
      poem: "一刀切开同质化平庸表达",
      desc: "不卖概念幻觉，25 大类明码标价、全套可编辑源文件与合同验收，让每一分预算都长成商业利器。",
      image: "/media/brand-crystal.jpg",
      target: "pricing",
      cta: "查看公开价目",
    },
  ];
  return <section id="philosophy" className="brand-philosophy ink page-pad" aria-labelledby="philosophy-title">
    <div className="bp-head">
      <div>
        <SectionTag en="THE FOUR RADICALS" cn="偏旁四象" />
        <h2 id="philosophy-title">拆解品牌四重肌理，<br />造一枚不可替代的偏旁。</h2>
      </div>
      <p>源自工作室主视觉中的四枚金石偏旁——「亻」「目」「耳」「匕」。悬停或点击展开每一重美学与商业方法论。</p>
    </div>
    <div className="bp-accordion" role="list">
      {chapters.map((item, i) => {
        const isOpen = i === active;
        return (
          <article
            key={item.no}
            role="listitem"
            className={"bp-panel" + (isOpen ? " is-open" : "")}
            onMouseEnter={() => setActive(i)}
            onClick={() => setActive(i)}
          >
            <img src={asset(item.image)} alt={item.title} className="bp-bg" loading="lazy" />
            <div className="bp-scrim" aria-hidden="true" />
            <div className="bp-frame" aria-hidden="true" />
            <div className="bp-top mono">
              <span>{item.no} / {item.en}</span>
              <i className="bp-dot" aria-hidden="true" />
            </div>
            <div className="bp-giant" aria-hidden="true">{item.radical}</div>
            <div className="bp-body">
              <div className="bp-label-row">
                <span className="bp-radical-chip">{item.radical}</span>
                <h3>{item.title}</h3>
              </div>
              <p className="bp-poem">{item.poem}</p>
              <p className="bp-desc">{item.desc}</p>
              <button
                type="button"
                className="bp-cta mono"
                onClick={e => { e.stopPropagation(); go(item.target); }}
              >
                {item.cta} <span>↗</span>
              </button>
            </div>
          </article>
        );
      })}
    </div>
  </section>;
}

function LuxuryMarquee() {
  const items = [
    "丝路双契",
    "GOTHIC ROSE · 哥特玫瑰花窗",
    "东印 · 西缄",
    "SONG LATTICE · 宋式冰裂窗棂",
    "朱砂篆印",
    "HERALDRY & WAX SEAL · 骑士盾徽火漆",
    "朱丝栏善本",
    "ILLUMINATED FOLIO · 泥金羊皮手抄本",
    "浑天 · 星钟",
    "PIANPANG · MMXIV — MMXXVI",
  ];
  return (
    <div className="lux-marquee" aria-hidden="true">
      <div className="lux-marquee-track">
        {[0, 1].map(copy => (
          <div className="lux-marquee-group" key={copy}>
            {items.map((text, idx) => (
              <span className={"lm-item" + (idx % 3 === 0 ? " is-serif" : " mono")} key={text + idx}>
                {text}
                <i className="lm-diamond" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function RouteGateway() {
  const tiltCard = (event: React.PointerEvent<HTMLAnchorElement>) => {
    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const card = event.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    card.style.setProperty("--mx", `${x}px`);
    card.style.setProperty("--my", `${y}px`);
    card.style.setProperty("--rx", `${(((y / rect.height) - 0.5) * -2.5).toFixed(2)}deg`);
    card.style.setProperty("--ry", `${(((x / rect.width) - 0.5) * 3.2).toFixed(2)}deg`);
  };
  const resetTilt = (event: React.PointerEvent<HTMLAnchorElement>) => {
    event.currentTarget.style.setProperty("--rx", "0deg");
    event.currentTarget.style.setProperty("--ry", "0deg");
  };
  const cards = [
    { path: VIEW_PATHS.services, n: "I · 01", glyph: "价", title: "服务与公开价目", desc: "25 大类、150 项清晰拆解，每一笔投入在开工前都看得明明白白。", meta: "FROM ¥229", tone: "blue" },
    { path: VIEW_PATHS.work, n: "II · 02", glyph: "作", title: "精选概念作品", desc: "品牌焕新、视觉系统、纪录短片与门店改造，用作品说话。", meta: "SELECTED WORKS", tone: "orange" },
    { path: VIEW_PATHS.pricing, n: "III · 03", glyph: "算", title: "套餐与智能预算", desc: "三档合作架构、逐项对比与实时算价工具，拒绝模糊报价与隐形增项。", meta: "ESTIMATOR", tone: "lime" },
    { path: VIEW_PATHS.studio, n: "IV · 04", glyph: "字", title: "偏旁品牌实验室", desc: "偏旁字典、字形实验、口号造句机与品牌体检，拆解品牌记忆规律。", meta: "BRAND LAB", tone: "violet" },
    { path: VIEW_PATHS.booking, n: "V · 05", glyph: "约", title: "预约主理人对谈", desc: "任选 30 分钟深度沟通档期，先做品牌诊断与方向建议，不推销套路。", meta: "30 MIN CALL", tone: "cyan" },
    { path: VIEW_PATHS.portal, n: "VI · 06", glyph: "单", title: "我的意向与进度", desc: "集中沉淀已选服务清单、预约排期与优惠权益，随时调阅对接。", meta: "CLIENT PORTAL", tone: "dark" },
  ];
  return <section id="gateway" className="route-gateway paper sheet page-pad" aria-labelledby="gateway-title">
    <MeanderDivider roman="V" label="CODEX INDEX · 偏旁六境" theme="paper" />
    <div className="rg-head">
      <div>
        <SectionTag en="CURATED CODEX" cn="偏旁六境" />
        <h2 id="gateway-title">六重维度，<br />见微知著。</h2>
      </div>
      <p>如中世纪手抄典籍的分卷目录，亦如东方碑帖的严谨章法。从策略命名到广告影像，每一处细节均自成独立章节。</p>
    </div>
    <div className="rg-grid">
      {cards.map((card, i) => (
        <Link
          key={card.path}
          href={card.path}
          className={"rg-card rg-" + card.tone}
          style={{ "--card-order": i } as React.CSSProperties}
          onPointerMove={tiltCard}
          onPointerLeave={resetTilt}
        >
          <span className="rg-filigree rg-f-tl" aria-hidden="true" />
          <span className="rg-filigree rg-f-tr" aria-hidden="true" />
          <span className="rg-filigree rg-f-bl" aria-hidden="true" />
          <span className="rg-filigree rg-f-br" aria-hidden="true" />
          <span className="rg-liquid" aria-hidden="true" />
          <span className="rg-edge" aria-hidden="true" />
          <span className="rg-top mono"><i>{card.n}</i>{card.meta}<b aria-hidden="true">↗</b></span>
          <span className="rg-glyph" aria-hidden="true">{card.glyph}</span>
          <h3>{card.title}</h3>
          <p>{card.desc}</p>
          <span className="rg-line" aria-hidden="true"><i /></span>
        </Link>
      ))}
    </div>
  </section>;
}

function HomeFeaturedWorks({ open }: { open: (index: number) => void }) {
  const featured = site.works.slice(0, 4);
  return <section id="home-works" className="home-works ink page-pad" aria-labelledby="home-works-title">
    <div className="hw-head">
      <div>
        <SectionTag en="SELECTED WORKS" cn="精选作品" />
        <h2 id="home-works-title">每一件作品，<br />都是一枚独特的偏旁。</h2>
      </div>
      <div className="hw-head-right">
        <p>以极简叙事与精准审美，把产品特质沉淀为可传播、可复用的长期品牌资产。</p>
        <Link href={VIEW_PATHS.work} className="hw-all mono">进入 3D 环绕作品库 <span>↗</span></Link>
      </div>
    </div>
    <div className="hw-grid">
      {featured.map((work, i) => (
        <button
          key={work.name}
          type="button"
          className={"hw-card hw-card-" + i}
          onClick={() => open(i)}
          aria-label={`查看概念案例：${work.name} — ${work.title}`}
        >
          <span className="hw-media">
            <img src={caseImage(work)} alt={work.alt} loading="lazy" />
            <span className="hw-scrim" aria-hidden="true" />
            <span className="hw-badge mono">{num(i)} / {work.tags[0]}</span>
            {work.film && <span className="hw-film-tag mono">▶ FILM · 00:{String(work.film.duration).padStart(2, "0")}</span>}
          </span>
          <span className="hw-meta">
            <span className="hw-meta-copy">
              <strong>{work.name}</strong>
              <em>{work.title}</em>
            </span>
            <span className="hw-arrow" aria-hidden="true">↗</span>
          </span>
        </button>
      ))}
    </div>
  </section>;
}

function ModuleSwitcher() {
  const pathname = usePathname();
  const normalizedPath = pathname.replace(/\/+$/, "") || "/";
  const group = SUB_NAV.find(item => item.match.includes(normalizedPath));
  if (!group) return null;
  return <div className="module-switch-shell page-pad">
    <nav className="module-switch" aria-label="同组页面切换">
      {group.items.map(item => (
        <Link key={item.path} href={item.path} className={normalizedPath === item.path ? "is-on" : ""}>{item.label}</Link>
      ))}
    </nav>
  </div>;
}

function SideIndex({ en, cn, index, phrase }: { en: string; cn: string; index: number; phrase: string }) {
  return <div className="side-index">
    <SectionTag en={en} cn={cn} />
    <div className="index-mask"><span className="index-number" key={index}>{num(index)}</span></div>
    <p key={phrase} className="index-phrase">{phrase}</p>
  </div>;
}

/* ============ 服务分类：3D 旋转卡片 + 星点散开翻页 ============ */

function startingPriceOf(cat: Category) {
  const prices = cat.subcategories.flatMap(sub => sub.products)
    .map(product => Number(product.price.match(/[\d,]+/)?.[0].replace(/,/g, "")))
    .filter(Number.isFinite);
  return prices.length ? Math.min(...prices).toLocaleString("zh-CN") : null;
}

function CategoryCard({ cat, index, order = 0 }: {
  cat: Category; index: number; order?: number;
}) {
  const startingPrice = startingPriceOf(cat);
  const tilt = (event: React.PointerEvent<HTMLAnchorElement>) => {
    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const card = event.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const rx = ((y / rect.height) - 0.5) * -7;
    const ry = ((x / rect.width) - 0.5) * 9;
    card.style.setProperty("--mx", `${x}px`);
    card.style.setProperty("--my", `${y}px`);
    card.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
    card.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
  };
  const resetTilt = (event: React.PointerEvent<HTMLAnchorElement>) => {
    const card = event.currentTarget;
    card.style.setProperty("--rx", "0deg");
    card.style.setProperty("--ry", "0deg");
  };

  return (
    <Link
      href={"/services/" + cat.id}
      className={"cat-card cat-card-style-" + (index % 5)}
      aria-label={`查看${cat.title}服务，${startingPrice ? `轻量项起步价 ¥${startingPrice}` : "价格按项目确认"}`}
      style={{
        "--cat-color": cat.color,
        "--cat-grad": cat.gradient,
        "--cat-glyph": `"${cat.title.slice(0, 1)}"`,
        "--card-order": order,
      } as React.CSSProperties}
      onPointerMove={tilt}
      onPointerLeave={resetTilt}
    >
      <span className="cat-liquid" aria-hidden="true" />
      <span className="cat-edge" aria-hidden="true" />
      <span className="cat-face cat-front">
        <span className="cat-num mono">{num(index)}</span>
        <span className="cat-title">{cat.title}</span>
        <span className="cat-en mono">{cat.en}</span>
        <span className="cat-tagline">{cat.tagline}</span>
        <span className="cat-open mono">{cat.subcategories.length} 个小类 · {startingPrice ? `轻量项 ¥${startingPrice} 起` : "预算面议"} ↗</span>
      </span>
      <span className="cat-face cat-back" aria-hidden="true"><span className="cat-mark">偏</span></span>
    </Link>
  );
}

function CategoryDetail({ cat, index, initialSubcategory, close }: {
  cat: Category; index: number; initialSubcategory?: string; close: () => void;
}) {
  const [subIndex, setSubIndex] = useState(() => {
    const initial = cat.subcategories.findIndex(item => item.name === initialSubcategory);
    return initial < 0 ? 0 : initial;
  });
  const { go } = useStudioScroll();
  useEffect(() => {
    go("categories");
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [close, go]);
  const sub = cat.subcategories[subIndex];
  return <div className="category-detail" style={{ "--cat-color": cat.color, "--cat-grad": cat.gradient, "--cat-contrast": contrastOn(cat.color) } as React.CSSProperties}>
    <div className="category-detail-bar">
      <button className="category-back" onClick={close} aria-label="返回服务分类页">← 返回分类</button>
      <span className="mono">SERVICE / {num(index)}</span>
    </div>
    <div className="category-detail-hero">
      <span className="category-detail-glyph">{cat.title.slice(0, 1)}</span>
      <div><span className="mono">{cat.en}</span><h1>{cat.title}</h1><p>{cat.tagline}</p></div>
    </div>
    <div className="cat-dialog-ad"><strong>{cat.tagline}</strong><span className="mono">PIANPANG / AD CAMPAIGN</span></div>
    <div className="cat-breadcrumb mono">大类 / {cat.title} / 小类 / {sub.name}</div>
    <div className="subcategory-tabs" role="tablist" aria-label={cat.title + "小类"}>
      {cat.subcategories.map((item, i) => <button key={item.name} role="tab" aria-selected={i === subIndex}
        tabIndex={i === subIndex ? 0 : -1} id={"subcategory-tab-" + i} aria-controls={"subcategory-panel-" + i}
        className={i === subIndex ? "subcategory-tab subcategory-tab-active" : "subcategory-tab"}
        onClick={() => setSubIndex(i)} onKeyDown={event => {
          const next = event.key === "ArrowRight" ? (i + 1) % cat.subcategories.length
            : event.key === "ArrowLeft" ? (i - 1 + cat.subcategories.length) % cat.subcategories.length
              : event.key === "Home" ? 0 : event.key === "End" ? cat.subcategories.length - 1 : -1;
          if (next >= 0) {
            event.preventDefault();
            setSubIndex(next);
            document.getElementById("subcategory-tab-" + next)?.focus();
          }
        }}>
        <strong>{item.name}</strong><span>{item.desc}</span>
      </button>)}
    </div>
    <div className="product-grid" key={sub.name} id={"subcategory-panel-" + subIndex}
      role="tabpanel" aria-labelledby={"subcategory-tab-" + subIndex} tabIndex={0}>
      {sub.products.map((p, i) => <article className="product-card" key={p.name} style={{ animationDelay: (i * 90) + "ms" }}>
        <div className="product-card-top"><span className="mono">{num(i)} / {sub.name}</span><span className="product-type mono">可选产品</span></div>
        <h2>{p.name}</h2><p>{p.desc}</p>
        <div className="product-price"><strong>{p.price}</strong><span className="mono">{p.cycle}</span></div>
        <a href="#contact" onClick={e => { e.preventDefault(); close(); requestAnimationFrame(() => go("contact")); }}>咨询此产品 ↗</a>
      </article>)}
    </div>
    <div className="cat-dialog-foot">
      <span className="mono">价格均为起步参考，按项目复杂度最终报价。</span>
      <button onClick={() => go("contact")}>咨询整个分类 ↗</button>
    </div>
  </div>;
}

function CategoriesBackdrop() {
  return <div className="categories-backdrop" aria-hidden="true">
    <img src={asset("/media/live.webp")} alt="" />
  </div>;
}

function Categories({ selection, onSelectCategory, onCloseCategory }: {
  selection: { categoryId: string; subcategoryName?: string } | null;
  onSelectCategory: (categoryId: string, subcategoryName?: string) => void;
  onCloseCategory: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const touchStartX = useRef<number | null>(null);
  const { go } = useStudioScroll();
  const pageSize = 5;
  const pageCount = Math.ceil(site.categories.length / pageSize);
  const visibleCategories = site.categories.slice(index * pageSize, (index + 1) * pageSize);
  const selectedCategory = selection ? site.categories.find(cat => cat.id === selection.categoryId) : undefined;
  const headingRef = useRef<HTMLHeadingElement>(null);
  const wasCategoryOpen = useRef(false);
  useEffect(() => {
    if (!selectedCategory && wasCategoryOpen.current) requestAnimationFrame(() => headingRef.current?.focus());
    wasCategoryOpen.current = !!selectedCategory;
  }, [selectedCategory]);
  const goPage = useCallback((next: number, dir?: 1 | -1) => {
    setDirection(dir ?? (next > index ? 1 : -1));
    setIndex(((next % pageCount) + pageCount) % pageCount);
  }, [index, pageCount]);

  const flipAll = useCallback((dir: 1 | -1) => {
    setDirection(dir);
    setIndex(v => (v + dir + pageCount) % pageCount);
  }, [pageCount]);

  const onTouchStart = (event: React.TouchEvent) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };
  const onTouchEnd = (event: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = (event.changedTouches[0]?.clientX ?? touchStartX.current) - touchStartX.current;
    if (Math.abs(delta) > 48) flipAll(delta < 0 ? 1 : -1);
    touchStartX.current = null;
  };
  if (selectedCategory) {
    const selectedIndex = site.categories.findIndex(c => c.id === selectedCategory.id);
    return <section id="categories" className="categories category-detail-section sheet page-pad" aria-label={selectedCategory.title}>
      <CategoriesBackdrop />
      <CategoryDetail key={selectedCategory.id + (selection?.subcategoryName || "")} cat={selectedCategory} index={selectedIndex}
        initialSubcategory={selection?.subcategoryName} close={onCloseCategory} />
    </section>;
  }
  return <section id="categories" className="categories sheet page-pad" aria-label="服务分类">
    <CategoriesBackdrop />
    <div className="cat-head">
      <SectionTag en="SERVICES & PRICING" cn="服务分类" />
      <h2 ref={headingRef} tabIndex={-1}>{site.categories.length} 个大类，分明标价</h2>
      <p>共 {pageCount} 页，每页 {pageSize} 个大类。点开大类查看小类，再选择具体产品与价格。</p>
      <button className="cat-rx-link mono" onClick={() => go("prescription")}>拿不定主意？先开一张品牌偏方 <span>↗</span></button>
    </div>
    <div className="cat-stage" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
      <div className="cat-carousel">
        <button className="cat-flip cat-flip-prev" aria-label="上一组服务" onClick={() => flipAll(-1)}>
          <span>←</span>
        </button>
        <div
          key={index}
          className={"cat-grid cat-page-" + (direction === 1 ? "forward" : "back")}
          role="group"
          aria-label={`第 ${index + 1} 页服务分类`}
          aria-live="polite"
        >
          {visibleCategories.map((cat, i) => (
            <CategoryCard key={cat.id} cat={cat} index={index * pageSize + i} order={i} />
          ))}
        </div>
        <button className="cat-flip cat-flip-next" aria-label="下一组服务" onClick={() => flipAll(1)}>
          <span>→</span>
        </button>
      </div>
      <div className="cat-pager">
        <span className="cat-count mono">
          {String(index + 1).padStart(2, "0")}<i> / {String(pageCount).padStart(2, "0")}</i>
        </span>
        <nav className="cat-dots" aria-label="服务分类页码">
          {Array.from({ length: pageCount }, (_, i) => (
            <button key={i}
              aria-current={i === index ? "page" : undefined}
              aria-label={`第 ${i + 1} 页，共 ${pageCount} 页`}
              className={"cat-dot" + (i === index ? " cat-dot-on" : "")}
              onClick={() => { if (i !== index) goPage(i); }} />
          ))}
        </nav>
        <span className="cat-swipe-hint mono">SWIPE / 滑动换页</span>
        <span className="cat-progress" aria-hidden="true">
          <i style={{ transform: `scaleX(${(index + 1) / pageCount})` }} />
        </span>
      </div>
    </div>
  </section>;
}

/* ============ 以下为原有区块 ============ */

function Capabilities({ index, openCategory }: { index: number; openCategory: (id: string) => void }) {
  const categories = site.categories.slice(0, 5);
  const phrases = categories.map(c => c.tagline);
  const images: Record<string, string> = { brand: "corn", visual: "books", film: "live", social: "beer", offline: "studio" };
  return <section id="capabilities" className="paper capabilities page-pad" aria-label="能力">
    <div className="split-layout">
      <SideIndex en="CAPABILITIES" cn="能力" index={index} phrase={phrases[index]} />
      <div className="cap-list">{categories.map((item, i) =>
        <button className="cap-row" key={item.id} data-cap={i} onClick={() => openCategory(item.id)} onPointerMove={e => {
          if (e.pointerType !== "mouse") return;
          const rect = e.currentTarget.getBoundingClientRect();
          const preview = e.currentTarget.querySelector(".cap-preview");
          gsap.to(preview, { x: Math.max(-30, Math.min(30, (e.clientX - rect.left - rect.width * .78) * .13)),
            y: Math.max(-32, Math.min(32, (e.clientY - rect.top - rect.height * .5) * .22)), duration: .25, ease: "power3.out", overwrite: true });
        }}>
          <span className="row-number mono">{num(i)} / 05</span>
          <div><h2>{item.title}</h2><p>{item.tagline}</p></div>
          <span className="row-arrow" aria-hidden="true">↗</span>
          <div className="cap-preview" aria-hidden="true"><img src={asset("/media/" + (images[item.id] || "corn") + ".webp")} alt="" /></div>
        </button>)}</div>
    </div>
  </section>;
}

function resolveFormatOffer(format: ContentFormat) {
  const category = site.categories.find(item => item.id === format.categoryId);
  const subcategory = category?.subcategories.find(item => item.name === format.subcategory);
  const product = subcategory?.products.find(item => item.name === format.product);
  if (!category || !subcategory || !product) {
    throw new Error(`Missing service product for content format "${format.id}".`);
  }
  return { category, subcategory, product };
}

function ContentFormats({ onChoose }: { onChoose: (format: ContentFormat) => void }) {
  const [selectedId, setSelectedId] = useState<ContentFormat["id"]>("slogan");
  const offers = site.formats.map(format => ({ format, ...resolveFormatOffer(format) }));
  const active = offers.find(offer => offer.format.id === selectedId)!;
  const { format, category, subcategory, product } = active;
  return <section id="formats" className="formats paper page-pad" aria-labelledby="formats-title">
    <div className="formats-heading">
      <SectionTag en="WORDS / STILLS / MOTION / DECKS" cn="广告内容的四种形态" />
      <h2 id="formats-title">同一个想法，<br />四种出场方式。</h2>
      <p>选一种内容形式，直接查看相关服务、交付周期与起步价格。</p>
    </div>
    <div className="format-tabs" role="tablist" aria-label="广告内容形式">
      {offers.map(({ format: item }, i) => <button key={item.id} id={"format-tab-" + item.id}
        role="tab" aria-selected={item.id === selectedId} tabIndex={item.id === selectedId ? 0 : -1} aria-controls="format-panel"
        className={item.id === selectedId ? "format-tab format-tab-active" : "format-tab"}
        onClick={() => setSelectedId(item.id)} onKeyDown={event => {
          const next = event.key === "ArrowRight" ? (i + 1) % offers.length
            : event.key === "ArrowLeft" ? (i - 1 + offers.length) % offers.length
              : event.key === "Home" ? 0 : event.key === "End" ? offers.length - 1 : -1;
          if (next >= 0) {
            event.preventDefault();
            const nextId = offers[next].format.id;
            setSelectedId(nextId);
            document.getElementById("format-tab-" + nextId)?.focus();
          }
        }}>
        <span className="mono">{num(i)} / {item.en}</span><strong>{item.label}</strong><span aria-hidden="true">↗</span>
      </button>)}
    </div>
    <div id="format-panel" className="format-panel" role="tabpanel" aria-labelledby={"format-tab-" + format.id} tabIndex={0}>
      <div className={"format-visual format-visual-" + format.id}>
        <img src={asset("/media/" + format.image + ".webp")} alt={format.alt} />
        <span className="format-figure mono">PIANPANG / {format.en}</span>
        <span className="format-sticker">{format.label}<i>↗</i></span>
        <span className="format-index mono">FORM / {num(offers.findIndex(offer => offer.format.id === format.id))}</span>
      </div>
      <div className="format-offer">
        <span className="mono">{category.title} / {subcategory.name}</span>
        <h3>{format.title}</h3>
        <p>{format.note}</p>
        <div className="format-product">
          <div><strong>{product.name}</strong><span>{product.desc}</span></div>
          <div className="format-price"><strong>{product.price}</strong><span className="mono">{product.cycle}</span></div>
        </div>
        <button className="format-cta" onClick={() => onChoose(format)}>查看这项服务的完整报价 <span>↗</span></button>
      </div>
    </div>
  </section>;
}

function Showreel() {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && window.innerWidth >= 768 && !reduced.matches && !connection?.saveData) {
        el.play().then(() => setPlaying(true)).catch(() => {});
      } else { el.pause(); setPlaying(false); }
    }, { threshold: .15 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  const togglePlay = () => {
    const el = video.current;
    if (!el) return;
    if (el.paused) el.play().then(() => setPlaying(true)).catch(() => {});
    else { el.pause(); setPlaying(false); }
  };
  const toggleSound = () => {
    const el = video.current;
    if (!el) return;
    const next = !muted;
    el.muted = next;
    setMuted(next);
    if (!next && el.paused) el.play().then(() => setPlaying(true)).catch(() => {});
  };
  const openFullscreen = () => {
    const el = video.current;
    if (!el) return;
    if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
  };
  return <section className="showreel" id="showreel" aria-label="偏旁工作室 60 秒品牌形象片">
    <div className="reel-stage">
      <div className="reel-frame">
        <video
          ref={video}
          muted={muted}
          loop
          playsInline
          preload="metadata"
          poster={asset("/media/brand-hero-bg.jpg")}
          src={asset("/media/studio-showreel.mp4")}
          onClick={togglePlay}
        />
        <div className="reel-vignette" aria-hidden="true" />
        <div className="reel-caption mono">
          <div className="reel-caption-left">
            <i />
            <span>STUDIO FILM 2026 — 01:00</span>
            <em className="reel-poem">入渊深 · 执偏见光 · 以偏见，破平庸</em>
          </div>
          <div className="reel-controls">
            <button type="button" onClick={togglePlay} aria-label={playing ? "暂停品牌片" : "播放品牌片"}>
              {playing ? "PAUSE ❚❚" : "PLAY ▶"}
            </button>
            <button type="button" className={!muted ? "is-sound-on" : ""} onClick={toggleSound} aria-label={muted ? "开启配乐原声" : "静音"}>
              {muted ? "开启原声 ♪" : "原声播放中 ♪"}
            </button>
            <button type="button" onClick={openFullscreen} aria-label="全屏观看">FULL ↗</button>
          </div>
        </div>
      </div>
    </div>
  </section>;
}

type Work = (typeof site.works)[number];
function WorkVisual({ work, index, transitionName }: { work: Work; index: number; transitionName?: string }) {
  const isCampaignPoster = work.visualTreatment === "campaign-poster";
  return <div className={"work-visual work-visual-" + index + (isCampaignPoster ? " work-visual-campaign-poster" : "")} style={{ viewTransitionName: transitionName }}>
    <img src={caseImage(work)} alt={work.alt} />
    {!isCampaignPoster && <>
      <div className="visual-label mono"><span>PIANPANG / CASE STUDY</span><span>{num(index)}</span></div>
      <div className="visual-title">{work.name}</div>
    </>}
    {work.film && <span className="work-film-badge mono"><span aria-hidden="true">▶</span> WATCH FILM · 00:15</span>}
    {!isCampaignPoster && <div className="visual-cross" aria-hidden="true">+</div>}
  </div>;
}

function IdeaNotes({ openCategory }: { openCategory: (id: string, subcategory?: string) => void }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const work = site.works[activeIndex];
  const isCampaignPoster = work.visualTreatment === "campaign-poster";
  return <section id="ideas" className="idea-notes paper page-pad" aria-labelledby="ideas-title">
    <div className="ideas-heading">
      <SectionTag en="IDEA NOTES / CONCEPT EXERCISES" cn="创意拆解" />
      <div className="ideas-title-row">
        <h2 id="ideas-title">一个好创意，<br />不止一种交付。</h2>
        <p>从一个真实的传播问题出发，看看同一个想法怎样长成图、字、视频和现场。以下为概念推演，不是客户战绩或效果承诺。</p>
      </div>
    </div>
    <div className="idea-layout">
      <div className="idea-tabs" role="tablist" aria-label="创意拆解案例">
        {site.works.map((item, i) => <button key={item.name} id={"idea-tab-" + i} role="tab"
          aria-selected={i === activeIndex} tabIndex={i === activeIndex ? 0 : -1}
          aria-controls="idea-panel" onClick={() => setActiveIndex(i)} onKeyDown={event => {
            const next = event.key === "ArrowDown" ? (i + 1) % site.works.length
              : event.key === "ArrowUp" ? (i - 1 + site.works.length) % site.works.length
                : event.key === "Home" ? 0 : event.key === "End" ? site.works.length - 1 : -1;
            if (next >= 0) {
              event.preventDefault();
              setActiveIndex(next);
              document.getElementById("idea-tab-" + next)?.focus();
            }
          }}>
          <span className="mono">{num(i)} / CONCEPT</span><strong>{item.name}</strong><span>{item.title}</span>
        </button>)}
      </div>
      <article id="idea-panel" className={"idea-panel" + (isCampaignPoster ? " idea-panel-campaign-poster" : "")} role="tabpanel" aria-labelledby={"idea-tab-" + activeIndex} tabIndex={0}>
        <div className={"idea-art idea-art-" + activeIndex + (isCampaignPoster ? " idea-art-poster" : "")}>
          <img src={caseImage(work)} alt={work.alt} />
          {!isCampaignPoster && <>
            <span className="idea-art-label mono">PIANPANG / IDEA STUDY</span>
            <span className="idea-art-mark">{num(activeIndex)}</span>
          </>}
        </div>
        <div className="idea-copy">
          <span className="idea-disclaimer mono">CONCEPT EXERCISE / 概念演绎</span>
          <div className="idea-copy-block">
            <span className="mono">01 / THE QUESTION</span><h3>{work.challenge}</h3>
          </div>
          <div className="idea-copy-block">
            <span className="mono">02 / THE IDEA</span><p>{work.idea}</p>
          </div>
          <div className="idea-deliverables">
            <span className="mono">03 / A POSSIBLE TOOLKIT</span>
            <div>{work.deliverables.map((item, i) => <span key={item}><i>{num(i)}</i>{item}</span>)}</div>
          </div>
          <button className="idea-cta" onClick={() => openCategory(work.categoryId, work.subcategory)}>
            查看相关服务与起步价 <span>↗</span>
          </button>
        </div>
      </article>
    </div>
  </section>;
}

/* ============ 偏旁字典：八个偏旁，八块基本功 ============ */
function RadicalDictionary({ openCategory }: { openCategory: (id: string) => void }) {
  const items = site.radicals.map(radical => ({
    ...radical,
    cat: site.categories.find(cat => cat.id === radical.categoryId),
  })).filter((item): item is typeof item & { cat: Category } => !!item.cat);
  return <section id="radicals" className="radicals page-pad" aria-labelledby="radicals-title">
    <div className="radicals-head">
      <SectionTag en="A DICTIONARY OF RADICALS" cn="偏旁字典" />
      <div className="radicals-title-row">
        <h2 id="radicals-title">一个品牌，<br />需要几个偏旁。</h2>
        <p>汉字靠偏旁拼出来，品牌也是。八个偏旁，八块基本功。<br />点开任意一块，看它对应哪项服务、从多少钱起步。</p>
      </div>
    </div>
    <div className="radical-grid">
      {items.map((radical, i) => {
        const price = startingPriceOf(radical.cat);
        return <button key={radical.glyph} className="radical-card" onClick={() => openCategory(radical.categoryId)}
          style={{ "--rc": radical.cat.color, "--rc-contrast": contrastOn(radical.cat.color) } as React.CSSProperties}
          aria-label={`${radical.name}：${radical.line} 查看${radical.cat.title}服务`}>
          <span className="radical-card-top"><span className="mono">{num(i)} / {radical.en}</span><span className="mono radical-name">{radical.name}</span></span>
          <span className="radical-figure" aria-hidden="true">
            <span className="radical-char">{radical.char}</span>
            <span className="radical-glyph">{radical.glyph}</span>
          </span>
          <span className="radical-copy">
            <span className="mono radical-formula">{radical.glyph} + {radical.add} = {radical.char}</span>
            <strong>{radical.line}</strong>
            <span className="radical-desc">{radical.desc}</span>
          </span>
          <span className="radical-foot">
            <span className="mono">{radical.cat.title}{price ? ` · 起步 ¥${price}` : ""}</span>
            <span className="radical-arrow" aria-hidden="true">↗</span>
          </span>
        </button>;
      })}
    </div>
    <div className="radical-marquee" aria-hidden="true">
      <div className="radical-marquee-track">
        {[0, 1].map(copy => <span className="radical-marquee-chunk" key={copy}>
          {items.map((radical, i) => <span className={"radical-marquee-item radical-marquee-" + (i % 4)} key={radical.glyph + i}>
            <b>{radical.glyph}</b><i>{radical.char}</i><em>·</em>
          </span>)}
        </span>)}
      </div>
    </div>
  </section>;
}

/* ============ 品牌偏方：三个问题，配一剂药 ============ */
function Prescription() {
  const { go } = useStudioScroll();
  const { goals, stages, budgets } = site.prescription;
  const [goalId, setGoalId] = useState(goals[0].id);
  const [stageId, setStageId] = useState(stages[0].id);
  const [budgetId, setBudgetId] = useState(budgets[1].id);
  const gIdx = Math.max(0, goals.findIndex(g => g.id === goalId));
  const sIdx = Math.max(0, stages.findIndex(s => s.id === stageId));
  const bIdx = Math.max(0, budgets.findIndex(b => b.id === budgetId));
  const goal = goals[gIdx], stage = stages[sIdx], budget = budgets[bIdx];
  const items = goal.categories.slice(0, budget.count).map(categoryId => {
    const category = site.categories.find(cat => cat.id === categoryId);
    if (!category) return null;
    const subcategory = category.subcategories[stage.deep ? 1 : 0] ?? category.subcategories[0];
    const product = subcategory.products[stage.deep ? 1 : 0] ?? subcategory.products[0];
    const value = Number(product.price.match(/[\d,]+/)?.[0].replace(/,/g, "")) || 0;
    return { category, subcategory, product, value };
  }).filter((item): item is NonNullable<typeof item> => !!item);
  const total = items.reduce((sum, item) => sum + item.value, 0);
  const rxNo = `${gIdx + 1}${sIdx + 1}${bIdx + 1}`;
  const combo = [goalId, stageId, budgetId].join("-");
  const advice = items.length ? `${budget.desc}先做「${items[0].product.name}」，把「${goal.line.replace(/。$/, "")}」这件事做实${items.length > 1 ? "，再按节奏推进其余几味" : "，做完再看下一步"}。` : "";
  const consult = () => {
    window.dispatchEvent(new CustomEvent("pianpang:prescribe", { detail: items[0]?.category.title }));
    go("contact");
  };
  return <section id="prescription" className="prescription page-pad" aria-labelledby="rx-title">
    <div className="rx-head">
      <SectionTag en="BRAND PRESCRIPTION" cn="品牌偏方" />
      <div className="rx-title-row">
        <div>
          <h2 id="rx-title">先开一张偏方，<br />再谈一场合作。</h2>
          <p>三个问题，配一剂药。推荐只从上面的公开服务里取，价目透明，可拆可换。</p>
        </div>
        <span className="rx-head-mark mono" aria-hidden="true">Rx<br />No. 2026</span>
      </div>
    </div>
    <div className="rx-layout">
      <div className="rx-picker">
        <fieldset className="rx-group">
          <legend><span className="mono">01</span>你现在最想先解决什么？</legend>
          <div className="rx-options rx-options-2">
            {goals.map(item => <button type="button" key={item.id} aria-pressed={item.id === goalId}
              className={"rx-option" + (item.id === goalId ? " rx-option-on" : "")} onClick={() => setGoalId(item.id)}>
              <strong>{item.label}</strong><span className="mono">{item.en}</span>
            </button>)}
          </div>
        </fieldset>
        <fieldset className="rx-group">
          <legend><span className="mono">02</span>品牌现在处在哪个阶段？</legend>
          <div className="rx-options rx-options-2">
            {stages.map(item => <button type="button" key={item.id} aria-pressed={item.id === stageId}
              className={"rx-option" + (item.id === stageId ? " rx-option-on" : "")} onClick={() => setStageId(item.id)}>
              <strong>{item.label}</strong><span>{item.desc}</span>
            </button>)}
          </div>
        </fieldset>
        <fieldset className="rx-group">
          <legend><span className="mono">03</span>这次打算投入多少？</legend>
          <div className="rx-options rx-options-3">
            {budgets.map(item => <button type="button" key={item.id} aria-pressed={item.id === budgetId}
              className={"rx-option" + (item.id === budgetId ? " rx-option-on" : "")} onClick={() => setBudgetId(item.id)}>
              <strong>{item.label}</strong><span>{item.desc}</span>
            </button>)}
          </div>
        </fieldset>
        <p className="rx-picker-note mono">价格取自本页公开标价，为起步参考 · 正式报价以确认范围为准</p>
      </div>
      <div className="rx-sheet" aria-live="polite">
        <div className="rx-sheet-inner" key={combo}>
          <div className="rx-sheet-top">
            <div><span className="mono">偏旁处方笺</span><strong>PIANPANG Rx</strong></div>
            <span className="mono rx-no">NO. {rxNo}</span>
          </div>
          <div className="rx-meta">
            <div><span className="mono">主诉</span><strong>{goal.label} · {stage.label}</strong></div>
            <div><span className="mono">脉象</span><p>{stage.desc}</p></div>
          </div>
          <ol className="rx-list">
            {items.map((item, i) => <li className="rx-item" key={item.category.id}>
              <span className="mono rx-item-tag">{i === 0 ? "主药" : "辅药"}</span>
              <div className="rx-item-main">
                <span className="mono">{item.category.title} / {item.subcategory.name}</span>
                <strong>{item.product.name}</strong>
                <p>{item.product.desc}</p>
              </div>
              <div className="rx-item-price"><strong>{item.product.price}</strong><span className="mono">{item.product.cycle}</span></div>
            </li>)}
          </ol>
          <div className="rx-total">
            <div><span className="mono">合计参考</span><strong>{total ? `¥${total.toLocaleString("zh-CN")} 起` : "面议"}</strong></div>
            <span className="mono">共 {items.length} 味 · 可分阶段</span>
          </div>
          <p className="rx-advice"><span className="mono">医嘱</span>{advice}</p>
          <div className="rx-sign">
            <span className="mono">开方 / 偏旁广告 · {stage.label}</span>
            <span className="rx-stamp" aria-hidden="true">偏旁<i>开方</i></span>
          </div>
          <div className="rx-actions">
            <button type="button" className="rx-cta" onClick={consult}>照这张偏方聊聊 <span>↗</span></button>
            <button type="button" className="rx-cta rx-cta-ghost" onClick={() => go("categories")}>自己再看看服务 <span>↗</span></button>
          </div>
        </div>
      </div>
    </div>
  </section>;
}

function Statement() {
  const { go } = useStudioScroll();
  return <section id="statement" className="statement ink" aria-label="工作室态度 · 灯带空间">
    <LightFieldCanvas />
    <div className="statement-stage page-pad">
      <SectionTag en="OUR STATEMENT" cn="态度" />
      <div className="statement-text">
        {["好广告不是被看完的，", "是被记住的。", "像一个人，像一个偏旁。"].map(line =>
          <div key={line}>{Array.from(line).map((c, i) => <span className="light-char" key={i}>{c}</span>)}</div>)}
        <small className="statement-sign mono">— 偏旁广告</small>
      </div>
      <div className="stats">{[["12", "年"], ["200+", "合作品牌"], ["36", "行业奖项"]].map(([n, label]) =>
        <div key={label}><strong data-count={n}>{n}</strong><span>{label} <small>· 示例</small></span></div>)}</div>
      <button className="statement-work-link" onClick={() => go("works")}>查看作品成果 <span>↗</span></button>
    </div>
  </section>;
}

function Process(_: { index: number }) {
  // 旧版五步流程已由 Campaign.tsx 的 DealPromise 成交保障替代，避免同页重复。
  return null;
}

function FAQ() {
  return <section className="faq paper page-pad" aria-labelledby="faq-title">
    <div className="faq-heading">
      <SectionTag en="GOOD QUESTIONS, CLEAR ANSWERS" cn="合作须知" />
      <h2 id="faq-title">先把重要的事<br />说清楚。</h2>
    </div>
    <div className="faq-list">
      {site.faq.map((item, i) => <details className="faq-item" key={item.question} open={i === 0}>
        <summary><span className="mono">{num(i)}</span><strong>{item.question}</strong><i aria-hidden="true">+</i></summary>
        <p>{item.answer}</p>
      </details>)}
    </div>
  </section>;
}

function InquiryForm() {
  const [status, setStatus] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const handoff = consumeInquiryHandoff();
    const form = formRef.current;
    if (!form) return;
    const brief = form.elements.namedItem("brief") as HTMLTextAreaElement | null;
    const budget = form.elements.namedItem("budget") as HTMLSelectElement | null;
    const typeField = form.elements.namedItem("type") as HTMLSelectElement | null;

    if (handoff.type && typeField && Array.from(typeField.options).some(o => o.value === handoff.type)) {
      typeField.value = handoff.type;
    }
    if (handoff.brief && brief) {
      brief.value = handoff.brief;
      const match = handoff.brief.match(/合计参考：¥([\d,]+)/);
      const total = match ? Number(match[1].replace(/,/g, "")) : 0;
      if (budget && total > 0) {
        const label = total <= 300 ? "300 元以内" : total <= 500 ? "300–500 元" : total <= 800 ? "500–800 元" : "800 元以上";
        if (Array.from(budget.options).some(o => o.value === label)) budget.value = label;
      }
      setStatus(
        handoff.source === "booking"
          ? "已带入你选择的预约时间，补上称呼和联系方式即可发送；时间以最终确认邮件为准。"
          : handoff.source === "mixed"
            ? "意向单和预约时间已带入项目说明，补上称呼和联系方式即可发送。"
            : "意向单已填入项目说明，补上称呼和联系方式即可发送；当前为人工确认，不会产生线上扣款。"
      );
    } else if (handoff.type) {
      setStatus(`已为你预填项目类型「${handoff.type}」，补充说明后即可发送。`);
    }
  }, []);

  useEffect(() => {
    const prefill = (event: Event) => {
      const type = (event as CustomEvent<string>).detail;
      const form = formRef.current;
      if (!form || !type) return;
      const field = form.elements.namedItem("type") as HTMLSelectElement | null;
      if (field && Array.from(field.options).some(option => option.value === type)) {
        field.value = type;
        setStatus(`已为你预填项目类型「${type}」，补充说明后即可发送。`);
      }
    };
    window.addEventListener("pianpang:prescribe", prefill);
    return () => window.removeEventListener("pianpang:prescribe", prefill);
  }, []);
  useEffect(() => {
    const onOrder = (event: Event) => {
      const text = (event as CustomEvent<string>).detail;
      const form = formRef.current;
      if (!form || !text) return;
      const brief = form.elements.namedItem("brief") as HTMLTextAreaElement | null;
      if (brief) {
        const bookingBlock = brief.value.match(/【预约沟通】[\s\S]*?(?=\n\n【意向订单|$)/)?.[0]?.trim();
        brief.value = bookingBlock && !text.includes("【预约沟通】") ? `${text}\n\n${bookingBlock}` : text;
      }
      const match = text.match(/合计参考：¥([\d,]+)/);
      const total = match ? Number(match[1].replace(/,/g, "")) : 0;
      const budget = form.elements.namedItem("budget") as HTMLSelectElement | null;
      if (budget && total > 0) {
        const label = total <= 300 ? "300 元以内" : total <= 500 ? "300–500 元" : total <= 800 ? "500–800 元" : "800 元以上";
        if (Array.from(budget.options).some(o => o.value === label)) budget.value = label;
      }
      setStatus("意向单已填入项目说明，补上称呼和联系方式即可发送；当前为人工确认，不会产生线上扣款。");
    };
    window.addEventListener("pianpang:order", onOrder);
    return () => window.removeEventListener("pianpang:order", onOrder);
  }, []);
  useEffect(() => {
    const onBooking = (event: Event) => {
      const text = (event as CustomEvent<string>).detail;
      const form = formRef.current;
      if (!form || !text) return;
      const brief = form.elements.namedItem("brief") as HTMLTextAreaElement | null;
      if (brief) brief.value = brief.value.trim() ? `${text}\n\n${brief.value}` : text;
      setStatus("已带入你选择的预约时间，补上称呼和联系方式即可发送；时间以最终确认邮件为准。");
    };
    window.addEventListener("pianpang:booking", onBooking);
    return () => window.removeEventListener("pianpang:booking", onBooking);
  }, []);
  const briefText = (data: FormData) => ["项目咨询", "称呼：" + data.get("name"), "联系方式：" + data.get("contact"),
    "项目类型：" + data.get("type"), "预算：" + (data.get("budget") || "待沟通"), "项目说明：" + data.get("brief")].join("\n");
  const copyBrief = async (form: HTMLFormElement) => {
    if (!form.reportValidity()) return;
    try { await navigator.clipboard.writeText(briefText(new FormData(form))); clearInquiryHandoff(); setStatus("咨询内容已复制，可粘贴到邮件中发送。"); }
    catch { setStatus("无法自动复制，请直接发送邮件至 " + site.email); }
  };
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const body = briefText(data);
    if (site.email) {
      clearInquiryHandoff();
      window.location.href = "mailto:" + site.email + "?subject=" + encodeURIComponent("项目咨询 · " + data.get("name")) + "&body=" + encodeURIComponent(body);
      setStatus("已打开邮件应用，请在邮件中确认发送。");
    } else {
      try { await navigator.clipboard.writeText(body); setStatus("咨询内容已复制。"); }
      catch { setStatus("暂未设置收件邮箱，请先联系网站负责人。"); }
    }
  };
  return <form ref={formRef} className="inquiry-form" onSubmit={submit}>
    <div className="form-heading"><span className="mono">PROJECT BRIEF</span><h2>留下项目需求</h2></div>
    <div className="form-fields">
      <label>你的称呼<input name="name" required placeholder="怎么称呼你" /></label>
      <label>联系方式<input name="contact" required placeholder="邮箱或微信" /></label>
      <label>项目类型<select name="type" defaultValue="品牌全案">
        {site.categories.map(c => <option key={c.id}>{c.title}</option>)}<option>其他</option>
      </select></label>
      <label>预计预算<select name="budget" defaultValue="待沟通">
        {["待沟通", "300 元以内", "300–500 元", "500–800 元", "800 元以上"].map(v => <option key={v}>{v}</option>)}
      </select></label>
      <label className="brief-field">项目说明<textarea name="brief" required rows={3} placeholder="想做什么、什么时候需要交付？" /></label>
    </div>
    <div className="form-actions">
      <button type="submit" className="form-submit">{site.email ? "通过邮件发送咨询" : "复制咨询内容"} ↗</button>
      {site.email && <button type="button" className="copy-brief" onClick={e => copyBrief(e.currentTarget.form!)}>复制咨询内容</button>}
    </div>
    <p className="form-note" role="status">{status || (site.email ? "提交后会打开你的邮件应用。" : "网站收件邮箱尚未设置。")}</p>
  </form>;
}

function Footer({ openCase, withInquiry = false }: { openCase: (index: number) => void; withInquiry?: boolean }) {
  const { go } = useStudioScroll();
  return <footer id="contact" className={"footer ink page-pad" + (withInquiry ? " footer-with-form" : " footer-route")}>
    <div className="footer-horizon" aria-hidden="true">
      <img src={asset("/media/brand-hero-bg.jpg")} alt="" loading="lazy" />
    </div>
    <SectionTag en="NEXT PROJECT" cn={withInquiry ? "下一个项目" : "偏旁广告"} />
    <a className="footer-cta" href="#inquiry" onClick={e => { e.preventDefault(); go("inquiry"); }}>{withInquiry ? "聊聊你的品牌" : "去咨询页聊需求"} <span>↗</span></a>
    {withInquiry && <div id="inquiry"><InquiryForm /></div>}
    {withInquiry && <div className="footer-works">
      <div className="footer-works-heading"><span className="mono">SELECTED / CONCEPT CASES</span><span className="mono">EXAMPLES — 03</span></div>
      <div className="footer-work-grid">
        {site.works.slice(0, 3).map((work, i) => <button className={"footer-work-card" + (work.visualTreatment === "campaign-poster" ? " footer-work-card-poster" : "")} key={work.name}
          aria-label={`打开示例案例：${work.name}`} onClick={() => openCase(i)}>
          <img src={caseImage(work)} alt="" />
          <span className="footer-work-index mono">{num(i)} / 示例</span>
          <strong>{work.name}</strong><span className="footer-work-arrow" aria-hidden="true">↗</span>
        </button>)}
      </div>
      <p className="footer-work-note">案例为概念演绎示例；正式合作案例将持续更新。</p>
    </div>}
    <div className="footer-grid">
      <div>{site.email && <a className="email-link" href={"mailto:" + site.email}>{site.email}</a>}<p>远程协作 / 项目咨询</p></div>
      <div className="footer-nav">{[...site.nav, { id: "pricing", label: "价目总表" }, { id: "packages", label: "合作方式" }, { id: "matrix", label: "套餐对比" }, { id: "estimator", label: "报价器" }, { id: "makeover", label: "改造对比" }, { id: "orderflow", label: "成交保障" }, { id: "fit", label: "合作筛选" }, { id: "booking", label: "预约沟通" }, { id: "portal", label: "我的进度" }, { id: "team", label: "团队" }].map(n => <a key={n.id} href={"#" + n.id} onClick={e => { e.preventDefault(); go(n.id); }}>{n.label} ↗</a>)}</div>
      <div className="socials">{site.socials.length > 0 && <span className="mono">SOCIAL</span>}
        {site.socials.map(({label, href}) =>
          <a key={label} href={href} target="_blank" rel="noreferrer">{label} ↗</a>)}
      </div>
    </div>
    <div className="footer-word" aria-hidden="true">偏旁<sup>®</sup></div>
    <div className="copyright mono">
      <span>© 2026 偏旁广告 PIANPANG · 以偏见，破平庸 · 东方 × 雅典</span>
      <span className="footer-seals" aria-hidden="true">
        <span className="footer-wax">ANNO MMXIV — MMXXVI</span>
        <span className="footer-seal">偏旁印</span>
      </span>
    </div>
  </footer>;
}

function useMotion(root: React.RefObject<HTMLDivElement | null>, setCap: (n: number) => void, setStep: (n: number) => void) {
  useIsoLayout(() => {
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(".hero .char", { yPercent: 110 }, { yPercent: 0, duration: .95, stagger: .035, ease: "expo.out", delay: .08 });
        gsap.fromTo(".hero-cta", { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .9, stagger: .08, ease: "expo.out", delay: .55 });
        gsap.fromTo(".hero-flip-line", { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: .85, ease: "expo.out", delay: .48 });
        gsap.fromTo(".hero-deck", { opacity: 0, y: 46, rotateY: -18, scale: .96 }, { opacity: 1, y: 0, rotateY: 0, scale: 1, duration: 1.15, ease: "expo.out", delay: .52 });
        gsap.fromTo(".orbit-stage", { opacity: 0, y: 36 }, {
          opacity: 1, y: 0, duration: 1.1, ease: "expo.out",
          scrollTrigger: { trigger: ".orbit", start: "top 78%", once: true },
        });
        gsap.fromTo(".mirror-copy > *", { opacity: 0, y: 26 }, {
          opacity: 1, y: 0, duration: .9, stagger: .08, ease: "expo.out",
          scrollTrigger: { trigger: ".mirror", start: "top 72%", once: true },
        });
        gsap.fromTo(".mirror-wall-wrap", { opacity: 0, y: 46 }, {
          opacity: 1, y: 0, duration: 1.1, ease: "expo.out",
          scrollTrigger: { trigger: ".mirror", start: "top 72%", once: true },
        });
        gsap.fromTo(".cat-card", { opacity: 0, y: 40, rotateX: -18 }, {
          opacity: 1, y: 0, rotateX: 0, duration: .9, stagger: .08, ease: "expo.out",
          scrollTrigger: { trigger: ".cat-grid", start: "top 82%", once: true },
        });
        gsap.fromTo(".radical-card", { opacity: 0, y: 34 }, {
          opacity: 1, y: 0, duration: .85, stagger: .06, ease: "expo.out",
          scrollTrigger: { trigger: ".radical-grid", start: "top 86%", once: true },
        });
        gsap.fromTo(".gl-stage", { opacity: 0, y: 34, rotateX: -6 }, {
          opacity: 1, y: 0, rotateX: 0, duration: 1, ease: "expo.out",
          scrollTrigger: { trigger: ".gl-body", start: "top 80%", once: true },
        });
        gsap.fromTo(".gl-panel", { opacity: 0, y: 24 }, {
          opacity: 1, y: 0, duration: .9, ease: "expo.out",
          scrollTrigger: { trigger: ".gl-body", start: "top 80%", once: true },
        });
        gsap.fromTo(".ck-card", { opacity: 0, y: 38 }, {
          opacity: 1, y: 0, duration: 1, ease: "expo.out",
          scrollTrigger: { trigger: ".ck-card", start: "top 82%", once: true },
        });
        gsap.fromTo(".hw-card", { opacity: 0, y: 42 }, {
          opacity: 1, y: 0, duration: .95, stagger: .09, ease: "expo.out",
          scrollTrigger: { trigger: ".hw-grid", start: "top 84%", once: true },
        });
        gsap.fromTo(".echo-card", { opacity: 0, y: 36 }, {
          opacity: 1, y: 0, duration: .9, stagger: .08, ease: "expo.out",
          scrollTrigger: { trigger: ".echo-grid", start: "top 84%", once: true },
        });
        gsap.fromTo(".pk-card", { opacity: 0, y: 44 }, {
          opacity: 1, y: 0, duration: 1, stagger: .1, ease: "expo.out",
          scrollTrigger: { trigger: ".pk-grid", start: "top 84%", once: true },
        });
        gsap.fromTo(".forge-card, .kit-row", { opacity: 0, y: 30 }, {
          opacity: 1, y: 0, duration: .8, stagger: .06, ease: "expo.out",
          scrollTrigger: { trigger: ".forge-panel", start: "top 86%", once: true },
        });
        gsap.fromTo(".mk-compare, .mk-notes", { opacity: 0, y: 40 }, {
          opacity: 1, y: 0, duration: 1, stagger: .1, ease: "expo.out",
          scrollTrigger: { trigger: ".mk-body", start: "top 82%", once: true },
        });
        [".mx-table", ".est-panel", ".bk-card"].forEach(sel => {
          gsap.fromTo(sel, { opacity: 0, y: 42 }, {
            opacity: 1, y: 0, duration: 1, ease: "expo.out",
            scrollTrigger: { trigger: sel, start: "top 86%", once: true },
          });
        });
        gsap.fromTo(".rv-card", { opacity: 0, y: 30 }, {
          opacity: 1, y: 0, duration: .8, stagger: .07, ease: "expo.out",
          scrollTrigger: { trigger: ".echo-grid", start: "top 86%", once: true },
        });
        gsap.fromTo(".team-card", { opacity: 0, y: 40 }, {
          opacity: 1, y: 0, duration: .95, stagger: .09, ease: "expo.out",
          scrollTrigger: { trigger: ".team-grid", start: "top 84%", once: true },
        });
        gsap.fromTo(".team-facts > div", { opacity: 0, y: 26 }, {
          opacity: 1, y: 0, duration: .8, stagger: .08, ease: "expo.out",
          scrollTrigger: { trigger: ".team-facts", start: "top 88%", once: true },
        });
        gsap.utils.toArray<HTMLElement>(".cap-row, .process-row").forEach(row => {
          const title = row.querySelector("h2");
          gsap.fromTo(title, { y: 20, opacity: .15 }, {
            y: 0, opacity: 1, duration: .9, ease: "expo.out",
            scrollTrigger: { trigger: row, start: "top 85%", toggleActions: "play none none reverse" },
          });
        });
        gsap.utils.toArray<HTMLElement>("[data-cap]").forEach((row, i) => {
          ScrollTrigger.create({ trigger: row, start: "top 52%", end: "bottom 52%",
            onEnter: () => setCap(i), onEnterBack: () => setCap(i) });
        });
        gsap.utils.toArray<HTMLElement>("[data-process]").forEach((row, i) => {
          ScrollTrigger.create({ trigger: row, start: "top 52%", end: "bottom 52%",
            onEnter: () => setStep(i), onEnterBack: () => setStep(i) });
        });
        gsap.fromTo(".light-char", { opacity: .16, y: 10 }, {
          opacity: 1, y: 0, stagger: .025, ease: "none",
          scrollTrigger: { trigger: ".statement", start: "top 60%", end: "bottom 45%", scrub: .8 },
        });
        gsap.utils.toArray<HTMLElement>("[data-count]").forEach(node => {
          const raw = node.dataset.count || "0", target = parseInt(raw), counter = { n: 0 };
          gsap.to(counter, { n: target, duration: 1.2, ease: "power2.out",
            scrollTrigger: { trigger: node, start: "top 90%", once: true },
            onUpdate: () => { node.textContent = Math.round(counter.n) + (raw.includes("+") ? "+" : ""); } });
        });
      });
      mm.add("(min-width: 900px) and (prefers-reduced-motion: no-preference)", () => {
        el.classList.add("desktop-motion");
        gsap.timeline({ scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom bottom", scrub: 1 } })
          .to(".hero-line.line-0", { yPercent: -8, opacity: .15, ease: "none" }, 0)
          .to(".hero-line.line-1", { yPercent: -18, opacity: .15, ease: "none" }, 0)
          .to(".hero-line.line-2", { yPercent: -30, opacity: .15, ease: "none" }, 0)
          .to(".hero-deck", { yPercent: 7, rotateY: -10, scale: .965, opacity: .72, ease: "none" }, 0)
          .to(".hero-inner", { scale: .965, opacity: .72, ease: "none" }, 0);
        gsap.timeline({ scrollTrigger: { trigger: ".showreel", start: "top top", end: "bottom bottom", scrub: 1, invalidateOnRefresh: true } })
          .fromTo(".reel-frame", { clipPath: "inset(14% 11% round 24px)" }, { clipPath: "inset(0% 0% round 0px)", ease: "none", duration: .68 }, 0)
          .fromTo(".reel-frame video", { scale: 1.14 }, { scale: 1, ease: "none", duration: .68 }, 0)
          .fromTo(".reel-caption", { opacity: .78, y: 12 }, { opacity: 1, y: 0, ease: "none", duration: .25 }, .45);
        return () => { el.classList.remove("desktop-motion"); };
      });
    }, el);
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("resize", refresh);
    requestAnimationFrame(refresh);
    return () => { window.removeEventListener("resize", refresh); mm.revert(); ctx.revert(); };
  }, [root, setCap, setStep]);
}

function Cursor({ root }: { root: React.RefObject<HTMLDivElement | null> }) {
  const cursor = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = root.current, node = cursor.current;
    if (!host || !node) return;
    const media = window.matchMedia("(pointer: fine) and (prefers-reduced-motion: no-preference)");
    let x = -100, y = -100, tx = -100, ty = -100, shown = false;
    const move = (e: PointerEvent) => {
      if (!media.matches || e.pointerType === "touch") return;
      tx = e.clientX; ty = e.clientY;
      if (!shown) { x = tx; y = ty; shown = true; host.classList.add("cursor-ready"); }
      node.classList.toggle("cursor-link", !!(e.target as Element)?.closest("a,button"));
    };
    const hide = () => { shown = false; host.classList.remove("cursor-ready"); };
    const tick = () => {
      if (!shown) return;
      x += (tx - x) * .14; y += (ty - y) * .14;
      node.style.transform = `translate3d(${x}px,${y}px,0)`;
    };
    window.addEventListener("pointermove", move);
    document.documentElement.addEventListener("pointerleave", hide);
    window.addEventListener("keydown", hide);
    gsap.ticker.add(tick);
    media.addEventListener("change", hide);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", hide);
      window.removeEventListener("keydown", hide);
      media.removeEventListener("change", hide);
      gsap.ticker.remove(tick); hide();
    };
  }, [root]);
  return <div ref={cursor} className="cursor" aria-hidden="true"><i /><span>VIEW</span></div>;
}

function CaseDialog({ index, close, navigate }: { index: number; close: () => void; navigate: (index: number) => void }) {
  const work = site.works[index];
  const dialog = useRef<HTMLDivElement>(null);
  const filmVideo = useRef<HTMLVideoElement>(null);
  const [filmMessage, setFilmMessage] = useState("");
  const pictureInPictureSupported = typeof document !== "undefined" && document.pictureInPictureEnabled;
  const { go } = useStudioScroll();
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const box = dialog.current;
    box?.querySelector<HTMLButtonElement>("button")?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key !== "Tab" || !box) return;
      const focusable = Array.from(box.querySelectorAll<HTMLElement>("button:not(:disabled),a[href],video[controls]"));
      if (!focusable.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", key);
    return () => { window.removeEventListener("keydown", key); previous?.focus({ preventScroll: true }); };
  }, [close]);
  const togglePictureInPicture = async () => {
    const video = filmVideo.current;
    if (!video || !document.pictureInPictureEnabled) return;
    try {
      if (document.pictureInPictureElement === video) await document.exitPictureInPicture();
      else await video.requestPictureInPicture();
      setFilmMessage("");
    } catch (error) {
      console.error("Could not open the case film in picture-in-picture mode.", error);
      setFilmMessage("画中画暂不可用，可直接使用视频控件播放。");
    }
  };
  return <div className="dialog-backdrop">
    <div className="case-dialog paper" role="dialog" aria-modal="true" aria-labelledby="case-title" ref={dialog}>
      <div className="dialog-bar">
        <span className="mono">CASE STUDY / {num(index)}</span>
        <div className="case-dialog-controls">
          <button onClick={() => navigate((index - 1 + site.works.length) % site.works.length)} aria-label="上一个案例">←</button>
          <button onClick={() => navigate((index + 1) % site.works.length)} aria-label="下一个案例">→</button>
          <button onClick={close} aria-label="关闭案例">关闭 ×</button>
        </div>
      </div>
      {work.film ? <div className="documentary-player">
        <video ref={filmVideo} controls autoPlay playsInline preload="metadata" poster={caseImage(work)}
          src={asset("/media/" + work.film.source)} aria-label={`${work.name}纪录片风格概念短片`}
          onPlay={() => setFilmMessage("")} onError={() => setFilmMessage("视频暂时无法播放，请检查网络或稍后重试。")} />
        <span className="documentary-label mono">FIELD NOTES / CONCEPT FILM · 00:{String(work.film.duration).padStart(2, "0")}</span>
        <button className="picture-in-picture-button mono" type="button" disabled={!pictureInPictureSupported}
          onClick={togglePictureInPicture} aria-label="在画中画窗口播放">画中画 ↗</button>
        <p className="documentary-status" role="status" aria-live="polite">
          {filmMessage || (pictureInPictureSupported ? "纪录片式概念演绎 · 可切换画中画" : "此浏览器暂不支持画中画")}
        </p>
      </div> : <WorkVisual work={work} index={index} transitionName={"case-visual-" + index} />}
      <div className="dialog-copy"><span className="mono">CONCEPT / 创意推演</span><h2 id="case-title">{work.name}</h2><p>{work.title}</p>
        <div className="case-dialog-story">
          <div><span className="mono">THE QUESTION</span><p>{work.challenge}</p></div>
          <div><span className="mono">THE IDEA</span><p>{work.idea}</p></div>
        </div>
        <div className="case-dialog-deliverables"><span className="mono">POSSIBLE DELIVERABLES</span>
          <ul>{work.deliverables.map(item => <li key={item}>{item}</li>)}</ul>
        </div>
        <p className="case-disclaimer">概念演绎示例，不代表已完成的客户项目或实际经营成果。</p>
        <a href="#contact" onClick={e => { e.preventDefault(); close(); requestAnimationFrame(() => go("contact")); }}>聊聊你的项目 ↗</a>
      </div>
    </div>
  </div>;
}

function GalleryDialog({ close, open }: { close: () => void; open: (i: number) => void }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    box.current?.querySelector("button")?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key !== "Tab") return;
      const buttons = Array.from(box.current?.querySelectorAll("button") || []);
      if (e.shiftKey && document.activeElement === buttons[0]) { e.preventDefault(); buttons.at(-1)?.focus(); }
      else if (!e.shiftKey && document.activeElement === buttons.at(-1)) { e.preventDefault(); buttons[0]?.focus(); }
    };
    window.addEventListener("keydown", key);
    return () => { window.removeEventListener("keydown", key); prev?.focus({ preventScroll: true }); };
  }, [close]);
  return <div className="dialog-backdrop"><div ref={box} className="case-dialog paper" role="dialog" aria-modal="true" aria-label="全部示例作品">
    <div className="dialog-bar"><span className="mono">ALL WORKS / {num(site.works.length - 1)}</span><button onClick={close}>关闭 ×</button></div>
    <div className="gallery-grid">{site.works.map((work, i) => <button key={work.name}
      className={work.visualTreatment === "campaign-poster" ? "gallery-poster" : undefined}
      onClick={() => open(i)}>
      <img src={caseImage(work)} alt={work.alt} /><span>{num(i)} / {work.name} ↗</span>
    </button>)}</div>
  </div></div>;
}

const CATEGORY_HANDOFF_KEY = "pianpang-category-handoff-v1";

function PageContent({ view }: { view: StudioView }) {
  const root = useRef<HTMLDivElement>(null);
  const [cap, setCap] = useState(0), [step, setStep] = useState(0);
  const [menu, setMenu] = useState(false), [selected, setSelected] = useState<number | "all" | null>(null);
  const [categorySelection, setCategorySelection] = useState<{ categoryId: string; subcategoryName?: string } | null>(null);
  const [palette, setPalette] = useState(false);
  const { setPaused, go } = useStudioScroll();
  const router = useRouter();
  const hideConversion = view === "booking" || view === "portal" || view === "contact";
  useMotion(root, setCap, setStep);
  useEffect(() => { setPaused(menu || selected !== null || palette); return () => setPaused(false); }, [menu, selected, palette, setPaused]);

  useEffect(() => {
    const initialHash = window.location.hash.replace("#", "");
    if (view === "home" && initialHash) {
      const legacyRoute = routeForSection(initialHash);
      if (legacyRoute && legacyRoute !== "/") {
        router.replace(legacyRoute + "#" + initialHash);
        return;
      }
    }

    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
    let categoryId: string | null = null;
    let subcategoryName: string | undefined;
    try {
      const raw = window.sessionStorage.getItem(CATEGORY_HANDOFF_KEY);
      if (raw) {
        window.sessionStorage.removeItem(CATEGORY_HANDOFF_KEY);
        const parsed = JSON.parse(raw) as { categoryId?: string; subcategoryName?: string };
        categoryId = parsed.categoryId || null;
        subcategoryName = parsed.subcategoryName;
      }
    } catch {
      // ignore
    }
    if (categoryId) setCategorySelection({ categoryId, subcategoryName });

    const target = takeScrollTarget() || (initialHash && document.getElementById(initialHash) ? initialHash : null);
    const timer = window.setTimeout(() => {
      if (target) go(target);
      else window.scrollTo({ top: 0, behavior: "auto" });
    }, categoryId ? 280 : 160);
    return () => window.clearTimeout(timer);
  }, [view, go, router]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPalette(v => !v); }
    };
    window.addEventListener("keydown", key); return () => window.removeEventListener("keydown", key);
  }, []);
  const closePalette = useCallback(() => setPalette(false), []);
  useEffect(() => {
    if (!menu) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setMenu(false); };
    window.addEventListener("keydown", key); return () => window.removeEventListener("keydown", key);
  }, [menu]);
  const transition = useCallback((value: number | "all" | null) => {
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    if (doc.startViewTransition && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      doc.startViewTransition(() => flushSync(() => setSelected(value)));
    } else setSelected(value);
  }, []);
  const close = useCallback(() => transition(null), [transition]);
  const openCategory = useCallback((categoryId: string, subcategoryName?: string) => {
    setCategorySelection({ categoryId, subcategoryName });
  }, []);
  const closeCategory = useCallback(() => setCategorySelection(null), []);
  useEffect(() => {
    const onCat = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      setPalette(false); setSelected(null);
      try {
        window.sessionStorage.setItem(CATEGORY_HANDOFF_KEY, JSON.stringify({ categoryId: id }));
      } catch {
        // ignore
      }
      openCategory(id);
      window.setTimeout(() => go("categories"), 90);
    };
    const onWork = (e: Event) => {
      const i = (e as CustomEvent<number>).detail;
      setPalette(false); setSelected(null);
      window.setTimeout(() => transition(i), 90);
    };
    window.addEventListener("pianpang:palette-category", onCat);
    window.addEventListener("pianpang:palette-work", onWork);
    return () => { window.removeEventListener("pianpang:palette-category", onCat); window.removeEventListener("pianpang:palette-work", onWork); };
  }, [openCategory, go, transition]);
  return <div ref={root} className={"studio-site route-page route-" + view}>
    <Nav menu={menu} setMenu={setMenu} openPalette={() => { setMenu(false); setPalette(true); }} />
    <main>
      {view !== "home" && <ModuleSwitcher />}

      {view === "home" && <>
        <OpeningCurtain />
        <Hero />
        <Showreel />
        <SilkRoadArchDivider roman="II" label="MEDIEVAL EUROPE × ANCIENT CHINA · 丝路双契殿" />
        <MedievalOrientalAtlas />
        <MeanderDivider roman="III" label="NEO-ORIENTAL × AI · 墨算天工" theme="dark" />
        <NeoOrientalAiLab />
        <MeanderDivider roman="IV" label="ATHENS × ORIENT · 东西星殿" theme="dark" />
        <AthenianOrientalSanctuary />
        <MeanderDivider roman="V" label="THE FOUR RADICALS · 偏旁四象" theme="dark" />
        <HomeBrandPhilosophy />
        <RouteGateway />
        <HomeFeaturedWorks open={transition} />
        <LuxuryMarquee />
        <Statement />
        <MirrorField />
      </>}

      {view === "services" && (
        <Categories selection={categorySelection} onSelectCategory={openCategory} onCloseCategory={closeCategory} />
      )}
      {view === "capabilities" && <Capabilities index={cap} openCategory={openCategory} />}
      {view === "formats" && <ContentFormats onChoose={format => openCategory(format.categoryId, format.subcategory)} />}
      {view === "diagnose" && <Prescription />}

      {view === "work" && <OrbitWorks open={transition} />}
      {view === "showreel" && <Showreel />}
      {view === "ideas" && <IdeaNotes openCategory={openCategory} />}
      {view === "makeover" && <MakeoverCompare />}
      {view === "reviews" && <EchoWall />}

      {view === "studio" && <RadicalDictionary openCategory={openCategory} />}
      {view === "glyph-lab" && <GlyphLab />}
      {view === "slogan" && <SloganForge />}
      {view === "checkup" && <BrandCheck />}
      {view === "story" && <>
        <Statement />
        <Timeline />
      </>}
      {view === "team" && <Team />}

      {view === "pricing" && <>
        <PricingHub />
        <DealPromise />
        <FAQ />
      </>}

      {view === "booking" && <BookingSlots />}
      {view === "portal" && <OrderConsole />}

      {view === "contact" && <FitFilter />}

      <Process index={step} />
    </main>
    <Footer openCase={i => transition(i)} withInquiry={view === "contact"} />
    {selected === "all" ? <GalleryDialog close={close} open={transition} /> : selected !== null && <CaseDialog key={selected} index={selected} close={close} navigate={transition} />}
    <CommandPalette open={palette} onClose={closePalette} />
    <CartDrawer />
    {!hideConversion && !menu && selected === null && !categorySelection && !palette && (
      <div className="mobile-cta-bar">
        <button type="button" className="mcb-ghost" onClick={() => go("pricing")}>看价目</button>
        <CartIcon iconOnly className="mcb-cart" />
        <button type="button" className="mcb-main" onClick={() => go("contact")}>免费聊方案 ↗</button>
      </div>
    )}
    {!hideConversion && <ConversionDock />}
    <SceneRail />
    <Soundscape />
    <Cursor root={root} />
    <div className="grain" aria-hidden="true" />
  </div>;
}

export function StudioPage({ view = "home" }: { view?: StudioView }) {
  return <SmoothScrollProvider><PageContent view={view} /></SmoothScrollProvider>;
}
