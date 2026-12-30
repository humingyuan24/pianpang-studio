"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useStudioScroll } from "./SmoothScrollProvider";

/* ============================================================
   方案单（轻量购物车）— localStorage 持久化，无后端也能汇总意向
   说明：当前为「意向订单」，不发生真实支付；接入微信/支付宝商户号后
   可在 checkout 处替换为真实下单/支付链路。
   ============================================================ */

export type CartItem = {
  id: string;
  name: string;
  meta?: string;
  price: number;
  qty: number;
};

const KEY = "pianpang-cart-v1";
const OPEN_EVENT = "pianpang:cart-open";

function load(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartItem[];
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(it => it && typeof it.id === "string" && Number.isFinite(it.price) && it.price > 0)
      .map(it => ({ ...it, qty: Math.max(1, Math.min(99, Math.round(it.qty) || 1)) }));
  } catch {
    return [];
  }
}

let items: CartItem[] = [];
if (typeof window !== "undefined") items = load();
const listeners = new Set<() => void>();

function persist() {
  try { window.localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* 隐私模式等场景忽略 */ }
}
function emit() {
  persist();
  listeners.forEach(fn => fn());
}

export const cartStore = {
  subscribe(fn: () => void) {
    listeners.add(fn);
    const onStorage = (e: StorageEvent) => { if (e.key === KEY) { items = load(); fn(); } };
    window.addEventListener("storage", onStorage);
    return () => { listeners.delete(fn); window.removeEventListener("storage", onStorage); };
  },
  getSnapshot() { return items; },
  add(item: Omit<CartItem, "qty"> & { qty?: number }) {
    const qty = item.qty ?? 1;
    const found = items.find(it => it.id === item.id);
    items = found
      ? items.map(it => it.id === item.id ? { ...it, qty: Math.min(99, it.qty + qty) } : it)
      : [...items, { id: item.id, name: item.name, meta: item.meta, price: item.price, qty }];
    emit();
  },
  setQty(id: string, qty: number) {
    items = qty <= 0
      ? items.filter(it => it.id !== id)
      : items.map(it => it.id === id ? { ...it, qty: Math.min(99, qty) } : it);
    emit();
  },
  remove(id: string) {
    items = items.filter(it => it.id !== id);
    emit();
  },
  clear() {
    items = [];
    emit();
  },
};

const EMPTY_ITEMS: CartItem[] = [];
export const useCart = () => useSyncExternalStore(cartStore.subscribe, cartStore.getSnapshot, () => EMPTY_ITEMS);

/* ---------- 优惠券 / 口令（满减，规则可在此直接调整） ---------- */
export type Coupon = { code: string; label: string; min: number; off: number };
export const COUPONS: Coupon[] = [
  { code: "XINKE30", label: "新客满 300 减 30", min: 300, off: 30 },
  { code: "SHIZAI60", label: "实在满 500 减 60", min: 500, off: 60 },
];
const COUPON_KEY = "pianpang-coupon-v1";
let couponCode = typeof window !== "undefined" ? (() => { try { return window.localStorage.getItem(COUPON_KEY) || ""; } catch { return ""; } })() : "";
const couponListeners = new Set<() => void>();
function emitCoupon() {
  try { window.localStorage.setItem(COUPON_KEY, couponCode); } catch { /* ignore */ }
  couponListeners.forEach(fn => fn());
}
export const couponStore = {
  subscribe(fn: () => void) { couponListeners.add(fn); return () => { couponListeners.delete(fn); }; },
  getSnapshot() { return couponCode; },
  set(code: string) { couponCode = code.trim().toUpperCase(); emitCoupon(); },
  clear() { couponCode = ""; emitCoupon(); },
};
export const useCoupon = () => useSyncExternalStore(couponStore.subscribe, couponStore.getSnapshot, () => "");

export function couponDiscount(code: string, subtotal: number): { amount: number; coupon?: Coupon; reason?: string } {
  const c = COUPONS.find(x => x.code === code.trim().toUpperCase());
  if (!code) return { amount: 0 };
  if (!c) return { amount: 0, reason: "口令不存在，检查拼写后再试。" };
  if (subtotal < c.min) return { amount: 0, coupon: c, reason: `还差 ¥${c.min - subtotal} 可用「${c.label}」。` };
  return { amount: Math.min(c.off, subtotal), coupon: c };
}

