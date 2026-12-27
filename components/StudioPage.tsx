"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { flushSync } from "react-dom";
import { asset, site } from "@/content/site";
import type { Category } from "@/content/site";
import { SmoothScrollProvider, useStudioScroll } from "./SmoothScrollProvider";

gsap.registerPlugin(ScrollTrigger);
const num = (n: number) => String(n + 1).padStart(2, "0");
const useIsoLayout = typeof window !== "undefined" ? useLayoutEffect : useEffect;

function Mark({ className = "" }: { className?: string }) {
  return <svg className={className} viewBox="0 0 40 40" aria-hidden="true">
    <path d="M3 3h34v34H3z" fill="currentColor" />
    <path d="M10 11h20v4H10zm0 9h14v4H10zm0 9h20v3H10z" fill="#0A0A0B" />
  </svg>;
}

function HeroArt() {
  return <div className="hero-art" aria-hidden="true">
    <div className="art-top mono"><span>RADICAL STUDY</span><span>FIG. 01 / 05</span></div>
    <svg viewBox="0 0 420 420" className="art-svg">
      <defs>
        <pattern id="grid" width="28" height="28" patternUnits="userSpaceOnUse">
          <path d="M28 0H0V28" fill="none" stroke="#F2EFE8" strokeOpacity=".13" strokeWidth="1" />
        </pattern>
      </defs>
      <rect x="14" y="14" width="392" height="392" fill="url(#grid)" stroke="#F2EFE8" strokeOpacity=".22" />
      <g className="art-glyph" fill="#7C8CFF">
        <path d="M102 54h41L72 196H30z" />
        <path d="M85 151h39v215H85z" />
        <path d="M165 62h203v32H165z" />
        <path d="M181 108h170v31H181z" />
        <path d="M157 153h218v34H157z" />
        <path d="M178 202h175v36H178z" />
        <path d="M178 202h35v117h-35zm140 0h35v117h-35zM178 287h175v32H178z" />
        <path d="M247 218h33v81h-33z" />
      </g>
      <g fill="none" stroke="#F2EFE8" strokeOpacity=".45" strokeWidth="1">
        <path d="M8 26V8h18M394 8h18v18M8 394v18h18m368 0h18v-18" />
        <path d="M14 380h392M14 375v10m392-10v10" strokeDasharray="3 4" />
      </g>
    </svg>
    <div className="art-bottom mono"><span>01 / THE RADICAL</span><span className="tiny-square" /></div>
  </div>;
}

function Nav({ menu, setMenu }: { menu: boolean; setMenu: (v: boolean) => void }) {
  const { go } = useStudioScroll();
  const nav = useRef<HTMLElement>(null);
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
        <Mark /><span>偏旁<sup>®</sup><small>PIANPANG</small></span>
      </a>
      <nav className="desktop-nav" aria-label="主导航">
        {site.nav.map(n => <a key={n.id} href={"#" + n.id} onClick={e => { e.preventDefault(); visit(n.id); }}>{n.label}</a>)}
        <a className="nav-cta" href="#contact" onClick={e => { e.preventDefault(); visit("contact"); }}>聊聊项目 <span>↗</span></a>
      </nav>
      <button className="menu-toggle" aria-expanded={menu} aria-controls="mobile-menu" onClick={() => setMenu(!menu)}>{menu ? "关闭" : "菜单"} <span>{menu ? "×" : "+"}</span></button>
    </header>
    {menu && <div id="mobile-menu" className="mobile-menu">
      {site.nav.map((n, i) => <a key={n.id} href={"#" + n.id} onClick={e => { e.preventDefault(); visit(n.id); }}><small>{num(i)}</small>{n.label}<span>↗</span></a>)}
    </div>}
  </>;
}

function SectionTag({ en, cn }: { en: string; cn: string }) {
  return <div className="section-tag mono"><i />{en} <span>/ {cn}</span></div>;
}

