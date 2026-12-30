"use client";

import { useEffect, useRef } from "react";
import { useStudioScroll } from "./SmoothScrollProvider";
import { openCart } from "./Shop";

/* ============================================================
   高级宣传替代模块
   - DealPromise：替代重复的“六步下单流程”，讲清成交保障
   - FitFilter：替代重复的客户 logo 墙，做合作筛选与信任建立
   ============================================================ */

function useReveal() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const nodes = root.querySelectorAll<HTMLElement>(".cp-reveal");
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.14 });
    nodes.forEach(n => io.observe(n));
    return () => io.disconnect();
  }, []);
  return ref;
}

const PROMISES = [
  {
    no: "01",
    title: "价格先算清",
    desc: "起步价、加急、印刷对接和优惠在下单前摆明白，不搞结账时突然加价。",
    tag: "透明报价",
  },
  {
    no: "02",
    title: "轮次写进单",
    desc: "小单常规 2 轮、全案 3 轮内；要加轮、加物料或改方向，提前说费用。",
    tag: "边界清楚",
  },
  {
    no: "03",
    title: "源文件全交付",
    desc: "可编辑源文件、字体与素材说明、印刷规格和导出文件一起交接，不卡文件。",
    tag: "交付完整",
  },
  {
    no: "04",
    title: "付款有节点",
    desc: "支持合同、发票与分阶段付款；小单也保留订单明细，不靠口头承诺。",
    tag: "合同保障",
  },
];

const PATH = ["选服务", "算价加单", "确认需求", "合同排期", "验收交文件"];

export function DealPromise() {
  const { go } = useStudioScroll();
  const ref = useReveal();

  return (
    <section id="orderflow" ref={ref} className="promise paper page-pad" aria-labelledby="promise-title">
      <div className="cp-head cp-reveal">
        <div>
          <div className="section-tag mono"><i />WHY PIANPANG <span>/ 成交保障</span></div>
          <h2 id="promise-title">不玩套餐迷雾，<br />几百块也把话说在明处。</h2>
        </div>
        <p>
          流程不用反复讲。你真正关心的是：多少钱、改几轮、什么时候交、文件给不给、出了问题有没有凭据。
          这四件事，我们先写清楚。
        </p>
      </div>

      <div className="pm-grid">
        {PROMISES.map((item, i) => (
          <article className="pm-card cp-reveal" key={item.no} style={{ transitionDelay: `${i * 70}ms` }}>
            <div className="pm-top">
              <span className="mono">{item.no}</span>
              <em>{item.tag}</em>
            </div>
            <h3>{item.title}</h3>
            <p>{item.desc}</p>
            <span className="pm-line" aria-hidden="true" />
          </article>
        ))}
      </div>

      <div className="pm-path cp-reveal">
        <div className="pm-steps">
          {PATH.map((step, i) => (
            <span key={step}><i>{String(i + 1).padStart(2, "0")}</i>{step}{i < PATH.length - 1 && <b>→</b>}</span>
          ))}
        </div>
        <div className="pm-actions">
          <button type="button" className="cp-primary" onClick={() => go("estimator")}>先算个价 <span>↗</span></button>
          <button type="button" className="cp-ghost" onClick={openCart}>打开方案单</button>
          <button type="button" className="cp-text" onClick={() => go("portal")}>查看我的进度</button>
        </div>
      </div>
    </section>
  );
}

const FIT_YES = [
  ["预算实在，但不想做得廉价", "几百到几千的小项目也认真排版、校对和交付，不因为单小就套模板糊弄。"],
  ["愿意讲真实卖点", "你提供产品、价格、人群和忌讳，我们把它翻译成顾客看得懂、记得住的表达。"],
  ["要能马上用的成品", "海报、菜单、包装、品牌识别、短视频或文案，目标是上线、到店、成交，而不是只做自嗨稿。"],
  ["接受先确认范围再开工", "内容、轮次、周期和费用提前确认，中途加需求就补变更，避免最后互相扯皮。"],
];

const FIT_NO = [
  "想以几百元预算要求整套上市战役、无限修改和长期陪跑。",
  "要求照搬某品牌、盗用字体图片，或做容易侵权的“高仿”。",
  "只说“要高级、要大气”，但不提供产品信息、目标顾客和交付时间。",
  "需要虚假好评、刷量、夸大疗效或其他不合规宣传。",
];

export function FitFilter() {
  const { go } = useStudioScroll();
  const ref = useReveal();

  return (
    <section id="fit" ref={ref} className="fit ink page-pad" aria-labelledby="fit-title">
      <div className="fit-head cp-reveal">
        <div className="section-tag mono"><i />FIT CHECK <span>/ 合作筛选</span></div>
        <h2 id="fit-title">丑话说前头，<br />比事后扯皮强。</h2>
        <p>我们不是什么单都接。合适的项目，小预算也能做出板正效果；不合适的需求，早点说明白更省钱。</p>
      </div>

      <div className="fit-grid">
        <article className="fit-col fit-yes cp-reveal">
          <header>
            <span className="mono">GOOD FIT / 适合一起干</span>
            <h3>这几种情况，咱能处。</h3>
          </header>
          <ul>
            {FIT_YES.map(([title, desc], i) => (
              <li key={title}>
                <i>{String(i + 1).padStart(2, "0")}</i>
                <div><strong>{title}</strong><p>{desc}</p></div>
              </li>
            ))}
          </ul>
        </article>

        <article className="fit-col fit-no cp-reveal">
          <header>
            <span className="mono">NOT A FIT / 这几种先不接</span>
            <h3>这些活儿，别互相为难。</h3>
          </header>
          <ul>
            {FIT_NO.map(text => <li key={text}><span>×</span><p>{text}</p></li>)}
          </ul>
          <div className="fit-cta">
            <p>如果需求还不清楚，也可以先聊。<br />我们会告诉你先做哪一件最划算。</p>
            <button type="button" className="cp-primary is-lime" onClick={() => go("contact")}>免费聊一次需求 <span>↗</span></button>
          </div>
        </article>
      </div>
    </section>
  );
}
