"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useStudioScroll } from "./SmoothScrollProvider";
import {
  COUPONS,
  bookingStore,
  couponStore,
  orderStore,
  useBookings,
  useCoupon,
  useOrders,
  type OrderRecord,
} from "./Shop";
import { openAuthModal, useAuth } from "@/lib/authStore";
import { usePersonalKyc } from "@/lib/kycStore";
import { MemberProfilePanel } from "./AuthSystem";
import { KycPortalPanel } from "./KycSystem";

/* ============================================================
   客户进度台 — 手机号会员档案 + 个人实名认证 + 本地保存意向单、预约与权益。
   ============================================================ */

type Tab = "account" | "kyc" | "orders" | "bookings" | "coupons";

const STEPS = [
  { title: "意向单生成", desc: "服务、数量、优惠与合计已留痕" },
  { title: "需求确认", desc: "发送咨询后，主理人核对范围与工期" },
  { title: "报价 / 合同", desc: "确认最终价格、轮次、交付与付款节点" },
  { title: "首付排期", desc: "按合同节点付款并锁定制作档期" },
  { title: "设计制作", desc: "按约定轮次提交初稿、修改与验收" },
  { title: "交付归档", desc: "交付源文件、字体素材说明与发票" },
];

const fmtDateTime = (ts: number) => {
  const d = new Date(ts);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch { /* noop */ }
    ta.remove();
    return true;
  }
}

function StatusPill({ order }: { order: OrderRecord }) {
  return (
    <span className={"pc-pill " + (order.contactedAt ? "is-waiting" : "is-draft")}>
      <i />
      {order.contactedAt ? "已联系 · 待主理人确认" : "待发送咨询"}
    </span>
  );
}

