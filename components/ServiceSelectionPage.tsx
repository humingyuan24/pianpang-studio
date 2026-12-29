"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import type { Category } from "@/content/site";
import { asset, contrastOn, site } from "@/content/site";

const categoryImages: Record<string, string> = {
  brand: "corn",
  visual: "books",
  film: "live",
  social: "beer",
  offline: "studio",
};

export function ServiceSelectionPage({ category, categoryIndex }: {
  category: Category;
  categoryIndex: number;
}) {
  const [subcategoryIndex, setSubcategoryIndex] = useState(0);
  const [productIndex, setProductIndex] = useState(0);
  const subcategory = category.subcategories[subcategoryIndex];
  const product = subcategory.products[productIndex];
  const prices = category.subcategories.flatMap(sub => sub.products)
    .map(item => Number(item.price.match(/[\d,]+/)?.[0].replace(/,/g, "")))
    .filter(Number.isFinite);
  const startingPrice = prices.length ? Math.min(...prices).toLocaleString("zh-CN") : "面议";
  const inquiryHref = `mailto:${site.email}?subject=${encodeURIComponent(`项目咨询 · ${category.title} · ${product.name}`)}&body=${encodeURIComponent([
    `服务大类：${category.title}`,
    `服务小类：${subcategory.name}`,
    `选择产品：${product.name}`,
    `参考价格：${product.price}`,
    `预计周期：${product.cycle}`,
    "",
    "项目需求：",
  ].join("\n"))}`;
  const backdrop = categoryImages[category.id] || "studio";

  return <main className="service-selection-page" style={{ "--cat-color": category.color, "--cat-grad": category.gradient, "--cat-contrast": contrastOn(category.color) } as CSSProperties}>
    <div className="service-selection-backdrop" aria-hidden="true">
      <img src={asset(`/media/${backdrop}.webp`)} alt="" />
    </div>
    <div className="service-selection-inner">
      <nav className="service-selection-nav" aria-label="服务页面导航">
        <Link href="/#categories" className="service-back-link">← 返回服务分类</Link>
        <span className="mono">PIANPANG / SERVICE SELECTOR</span>
        <Link href="/" className="service-brand-link">偏旁<sup>®</sup> <span>PIANPANG</span></Link>
      </nav>

      <header className="service-selection-heading">
        <div className="service-selection-glyph" aria-hidden="true">{category.title.slice(0, 1)}</div>
        <div className="service-selection-title">
          <span className="mono">SERVICE / {String(categoryIndex + 1).padStart(2, "0")} OF {site.categories.length}</span>
          <h1>{category.title}</h1>
          <p>{category.tagline}</p>
        </div>
        <div className="service-starting-price">
          <span className="mono">参考起价</span>
          <strong>{startingPrice === "面议" ? "价格面议" : `¥${startingPrice} 起`}</strong>
        </div>
      </header>

      <section className="service-picker" aria-labelledby="service-picker-title">
        <div className="service-picker-heading">
          <div>
            <span className="mono">01 — SELECT YOUR SERVICE</span>
            <h2 id="service-picker-title">选一个小类，找到合适的交付</h2>
          </div>
          <p>价格为参考起步价；制作、印刷与投放费用按项目另行确认。</p>
        </div>

        <div className="service-picker-grid">
          <div className="service-subcategory-list" role="group" aria-label="选择服务小类">
            {category.subcategories.map((item, index) => (
              <button
                type="button"
                key={item.name}
                className={index === subcategoryIndex ? "service-subcategory-choice is-selected" : "service-subcategory-choice"}
                aria-pressed={index === subcategoryIndex}
                onClick={() => { setSubcategoryIndex(index); setProductIndex(0); }}
              >
                <span className="mono">{String(index + 1).padStart(2, "0")}</span>
                <strong>{item.name}</strong>
                <small>{item.desc}</small>
                <span className="service-choice-arrow" aria-hidden="true">↗</span>
              </button>
            ))}
          </div>

          <div className="service-product-area">
            <div className="service-product-heading">
              <div><span className="mono">02 — CHOOSE A PRODUCT</span><h3>{subcategory.name}</h3></div>
              <span className="mono">{subcategory.products.length} 个可选产品</span>
            </div>
            <div className="service-product-options" role="group" aria-label={`${subcategory.name}产品与价格`}>
              {subcategory.products.map((item, index) => (
                <button
                  type="button"
                  key={item.name}
                  className={index === productIndex ? "service-product-option is-selected" : "service-product-option"}
                  aria-pressed={index === productIndex}
                  onClick={() => setProductIndex(index)}
                >
                  <span className="service-product-option-top mono">
                    <span>{String(index + 1).padStart(2, "0")} / {subcategory.name}</span>
                    <span>{index === productIndex ? "已选择 ✓" : "选择 +"}</span>
                  </span>
                  <strong className="service-product-name">{item.name}</strong>
                  <span className="service-product-description">{item.desc}</span>
                  <span className="service-product-price"><strong>{item.price}</strong><small className="mono">{item.cycle}</small></span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="service-selection-summary" aria-live="polite">
          <div>
            <span className="mono">YOUR SELECTION</span>
            <strong>{category.title} <i>/</i> {subcategory.name} <i>/</i> {product.name}</strong>
            <span>{product.price} · {product.cycle}</span>
          </div>
          <a href={inquiryHref} className="service-inquiry-link">咨询这一项 <span aria-hidden="true">↗</span></a>
        </div>
      </section>
      <p className="service-selection-foot mono">偏旁广告 PIANPANG · 价格均为起步参考，以最终项目方案为准。</p>
    </div>
  </main>;
}
