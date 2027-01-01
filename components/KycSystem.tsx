"use client";

import { useEffect, useState } from "react";
import { openAuthModal, useAuth } from "@/lib/authStore";
import {
  KYC_OPEN_EVENT,
  buildDemoTestId,
  kycStore,
  openKycModal,
  usePersonalKyc,
  validateChineseIdCard,
  validateChineseName,
  type PersonalKycRecord,
} from "@/lib/kycStore";

/* ============================================================
   偏旁广告 · 个人实名认证交互系统
   1. KycModal：3 步式高定实名核验弹窗
      Step 1: 真实姓名 + 18 位二代身份证号（实时 GB 11643-1999 校验 + 演示快捷测试号）
      Step 2: 证件正反面本地预览（选填）+ 本人意愿/活体核验确认
      Step 3: 核验通过并颁发暖羊皮朱丝栏「个人实名电子印籍」
   2. KycPortalPanel：嵌入客户中心 `/portal` 的个人实名管理与电子凭证展示卡
   ============================================================ */

const fmtDate = (ts: number) => {
  const d = new Date(ts);
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

export function KycModal() {
  const session = useAuth();
  const existingKyc = usePersonalKyc(session?.user.phone);

  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [name, setName] = useState("");
  const [idNumber, setIdNumber] = useState("");
  const [frontPreview, setFrontPreview] = useState<string | null>(null);
  const [backPreview, setBackPreview] = useState<string | null>(null);
  const [livenessChecked, setLivenessChecked] = useState(false);
  const [consentChecked, setConsentChecked] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [verifiedRecord, setVerifiedRecord] = useState<PersonalKycRecord | null>(null);

  useEffect(() => {
    const onOpen = () => {
      setError("");
      setVerifiedRecord(null);
      setStep(1);
      setLivenessChecked(false);
      setOpen(true);
    };
    window.addEventListener(KYC_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(KYC_OPEN_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Revoke object URLs cleanly on unmount
  useEffect(() => {
    return () => {
      if (frontPreview) URL.revokeObjectURL(frontPreview);
      if (backPreview) URL.revokeObjectURL(backPreview);
    };
  }, [frontPreview, backPreview]);

  if (!open) return null;

  const nameValidation = name ? validateChineseName(name) : null;
  const idValidation = idNumber ? validateChineseIdCard(idNumber) : null;

  const handleFile = (side: "front" | "back", file?: File) => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    if (side === "front") {
      if (frontPreview) URL.revokeObjectURL(frontPreview);
      setFrontPreview(url);
    } else {
      if (backPreview) URL.revokeObjectURL(backPreview);
      setBackPreview(url);
    }
  };

  const goStep2 = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const nc = validateChineseName(name);
    if (!nc.ok) {
      setError(nc.error || "请检查姓名");
      return;
    }
    const ic = validateChineseIdCard(idNumber);
    if (!ic.ok) {
      setError(ic.error || "请检查身份证号");
      return;
    }
    if (!consentChecked) {
      setError("请先勾选同意实名信息脱敏核验授权说明");
      return;
    }
    setStep(2);
  };

  const submitKyc = async () => {
    setError("");
    if (!livenessChecked) {
      setError("请先点击完成「本人真实意愿与活体核验确认」");
      return;
    }
    setSubmitting(true);
    // Brief deliberate verification rhythm for clear feedback
    await new Promise(r => window.setTimeout(r, 650));
    const res = await kycStore.verifyPersonal({
      name,
      idNumber,
      hasDocPreview: Boolean(frontPreview || backPreview),
    });
    setSubmitting(false);
    if (!res.ok || !res.record) {
      setError(res.error || "实名核验未通过");
      return;
    }
    // Clear sensitive raw inputs from component memory immediately
    setName("");
    setIdNumber("");
    setVerifiedRecord(res.record);
    setStep(3);
  };

  const fillDemoCredentials = () => {
    setName("沈清墨");
    setIdNumber(buildDemoTestId());
    setError("");
  };

  return (
    <div className="kyc-backdrop" onClick={() => setOpen(false)}>
      <div
        className="kyc-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="kyc-modal-title"
        onClick={e => e.stopPropagation()}
      >
        <div className="kyc-silk-border" aria-hidden="true" />

        <header className="kyc-head">
          <div>
            <span className="mono kyc-tag">PERSONAL KYC · 个人实名认证</span>
            <h2 id="kyc-modal-title">个人实名主体核验与电子印籍</h2>
          </div>
          <button type="button" className="kyc-close" onClick={() => setOpen(false)} aria-label="关闭实名认证窗口">
            关闭 ×
          </button>
        </header>

        {/* Not Logged In Guard */}
        {!session ? (
          <div className="kyc-guard">
            <div className="kyc-guard-seal" aria-hidden="true">鉴</div>
            <h3>请先完成手机号验证登录</h3>
            <p>个人实名印籍需与您的手机号账号唯一绑定，登录后即可 30 秒完成实名核验。</p>
            <button
              type="button"
              className="kyc-primary-btn"
              onClick={() => {
                setOpen(false);
                openAuthModal("实名认证前先登录手机号");
              }}
            >
              前往手机号一键登录 / 注册 <span>↗</span>
            </button>
          </div>
        ) : existingKyc && step === 1 && !verifiedRecord ? (
          <div className="kyc-already">
            <div className="kyc-cert-card">
              <div className="kyc-cert-top">
                <span className="mono">VERIFIED CERTIFICATE · {existingKyc.certNo}</span>
                <span className="kyc-verified-pill">✓ 个人实名已核验</span>
              </div>
              <div className="kyc-cert-grid">
                <div><span>真实姓名</span><strong>{existingKyc.maskedName}</strong></div>
                <div><span>证件号码</span><strong className="mono">{existingKyc.maskedId}</strong></div>
                <div><span>签发归属</span><strong>{existingKyc.region}</strong></div>
                <div><span>绑定手机</span><strong className="mono">{session.user.maskedPhone}</strong></div>
              </div>
            </div>
            <button type="button" className="kyc-primary-btn" onClick={() => setOpen(false)}>
              完成并返回
            </button>
          </div>
        ) : (
          <>
            {/* 3-Step Indicator */}
            <ol className="kyc-steps" aria-label="实名认证步骤">
              <li className={step >= 1 ? "is-on" : ""}>
                <span className="mono">01</span>
                <strong>身份二要素</strong>
              </li>
              <li className={step >= 2 ? "is-on" : ""}>
                <span className="mono">02</span>
                <strong>证件与意愿确认</strong>
              </li>
              <li className={step >= 3 ? "is-on" : ""}>
                <span className="mono">03</span>
                <strong>颁发实名印籍</strong>
              </li>
            </ol>

            {/* STEP 1: Name + 18-digit GB 11643-1999 ID */}
            {step === 1 && (
              <form className="kyc-form" onSubmit={goStep2}>
                <div className="kyc-account-strip">
                  <span>当前绑定账号</span>
                  <strong>{session.user.nickname}（{session.user.maskedPhone}）</strong>
                  {!kycStore.isCloudMode() && (
                    <button type="button" className="kyc-demo-fill" onClick={fillDemoCredentials}>
                      填入国标测试校验号
                    </button>
                  )}
                </div>

                <label className="kyc-field">
                  <span>真实姓名（与二代居民身份证一致）</span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={e => { setName(e.target.value); setError(""); }}
                    placeholder="请输入中文真实姓名"
                  />
                  {nameValidation?.ok && <small className="kyc-ok">✓ 中文姓名格式有效</small>}
                </label>

                <label className="kyc-field">
                  <span>18 位居民身份证号码</span>
                  <input
                    type="text"
                    required
                    maxLength={18}
                    value={idNumber}
                    onChange={e => { setIdNumber(e.target.value.toUpperCase()); setError(""); }}
                    placeholder="请输入 18 位身份证号（末位 X 自动大写）"
                  />
                  {idValidation?.ok && (
                    <small className="kyc-ok">
                      ✓ 通过国标 GB 11643-1999 校验 · 归属地：{idValidation.region} · 成年个人主体
                    </small>
                  )}
                </label>

                {error && <div className="kyc-error" role="alert">{error}</div>}

                <label className="kyc-consent">
                  <input type="checkbox" checked={consentChecked} onChange={e => setConsentChecked(e.target.checked)} />
                  <span>
                    本人知悉并授权偏旁广告对上述身份信息进行实名核验；系统采用脱敏摘要存证，绝不以明文形式保存完整身份证号码。
                  </span>
                </label>

                <div className="kyc-actions">
                  <button type="submit" className="kyc-primary-btn">
                    下一步：证件与本人意愿核验 <span>→</span>
                  </button>
                </div>
              </form>
            )}

            {/* STEP 2: Optional Local ID Preview + Liveness / Intent Confirmation */}
            {step === 2 && (
              <div className="kyc-step2">
                <p className="kyc-step2-note">
                  可选择上传二代身份证人像面 / 国徽面进行本地辅助核验（仅在浏览器本地预览，不上传原始照片），并完成本人实名意愿确认。
                </p>

                <div className="kyc-upload-grid">
                  <label className="kyc-upload-box">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={e => handleFile("front", e.target.files?.[0])}
                    />
                    {frontPreview ? (
                      <img src={frontPreview} alt="身份证人像面本地预览" />
                    ) : (
                      <div>
                        <span className="mono">OPTIONAL · 人像面</span>
                        <strong>点击选择身份证正面</strong>
                        <small>支持 JPG / PNG · 本地脱敏核验</small>
                      </div>
                    )}
                  </label>

                  <label className="kyc-upload-box">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={e => handleFile("back", e.target.files?.[0])}
                    />
                    {backPreview ? (
                      <img src={backPreview} alt="身份证国徽面本地预览" />
                    ) : (
                      <div>
                        <span className="mono">OPTIONAL · 国徽面</span>
                        <strong>点击选择身份证背面</strong>
                        <small>用于核对有效期限 · 可跳过</small>
                      </div>
                    )}
                  </label>
                </div>

                <div className={"kyc-liveness-box" + (livenessChecked ? " is-done" : "")}>
                  <div>
                    <strong>本人真实意愿与活体安全核验</strong>
                    <small>
                      {livenessChecked
                        ? "已完成本人意愿确认，身份校验码与账号绑定一致"
                        : "点击右侧按钮确认系您本人操作并同意签署实名电子印籍"}
                    </small>
                  </div>
                  <button
                    type="button"
                    className={livenessChecked ? "is-done" : ""}
                    onClick={() => {
                      setLivenessChecked(true);
                      setError("");
                    }}
                  >
                    {livenessChecked ? "✓ 本人已确认" : "点击完成本人确认"}
                  </button>
                </div>

                {error && <div className="kyc-error" role="alert">{error}</div>}

                <div className="kyc-actions">
                  <button type="button" className="kyc-ghost-btn" onClick={() => setStep(1)}>
                    ← 返回修改信息
                  </button>
                  <button
                    type="button"
                    className="kyc-primary-btn"
                    disabled={submitting}
                    onClick={() => void submitKyc()}
                  >
                    {submitting ? "正在核验并生成脱敏印籍..." : "提交核验并颁发电子凭证 ↗"}
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: Verified Electronic Seal Certificate */}
            {step === 3 && verifiedRecord && (
              <div className="kyc-step3">
                <div className="kyc-success-seals" aria-hidden="true">
                  <span className="as-wax">KYC</span>
                  <span className="as-cinnabar">已实名</span>
                </div>
                <h3>个人实名认证已通过</h3>
                <p className="kyc-s3-sub">您的身份信息已脱敏加密建档，全站需求大厅与客户中心已同步点亮实名徽章。</p>

                <div className="kyc-cert-card">
                  <div className="kyc-cert-top">
                    <span className="mono">{verifiedRecord.certNo}</span>
                    <span className="kyc-verified-pill">✓ 个人实名已核验</span>
                  </div>
                  <div className="kyc-cert-grid">
                    <div><span>实名主体</span><strong>{verifiedRecord.maskedName}</strong></div>
                    <div><span>脱敏证件号</span><strong className="mono">{verifiedRecord.maskedId}</strong></div>
                    <div><span>证件归属地</span><strong>{verifiedRecord.region}</strong></div>
                    <div><span>核验摘要</span><strong className="mono">{verifiedRecord.idDigest}</strong></div>
                  </div>
                </div>

                <button type="button" className="kyc-primary-btn" onClick={() => setOpen(false)}>
                  完成并返回工作台
                </button>
              </div>
            )}
          </>
        )}

        <footer className="kyc-foot mono">
          {kycStore.isCloudMode()
            ? "CLOUD KYC GATEWAY · 已接入公安实人认证接口"
            : "GB 11643-1999 STRICT CHECK · 静态演示模式（零明文存储，配置 NEXT_PUBLIC_KYC_API_BASE 可直连云端实人认证）"}
        </footer>
      </div>
    </div>
  );
}

export function KycPortalPanel() {
  const session = useAuth();
  const kyc = usePersonalKyc(session?.user.phone);
  const [copied, setCopied] = useState(false);

  const copyCert = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* noop */
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  if (!session) {
    return (
      <div className="pc-auth-empty">
        <div className="pc-ae-seal" aria-hidden="true">鉴</div>
        <h3>登录后开启个人实名认证</h3>
        <p>完成手机号登录并通过个人实名核验后，可解锁正式商业合同签署、电子发票开具与影像大厅「个人实名已核实」认证标识。</p>
        <button type="button" className="pc-primary" onClick={() => openAuthModal("实名认证前先登录")}>
          先去手机号一键登录 <span>↗</span>
        </button>
      </div>
    );
  }

  if (!kyc) {
    return (
      <div className="pc-kyc-unverified">
        <div className="pc-kyc-banner">
          <div className="pc-kyc-seal" aria-hidden="true">鉴</div>
          <div>
            <span className="mono">UNVERIFIED · 尚未完成个人实名认证</span>
            <h3>完成个人实名核验，开启高信誉商业合作通道</h3>
            <p>支持 GB 11643-1999 二代身份证实时核验，全流程脱敏存证，不保留原始身份证号明文。</p>
          </div>
          <button type="button" className="pc-primary" onClick={() => openKycModal()}>
            立即实名认证 <span>↗</span>
          </button>
        </div>

        <div className="pc-kyc-benefits">
          <article>
            <span className="mono">01 / CONTRACT</span>
            <strong>正式合同与发票直通</strong>
            <p>实名主体信息自动关联项目签约与电子普通/专用发票开具流程。</p>
          </article>
          <article>
            <span className="mono">02 / PRIORITY</span>
            <strong>需求大厅「个人实名」金标</strong>
            <p>在影像定制需求大厅发布需求时，自动点亮「个人实名已核实」，优先对接导演组。</p>
          </article>
          <article>
            <span className="mono">03 / COPYRIGHT</span>
            <strong>原创源文件版权归属清晰</strong>
            <p>交付可编辑源文件与商权授权书时，确权归属至您的实名主体名下。</p>
          </article>
        </div>
      </div>
    );
  }

  return (
    <div className="pc-kyc-verified">
      {/* Warm Vellum × Song Red-Silk Official Electronic Verification Certificate */}
      <article className="pc-kyc-folio">
        <div className="pc-kf-silk" aria-hidden="true" />
        <div className="pc-kf-head">
          <div>
            <span className="mono">PIANPANG PERSONAL KYC CERTIFICATE · 偏旁个人实名电子印籍</span>
            <h3>{kyc.maskedName} · 个人实名认证已通过</h3>
          </div>
          <span className="kyc-verified-pill">✓ 已实名核验</span>
        </div>

        <div className="pc-kf-grid">
          <div><span>认证凭证编号</span><strong className="mono">{kyc.certNo}</strong></div>
          <div><span>实名主体</span><strong>{kyc.maskedName}</strong></div>
          <div><span>脱敏证件号</span><strong className="mono">{kyc.maskedId}</strong></div>
          <div><span>证件归属地</span><strong>{kyc.region}</strong></div>
          <div><span>绑定手机号</span><strong className="mono">{session.user.maskedPhone}</strong></div>
          <div><span>核验时间</span><strong className="mono">{fmtDate(kyc.verifiedAt)}</strong></div>
          <div><span>脱敏校验摘要</span><strong className="mono">{kyc.idDigest}</strong></div>
          <div><span>核验通道</span><strong>{kyc.mode === "cloud" ? "云端实人认证" : "国标校验演示通道"}</strong></div>
        </div>

        <div className="pc-kf-foot">
          <div className="pc-kf-btns">
            <button type="button" className="gsa-folio-primary" onClick={() => void copyCert(kyc.certNo)}>
              {copied ? "已复制凭证编号 ✓" : "复制实名凭证编号"}
            </button>
            <button type="button" className="gsa-folio-secondary" onClick={() => kycStore.revokeForCurrentUser()}>
              解除本地实名记录
            </button>
          </div>
          <div className="gsa-folio-seals" aria-hidden="true">
            <span className="gsa-wax-mini">KYC</span>
            <span className="gsa-red-mini">鉴</span>
          </div>
        </div>
      </article>
    </div>
  );
}
