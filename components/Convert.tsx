"use client";
import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { site } from "@/content/site";
import { useStudioScroll } from "./SmoothScrollProvider";
import { bookingStore, cartStore } from "./Shop";

const pad2 = (n: number) => String(n).padStart(2, "0");
const parsePrice = (price: string) => Number(price.match(/[\d,]+/)?.[0].replace(/,/g, "")) || 0;

type Offer = {
  catId: string;
  catTitle: string;
  color: string;
  sub: string;
  name: string;
  desc: string;
  cycle: string;
  price: number;
};

const OFFERS: Offer[] = site.categories.flatMap(cat =>
  cat.subcategories.flatMap(sub =>
    sub.products.map(p => ({
      catId: cat.id, catTitle: cat.title, color: cat.color, sub: sub.name,
      name: p.name, desc: p.desc, cycle: p.cycle, price: parsePrice(p.price),
    })),
  ),
).filter(o => o.price > 0);

/* ============================================================
   智能报价器 — 选服务 / 数量 / 可选加急与加轮，实时估算并加入方案单
   ============================================================ */
export function Estimator() {
  const { go } = useStudioScroll();
  const [catId, setCatId] = useState("artwork");
  const [offerName, setOfferName] = useState("活动海报");
  const [qty, setQty] = useState(1);
  const [rush, setRush] = useState(false);
  const [extraRound, setExtraRound] = useState(false);
  const [printLiaison, setPrintLiaison] = useState(false);
  const [added, setAdded] = useState(false);

  const catOffers = useMemo(() => OFFERS.filter(o => o.catId === catId), [catId]);
  const offer = useMemo(
    () => catOffers.find(o => o.name === offerName) || catOffers[0] || OFFERS[0],
    [catOffers, offerName],
  );

  const rushFee = rush ? Math.round(offer.price * 0.3) : 0;
  const roundFee = extraRound ? 80 : 0;
  const printFee = printLiaison ? 120 : 0;
  const unit = offer.price + rushFee + roundFee + printFee;
  const total = unit * qty;

  useEffect(() => {
    if (!added) return;
    const t = window.setTimeout(() => setAdded(false), 1600);
    return () => window.clearTimeout(t);
  }, [added]);

  const onCat = (id: string) => {
    setCatId(id);
    const first = OFFERS.find(o => o.catId === id);
    setOfferName(first?.name || "");
  };

  const addToCart = () => {
    const extras = [rush ? "加急" : "", extraRound ? "加一轮修改" : "", printLiaison ? "印刷对接" : ""].filter(Boolean).join("、");
    cartStore.add({
      id: `est-${offer.catId}-${offer.name}-${rush}-${extraRound}-${printLiaison}`,
      name: offer.name,
      meta: `${offer.catTitle} / ${offer.sub}${extras ? " / " + extras : ""}（含可选项单价）`,
      price: unit,
      qty,
    });
    setAdded(true);
  };

  const ask = () => {
    window.dispatchEvent(new CustomEvent("pianpang:prescribe", { detail: offer.catTitle }));
    go("contact");
  };

  return <section id="estimator" className="estimator paper page-pad" aria-labelledby="estimator-title">
    <div className="est-head">
      <div className="section-tag mono"><i />INSTANT ESTIMATE <span>/ 智能报价器</span></div>
      <div className="est-title-row">
        <h2 id="estimator-title">预算几百块，<br />先算个明白账。</h2>
        <p>选服务、数量和可选项，立刻看到起步估算。觉得合适，直接加入方案单生成意向订单；最终价格以需求确认为准。</p>
      </div>
    </div>

    <div className="est-panel" style={{ "--est": offer.color } as CSSProperties}>
      <div className="est-controls">
        <label className="est-field">
          <span className="mono">01 / 服务大类</span>
          <select value={catId} onChange={e => onCat(e.target.value)} aria-label="选择服务大类">
            {site.categories.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
        </label>
        <label className="est-field">
          <span className="mono">02 / 具体项目</span>
          <select value={offer.name} onChange={e => setOfferName(e.target.value)} aria-label="选择具体项目">
            {catOffers.map(o => <option key={o.name} value={o.name}>{o.name} — ¥{o.price} 起</option>)}
          </select>
        </label>
        <div className="est-field">
          <span className="mono">03 / 数量</span>
          <div className="est-qty">
            <button type="button" onClick={() => setQty(q => Math.max(1, q - 1))} aria-label="减少数量">−</button>
            <b>{qty}</b>
            <button type="button" onClick={() => setQty(q => Math.min(99, q + 1))} aria-label="增加数量">+</button>
          </div>
        </div>
        <fieldset className="est-addons">
          <legend className="mono">04 / 可选项</legend>
          <label className={"est-check" + (rush ? " is-on" : "")}>
            <input type="checkbox" checked={rush} onChange={e => setRush(e.target.checked)} />
            <span><strong>加急交付</strong><small>约 +30% · 压缩排期</small></span>
            <em className="mono">+¥{rushFee}</em>
          </label>
          <label className={"est-check" + (extraRound ? " is-on" : "")}>
            <input type="checkbox" checked={extraRound} onChange={e => setExtraRound(e.target.checked)} />
            <span><strong>多加一轮修改</strong><small>在约定轮次外追加</small></span>
            <em className="mono">+¥80</em>
          </label>
          <label className={"est-check" + (printLiaison ? " is-on" : "")}>
            <input type="checkbox" checked={printLiaison} onChange={e => setPrintLiaison(e.target.checked)} />
            <span><strong>印刷 / 制作对接</strong><small>对接供应商与打样</small></span>
            <em className="mono">+¥120</em>
          </label>
        </fieldset>
      </div>

      <aside className="est-result">
        <span className="mono">ESTIMATE / 起步估算</span>
        <div className="est-total"><small>¥</small><strong>{total.toLocaleString("zh-CN")}</strong><em>起</em></div>
        <ul className="est-breakdown">
          <li><span>{offer.name} × {qty}</span><b>¥{(offer.price * qty).toLocaleString("zh-CN")}</b></li>
          {rushFee > 0 && <li><span>加急费用</span><b>¥{(rushFee * qty).toLocaleString("zh-CN")}</b></li>}
          {extraRound && <li><span>追加修改轮 ×{qty}</span><b>¥{(80 * qty).toLocaleString("zh-CN")}</b></li>}
          {printLiaison && <li><span>印刷对接 ×{qty}</span><b>¥{(120 * qty).toLocaleString("zh-CN")}</b></li>}
        </ul>
        <p className="est-cycle mono">参考周期：{offer.cycle} · {offer.desc}</p>
        <button type="button" className={"est-add" + (added ? " is-added" : "")} onClick={addToCart}>
          {added ? "已加入方案单 ✓" : "加入方案单"}
        </button>
        <button type="button" className="est-ask" onClick={ask}>就按这个聊聊 <span>↗</span></button>
        <p className="est-note">估算基于公开起步价与可选项，不含印刷、投放、场地等第三方费用。</p>
      </aside>
    </div>
  </section>;
}

/* ============================================================
   套餐能力对比矩阵
   ============================================================ */
const MATRIX: { label: string; values: [string, string, string] }[] = [
  { label: "适合阶段", values: ["单点补位 / 预算有限", "从 0 到 1 或品牌焕新", "持续增长 / 长期内容"] },
  { label: "起步价", values: ["¥229 起", "¥369 起", "¥999/月 起"] },
  { label: "核心交付", values: ["1 项明确成品", "策略 + 识别 + 物料 + 短片", "每月选题、内容与复盘"] },
  { label: "修改轮次", values: ["2 轮", "3 轮内", "按月持续迭代"] },
  { label: "参考周期", values: ["3–14 天", "4–8 周", "12 个月起"] },
  { label: "可编辑源文件", values: ["✓", "✓", "✓"] },
  { label: "品牌使用规范", values: ["—", "✓", "✓"] },
  { label: "影像 / 短片", values: ["可单点加购", "含 1 条 15 秒短片", "按月规划产出"] },
  { label: "合同与发票", values: ["✓", "✓", "✓"] },
  { label: "付款方式", values: ["意向确认后支付", "分阶段付款", "按月 / 季付款"] },
  { label: "沟通方式", values: ["1 次需求对齐", "主理人直接跟进", "专属沟通群 + 优先排期"] },
];

export function PlanMatrix() {
  const { go } = useStudioScroll();
  const choose = (prefill: string) => {
    window.dispatchEvent(new CustomEvent("pianpang:prescribe", { detail: prefill }));
    go("contact");
  };
  return <section id="matrix" className="matrix paper page-pad" aria-labelledby="matrix-title">
    <div className="mx-head">
      <div className="section-tag mono"><i />COMPARE PLANS <span>/ 套餐对比</span></div>
      <div className="mx-title-row">
        <h2 id="matrix-title">三档合作，<br />差在哪一格。</h2>
        <p>不玩模糊套餐名，把交付、轮次、周期和付款方式摆清楚。小单也有合同与源文件。</p>
      </div>
    </div>
    <div className="mx-scroll">
      <table className="mx-table">
        <thead>
          <tr>
            <th className="mx-corner">对比项</th>
            <th><span className="mono">01</span><strong>单点合作</strong><small>¥229 起</small></th>
            <th className="mx-hot"><span className="mx-badge mono">MOST CHOSEN</span><span className="mono">02</span><strong>标准全案</strong><small>¥369 起</small></th>
            <th><span className="mono">03</span><strong>年度陪跑</strong><small>¥999/月 起</small></th>
          </tr>
        </thead>
        <tbody>
          {MATRIX.map(row => <tr key={row.label}>
            <th scope="row">{row.label}</th>
            {row.values.map((v, i) => <td key={i} className={i === 1 ? "mx-hot" : ""}>{v}</td>)}
          </tr>)}
          <tr className="mx-cta-row">
            <th />
            <td><button type="button" onClick={() => choose("其他")}>选单点 <span>↗</span></button></td>
            <td className="mx-hot"><button type="button" className="is-primary" onClick={() => choose("品牌全案")}>选全案 <span>↗</span></button></td>
            <td><button type="button" onClick={() => choose("文案与内容")}>选陪跑 <span>↗</span></button></td>
          </tr>
        </tbody>
      </table>
    </div>
    <p className="mx-note mono">以上为起步参考与常规口径，具体交付范围、修改轮次与工期以双方确认的需求单 / 合同为准。</p>
  </section>;
}

/* ============================================================
   预约沟通时段 — 选择日期与时间，带入咨询表单（不产生费用）
   ============================================================ */
const SLOTS = ["10:00", "11:00", "14:00", "16:00", "19:00"];
const WEEK = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

export function BookingSlots() {
  const { go } = useStudioScroll();
  const [dates, setDates] = useState<Date[]>([]);
  const [day, setDay] = useState(0);
  const [slot, setSlot] = useState<string | null>(null);

  useEffect(() => {
    const now = new Date();
    const list = Array.from({ length: 14 }, (_, i) => {
      const d = new Date(now);
      d.setDate(now.getDate() + i + 1);
      return d;
    });
    setDates(list);
  }, []);

  const selectedDate = dates[day];
  const dateShort = selectedDate ? `${selectedDate.getMonth() + 1}/${selectedDate.getDate()}` : "";

  const confirm = () => {
    const d = selectedDate;
    if (!d || !slot) return;
    const label = `${d.getMonth() + 1}月${d.getDate()}日 ${WEEK[d.getDay()]} ${slot}`;
    bookingStore.add(label);
    window.dispatchEvent(new CustomEvent("pianpang:booking", {
      detail: `【预约沟通】期望时间：${label}\n沟通方式：线上语音 / 线下到店（可在下方补充）\n我想先聊：`,
    }));
    go("inquiry");
  };

  return <section id="booking" className="booking ink page-pad" aria-labelledby="booking-title">
    <div className="bk-card">
      <div className="bk-copy">
        <div className="section-tag mono"><i />BOOK A CALL <span>/ 预约沟通</span></div>
        <h2 id="booking-title">挑个方便的时间，<br />主理人亲自接。</h2>
        <p>选一个日期和时段，会自动填进咨询表单。提交后以邮件确认时间为准，预约本身不收费。</p>
        <div className="bk-trust">
          <span>30 分钟初步沟通</span><span>不推销套餐</span><span>给一份可执行建议</span>
        </div>
        <div className="bk-flow" aria-label="预约流程">
          <div><b>01</b><span>选好日期和时段，自动填进咨询单</span></div>
          <div><b>02</b><span>补充想做的物料，复制或发邮件</span></div>
          <div><b>03</b><span>主理人邮件 / 微信确认后锁定时间</span></div>
        </div>
      </div>
      <div className="bk-picker">
        <div className="bk-field-head">
          <span>选择日期</span>
          <small className="mono">未来 14 天</small>
        </div>
        <div className="bk-dates" role="group" aria-label="选择日期">
          {dates.length === 0 && Array.from({ length: 14 }).map((_, i) => <span className="bk-date is-skeleton" key={i} />)}
          {dates.map((d, i) => (
            <button type="button" key={i} className={"bk-date" + (i === day ? " is-on" : "")}
              aria-pressed={i === day} onClick={() => setDay(i)}>
              <small>{i === 0 ? "明天" : WEEK[d.getDay()]}</small>
              <b>{d.getMonth() + 1}/{d.getDate()}</b>
            </button>
          ))}
        </div>

        <div className="bk-field-head bk-time-head">
          <span>选择时段</span>
          <small className="mono">{dateShort || "--/--"}</small>
        </div>
        <div className="bk-slots" role="group" aria-label="选择时间">
          {SLOTS.map(s => <button type="button" key={s} className={"bk-slot" + (slot === s ? " is-on" : "")}
            aria-pressed={slot === s} onClick={() => setSlot(s)}>
            <span>{s}</span>
            {slot === s && <i aria-hidden="true">✓</i>}
          </button>)}
        </div>

        <button type="button" className="bk-confirm" disabled={!slot} onClick={confirm}>
          <span>{slot ? `预约 ${dateShort} ${slot} 沟通` : "请选择日期和时间"}</span>
          <b aria-hidden="true">↗</b>
        </button>
        <p className="bk-note">时段为演示排期，正式可用性以主理人邮件 / 微信确认为准。</p>
      </div>
    </div>
  </section>;
}
