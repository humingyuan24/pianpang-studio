"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { asset, site, type Category } from "@/content/site";
import { useStudioScroll } from "./SmoothScrollProvider";

/* ============================================================
   偏旁百宝典籍 · 25 大类服务「无卡片」高定架构
   彻底取消传统 25 张小卡片轮播，改为：
   - 顶部五部典籍卷次切换（+ 全卷 XXV + 瞬时检索）
   - 左侧 58%：宋版碑帖 × 修道院目录式建筑极细行索引（无卡片框、悬停即亮金石标引）
   - 右侧 42%（Sticky）：实时联动「羊皮朱丝栏高定报价卷」，悬停任意大类即刻展开全部小类与透明报价
   - 移动端（< 1024px）：行内平滑展开羊皮报价卷，零拥挤小卡片
   ============================================================ */

const ROMAN = [
  "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X",
  "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX",
  "XXI", "XXII", "XXIII", "XXIV", "XXV",
];

type RealmDef = {
  id: string;
  roman: string;
  cn: string;
  en: string;
  ids: string[] | null;
};

const REALMS: RealmDef[] = [
  { id: "all", roman: "ALL", cn: "全卷二十五目", en: "COMPLETE XXV", ids: null },
  {
    id: "identity",
    roman: "I",
    cn: "品牌与金石",
    en: "IDENTITY & ART",
    ids: ["brand", "visual", "content", "culture", "artwork"],
  },
  {
    id: "cinema",
    roman: "II",
    cn: "光影与数智",
    en: "FILM & DIGITAL",
    ids: ["film", "photo", "motion", "audio", "digital"],
  },
  {
    id: "growth",
    roman: "III",
    cn: "场域与增长",
    en: "SPACE & GROWTH",
    ids: ["social", "offline", "campaign", "media", "events", "commerce"],
  },
  {
    id: "industry",
    roman: "IV",
    cn: "科创与实业",
    en: "TECH & INDUSTRY",
    ids: ["tech", "industry", "automotive", "medical", "government"],
  },
  {
    id: "lifestyle",
    roman: "V",
    cn: "商业与人文",
    en: "LIFESTYLE & EDU",
    ids: ["fmcg", "food", "culture-media", "education"],
  },
];

const BACKDROP_MAP: Record<string, string> = {
  brand: "/media/medieval-oriental-seals.jpg",
  visual: "/media/medieval-oriental-arch.jpg",
  film: "/media/brand-cinnabar.jpg",
  social: "/media/brand-tyndall.jpg",
  offline: "/media/medieval-oriental-arch.jpg",
  digital: "/media/brand-crystal.jpg",
  content: "/media/medieval-oriental-seals.jpg",
  campaign: "/media/brand-tyndall.jpg",
  culture: "/media/brand-cinnabar.jpg",
  photo: "/media/brand-avatar.jpg",
  artwork: "/media/medieval-oriental-seals.jpg",
  government: "/media/medieval-oriental-arch.jpg",
  education: "/media/medieval-oriental-seals.jpg",
  industry: "/media/brand-crystal.jpg",
  fmcg: "/media/brand-cinnabar.jpg",
  "culture-media": "/media/medieval-oriental-arch.jpg",
  medical: "/media/brand-tyndall.jpg",
  automotive: "/media/brand-crystal.jpg",
  tech: "/media/brand-crystal.jpg",
  food: "/media/brand-cinnabar.jpg",
  motion: "/media/brand-tyndall.jpg",
  media: "/media/brand-crystal.jpg",
  events: "/media/medieval-oriental-arch.jpg",
  audio: "/media/brand-cinnabar.jpg",
  commerce: "/media/medieval-oriental-seals.jpg",
};

function startingPriceOf(cat: Category): string | null {
  const prices = cat.subcategories
    .flatMap(sub => sub.products)
    .map(p => Number(p.price.match(/[\d,]+/)?.[0].replace(/,/g, "")))
    .filter(Number.isFinite);
  return prices.length ? Math.min(...prices).toLocaleString("zh-CN") : null;
}

function sealGlyphOf(cat: Category): string {
  if (cat.id === "culture") return "创";
  return cat.title.slice(0, 1);
}

