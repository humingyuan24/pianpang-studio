"use client";

import { useSyncExternalStore } from "react";
import { authStore } from "./authStore";

/* ============================================================
   偏旁广告 · 个人实名认证引擎（GB 11643-1999 严格校验 + 零明文脱敏存储）
   - 支持双模式：
     1) 云端公安二要素 / 实人认证模式：配置 NEXT_PUBLIC_KYC_API_BASE 后直连
        POST /kyc/personal/verify（兼容阿里云金融级实人认证 / 腾讯云人脸核身）
     2) 静态站点高定演示通道（GitHub Pages 开箱即用）：
        严格校验中文姓名 + 18 位公民身份号码（31 省区码 + 真实公历日期 + 年满 18 周岁
        + ISO 7064:1983 MOD 11-2 加权校验位），绝不存储原始身份证号明文，
        仅保留脱敏信息与摘要凭证。
   ============================================================ */

export interface PersonalKycRecord {
  uid: string;
  phone: string;
  certNo: string;
  maskedName: string;
  maskedId: string;
  region: string;
  idDigest: string;
  status: "verified";
  hasDocPreview: boolean;
  verifiedAt: number;
  mode: "cloud" | "demo";
}

const KYC_KEY = "pianpang-personal-kyc-v1";
const OPEN_EVENT = "pianpang:kyc-open";
const KYC_API_BASE = (process.env.NEXT_PUBLIC_KYC_API_BASE || "").replace(/\/+$/, "");

const PROVINCE_MAP: Record<string, string> = {
  "11": "北京市", "12": "天津市", "13": "河北省", "14": "山西省", "15": "内蒙古自治区",
  "21": "辽宁省", "22": "吉林省", "23": "黑龙江省",
  "31": "上海市", "32": "江苏省", "33": "浙江省", "34": "安徽省", "35": "福建省", "36": "江西省", "37": "山东省",
  "41": "河南省", "42": "湖北省", "43": "湖南省", "44": "广东省", "45": "广西壮族自治区", "46": "海南省",
  "50": "重庆市", "51": "四川省", "52": "贵州省", "53": "云南省", "54": "西藏自治区",
  "61": "陕西省", "62": "甘肃省", "63": "青海省", "64": "宁夏回族自治区", "65": "新疆维吾尔自治区",
};

const ID_WEIGHTS = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
const ID_CHECK_CHARS = ["1", "0", "X", "9", "8", "7", "6", "5", "4", "3", "2"];

export function validateChineseName(raw: string): { ok: boolean; error?: string; clean: string } {
  const clean = raw.trim().replace(/\s+/g, "");
  if (!clean) return { ok: false, error: "请输入真实姓名", clean };
  if (!/^[\u4e00-\u9fa5·•]{2,20}$/.test(clean)) {
    return { ok: false, error: "请输入 2–20 位简体中文真实姓名（支持少数民族间隔号 ·）", clean };
  }
  return { ok: true, clean };
}

export function validateChineseIdCard(raw: string): {
  ok: boolean;
  error?: string;
  clean: string;
  region?: string;
  birthYear?: number;
} {
  const clean = raw.trim().toUpperCase().replace(/\s+/g, "");
  if (!clean) return { ok: false, error: "请输入 18 位二代居民身份证号码", clean };
  if (!/^[1-9]\d{5}(19|20)\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])\d{3}[\dX]$/.test(clean)) {
    return { ok: false, error: "身份证号码格式不正确，请检查 18 位数字及末位 X", clean };
  }

  const prov = PROVINCE_MAP[clean.slice(0, 2)];
  if (!prov) {
    return { ok: false, error: "身份证前两位行政区划代码无效", clean };
  }

  const year = Number(clean.slice(6, 10));
  const month = Number(clean.slice(10, 12));
  const day = Number(clean.slice(12, 14));
  const birth = new Date(year, month - 1, day);
  if (birth.getFullYear() !== year || birth.getMonth() !== month - 1 || birth.getDate() !== day) {
    return { ok: false, error: "身份证出生日期不合法", clean };
  }

  const now = new Date();
  let age = now.getFullYear() - year;
  if (now.getMonth() + 1 < month || (now.getMonth() + 1 === month && now.getDate() < day)) {
    age -= 1;
  }
  if (age < 18) {
    return { ok: false, error: "商业合作实名认证需年满 18 周岁", clean };
  }
  if (age > 110) {
    return { ok: false, error: "请核对身份证出生年份是否正确", clean };
  }

  // ISO 7064:1983 MOD 11-2 checksum
  let sum = 0;
  for (let i = 0; i < 17; i++) {
    sum += Number(clean[i]) * ID_WEIGHTS[i];
  }
  const expected = ID_CHECK_CHARS[sum % 11];
  if (clean[17] !== expected) {
    return { ok: false, error: "身份证末位校验码未通过国标 GB 11643-1999 校验", clean };
  }

  return { ok: true, clean, region: prov, birthYear: year };
}

/** Generate a syntactically valid GB 11643-1999 test ID for static demo testing (never a real person) */
export function buildDemoTestId(): string {
  const prefix = "31010119950618001";
  let sum = 0;
  for (let i = 0; i < 17; i++) sum += Number(prefix[i]) * ID_WEIGHTS[i];
  return prefix + ID_CHECK_CHARS[sum % 11];
}