function Hero() {
  const lines = ["给品牌", "造一个", "被记住的偏旁"];
  const { go } = useStudioScroll();
  return <section id="home" className="hero" aria-labelledby="hero-title">
    <div className="hero-stage">
      <div className="hero-inner page-pad">
        <div className="hero-main">
          <div className="hero-copy">
            <div className="hero-kicker mono"><i /> ADVERTISING & DESIGN STUDIO <span>— INDEPENDENT</span></div>
            <h1 id="hero-title">{lines.map((line, i) => <span className={"hero-line line-" + i} key={line}>
              <span className="line-mask">{Array.from(line).map((c, j) => <span className={i === 2 && j >= 4 ? "char accent" : "char"} key={j}>{c}</span>)}</span>
            </span>)}</h1>
          </div>
          <HeroArt />
        </div>
        <div className="hero-foot">
          <div className="hero-services">品牌全案 <b>·</b> 视觉识别 <b>·</b> 广告片 <b>·</b> 社媒增长 <b>·</b> 线下空间</div>
          <a className="scroll-cue mono" href="#categories" onClick={e => {
            e.preventDefault(); go("categories");
          }}>SCROLL <span className="scroll-line"><i /></span></a>
        </div>
      </div>
    </div>
  </section>;
}

function SideIndex({ en, cn, index, phrase }: { en: string; cn: string; index: number; phrase: string }) {
  return <div className="side-index">
    <SectionTag en={en} cn={cn} />
    <div className="index-mask"><span className="index-number" key={index}>{num(index)}</span></div>
    <p key={phrase} className="index-phrase">{phrase}</p>
  </div>;
}

/* ============ 服务分类：3D 旋转卡片 + 星点散开翻页 ============ */

function CategoryCard({ cat, index, active, flip }: {
  cat: Category; index: number; active: boolean; flip: (dir: 1 | -1) => void;
}) {
  const cardRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open]);
  // continuous idle rotation
  useEffect(() => {
    const el = cardRef.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const spin = gsap.to(el, { rotateY: "+=360", duration: 14 + index * 2.5, ease: "none", repeat: -1 });
    return () => { spin.kill(); gsap.set(el, { rotateY: 0 }); };
  }, [index, open]);
  // hover tilt toward pointer
  const tilt = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const el = cardRef.current!;
    const r = el.getBoundingClientRect();
    const rx = ((e.clientY - r.top) / r.height - .5) * -14;
    const ry = ((e.clientX - r.left) / r.width - .5) * 18;
    gsap.to(el, { rotateX: rx, rotateY: ry, duration: .4, ease: "power3.out", overwrite: "auto" });
  };
  const untilt = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    gsap.to(cardRef.current, { rotateX: 0, duration: .6, ease: "power3.out", overwrite: "auto" });
  };
  const burst = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    starBurst(e.clientX - rect.left, e.clientY - rect.top, e.currentTarget as HTMLElement);
  };
  return <>
    <button
      ref={cardRef}
      className={"cat-card" + (active ? " cat-active" : "")}
      style={{ "--cat-color": cat.color, "--cat-grad": cat.gradient } as React.CSSProperties}
      onPointerMove={tilt} onPointerLeave={untilt} onPointerDown={burst}
      onClick={() => setOpen(true)}
      aria-haspopup="dialog"
    >
      <span className="cat-face cat-front">
        <span className="cat-num mono">{num(index)}</span>
        <span className="cat-title">{cat.title}</span>
        <span className="cat-en mono">{cat.en}</span>
        <span className="cat-tagline">{cat.tagline}</span>
        <span className="cat-open mono">{cat.subcategories.length} 个小类 · 点开选产品与价格 ↗</span>
      </span>
      <span className="cat-face cat-back" aria-hidden="true"><span className="cat-mark">偏</span></span>
    </button>
    {open && <CategoryDialog cat={cat} index={index} close={() => setOpen(false)} />}
  </>;
}