/* ---------- 意向单记录 / 预约记录（本地客户工作台） ---------- */
export type OrderRecord = {
  id: string;
  createdAt: number;
  items: CartItem[];
  subtotal: number;
  discount: number;
  total: number;
  coupon?: string;
  brief: string;
  contactedAt?: number;
};

export type BookingRecord = {
  id: string;
  createdAt: number;
  label: string;
};

const ORDER_KEY = "pianpang-orders-v1";
const BOOKING_KEY = "pianpang-bookings-v1";

function loadJSON<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) as T : fallback;
  } catch {
    return fallback;
  }
}

let orders: OrderRecord[] = loadJSON<OrderRecord[]>(ORDER_KEY, []);
let bookings: BookingRecord[] = loadJSON<BookingRecord[]>(BOOKING_KEY, []);
const orderListeners = new Set<() => void>();
const bookingListeners = new Set<() => void>();

function emitOrders() {
  try { window.localStorage.setItem(ORDER_KEY, JSON.stringify(orders)); } catch { /* ignore */ }
  orderListeners.forEach(fn => fn());
}
function emitBookings() {
  try { window.localStorage.setItem(BOOKING_KEY, JSON.stringify(bookings)); } catch { /* ignore */ }
  bookingListeners.forEach(fn => fn());
}

export const orderStore = {
  subscribe(fn: () => void) { orderListeners.add(fn); return () => { orderListeners.delete(fn); }; },
  getSnapshot() { return orders; },
  add(order: OrderRecord) { orders = [order, ...orders].slice(0, 30); emitOrders(); },
  markContacted(id: string) {
    orders = orders.map(o => o.id === id ? { ...o, contactedAt: Date.now() } : o);
    emitOrders();
  },
  remove(id: string) { orders = orders.filter(o => o.id !== id); emitOrders(); },
};

export const bookingStore = {
  subscribe(fn: () => void) { bookingListeners.add(fn); return () => { bookingListeners.delete(fn); }; },
  getSnapshot() { return bookings; },
  add(label: string) {
    const booking: BookingRecord = {
      id: "BK" + Date.now().toString(36).toUpperCase().slice(-6),
      createdAt: Date.now(),
      label,
    };
    bookings = [booking, ...bookings].slice(0, 20);
    emitBookings();
    return booking;
  },
  remove(id: string) { bookings = bookings.filter(b => b.id !== id); emitBookings(); },
};

const EMPTY_ORDERS: OrderRecord[] = [];
const EMPTY_BOOKINGS: BookingRecord[] = [];
export const useOrders = () => useSyncExternalStore(orderStore.subscribe, orderStore.getSnapshot, () => EMPTY_ORDERS);
export const useBookings = () => useSyncExternalStore(bookingStore.subscribe, bookingStore.getSnapshot, () => EMPTY_BOOKINGS);