export function GrandServiceArchive({
  headingRef,
  onSelectCategory,
}: {
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  onSelectCategory: (categoryId: string, subcategoryName?: string) => void;
}) {
  const [realmId, setRealmId] = useState("all");
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState(site.categories[0]?.id ?? "brand");
  const [subIdx, setSubIdx] = useState(0);
  const { go } = useStudioScroll();

  const indexedAll = useMemo(
    () =>
      site.categories.map((cat, idx) => ({
        cat,
        idx,
        roman: ROMAN[idx] ?? String(idx + 1),
        minPrice: startingPriceOf(cat),
        productCount: cat.subcategories.reduce((acc, s) => acc + s.products.length, 0),
      })),
    []
  );

  const filtered = useMemo(() => {
    const realm = REALMS.find(r => r.id === realmId);
    const q = query.trim().toLowerCase();
    return indexedAll.filter(({ cat }) => {
      if (realm?.ids && !realm.ids.includes(cat.id)) return false;
      if (!q) return true;
      if (cat.title.toLowerCase().includes(q) || cat.en.toLowerCase().includes(q) || cat.tagline.toLowerCase().includes(q)) {
        return true;
      }
      return cat.subcategories.some(
        s =>
          s.name.toLowerCase().includes(q) ||
          s.desc.toLowerCase().includes(q) ||
          s.products.some(p => p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q))
      );
    });
  }, [indexedAll, realmId, query]);

  const activeItem = useMemo(() => {
    return filtered.find(item => item.cat.id === activeId) ?? filtered[0] ?? indexedAll[0];
  }, [filtered, activeId, indexedAll]);

  const activeCat = activeItem.cat;
  const activeSub = activeCat.subcategories[subIdx] ?? activeCat.subcategories[0];

  const activate = (id: string) => {
    if (id !== activeId) {
      setActiveId(id);
      setSubIdx(0);
    }
  };

  return (
    <section id="categories" className="gsa-section sheet page-pad" aria-label="服务分类典籍目录">
      {/* Ambient Architectural Backdrop */}
      <div className="gsa-ambient" aria-hidden="true" />

      {/* Header */}
      <header className="gsa-head">
        <div className="gsa-head-main">
          <div className="section-tag mono gsa-tag">
            <i />
            THE GRAND SERVICE FOLIO · XXV <span>/ 偏旁百宝典籍</span>
          </div>
          <h2 ref={headingRef} tabIndex={-1}>
            二十五大类，一百五十项明码。<br />
            不再翻找卡片，一卷尽览全貌。
          </h2>
        </div>

        <div className="gsa-head-side">
          <p>
            取消传统宫格小卡片，以宋版碑帖目录与中世纪修道院报价卷重构全站服务：左侧滑动或悬停任意一行，右侧羊皮朱丝栏典籍即刻展开全部小类、交付周期与透明起价。
          </p>
          <div className="gsa-head-actions">
            <button type="button" className="gsa-rx-btn" onClick={() => go("prescription")}>
              拿不定主意？开一张品牌偏方 <span>↗</span>
            </button>
            <span className="gsa-stat mono">25 DISCIPLINES · 150 OFFERS · FROM ¥229</span>
          </div>
        </div>
      </header>

      {/* Realm Filter Bar + Instant Search */}
      <div className="gsa-toolbar">
        <div className="gsa-realms" role="tablist" aria-label="按五大卷次筛选服务">
          {REALMS.map(r => {
            const count = r.ids ? r.ids.length : site.categories.length;
            return (
              <button
                key={r.id}
                type="button"
                role="tab"
                aria-selected={realmId === r.id}
                className={"gsa-realm-btn" + (realmId === r.id ? " is-on" : "")}
                onClick={() => {
                  setRealmId(r.id);
                  setSubIdx(0);
                }}
              >
                <span className="gsa-rb-roman">{r.roman}</span>
                <strong>{r.cn}</strong>
                <em className="mono">{count}</em>
              </button>
            );
          })}
        </div>

        <label className="gsa-search" aria-label="检索 25 大类与 150 项服务">
          <span className="gsa-search-icon" aria-hidden="true">⌕</span>
          <input
            type="text"
            value={query}
            onChange={e => {
              setQuery(e.target.value);
              setSubIdx(0);
            }}
            placeholder="瞬时检索：海报 / 短视频 / PPT / 医疗 / 包装..."
          />
          {query && (
            <button type="button" className="gsa-search-clear" onClick={() => setQuery("")} aria-label="清空搜索">
              ×
            </button>
          )}
        </label>
      </div>

      {/* Main Split Architecture: Left Architectural Ledger (NO CARDS) + Right Sticky Illuminated Folio */}
      <div className="gsa-layout">
        {/* LEFT: Editorial Architectural Ledger */}
        <div className="gsa-ledger" role="list" aria-label="25 大类服务索引">
          <div className="gsa-ledger-cols mono" aria-hidden="true">
            <span>卷次</span>
            <span>服务门类 · DISCIPLINE</span>
            <span className="gsa-col-tagline">核心主张</span>
            <span className="gsa-col-price">参考起价</span>
          </div>

          {filtered.length === 0 ? (
            <div className="gsa-empty">
              <p>未在二十五目中检索到「{query}」。</p>
              <button type="button" onClick={() => { setQuery(""); setRealmId("all"); }}>
                重置并查看全卷 25 大类
              </button>
            </div>
          ) : (
            filtered.map(item => {
              const isSelected = item.cat.id === activeCat.id;
              return (
                <div
                  key={item.cat.id}
                  role="listitem"
                  className={"gsa-row-wrap" + (isSelected ? " is-active" : "")}
                >
                  <div
                    className="gsa-row"
                    role="button"
                    tabIndex={0}
                    aria-expanded={isSelected}
                    onMouseEnter={() => activate(item.cat.id)}
                    onFocus={() => activate(item.cat.id)}
                    onClick={() => activate(item.cat.id)}
                    onKeyDown={e => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        activate(item.cat.id);
                      }
                    }}
                  >
                    <span className="gsa-row-idx">
                      <em className="gsa-idx-roman">{item.roman}</em>
                      <small className="mono">{String(item.idx + 1).padStart(2, "0")}</small>
                    </span>

                    <span className="gsa-row-title-col">
                      <span className="gsa-row-seal" aria-hidden="true">{sealGlyphOf(item.cat)}</span>
                      <span className="gsa-row-names">
                        <strong>{item.cat.title}</strong>
                        <small className="mono">{item.cat.en} · {item.cat.subcategories.length} 小类 / {item.productCount} 项</small>
                      </span>
                    </span>

                    <span className="gsa-row-tagline">{item.cat.tagline}</span>

                    <span className="gsa-row-price">
                      <strong>{item.minPrice ? `¥${item.minPrice} 起` : "按项目面议"}</strong>
                      <Link
                        href={"/services/" + item.cat.id}
                        className="gsa-row-enter mono"
                        onClick={e => e.stopPropagation()}
                        aria-label={`进入${item.cat.title}独立选品页`}
                      >
                        详单 ↗
                      </Link>
                    </span>
                  </div>

                  {/* Mobile-only Inline Unfolding Vellum Sheet (Zero cards on mobile too!) */}
                  {isSelected && (
                    <div className="gsa-mobile-sheet">
                      <div className="gsa-ms-subs">
                        {item.cat.subcategories.map((sub, si) => (
                          <button
                            key={sub.name}
                            type="button"
                            className={si === subIdx ? "is-on" : ""}
                            onClick={() => setSubIdx(si)}
                          >
                            {sub.name}
                          </button>
                        ))}
                      </div>
                      <div className="gsa-ms-products">
                        {(item.cat.subcategories[subIdx] ?? item.cat.subcategories[0]).products.map(p => (
                          <div key={p.name} className="gsa-ms-prod-row">
                            <div>
                              <strong>{p.name}</strong>
                              <p>{p.desc}</p>
                            </div>
                            <div className="gsa-ms-prod-price">
                              <b>{p.price}</b>
                              <small className="mono">{p.cycle}</small>
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="gsa-ms-foot">
                        <Link href={"/services/" + item.cat.id} className="gsa-folio-primary">
                          进入「{item.cat.title}」完整选品页 ↗
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* RIGHT: Sticky Illuminated Vellum Folio (Live Preview of Active Discipline) */}
        <aside className="gsa-folio-col" aria-live="polite" aria-label="当前选中服务报价手稿">
          <div className="gsa-folio" key={activeCat.id}>
            <div className="gsa-folio-silk" aria-hidden="true" />

            {/* Top Gothic Arch Visual Crest Banner */}
            <div className="gsa-folio-banner">
              <img
                src={asset(BACKDROP_MAP[activeCat.id] ?? "/media/medieval-oriental-arch.jpg")}
                alt=""
                className="gsa-banner-img"
              />
              <div className="gsa-banner-scrim" aria-hidden="true" />

              {/* Subtle Gothic Arch SVG Trim */}
              <svg viewBox="0 0 440 170" preserveAspectRatio="none" className="gsa-banner-arch" aria-hidden="true">
                <path d="M14 168 L14 78 Q14 20 220 8 Q426 20 426 78 L426 168" fill="none" stroke="rgba(243,220,168,0.48)" strokeWidth="1.2" />
              </svg>

              <div className="gsa-banner-inner">
                <div className="gsa-dropcap" aria-hidden="true">
                  <span className="gsa-dc-roman">{activeItem.roman}</span>
                  <span className="gsa-dc-cn">{sealGlyphOf(activeCat)}</span>
                </div>
                <div className="gsa-banner-meta">
                  <span className="mono">FOLIO {activeItem.roman} · {activeCat.en}</span>
                  <h3>{activeCat.title}</h3>
                  <p>{activeCat.tagline}</p>
                </div>
              </div>
            </div>

            {/* Warm Vellum Parchment Body with Live Subcategories & Prices */}
            <div className="gsa-folio-body">
              <div className="gsa-folio-bar">
                <span className="mono">01 / 选择小类查看透明明码</span>
                <span className="gsa-folio-start">
                  {activeItem.minPrice ? `轻量项 ¥${activeItem.minPrice} 起` : "定制面议"}
                </span>
              </div>

              <div className="gsa-sub-tabs" role="tablist" aria-label={activeCat.title + "小类"}>
                {activeCat.subcategories.map((sub, i) => (
                  <button
                    key={sub.name}
                    type="button"
                    role="tab"
                    aria-selected={i === subIdx}
                    className={"gsa-sub-tab" + (i === subIdx ? " is-on" : "")}
                    onClick={() => setSubIdx(i)}
                  >
                    <strong>{sub.name}</strong>
                    <small>{sub.desc}</small>
                  </button>
                ))}
              </div>

              {/* Transparent Product Price Rows (Pure Manuscript Ledger Lines) */}
              <div className="gsa-price-ledger" key={activeSub.name}>
                {activeSub.products.map((prod, pi) => (
                  <div key={prod.name} className="gsa-price-row">
                    <div className="gsa-pr-left">
                      <span className="gsa-pr-idx mono">0{pi + 1}</span>
                      <div>
                        <strong>{prod.name}</strong>
                        <p>{prod.desc}</p>
                      </div>
                    </div>
                    <div className="gsa-pr-right">
                      <span className="gsa-pr-val">{prod.price}</span>
                      <small className="mono">{prod.cycle}</small>
                    </div>
                  </div>
                ))}
              </div>

              {/* Folio Footer Actions + Dual Seal Stamp */}
              <div className="gsa-folio-foot">
                <div className="gsa-folio-btns">
                  <Link href={"/services/" + activeCat.id} className="gsa-folio-primary">
                    进入独立选品与配置 <span>↗</span>
                  </Link>
                  <button
                    type="button"
                    className="gsa-folio-secondary"
                    onClick={() => onSelectCategory(activeCat.id, activeSub.name)}
                  >
                    展开全屏详单
                  </button>
                </div>

                <div className="gsa-folio-seals" aria-hidden="true">
                  <span className="gsa-wax-mini">{activeItem.roman}</span>
                  <span className="gsa-red-mini">{sealGlyphOf(activeCat)}</span>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