/* star particle burst, appended to the card element then self-removed */
function starBurst(x: number, y: number, host: HTMLElement) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const layer = document.createElement("span");
  layer.className = "star-burst";
  const COLORS = ["#d8ff3e", "#7c8cff", "#ff4fa0", "#3ee6ff", "#ffc46e"];
  for (let i = 0; i < 14; i++) {
    const s = document.createElement("i");
    const a = (Math.PI * 2 * i) / 14 + Math.random() * .5;
    const d = 30 + Math.random() * 55;
    s.style.left = x + "px"; s.style.top = y + "px";
    s.style.background = COLORS[i % COLORS.length];
    layer.appendChild(s);
    gsap.fromTo(s, { x: 0, y: 0, scale: 1, opacity: 1, rotate: 0 }, {
      x: Math.cos(a) * d, y: Math.sin(a) * d, scale: 0, opacity: 0,
      rotate: 180 + Math.random() * 180, duration: .7 + Math.random() * .4,
      ease: "power2.out", onComplete: () => s.remove(),
    });
  }
  host.appendChild(layer);
  setTimeout(() => layer.remove(), 1300);
}

function CategoryDialog({ cat, index, close }: { cat: Category; index: number; close: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [subIndex, setSubIndex] = useState(0);
  const { go } = useStudioScroll();
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    box.current?.querySelector("button")?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key !== "Tab" || !box.current) return;
      const els = Array.from(box.current.querySelectorAll<HTMLElement>("button,a[href]"));
      if (!els.length) return;
      if (e.shiftKey && document.activeElement === els[0]) { e.preventDefault(); els.at(-1)?.focus(); }
      else if (!e.shiftKey && document.activeElement === els.at(-1)) { e.preventDefault(); els[0]?.focus(); }
    };
    window.addEventListener("keydown", key);
    return () => { window.removeEventListener("keydown", key); prev?.focus({ preventScroll: true }); };
  }, [close]);
  return <div className="dialog-backdrop">
    <div className="case-dialog cat-dialog" role="dialog" aria-modal="true" aria-labelledby={"cat-dialog-title-" + index} ref={box}
      style={{ "--cat-color": cat.color, "--cat-grad": cat.gradient } as React.CSSProperties}>
      <div className="dialog-bar"><span className="mono">SERVICE / {num(index)}</span><button onClick={close} aria-label="关闭服务分类">关闭 ×</button></div>
      <div className="cat-dialog-hero" aria-hidden="true">
        <span className="cat-dialog-glyph">{cat.title.slice(0, 1)}</span>
        <h2 id={"cat-dialog-title-" + index}>{cat.title}</h2>
        <p className="mono">{cat.en} — {cat.tagline}</p>
      </div>
      <div className="cat-dialog-ad">
        <strong>{cat.tagline}</strong>
        <span className="mono">PIANPANG / AD CAMPAIGN</span>
      </div>
      <div className="cat-breadcrumb mono">大类 / {cat.title} / 小类 / {cat.subcategories[subIndex].name}</div>
      <div className="subcategory-tabs" role="tablist" aria-label={cat.title + "小类"}>
        {cat.subcategories.map((sub, i) => <button key={sub.name} role="tab" aria-selected={i === subIndex}
          className={i === subIndex ? "subcategory-tab subcategory-tab-active" : "subcategory-tab"}
          onClick={() => setSubIndex(i)}>
          <strong>{sub.name}</strong><span>{sub.desc}</span>
        </button>)}
      </div>
      <div className="price-list" key={cat.subcategories[subIndex].name}>
        {cat.subcategories[subIndex].products.map((p, i) => <div className="price-row" key={p.name} style={{ animationDelay: (i * 90) + "ms" }}>
          <div className="price-main"><h3>{p.name}</h3><p>{p.desc}</p></div>
          <div className="price-meta"><strong>{p.price}</strong><span className="mono">{p.cycle}</span></div>
        </div>)}
      </div>
      <div className="cat-dialog-foot">
        <span className="mono">价格均为起步参考，按项目复杂度最终报价。</span>
        <a href="#contact" onClick={e => { e.preventDefault(); close(); requestAnimationFrame(() => go("contact")); }}>咨询这个分类 ↗</a>
      </div>
    </div>
  </div>;
}

