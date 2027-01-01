"use client";

import { useEffect, useRef, useState } from "react";
import {
  AUTH_OPEN_EVENT,
  SEAL_GLYPHS,
  authStore,
  formatPhoneInput,
  isValidCnPhone,
  normalizePhone,
  openAuthModal,
  useAuth,
  useSmsBanner,
  type SealGlyph,
} from "@/lib/authStore";
import { couponStore } from "./Shop";
import { openKycModal, usePersonalKyc } from "@/lib/kycStore";
import { useStudioScroll } from "./SmoothScrollProvider";

/* ============================================================
   偏旁广告 · 手机号验证一键登录 / 自动注册交互系统
   1. AccountNavButton：顶栏高定账号胶囊（未登录「登录/注册」/ 已登录金石印徽下拉）
   2. AuthModal：东西合璧双栏高定弹窗（左：暗金哥特契约栏 / 右：暖羊皮6位OTP自动登录注册）
   3. SmsToast：演示通道站内模拟短信横幅（支持一键填入6位验证码）
   4. MemberProfilePanel：接入客户中心 `/portal` 的会员印籍档案管理卡
   ============================================================ */

export function AccountNavButton({ mobile = false, onNavigate }: { mobile?: boolean; onNavigate?: () => void }) {
  const session = useAuth();
  const kyc = usePersonalKyc(session?.user.phone);
  const { go } = useStudioScroll();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (mobile) {
    return (
      <button
        type="button"
        className="mobile-search mobile-auth-row"
        onClick={() => {
          onNavigate?.();
          if (session) go("portal");
          else openAuthModal();
        }}
      >
        <small className="mono">{session ? session.user.sealGlyph : "AUTH"}</small>
        {session ? `${session.user.nickname}（${session.user.maskedPhone}）` : "手机号一键登录 / 注册"}
        <span aria-hidden="true">↗</span>
      </button>
    );
  }

  if (!session) {
    return (
      <button
        type="button"
        className="nav-auth-btn"
        onClick={() => openAuthModal()}
        aria-label="手机号验证登录或一键注册"
      >
        <i className="nav-auth-seal" aria-hidden="true" />
        <span>登录 / 注册</span>
      </button>
    );
  }

  return (
    <div className="nav-account-wrap" ref={wrapRef}>
      <button
        type="button"
        className={"nav-account-pill" + (open ? " is-open" : "")}
        aria-expanded={open}
        aria-haspopup="menu"
        onClick={() => setOpen(v => !v)}
      >
        <span className="nav-acc-seal" aria-hidden="true">{session.user.sealGlyph}</span>
        <span className="nav-acc-phone">{session.user.maskedPhone}</span>
      </button>

      {open && (
        <div className="nav-account-menu" role="menu">
          <div className="nam-head">
            <span className="nam-seal" aria-hidden="true">{session.user.sealGlyph}</span>
            <div>
              <strong>{session.user.nickname}</strong>
              <small className="mono">{session.user.maskedPhone} · {session.user.uid}</small>
            </div>
          </div>
          <div className="nam-tier mono">
            {session.user.tier} {kyc ? "· ✓ 个人已实名" : "· 未实名"}
          </div>
          <div className="nam-actions">
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                openKycModal();
              }}
            >
              {kyc ? "查看个人实名电子凭证" : "个人实名认证（解锁签约/发票）"} <span>{kyc ? "✓" : "鉴"}</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                go("portal");
              }}
            >
              进入账号档案与意向进度 <span>↗</span>
            </button>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                openAuthModal("切换手机账号");
              }}
            >
              切换手机号登录 <span>⇄</span>
            </button>
            <button
              type="button"
              role="menuitem"
              className="is-danger"
              onClick={() => {
                setOpen(false);
                authStore.signOut();
              }}
            >
              退出当前账号 <span>×</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function AuthModal() {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [phoneInput, setPhoneInput] = useState("");
  const [digits, setDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [cooldown, setCooldown] = useState(0);
  const [agreed, setAgreed] = useState(true);
  const [sending, setSending] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [error, setError] = useState("");
  const [successInfo, setSuccessInfo] = useState<{ isNew: boolean; phone: string; uid: string } | null>(null);

  const phoneRef = useRef<HTMLInputElement>(null);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);
  const smsBanner = useSmsBanner();

  useEffect(() => {
    const onOpen = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail || "";
      setReason(detail);
      setError("");
      setSuccessInfo(null);
      setOpen(true);
      window.setTimeout(() => phoneRef.current?.focus(), 60);
    };
    window.addEventListener(AUTH_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(AUTH_OPEN_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = window.setInterval(() => {
      setCooldown(prev => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [cooldown]);

  const cleanPhone = normalizePhone(phoneInput);
  const phoneValid = isValidCnPhone(cleanPhone);
  const otpCode = digits.join("");

  const handleSendCode = async () => {
    setError("");
    if (!phoneValid) {
      setError("请先输入 11 位中国大陆手机号");
      phoneRef.current?.focus();
      return;
    }
    setSending(true);
    const res = await authStore.sendCode(cleanPhone);
    setSending(false);
    if (!res.ok) {
      setError(res.error || "验证码发送失败");
      if (res.cooldown > 0) setCooldown(res.cooldown);
      return;
    }
    setCodeSent(true);
    setCooldown(res.cooldown || 60);
    setDigits(["", "", "", "", "", ""]);
    window.setTimeout(() => otpRefs.current[0]?.focus(), 50);
  };

  const submitVerify = async (codeToUse?: string) => {
    const code = (codeToUse ?? otpCode).replace(/\D/g, "");
    setError("");
    if (!phoneValid) {
      setError("请输入有效的 11 位手机号");
      return;
    }
    if (!agreed) {
      setError("请先勾选同意用户服务协议与隐私条款");
      return;
    }
    if (code.length !== 6) {
      setError("请输入完整的 6 位短信验证码");
      return;
    }
    setVerifying(true);
    const res = await authStore.verifyAndSignIn(cleanPhone, code);
    setVerifying(false);
    if (!res.ok || !res.user) {
      setError(res.error || "验证失败，请核对验证码");
      return;
    }
    if (res.isNewRegistration) {
      couponStore.set("XINKE30");
    }
    setSuccessInfo({
      isNew: Boolean(res.isNewRegistration),
      phone: res.user.maskedPhone,
      uid: res.user.uid,
    });
    window.setTimeout(() => {
      setOpen(false);
      setSuccessInfo(null);
      setDigits(["", "", "", "", "", ""]);
      setCodeSent(false);
    }, 1500);
  };

  const handleOtpChange = (index: number, value: string) => {
    const onlyDigits = value.replace(/\D/g, "");
    setError("");
    if (onlyDigits.length > 1) {
      const next = [...digits];
      for (let i = 0; i < 6; i++) {
        next[i] = onlyDigits[i] || "";
      }
      setDigits(next);
      const focusIdx = Math.min(onlyDigits.length, 5);
      otpRefs.current[focusIdx]?.focus();
      if (onlyDigits.length >= 6) {
        void submitVerify(onlyDigits.slice(0, 6));
      }
      return;
    }
    const next = [...digits];
    next[index] = onlyDigits;
    setDigits(next);
    if (onlyDigits && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
    const joined = next.join("");
    if (joined.length === 6) {
      void submitVerify(joined);
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const quickFillDemoCode = (code: string) => {
    const arr = code.slice(0, 6).split("");
    while (arr.length < 6) arr.push("");
    setDigits(arr);
    setError("");
    otpRefs.current[5]?.focus();
  };

  return (
    <>
      {/* Simulated SMS Push Banner for Static GitHub Pages Demo Mode */}
      {smsBanner && (
        <div className="sms-toast" role="status" aria-live="polite">
          <div className="sms-toast-top">
            <span className="sms-badge">短信通知 · 演示通道</span>
            <button type="button" onClick={() => authStore.dismissSms()} aria-label="关闭短信提示">×</button>
          </div>
          <p>
            【偏旁广告】您的登录验证码为 <strong>{smsBanner.code}</strong>（发往 {smsBanner.maskedPhone}），5 分钟内有效。
            {smsBanner.isExistingUser ? "验证后将直接登录已有档案。" : "未注册手机号验证通过将自动注册并激活 ¥30 新客权益。"}
          </p>
          {open && (
            <button
              type="button"
              className="sms-autofill-btn"
              onClick={() => quickFillDemoCode(smsBanner.code)}
            >
              一键填入验证码 {smsBanner.code} <span>↵</span>
            </button>
          )}
        </div>
      )}

      {open && (
        <div className="auth-backdrop" onClick={() => setOpen(false)}>
          <div
            className="auth-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-modal-title"
            onClick={e => e.stopPropagation()}
          >
            {/* Left Medieval × Oriental Obsidian Covenant Column */}
            <div className="auth-aside">
              <div className="auth-aside-arch" aria-hidden="true" />
              <div className="auth-aside-top">
                <span className="auth-aside-seal" aria-hidden="true">契</span>
                <span className="mono">PIANPANG · MEMBER CODEX</span>
              </div>

              <div className="auth-aside-copy">
                <p className="auth-aside-kicker mono">ONE-CLICK ACCESS</p>
                <h3>一方印籍，<br />连通全站定制档案。</h3>
                <p className="auth-aside-desc">
                  输入手机号并完成 6 位短信验证即可直接登录；新手机号首次验证将自动完成一键注册，无需设置繁琐密码。
                </p>
              </div>

              <ul className="auth-perks">
                <li>
                  <span className="mono">01</span>
                  <div>
                    <strong>新号自动一键注册</strong>
                    <small>首次验证即获专属会员印籍号，免填表单</small>
                  </div>
                </li>
                <li>
                  <span className="mono">02</span>
                  <div>
                    <strong>自动激活新客满减权益</strong>
                    <small>新注册自动点亮 `XINKE30` 满 300 减 30 口令</small>
                  </div>
                </li>
                <li>
                  <span className="mono">03</span>
                  <div>
                    <strong>方案单与预约留痕归档</strong>
                    <small>随时回看报价意向单、预约档期与咨询记录</small>
                  </div>
                </li>
              </ul>

              <div className="auth-aside-foot mono">
                <span>东印西缄 · MMXIV — MMXXVI</span>
              </div>
            </div>

            {/* Right Warm Vellum Parchment Form */}
            <div className="auth-main">
              <div className="auth-main-silk" aria-hidden="true" />
              <button type="button" className="auth-close" onClick={() => setOpen(false)} aria-label="关闭登录窗口">
                关闭 ×
              </button>

              {successInfo ? (
                <div className="auth-success">
                  <div className="auth-success-seals" aria-hidden="true">
                    <span className="as-wax">PASS</span>
                    <span className="as-cinnabar">{successInfo.isNew ? "入籍" : "归来"}</span>
                  </div>
                  <h3>{successInfo.isNew ? "一键注册成功，已自动登录" : "验证通过，欢迎回到偏旁"}</h3>
                  <p>
                    账号 <strong>{successInfo.phone}</strong> · 印籍编号 <code className="mono">{successInfo.uid}</code>
                  </p>
                  {successInfo.isNew && (
                    <span className="auth-welcome-chip">已自动为您激活新客满 300 减 30 权益（XINKE30）</span>
                  )}
                </div>
              ) : (
                <form
                  className="auth-form"
                  onSubmit={e => {
                    e.preventDefault();
                    void submitVerify();
                  }}
                >
                  <div className="auth-form-head">
                    <span className="mono auth-form-tag">
                      {reason ? `AUTH / ${reason}` : "SMS VERIFICATION · 手机号验证"}
                    </span>
                    <h2 id="auth-modal-title">手机号一键登录 / 注册</h2>
                    <p>未注册手机号验证通过后将自动为您创建偏旁会员账号。</p>
                  </div>

                  {/* Phone Field */}
                  <div className="auth-field">
                    <label htmlFor="auth-phone-input">手机号码</label>
                    <div className={"auth-phone-box" + (phoneValid ? " is-valid" : "")}>
                      <span className="auth-prefix mono">+86</span>
                      <input
                        id="auth-phone-input"
                        ref={phoneRef}
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel"
                        placeholder="请输入 11 位手机号"
                        value={formatPhoneInput(phoneInput)}
                        onChange={e => {
                          setPhoneInput(normalizePhone(e.target.value));
                          setError("");
                        }}
                      />
                      {phoneValid && <span className="auth-check" aria-label="手机号格式正确">✓</span>}
                    </div>
                  </div>

                  {/* OTP 6-digit segmented input + Send button */}
                  <div className="auth-field">
                    <div className="auth-otp-head">
                      <label htmlFor="auth-otp-0">短信验证码</label>
                      <button
                        type="button"
                        className="auth-send-btn"
                        disabled={sending || cooldown > 0}
                        onClick={() => void handleSendCode()}
                      >
                        {sending
                          ? "正在发送..."
                          : cooldown > 0
                            ? `${cooldown}s 后重新获取`
                            : codeSent
                              ? "重新获取验证码"
                              : "获取验证码"}
                      </button>
                    </div>

                    <div className="auth-otp-grid" role="group" aria-label="6位短信验证码输入框">
                      {digits.map((d, i) => (
                        <input
                          key={i}
                          id={`auth-otp-${i}`}
                          ref={el => { otpRefs.current[i] = el; }}
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          aria-label={`验证码第 ${i + 1} 位`}
                          className={"auth-otp-cell" + (d ? " is-filled" : "")}
                          value={d}
                          onChange={e => handleOtpChange(i, e.target.value)}
                          onKeyDown={e => handleOtpKeyDown(i, e)}
                        />
                      ))}
                    </div>
                  </div>

                  {error && (
                    <div className="auth-error" role="alert">
                      {error}
                    </div>
                  )}

                  <label className="auth-agree">
                    <input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)} />
                    <span>我已阅读并同意偏旁广告《用户服务协议》与《隐私保护说明》，未注册手机号将自动注册。</span>
                  </label>

                  <button
                    type="submit"
                    className="auth-submit"
                    disabled={verifying || !phoneValid || otpCode.length !== 6}
                  >
                    {verifying ? "正在核验印籍..." : "一键验证登录 / 注册"}
                    <span aria-hidden="true">↗</span>
                  </button>

                  <div className="auth-mode-note mono">
                    {authStore.isCloudMode()
                      ? "CLOUD SMS GATEWAY · 已接入云端实时短信通道"
                      : "DEMO SMS CHANNEL · 静态站演示通道（发码后顶部弹出 6 位验证码，可接入云端短信网关）"}
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function MemberProfilePanel() {
  const session = useAuth();
  const kyc = usePersonalKyc(session?.user.phone);
  const [nickname, setNickname] = useState(session?.user.nickname || "");
  const [company, setCompany] = useState(session?.user.company || "");
  const [glyph, setGlyph] = useState<SealGlyph>(session?.user.sealGlyph || "偏");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (session) {
      setNickname(session.user.nickname);
      setCompany(session.user.company);
      setGlyph(session.user.sealGlyph);
    }
  }, [session]);

  if (!session) {
    return (
      <div className="pc-auth-empty">
        <div className="pc-ae-seal" aria-hidden="true">契</div>
        <h3>登录手机号，开启专属偏旁会员档案</h3>
        <p>使用手机号验证码即可一键登录或自动注册，绑定您的意向方案单、预约档期与新客满减权益。</p>
        <button type="button" className="pc-primary" onClick={() => openAuthModal("会员档案登录")}>
          手机号一键登录 / 注册 <span>↗</span>
        </button>
      </div>
    );
  }

  const fmtDate = (ts: number) => {
    const d = new Date(ts);
    return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
  };

  return (
    <div className="pc-profile">
      <div className="pc-prof-card">
        <div className="pc-prof-seal" aria-hidden="true">{glyph}</div>
        <div className="pc-prof-meta">
          <span className="mono">{session.user.uid} · {session.user.tier}</span>
          <h3>{session.user.nickname}</h3>
          <p>
            已验证手机 <strong>{session.user.maskedPhone}</strong> · 注册于 {fmtDate(session.user.createdAt)} · 累计登录 {session.user.loginCount} 次
          </p>
        </div>
        {kyc ? (
          <span className="pc-prof-badge mono is-kyc">✓ 个人已实名 · {kyc.maskedName}</span>
        ) : (
          <button type="button" className="pc-prof-kyc-btn" onClick={() => openKycModal()}>
            去个人实名认证 ↗
          </button>
        )}
      </div>

      <form
        className="pc-prof-form"
        onSubmit={e => {
          e.preventDefault();
          authStore.updateProfile({ nickname, company, sealGlyph: glyph });
          setSaved(true);
          window.setTimeout(() => setSaved(false), 2000);
        }}
      >
        <div className="pc-prof-row">
          <label>
            <span>会员称呼</span>
            <input
              type="text"
              value={nickname}
              maxLength={24}
              onChange={e => setNickname(e.target.value)}
              placeholder="怎么称呼您？"
            />
          </label>
          <label>
            <span>品牌 / 公司名称（选填）</span>
            <input
              type="text"
              value={company}
              maxLength={40}
              onChange={e => setCompany(e.target.value)}
              placeholder="用于自动预填项目咨询单"
            />
          </label>
        </div>

        <div className="pc-prof-glyphs">
          <span>专属金石印章字</span>
          <div className="pc-glyph-list" role="radiogroup" aria-label="选择个人印章字">
            {SEAL_GLYPHS.map(g => (
              <button
                key={g}
                type="button"
                role="radio"
                aria-checked={glyph === g}
                className={"pc-glyph-opt" + (glyph === g ? " is-on" : "")}
                onClick={() => setGlyph(g)}
              >
                {g}
              </button>
            ))}
          </div>
        </div>

        <div className="pc-prof-actions">
          <button type="submit" className="pc-primary">
            {saved ? "印籍档案已保存 ✓" : "保存会员资料"}
          </button>
          <button type="button" className="pc-ghost" onClick={() => openAuthModal("切换手机账号")}>
            切换手机号
          </button>
          <button type="button" className="pc-text-btn" onClick={() => authStore.signOut()}>
            退出登录
          </button>
          <button
            type="button"
            className="pc-text-btn danger"
            onClick={() => authStore.deleteAccount()}
          >
            注销本地档案
          </button>
        </div>
      </form>
    </div>
  );
}