function OrderDetail({ order }: { order: OrderRecord }) {
  const { go } = useStudioScroll();
  const [copied, setCopied] = useState(false);

  const refill = () => {
    window.dispatchEvent(new CustomEvent("pianpang:order", { detail: order.brief }));
    window.setTimeout(() => go("inquiry"), 100);
  };

  const copy = async () => {
    await copyText(order.brief);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <article className="pc-order">
      <header className="pc-order-head">
        <div>
          <span className="mono">ORDER / {order.id}</span>
          <h3>意向单详情</h3>
          <p>生成于 {fmtDateTime(order.createdAt)}</p>
        </div>
        <StatusPill order={order} />
      </header>

      <ol className="pc-steps">
        {STEPS.map((step, i) => {
          const done = i === 0 || (i === 1 && !!order.contactedAt);
          const current = i === (order.contactedAt ? 2 : 1);
          return (
            <li key={step.title} className={(done ? "is-done" : "") + (current ? " is-current" : "")}>
              <span className="pc-step-dot">{done ? "✓" : String(i + 1).padStart(2, "0")}</span>
              <div>
                <strong>{step.title}</strong>
                <small>{step.desc}</small>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="pc-items">
        {order.items.map((it, i) => (
          <div className="pc-item" key={it.id + i}>
            <div className="pc-item-main">
              <strong>{it.name}</strong>
              {it.meta && <small>{it.meta}</small>}
            </div>
            <span className="pc-item-qty mono">×{it.qty}</span>
            <b className="mono">¥{(it.price * it.qty).toLocaleString("zh-CN")}</b>
          </div>
        ))}
      </div>

      <div className="pc-total">
        <div><span>商品小计</span><b>¥{order.subtotal.toLocaleString("zh-CN")}</b></div>
        {order.discount > 0 && (
          <div className="is-discount"><span>优惠{order.coupon ? `（${order.coupon}）` : ""}</span><b>-¥{order.discount.toLocaleString("zh-CN")}</b></div>
        )}
        <div className="pc-grand"><span>合计参考</span><strong>¥{order.total.toLocaleString("zh-CN")}<small> 起</small></strong></div>
      </div>

      <div className="pc-actions">
        <button type="button" className="pc-primary" onClick={refill}>重新填入咨询单 <span>↗</span></button>
        <button type="button" className="pc-ghost" onClick={copy}>{copied ? "已复制 ✓" : "复制订单文本"}</button>
        {!order.contactedAt && (
          <button type="button" className="pc-text-btn" onClick={() => orderStore.markContacted(order.id)}>
            我已通过邮件 / 微信发送，标记为已联系
          </button>
        )}
        {order.contactedAt && (
          <button type="button" className="pc-text-btn danger" onClick={() => orderStore.remove(order.id)}>
            删除这条本地记录
          </button>
        )}
      </div>

      <div className="pc-docs">
        <span className="mono">DELIVERABLES / 常规交付保障</span>
        <div>
          <b>可编辑源文件</b>
          <b>字体素材说明</b>
          <b>合同 / 发票</b>
          <b>分阶段验收</b>
        </div>
      </div>
      <p className="pc-local-note">
        进度只保存在当前浏览器，不会自动同步到服务器；「已联系」是你手动标记的状态，正式排期以邮件或微信确认的合同为准。
      </p>
    </article>
  );
}

function EmptyState({ tab }: { tab: Tab }) {
  const { go } = useStudioScroll();
  if (tab === "bookings") {
    return (
      <div className="pc-empty">
        <span className="pc-empty-glyph">约</span>
        <h3>还没有预约记录</h3>
        <p>选个方便的时间，预约内容会自动带进咨询表单，也会留存在这里。</p>
        <button type="button" className="pc-primary" onClick={() => go("booking")}>去选时间 <span>↗</span></button>
      </div>
    );
  }
  if (tab === "coupons") return null;
  return (
    <div className="pc-empty">
      <span className="pc-empty-glyph">单</span>
      <h3>方案单还没有生成意向单</h3>
      <p>先算价、挑套餐或把服务加入方案单；提交后会在这里生成可复制、可追踪的本地意向记录。</p>
      <div className="pc-empty-actions">
        <button type="button" className="pc-primary" onClick={() => go("estimator")}>先算个价 <span>↗</span></button>
        <button type="button" className="pc-ghost" onClick={() => go("packages")}>看套餐</button>
      </div>
    </div>
  );
}

export function OrderConsole() {
  const session = useAuth();
  const kyc = usePersonalKyc(session?.user.phone);
  const orders = useOrders();
  const bookings = useBookings();
  const activeCoupon = useCoupon();
  const [tab, setTab] = useState<Tab>("account");
  const [selectedId, setSelectedId] = useState<string | null>(orders[0]?.id || null);
  const rootRef = useRef<HTMLElement>(null);

  const selected = useMemo(
    () => orders.find(o => o.id === selectedId) || orders[0] || null,
    [orders, selectedId],
  );

  useEffect(() => {
    if (!selectedId && orders[0]) setSelectedId(orders[0].id);
    if (selectedId && !orders.some(o => o.id === selectedId)) setSelectedId(orders[0]?.id || null);
  }, [orders, selectedId]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const nodes = el.querySelectorAll<HTMLElement>(".pc-reveal");
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add("is-in"); io.unobserve(entry.target); } });
    }, { threshold: 0.12 });
    nodes.forEach(n => io.observe(n));
    return () => io.disconnect();
  }, []);

  const tabs: { id: Tab; label: string; count?: number; badge?: string }[] = [
    { id: "account", label: "账号档案" },
    { id: "kyc", label: "实名认证", badge: kyc ? "✓" : "未" },
    { id: "orders", label: "意向单", count: orders.length },
    { id: "bookings", label: "预约", count: bookings.length },
    { id: "coupons", label: "权益" },
  ];

  return (
    <section id="portal" ref={rootRef} className="portal ink page-pad" aria-labelledby="portal-title">
      <div className="portal-head pc-reveal">
        <div>
          <div className="section-tag mono"><i />CLIENT CONSOLE <span>/ 会员账号与进度</span></div>
          <h2 id="portal-title">一方印籍，<br />管理需求与进度。</h2>
        </div>
        <p>
          支持手机号验证码一键登录与自动注册；您的会员印籍、意向方案单、预约档期与优惠权益均在此统一归档管理。
        </p>
      </div>

      <div className="pc-window pc-reveal">
        <div className="pc-titlebar">
          <div className="pc-dots"><i /><i /><i /></div>
          <span className="mono">pianpang.studio / member-console</span>
          {session ? (
            <span className="pc-local mono is-signed-in">{session.user.sealGlyph} · {session.user.maskedPhone}</span>
          ) : (
            <button type="button" className="pc-local-login mono" onClick={() => openAuthModal("进度台登录")}>
              手机号登录 / 注册 ↗
            </button>
          )}
        </div>

        <div className="pc-shell">
          <aside className="pc-tabs">
            {tabs.map(t => (
              <button key={t.id} type="button" className={tab === t.id ? "is-active" : ""} onClick={() => setTab(t.id)}>
                <span>{t.label}</span>
                {typeof t.count === "number" && <i>{t.count}</i>}
                {t.badge && <i className={t.badge === "✓" ? "is-kyc-ok" : ""}>{t.badge}</i>}
              </button>
            ))}
            <div className="pc-side-note">
              <b>几百块也有头有尾</b>
              <p>小单同样保留明细、优惠、源文件与沟通记录。</p>
            </div>
          </aside>

          <div className="pc-content">
            {tab === "account" && <MemberProfilePanel />}
            {tab === "kyc" && <KycPortalPanel />}

            {tab === "orders" && (
              <>
                {orders.length > 1 && (
                  <div className="pc-order-switch">
                    {orders.map(o => (
                      <button key={o.id} type="button" className={selected?.id === o.id ? "is-on" : ""} onClick={() => setSelectedId(o.id)}>
                        {o.id}<small>¥{o.total.toLocaleString("zh-CN")}</small>
                      </button>
                    ))}
                  </div>
                )}
                {selected ? <OrderDetail order={selected} /> : <EmptyState tab="orders" />}
              </>
            )}

            {tab === "bookings" && (
              bookings.length ? (
                <div className="pc-booking-list">
                  {bookings.map(b => (
                    <article className="pc-booking" key={b.id}>
                      <span className="pc-booking-glyph">时</span>
                      <div>
                        <h3>{b.label}</h3>
                        <p>预约编号 {b.id} · 记录于 {fmtDateTime(b.createdAt)}</p>
                      </div>
                      <button type="button" onClick={() => bookingStore.remove(b.id)} aria-label="删除预约记录">移除</button>
                    </article>
                  ))}
                  <p className="pc-local-note">时段为演示排期，提交咨询并收到主理人确认后才形成真实预约。</p>
                </div>
              ) : <EmptyState tab="bookings" />
            )}

            {tab === "coupons" && (
              <div className="pc-coupons">
                <div className="pc-coupon-grid">
                  {COUPONS.map(c => {
                    const active = activeCoupon === c.code;
                    return (
                      <article className={"pc-coupon" + (active ? " is-active" : "")} key={c.code}>
                        <div className="pc-coupon-value"><small>¥</small><strong>{c.off}</strong><span>满{c.min}可用</span></div>
                        <div className="pc-coupon-info">
                          <h3>{c.label}</h3>
                          <code>{c.code}</code>
                          <p>{active ? "当前方案单已应用。" : "在方案单优惠口令处输入，或加购到门槛后自动可用。"}</p>
                        </div>
                        <button type="button" onClick={async () => { await copyText(c.code); couponStore.set(c.code); }}>
                          {active ? "已激活 ✓" : "复制并激活"}
                        </button>
                      </article>
                    );
                  })}
                </div>
                <CouponHint />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function CouponHint() {
  const { go } = useStudioScroll();
  return (
    <div className="pc-coupon-hint">
      <div>
        <span className="mono">READY TO SAVE</span>
        <h3>先凑个起步方案，优惠会自动算进意向单。</h3>
      </div>
      <button type="button" className="pc-primary" onClick={() => go("estimator")}>去智能报价 <span>↗</span></button>
    </div>
  );
}