function Categories() {
  const [index, setIndex] = useState(0);
  const pageSize = 5;
  const pageCount = Math.ceil(site.categories.length / pageSize);
  const visibleCategories = site.categories.slice(index * pageSize, (index + 1) * pageSize);
  const gridRef = useRef<HTMLDivElement>(null);
  // flip all cards with a page-turn: rotate + star dissolve
  const flipAll = useCallback((dir: 1 | -1) => {
    const grid = gridRef.current;
    if (!grid) return;
    setIndex(v => (v + dir + pageCount) % pageCount);
    const cards = grid.querySelectorAll<HTMLElement>(".cat-card");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    cards.forEach((card, i) => {
      gsap.fromTo(card, { rotateY: dir * 90 * (i % 2 === 0 ? 1 : -1), opacity: .2 },
        { rotateY: 0, opacity: 1, duration: .8, delay: i * .06, ease: "back.out(1.6)", overwrite: "auto" });
    });
    // star dissolve across the grid
    const w = grid.clientWidth, h = grid.clientHeight;
    for (let i = 0; i < 26; i++) {
      const s = document.createElement("i");
      s.className = "page-star";
      s.style.left = Math.random() * w + "px";
      s.style.top = Math.random() * h + "px";
      s.style.background = ["#d8ff3e", "#7c8cff", "#ff4fa0", "#3ee6ff"][i % 4];
      grid.appendChild(s);
      gsap.fromTo(s, { scale: 0, opacity: 1 }, {
        scale: 1.6, opacity: 0, duration: .9, delay: Math.random() * .4, ease: "power2.out", onComplete: () => s.remove(),
      });
    }
  }, []);
  // auto-advance carousel
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    const t = setInterval(() => flipAll(1), 6000);
    return () => clearInterval(t);
  }, [flipAll]);
  return <section id="categories" className="categories sheet page-pad" aria-label="服务分类">
    <div className="cat-head">
      <SectionTag en="SERVICES & PRICING" cn="服务分类" />
      <h2>25 个大类，分明标价</h2>
      <p>共 5 页，每页 5 个大类。点开大类查看小类，再选择具体产品与价格。</p>
    </div>
    <div className="cat-carousel">
      <button className="cat-flip cat-flip-prev" aria-label="上一组服务" onClick={() => flipAll(-1)}>‹</button>
      <div className="cat-grid" ref={gridRef}>
        {visibleCategories.map((cat, i) => <CategoryCard key={cat.id} cat={cat} index={index * pageSize + i} active={i === 0} flip={flipAll} />)}
      </div>
      <button className="cat-flip cat-flip-next" aria-label="下一组服务" onClick={() => flipAll(1)}>›</button>
    </div>
    <div className="cat-dots" role="tablist" aria-label="服务分类进度">
      {Array.from({ length: pageCount }, (_, i) => <button key={i} role="tab" aria-selected={i === index}
        aria-label={"第 " + (i + 1) + " 页"} className={"cat-dot" + (i === index ? " cat-dot-on" : "")}
        onClick={() => { if (i !== index) setIndex(i); }} />)}
    </div>
  </section>;
}

/* ============ 以下为原有区块 ============ */

