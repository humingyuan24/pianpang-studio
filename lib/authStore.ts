"use client";

import { useSyncExternalStore } from "react";

/* ============================================================
   偏旁广告 · 手机号验证码登录 & 一键自动注册引擎
   - 支持双模式：
     1) 云端真实短信网关模式：配置 NEXT_PUBLIC_AUTH_API_BASE 后直连
        POST /auth/sms/send 与 POST /auth/sms/verify（支持阿里云/腾讯云/Supabase）
     2) 静态站点高定演示通道（GitHub Pages 开箱即用）：
        使用 Web Crypto API 生成真随机 6 位验证码（5 分钟有效、60 秒防刷冷却、
        最多 5 次试错保护），通过站内模拟短信横幅下发并支持一键填入。
   - 未注册手机号验证通过自动建档注册，老用户直接登录，全站同步持久化。
   ============================================================ */

export type SealGlyph = "偏" | "印" | "墨" | "器" | "光" | "契";
export const SEAL_GLYPHS: SealGlyph[] = ["偏", "印", "墨", "器", "光", "契"];

export interface UserAccount {
  uid: string;
  phone: string;
  maskedPhone: string;
  nickname: string;
  company: string;
  sealGlyph: SealGlyph;
  tier: string;
  createdAt: number;
  lastLoginAt: number;
  loginCount: number;
}

export interface AuthSession {
  user: UserAccount;
  token: string;
  mode: "cloud" | "demo";
  signedInAt: number;
}

export interface PendingSmsBanner {
  id: number;
  phone: string;
  maskedPhone: string;
  code: string;
  expiresAt: number;
  isExistingUser: boolean;
}

const SESSION_KEY = "pianpang-auth-session-v1";
const USERS_KEY = "pianpang-auth-users-v1";
const OPEN_EVENT = "pianpang:auth-open";
const API_BASE = (process.env.NEXT_PUBLIC_AUTH_API_BASE || "").replace(/\/+$/, "");

type OtpTicket = {
  phone: string;
  code: string;
  expiresAt: number;
  sentAt: number;
  attempts: number;
};

let session: AuthSession | null = null;
let smsBanner: PendingSmsBanner | null = null;
const otpTickets = new Map<string, OtpTicket>();
const sessionListeners = new Set<() => void>();
const smsListeners = new Set<() => void>();

export function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.startsWith("86") && digits.length === 13) return digits.slice(2);
  return digits.slice(0, 11);
}

export function isValidCnPhone(phone: string): boolean {
  return /^1[3-9]\d{9}$/.test(normalizePhone(phone));
}

export function maskPhone(phone: string): string {
  const clean = normalizePhone(phone);
  if (clean.length !== 11) return clean;
  return `${clean.slice(0, 3)}****${clean.slice(7)}`;
}

export function formatPhoneInput(raw: string): string {
  const d = normalizePhone(raw);
  if (d.length <= 3) return d;
  if (d.length <= 7) return `${d.slice(0, 3)} ${d.slice(3)}`;
  return `${d.slice(0, 3)} ${d.slice(3, 7)} ${d.slice(7)}`;
}

function generateOtpCode(): string {
  if (typeof window !== "undefined" && window.crypto?.getRandomValues) {
    const arr = new Uint32Array(1);
    window.crypto.getRandomValues(arr);
    return String(arr[0] % 1_000_000).padStart(6, "0");
  }
  return String(Math.floor(100000 + Math.random() * 900000));
}

function generateUid(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  if (typeof window !== "undefined" && window.crypto?.getRandomValues) {
    const buf = new Uint8Array(4);
    window.crypto.getRandomValues(buf);
    for (const b of buf) suffix += chars[b % chars.length];
  } else {
    for (let i = 0; i < 4; i++) suffix += chars[Math.floor(Math.random() * chars.length)];
  }
  return `PP-MMXXVI-${suffix}`;
}