export function makeOrderId() {
  const d = new Date();
  const date = `${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `PP${date}${rand}`;
}

export const openCart = () => {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(OPEN_EVENT));
};

export const cartCount = (list: CartItem[]) => list.reduce((n, it) => n + it.qty, 0);
export const cartTotal = (list: CartItem[]) => list.reduce((n, it) => n + it.qty * it.price, 0);

/* ---------- 加入方案单按钮 ---------- */
export function AddCartButton({ item, compact = false, label = "加入方案单", addedLabel = "已加入 ✓", className = "" }: {
  item: { id: string; name: string; meta?: string; price: number };
  compact?: boolean;
  label?: string;
  addedLabel?: string;
  className?: string;
}) {
  const [added, setAdded] = useState(false);
  useEffect(() => {
    if (!added) return;
    const t = window.setTimeout(() => setAdded(false), 1600);
    return () => window.clearTimeout(t);
  }, [added]);
  return (
    <button
      type="button"
      className={"cart-add" + (compact ? " cart-add-compact" : "") + (added ? " is-added" : "") + (className ? " " + className : "")}
      onClick={e => {
        e.stopPropagation();
        cartStore.add(item);
        setAdded(true);
      }}
      aria-label={`将 ${item.name} 加入方案单`}
    >
      {added ? addedLabel : label}
    </button>
  );
}

/* ---------- 导航购物车图标 ---------- */
export function CartIcon({ iconOnly = false, className = "" }: { iconOnly?: boolean; className?: string }) {
  const list = useCart();
  const count = cartCount(list);
  return (
    <button
      type="button"
      className={"cart-icon" + (iconOnly ? " cart-icon-only" : "") + (count ? " has-items" : "") + (className ? " " + className : "")}
      onClick={openCart}
      aria-label={`打开方案单，当前 ${count} 项`}
    >
      <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path d="M5 7h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 7Z" />
        <path d="M9 7a3 3 0 0 1 6 0" />
      </svg>
      {!iconOnly && <span>方案单</span>}
      {count > 0 && <i className="cart-badge">{count > 99 ? "99+" : count}</i>}
    </button>
  );
}

/* ---------- 客户进度台入口 ---------- */
export function PortalIcon({ className = "" }: { className?: string }) {
  const orders = useOrders();
  const bookings = useBookings();
  const { go } = useStudioScroll();
  const active = orders.length + bookings.length;
  return (
    <button
      type="button"
      className={"cart-icon portal-icon" + (active ? " has-items" : "") + (className ? " " + className : "")}
      onClick={() => go("portal")}
      aria-label={`我的进度，${orders.length} 个意向单，${bookings.length} 条预约`}
    >
      <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <rect x="4" y="4.5" width="16" height="15" rx="2.5" />
        <path d="M8 9h8M8 13h5M8 16h3" />
      </svg>
      <span>进度</span>
      {active > 0 && <i className="cart-badge">{active > 99 ? "99+" : active}</i>}
    </button>
  );
}

/* ---------- 方案单抽屉 ---------- */
export function CartDrawer() {
  const list = useCart();
  const code = useCoupon();
  const { go } = useStudioScroll();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [couponMsg, setCouponMsg] = useState("");
  const subtotal = cartTotal(list);
  const discountInfo = couponDiscount(code, subtotal);
  const discount = discountInfo.amount;
  const total = Math.max(0, subtotal - discount);
  const count = cartCount(list);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [open]);

  if (!open) return null;

  const orderText = (orderId?: string) => {
    const lines = list.map((it, i) =>
      `${i + 1}. ${it.name}${it.meta ? ` / ${it.meta}` : ""} ×${it.qty} — ¥${(it.price * it.qty).toLocaleString("zh-CN")}`);
    return [
      "【意向订单 · 偏旁广告】",
      orderId ? `意向单号：${orderId}（可在「我的进度」中查看）` : "",
      ...lines,
      `商品小计：¥${subtotal.toLocaleString("zh-CN")}`,
      discount > 0 ? `优惠（${code}）：-¥${discount.toLocaleString("zh-CN")}` : "优惠：无",
      `合计参考：¥${total.toLocaleString("zh-CN")}（起步价，最终以确认范围为准）`,
      "称呼 / 联系方式：",
      "期望交付时间：",
      "补充说明：",
    ].join("\n");
  };

  const copyOrder = async () => {
    try {
      await navigator.clipboard.writeText(orderText());
    } catch {
      const ta = document.createElement("textarea");
      ta.value = orderText();
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch { /* noop */ }
      ta.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  const applyCoupon = (preset?: string) => {
    const value = (preset || couponInput).trim();
    if (!value) return;
    const info = couponDiscount(value, subtotal);
    if (info.coupon && info.amount > 0 && !info.reason) {
      couponStore.set(value);
      setCouponInput("");
      setCouponMsg("");
    } else {
      couponStore.clear();
      setCouponMsg(info.reason || "这个口令暂时不可用。");
    }
  };

  const checkout = () => {
    if (!list.length) return;
    const id = makeOrderId();
    const brief = orderText(id);
    orderStore.add({
      id,
      createdAt: Date.now(),
      items: list.map(it => ({ ...it })),
      subtotal,
      discount,
      total,
      coupon: discount > 0 ? code : undefined,
      brief,
    });
    window.dispatchEvent(new CustomEvent("pianpang:order", { detail: brief }));
    window.dispatchEvent(new CustomEvent("pianpang:order-created", { detail: id }));
    cartStore.clear();
    couponStore.clear();
    setCouponInput(""); setCouponMsg("");
    setOpen(false);
    window.setTimeout(() => go("inquiry"), 120);
  };

  return (
    <div className="cart-overlay" onMouseDown={e => { if (e.target === e.currentTarget) setOpen(false); }}>
      <aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="方案单">
        <div className="cart-head">
          <div>
            <span className="mono">YOUR SHORTLIST</span>
            <h3>我的方案单 <em>{count} 项</em></h3>
          </div>
          <button type="button" className="cart-close" onClick={() => setOpen(false)} aria-label="关闭方案单">×</button>
        </div>

        {list.length === 0 ? (
          <div className="cart-empty">
            <div className="cart-empty-glyph" aria-hidden="true">单</div>
            <p>方案单还是空的。<br />去价目表挑一项，或直接选一个套餐。</p>
            <button type="button" className="cart-primary" onClick={() => { setOpen(false); window.setTimeout(() => go("pricing"), 80); }}>
              去看价目总表 <span>↗</span>
            </button>
          </div>
        ) : (
          <>
            <ul className="cart-list">
              {list.map(it => (
                <li className="cart-item" key={it.id}>
                  <div className="cart-item-main">
                    <strong>{it.name}</strong>
                    {it.meta && <small className="mono">{it.meta}</small>}
                    <span className="cart-item-price mono">¥{it.price.toLocaleString("zh-CN")} 起 / 项</span>
                  </div>
                  <div className="cart-qty" role="group" aria-label={`${it.name} 数量`}>
                    <button type="button" onClick={() => cartStore.setQty(it.id, it.qty - 1)} aria-label="减少数量">−</button>
                    <b>{it.qty}</b>
                    <button type="button" onClick={() => cartStore.setQty(it.id, it.qty + 1)} aria-label="增加数量">+</button>
                  </div>
                  <div className="cart-item-sum mono">¥{(it.price * it.qty).toLocaleString("zh-CN")}</div>
                  <button type="button" className="cart-remove" onClick={() => cartStore.remove(it.id)} aria-label={`移除 ${it.name}`}>移除</button>
                </li>
              ))}
            </ul>

            <div className="cart-foot">
              <div className="cart-coupon">
                {discount > 0 && discountInfo.coupon ? (
                  <div className="coupon-applied">
                    <span><i>✓</i>{discountInfo.coupon.label}（{code}）</span>
                    <button type="button" onClick={() => { couponStore.clear(); setCouponMsg(""); }}>移除</button>
                  </div>
                ) : (
                  <>
                    <div className="coupon-row">
                      <input value={couponInput} onChange={e => setCouponInput(e.target.value)}
                        placeholder="输入优惠口令，如 XINKE30" aria-label="优惠口令"
                        onKeyDown={e => { if (e.key === "Enter") applyCoupon(); }} />
                      <button type="button" onClick={() => applyCoupon()}>使用</button>
                    </div>
                    <div className="coupon-chips">
                      {COUPONS.map(c => <button type="button" key={c.code} onClick={() => applyCoupon(c.code)}>{c.label}</button>)}
                    </div>
                    {(couponMsg || (code && discountInfo.reason)) && (
                      <p className="coupon-msg">{couponMsg || discountInfo.reason}</p>
                    )}
                  </>
                )}
              </div>
              <div className="cart-sum-row"><span className="mono">小计</span><b>¥{subtotal.toLocaleString("zh-CN")}</b></div>
              {discount > 0 && <div className="cart-sum-row is-discount"><span className="mono">优惠（{code}）</span><b>-¥{discount.toLocaleString("zh-CN")}</b></div>}
              <div className="cart-total">
                <span className="mono">合计参考 / ESTIMATE</span>
                <strong>¥{total.toLocaleString("zh-CN")}<small> 起</small></strong>
              </div>
              <p className="cart-note">
                创意服务按需求范围最终报价；提交意向单不产生扣款，主理人会在沟通后确认价格、工期与修改轮次。
                支持合同、发票与分阶段付款。
              </p>
              <button type="button" className="cart-primary cart-checkout" onClick={checkout}>
                生成意向单并填写联系方式 <span>↗</span>
              </button>
              <button type="button" className="cart-copy" onClick={copyOrder}>{copied ? "订单已复制 ✓" : "复制订单明细"}</button>
              <button type="button" className="cart-clear" onClick={() => cartStore.clear()}>清空方案单</button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