function Capabilities({ index }: { index: number }) {
  const phrases = site.categories.map(c => c.tagline);
  const images: Record<string, string> = { brand: "corn", visual: "books", film: "live", social: "beer", offline: "studio" };
  return <section id="capabilities" className="paper capabilities page-pad" aria-label="能力">
    <div className="split-layout">
      <SideIndex en="CAPABILITIES" cn="能力" index={index} phrase={phrases[index]} />
      <div className="cap-list">{site.categories.map((item, i) =>
        <article className="cap-row" key={item.id} data-cap={i} onPointerMove={e => {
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
        </article>)}</div>
    </div>
  </section>;
}

function Showreel() {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && window.innerWidth >= 768 && !reduced.matches && !connection?.saveData) {
        el.play().then(() => setPlaying(true)).catch(() => {});
      } else { el.pause(); setPlaying(false); }
    }, { threshold: .1 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return <section className="showreel" id="showreel" aria-label="作品集影像">
    <div className="reel-stage">
      <div className="reel-frame">
        <video ref={video} muted loop playsInline preload="metadata" poster={asset("/media/reel-poster.webp")} src={asset("/media/showreel.mp4")} />
        <div className="reel-caption mono"><i /> SHOWREEL 2026 — 00:10 {playing ? "" : " / POSTER"}</div>
      </div>
    </div>
  </section>;
}

type Work = (typeof site.works)[number];
function WorkVisual({ work, index, transitionName }: { work: Work; index: number; transitionName?: string }) {
  return <div className={"work-visual work-visual-" + index} style={{ viewTransitionName: transitionName }}>
    <img src={asset("/media/" + work.image + ".webp")} alt={work.alt} />
    <div className="visual-label mono"><span>PIANPANG / CASE STUDY</span><span>{num(index)}</span></div>
    <div className="visual-title">{work.name}</div>
    <div className="visual-cross" aria-hidden="true">+</div>
  </div>;
}

function Works({ open, openAll, selected }: { open: (i: number) => void; openAll: () => void; selected: number | "all" | null }) {
  return <section id="works" className="works paper" aria-label="精选案例">
    <div className="works-stage">
      <div className="works-head page-pad"><SectionTag en="SELECTED WORK" cn="示例案例" /><span className="mono">01 — 04</span></div>
      <div className="works-track">
        {site.works.map((work, i) => <button className="work-card" key={work.name} onClick={() => open(i)}>
          <WorkVisual work={work} index={i} transitionName={selected === i ? undefined : "case-visual-" + i} />
          <div className="work-info"><span className="mono">{num(i)}</span><div><h2>{work.name}</h2><p>{work.title}</p></div><b>↗</b></div>
          <div className="work-tags mono">{work.tags.join(" / ")}</div>
        </button>)}
        <button className="all-card" onClick={openAll}><span className="mono">ALL WORKS / 04</span><strong>查看全部<br />作品 ↗</strong></button>
      </div>
      <div className="works-progress"><i /></div>
    </div>
  </section>;
}

function Statement() {
  return <section id="statement" className="statement ink" aria-label="工作室态度">
    <div className="statement-stage page-pad">
      <SectionTag en="OUR STATEMENT" cn="态度" />
      <div className="statement-text">
        {["好广告不是被看完的，", "是被记住的。", "像一个人，像一个偏旁。"].map(line =>
          <div key={line}>{Array.from(line).map((c, i) => <span className="light-char" key={i}>{c}</span>)}</div>)}
        <small className="statement-sign mono">— 偏旁广告</small>
      </div>
      <div className="stats">{[["12", "年"], ["200+", "合作品牌"], ["36", "行业奖项"]].map(([n, label]) =>
        <div key={label}><strong data-count={n}>{n}</strong><span>{label} <small>· 示例</small></span></div>)}</div>
    </div>
  </section>;
}

function Process({ index }: { index: number }) {
  return <section id="process" className="process paper page-pad" aria-label="工作流程">
    <div className="split-layout">
      <SideIndex en="PROCESS" cn="流程" index={index} phrase={site.process[index].title} />
      <div>{site.process.map((step, i) => <article className="process-row" data-process={i} key={step.title}>
        <span className="mono row-number">{num(i)} / 05</span>
        <h2>{step.title}</h2><p>{step.text}</p><p className="process-detail">{step.detail}</p>
      </article>)}</div>
    </div>
  </section>;
}

function Clients() {
  return <section className="clients page-pad" aria-label="合作客户示例">
    <SectionTag en="IN GOOD COMPANY" cn="合作伙伴示例" />
    {[0, 1].map(row => <div className={"marquee marquee-" + row} key={row}>
      <div className="marquee-track">{[0, 1].flatMap(copy => site.clients.slice(row * 5, row * 5 + 5).map((c, i) =>
        <span key={copy + c} className={"client-mark client-mark-" + ((i + row) % 5)}>{c}</span>))}</div>
    </div>)}
    <blockquote>“偏旁把我们十年的老品牌，翻译成了年轻人愿意拍照的样子。”</blockquote>
    <p className="mono quote-credit">北纬47° 品牌负责人 · 示例</p>
  </section>;
}

function InquiryForm() {
  const [status, setStatus] = useState("");
  const briefText = (data: FormData) => ["项目咨询", "称呼：" + data.get("name"), "联系方式：" + data.get("contact"),
    "项目类型：" + data.get("type"), "预算：" + (data.get("budget") || "待沟通"), "项目说明：" + data.get("brief")].join("\n");
  const copyBrief = async (form: HTMLFormElement) => {
    if (!form.reportValidity()) return;
    try { await navigator.clipboard.writeText(briefText(new FormData(form))); setStatus("咨询内容已复制，可粘贴到邮件中发送。"); }
    catch { setStatus("无法自动复制，请直接发送邮件至 " + site.email); }
  };
  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const body = briefText(data);
    if (site.email) {
      window.location.href = "mailto:" + site.email + "?subject=" + encodeURIComponent("项目咨询 · " + data.get("name")) + "&body=" + encodeURIComponent(body);
      setStatus("已打开邮件应用，请在邮件中确认发送。");
    } else {
      try { await navigator.clipboard.writeText(body); setStatus("咨询内容已复制。"); }
      catch { setStatus("暂未设置收件邮箱，请先联系网站负责人。"); }
    }
  };
  return <form className="inquiry-form" onSubmit={submit}>
    <div className="form-heading"><span className="mono">PROJECT BRIEF</span><h2>留下项目需求</h2></div>
    <div className="form-fields">
      <label>你的称呼<input name="name" required placeholder="怎么称呼你" /></label>
      <label>联系方式<input name="contact" required placeholder="邮箱或微信" /></label>
      <label>项目类型<select name="type" defaultValue="品牌全案">
        {site.categories.map(c => <option key={c.id}>{c.title}</option>)}<option>其他</option>
      </select></label>
      <label>预计预算<select name="budget" defaultValue="待沟通">
        {["待沟通", "3000 元以内", "3000–10000 元", "10000–50000 元", "50000 元以上"].map(v => <option key={v}>{v}</option>)}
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

function Footer() {
  const { go } = useStudioScroll();
  return <footer id="contact" className="footer ink page-pad">
    <SectionTag en="NEXT PROJECT" cn="下一个项目" />
    <a className="footer-cta" href="#inquiry" onClick={e => { e.preventDefault(); go("inquiry"); }}>聊聊你的品牌 <span>↗</span></a>
    <div id="inquiry"><InquiryForm /></div>
    <div className="footer-grid">
      <div>{site.email && <a className="email-link" href={"mailto:" + site.email}>{site.email}</a>}<p>远程协作 / 项目咨询</p></div>
      <div className="footer-nav">{site.nav.map(n => <a key={n.id} href={"#" + n.id} onClick={e => { e.preventDefault(); go(n.id); }}>{n.label} ↗</a>)}</div>
      <div className="socials">{site.socials.length > 0 && <span className="mono">SOCIAL</span>}
        {site.socials.map(({label, href}) =>
          <a key={label} href={href} target="_blank" rel="noreferrer">{label} ↗</a>)}
      </div>
    </div>
    <div className="footer-word" aria-hidden="true">偏旁<sup>®</sup></div>
    <div className="copyright mono">© 2026 偏旁广告 PIANPANG · 好广告，是被记住的偏旁。</div>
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
        gsap.fromTo(".hero-art", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 1, ease: "expo.out" });
        gsap.fromTo(".cat-card", { opacity: 0, y: 40, rotateX: -18 }, {
          opacity: 1, y: 0, rotateX: 0, duration: .9, stagger: .08, ease: "expo.out",
          scrollTrigger: { trigger: ".cat-grid", start: "top 82%", once: true },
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
          .to(".hero-inner", { scale: .94, opacity: .6, ease: "none" }, 0);
        gsap.timeline({ scrollTrigger: { trigger: ".showreel", start: "top top", end: "bottom bottom", scrub: 1, invalidateOnRefresh: true } })
          .fromTo(".reel-frame", { clipPath: "inset(32% 31% round 20px)" }, { clipPath: "inset(0% 0% round 0px)", ease: "none", duration: .72 }, 0)
          .fromTo(".reel-frame video", { scale: 1.3 }, { scale: 1, ease: "none", duration: .72 }, 0)
          .fromTo(".reel-caption", { opacity: 0 }, { opacity: 1, ease: "none", duration: .18 }, .72);
        const section = el.querySelector<HTMLElement>(".works")!;
        const track = el.querySelector<HTMLElement>(".works-track")!;
        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
        const measure = () => { section.style.height = (window.innerHeight + distance()) + "px"; };
        measure();
        const travel = gsap.to(track, { x: () => -distance(), ease: "none",
          scrollTrigger: { trigger: section, start: "top top", end: () => "+=" + distance(), scrub: 1,
            anticipatePin: 1, invalidateOnRefresh: true, onRefreshInit: measure,
            onUpdate: self => { const bar = el.querySelector(".works-progress i"); if (bar) gsap.set(bar, { scaleX: self.progress }); } } });
        gsap.utils.toArray<HTMLElement>(".work-visual img").forEach(img => {
          gsap.fromTo(img, { scale: 1.16 }, { scale: 1, ease: "none",
            scrollTrigger: { trigger: img.closest(".work-card"), containerAnimation: travel,
              start: "left right", end: "right left", scrub: 1, invalidateOnRefresh: true } });
        });
        return () => { el.classList.remove("desktop-motion"); section.style.height = ""; };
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

function CaseDialog({ index, close }: { index: number; close: () => void }) {
  const work = site.works[index];
  const dialog = useRef<HTMLDivElement>(null);
  const { go } = useStudioScroll();
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const box = dialog.current;
    box?.querySelector<HTMLButtonElement>("button")?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key !== "Tab" || !box) return;
      const focusable = Array.from(box.querySelectorAll<HTMLElement>("button,a[href]"));
      if (!focusable.length) return;
      const first = focusable[0], last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener("keydown", key);
    return () => { window.removeEventListener("keydown", key); previous?.focus({ preventScroll: true }); };
  }, [close]);
  return <div className="dialog-backdrop">
    <div className="case-dialog paper" role="dialog" aria-modal="true" aria-labelledby="case-title" ref={dialog}>
      <div className="dialog-bar"><span className="mono">CASE STUDY / {num(index)}</span><button onClick={close} aria-label="关闭案例">关闭 ×</button></div>
      <WorkVisual work={work} index={index} transitionName={"case-visual-" + index} />
      <div className="dialog-copy"><span className="mono">PROJECT / 示例案例</span><h2 id="case-title">{work.name}</h2><p>{work.title}</p>
        <div className="work-tags mono">{work.tags.join(" / ")}</div>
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
    <div className="dialog-bar"><span className="mono">ALL WORKS / 04</span><button onClick={close}>关闭 ×</button></div>
    <div className="gallery-grid">{site.works.map((work, i) => <button key={work.name} onClick={() => open(i)}>
      <img src={asset("/media/" + work.image + ".webp")} alt={work.alt} /><span>{num(i)} / {work.name} ↗</span>
    </button>)}</div>
  </div></div>;
}

function PageContent() {
  const root = useRef<HTMLDivElement>(null);
  const [cap, setCap] = useState(0), [step, setStep] = useState(0);
  const [menu, setMenu] = useState(false), [selected, setSelected] = useState<number | "all" | null>(null);
  const { setPaused } = useStudioScroll();
  useMotion(root, setCap, setStep);
  useEffect(() => { setPaused(menu || selected !== null); return () => setPaused(false); }, [menu, selected, setPaused]);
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
  return <div ref={root} className="studio-site">
    <Nav menu={menu} setMenu={setMenu} />
    <main>
      <Hero /><Categories /><Capabilities index={cap} /><Showreel /><Works open={transition} openAll={() => transition("all")} selected={selected} />
      <Statement /><Process index={step} /><Clients />
    </main>
    <Footer />
    {selected === "all" ? <GalleryDialog close={close} open={transition} /> : selected !== null && <CaseDialog index={selected} close={close} />}
    <Cursor root={root} />
  </div>;
}

export function StudioPage() {
  return <SmoothScrollProvider><PageContent /></SmoothScrollProvider>;
}