function loadUsers(): Record<string, UserAccount> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(USERS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, UserAccount>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function saveUsers(map: Record<string, UserAccount>) {
  try {
    window.localStorage.setItem(USERS_KEY, JSON.stringify(map));
  } catch {
    /* ignore quota/private mode */
  }
}

function loadSession(): AuthSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    if (!parsed?.user?.phone || !parsed?.user?.uid) return null;
    return parsed;
  } catch {
    return null;
  }
}

function persistSession(next: AuthSession | null) {
  session = next;
  try {
    if (next) window.localStorage.setItem(SESSION_KEY, JSON.stringify(next));
    else window.localStorage.removeItem(SESSION_KEY);
  } catch {
    /* ignore */
  }
  sessionListeners.forEach(fn => fn());
}

function emitSms(next: PendingSmsBanner | null) {
  smsBanner = next;
  smsListeners.forEach(fn => fn());
}

if (typeof window !== "undefined") {
  session = loadSession();
}

export const authStore = {
  isCloudMode(): boolean {
    return Boolean(API_BASE);
  },

  subscribe(fn: () => void) {
    sessionListeners.add(fn);
    const onStorage = (e: StorageEvent) => {
      if (e.key === SESSION_KEY) {
        session = loadSession();
        fn();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      sessionListeners.delete(fn);
      window.removeEventListener("storage", onStorage);
    };
  },

  getSnapshot(): AuthSession | null {
    return session;
  },

  subscribeSms(fn: () => void) {
    smsListeners.add(fn);
    return () => {
      smsListeners.delete(fn);
    };
  },

  getSmsSnapshot(): PendingSmsBanner | null {
    return smsBanner;
  },

  dismissSms() {
    emitSms(null);
  },

  getCooldownSeconds(rawPhone: string): number {
    const phone = normalizePhone(rawPhone);
    const ticket = otpTickets.get(phone);
    if (!ticket) return 0;
    const elapsed = Math.floor((Date.now() - ticket.sentAt) / 1000);
    return Math.max(0, 60 - elapsed);
  },

  async sendCode(rawPhone: string): Promise<{ ok: boolean; error?: string; cooldown: number; demoCode?: string; isExisting?: boolean }> {
    const phone = normalizePhone(rawPhone);
    if (!isValidCnPhone(phone)) {
      return { ok: false, error: "请输入有效的 11 位中国大陆手机号", cooldown: 0 };
    }

    const left = this.getCooldownSeconds(phone);
    if (left > 0) {
      return { ok: false, error: `发送过于频繁，请 ${left} 秒后再试`, cooldown: left };
    }

    if (API_BASE) {
      try {
        const res = await fetch(`${API_BASE}/auth/sms/send`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ phone }),
        });
        const data = (await res.json().catch(() => ({}))) as { message?: string; cooldown?: number; isExisting?: boolean };
        if (!res.ok) {
          return { ok: false, error: data.message || "短信网关发送失败，请稍后重试", cooldown: data.cooldown || 0 };
        }
        otpTickets.set(phone, { phone, code: "", sentAt: Date.now(), expiresAt: Date.now() + 300_000, attempts: 0 });
        return { ok: true, cooldown: data.cooldown || 60, isExisting: data.isExisting };
      } catch {
        return { ok: false, error: "无法连接短信验证服务，请检查网络", cooldown: 0 };
      }
    }

    // Built-in static demo SMS gateway
    const code = generateOtpCode();
    const now = Date.now();
    const users = loadUsers();
    const isExisting = Boolean(users[phone]);
    otpTickets.set(phone, {
      phone,
      code,
      sentAt: now,
      expiresAt: now + 5 * 60 * 1000,
      attempts: 0,
    });

    emitSms({
      id: now,
      phone,
      maskedPhone: maskPhone(phone),
      code,
      expiresAt: now + 5 * 60 * 1000,
      isExistingUser: isExisting,
    });

    return { ok: true, cooldown: 60, demoCode: code, isExisting };
  },

  async verifyAndSignIn(
    rawPhone: string,
    rawCode: string,
  ): Promise<{ ok: boolean; error?: string; user?: UserAccount; isNewRegistration?: boolean }> {
    const phone = normalizePhone(rawPhone);
    const code = rawCode.replace(/\D/g, "").slice(0, 6);

    if (!isValidCnPhone(phone)) {
      return { ok: false, error: "请输入有效的 11 位中国大陆手机号" };
    }
    if (code.length !== 6) {
      return { ok: false, error: "请输入完整的 6 位短信验证码" };
    }

    if (API_BASE) {
      try {
        const res = await fetch(`${API_BASE}/auth/sms/verify`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ phone, code }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          message?: string;
          token?: string;
          user?: UserAccount;
          isNewRegistration?: boolean;
        };
        if (!res.ok || !data.user || !data.token) {
          return { ok: false, error: data.message || "验证码错误或已过期" };
        }
        persistSession({
          user: data.user,
          token: data.token,
          mode: "cloud",
          signedInAt: Date.now(),
        });
        otpTickets.delete(phone);
        return { ok: true, user: data.user, isNewRegistration: Boolean(data.isNewRegistration) };
      } catch {
        return { ok: false, error: "验证服务连接异常，请稍后重试" };
      }
    }

    // Demo OTP validation
    const ticket = otpTickets.get(phone);
    if (!ticket) {
      return { ok: false, error: "请先获取短信验证码" };
    }
    if (Date.now() > ticket.expiresAt) {
      otpTickets.delete(phone);
      return { ok: false, error: "验证码已过期，请重新获取" };
    }
    if (ticket.attempts >= 5) {
      otpTickets.delete(phone);
      return { ok: false, error: "验证失败次数过多，请重新获取验证码" };
    }
    if (ticket.code !== code) {
      ticket.attempts += 1;
      return { ok: false, error: `验证码不正确（还可尝试 ${5 - ticket.attempts} 次）` };
    }

    // One-click auto-register OR login existing account
    const now = Date.now();
    const users = loadUsers();
    const existing = users[phone];
    let isNewRegistration = false;
    let account: UserAccount;

    if (existing) {
      account = {
        ...existing,
        lastLoginAt: now,
        loginCount: (existing.loginCount || 1) + 1,
      };
    } else {
      isNewRegistration = true;
      account = {
        uid: generateUid(),
        phone,
        maskedPhone: maskPhone(phone),
        nickname: `偏旁客 · ${phone.slice(-4)}`,
        company: "",
        sealGlyph: "偏",
        tier: "初印会员 · 丝路印记",
        createdAt: now,
        lastLoginAt: now,
        loginCount: 1,
      };
    }

    users[phone] = account;
    saveUsers(users);
    otpTickets.delete(phone);
    emitSms(null);

    persistSession({
      user: account,
      token: `demo_${account.uid}_${now.toString(36)}`,
      mode: "demo",
      signedInAt: now,
    });

    return { ok: true, user: account, isNewRegistration };
  },

  updateProfile(patch: Partial<Pick<UserAccount, "nickname" | "company" | "sealGlyph">>) {
    if (!session) return;
    const nextUser: UserAccount = {
      ...session.user,
      nickname: (patch.nickname ?? session.user.nickname).trim().slice(0, 24) || session.user.nickname,
      company: (patch.company ?? session.user.company).trim().slice(0, 40),
      sealGlyph: patch.sealGlyph ?? session.user.sealGlyph,
    };
    const users = loadUsers();
    users[nextUser.phone] = nextUser;
    saveUsers(users);
    persistSession({ ...session, user: nextUser });
  },

  signOut() {
    persistSession(null);
  },

  deleteAccount() {
    if (!session) return;
    const users = loadUsers();
    delete users[session.user.phone];
    saveUsers(users);
    persistSession(null);
  },
};

export function openAuthModal(reason?: string) {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: reason || "" }));
  }
}

export const AUTH_OPEN_EVENT = OPEN_EVENT;

export function useAuth(): AuthSession | null {
  return useSyncExternalStore(authStore.subscribe, authStore.getSnapshot, () => null);
}

export function useSmsBanner(): PendingSmsBanner | null {
  return useSyncExternalStore(authStore.subscribeSms, authStore.getSmsSnapshot, () => null);
}