export function maskChineseName(name: string): string {
  const c = name.trim();
  if (c.length <= 2) return c.slice(0, 1) + "*";
  return c.slice(0, 1) + "*".repeat(c.length - 2) + c.slice(-1);
}

export function maskIdCard(id: string): string {
  const c = id.trim().toUpperCase();
  if (c.length !== 18) return c;
  return `${c.slice(0, 4)}**********${c.slice(14)}`;
}

async function computeDigest(text: string): Promise<string> {
  try {
    if (typeof window !== "undefined" && window.crypto?.subtle) {
      const data = new TextEncoder().encode(`pianpang-kyc:${text}`);
      const hash = await window.crypto.subtle.digest("SHA-256", data);
      return Array.from(new Uint8Array(hash))
        .slice(0, 8)
        .map(b => b.toString(16).padStart(2, "0"))
        .join("")
        .toUpperCase();
    }
  } catch {
    /* fallback below */
  }
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, "0").toUpperCase();
}

function generateCertNo(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  if (typeof window !== "undefined" && window.crypto?.getRandomValues) {
    const buf = new Uint8Array(4);
    window.crypto.getRandomValues(buf);
    for (const b of buf) code += chars[b % chars.length];
  } else {
    for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
  }
  return `PP-KYC-MMXXVI-${code}`;
}

type KycMap = Record<string, PersonalKycRecord>;

function loadMap(): KycMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(KYC_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as KycMap;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function saveMap(map: KycMap) {
  try {
    window.localStorage.setItem(KYC_KEY, JSON.stringify(map));
  } catch {
    /* ignore */
  }
}

let kycMap: KycMap = typeof window !== "undefined" ? loadMap() : {};
const listeners = new Set<() => void>();

function emit() {
  saveMap(kycMap);
  listeners.forEach(fn => fn());
}

export const kycStore = {
  isCloudMode(): boolean {
    return Boolean(KYC_API_BASE);
  },

  subscribe(fn: () => void) {
    listeners.add(fn);
    const onStorage = (e: StorageEvent) => {
      if (e.key === KYC_KEY) {
        kycMap = loadMap();
        fn();
      }
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(fn);
      window.removeEventListener("storage", onStorage);
    };
  },

  getMapSnapshot(): KycMap {
    return kycMap;
  },

  getForPhone(phone?: string | null): PersonalKycRecord | null {
    if (!phone) return null;
    return kycMap[phone] || null;
  },

  async verifyPersonal(input: {
    name: string;
    idNumber: string;
    hasDocPreview?: boolean;
  }): Promise<{ ok: boolean; error?: string; record?: PersonalKycRecord }> {
    const session = authStore.getSnapshot();
    if (!session) {
      return { ok: false, error: "请先完成手机号验证登录，再进行个人实名认证" };
    }

    const nameCheck = validateChineseName(input.name);
    if (!nameCheck.ok) return { ok: false, error: nameCheck.error };

    const idCheck = validateChineseIdCard(input.idNumber);
    if (!idCheck.ok) return { ok: false, error: idCheck.error };

    if (KYC_API_BASE) {
      try {
        const res = await fetch(`${KYC_API_BASE}/kyc/personal/verify`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.token}`,
          },
          body: JSON.stringify({
            name: nameCheck.clean,
            idNumber: idCheck.clean,
            phone: session.user.phone,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          message?: string;
          record?: PersonalKycRecord;
        };
        if (!res.ok || !data.record) {
          return { ok: false, error: data.message || "实名核验未通过，请确认姓名与身份证号一致" };
        }
        kycMap = { ...kycMap, [session.user.phone]: data.record };
        emit();
        return { ok: true, record: data.record };
      } catch {
        return { ok: false, error: "无法连接实名认证网关，请稍后重试" };
      }
    }

    // Built-in static demo verification (zero plaintext ID saved!)
    const digest = await computeDigest(`${nameCheck.clean}|${idCheck.clean}`);
    const record: PersonalKycRecord = {
      uid: session.user.uid,
      phone: session.user.phone,
      certNo: generateCertNo(),
      maskedName: maskChineseName(nameCheck.clean),
      maskedId: maskIdCard(idCheck.clean),
      region: idCheck.region || "中国大陆",
      idDigest: digest,
      status: "verified",
      hasDocPreview: Boolean(input.hasDocPreview),
      verifiedAt: Date.now(),
      mode: "demo",
    };

    kycMap = { ...kycMap, [session.user.phone]: record };
    emit();
    return { ok: true, record };
  },

  revokeForCurrentUser() {
    const session = authStore.getSnapshot();
    if (!session) return;
    const next = { ...kycMap };
    delete next[session.user.phone];
    kycMap = next;
    emit();
  },
};

export function openKycModal() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(OPEN_EVENT));
  }
}

export const KYC_OPEN_EVENT = OPEN_EVENT;

const EMPTY_MAP: KycMap = {};

export function usePersonalKyc(phone?: string | null): PersonalKycRecord | null {
  const map = useSyncExternalStore(kycStore.subscribe, kycStore.getMapSnapshot, () => EMPTY_MAP);
  if (!phone) return null;
  return map[phone] || null;
}
