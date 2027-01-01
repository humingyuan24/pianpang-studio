"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/content/site";
import { useAuth } from "@/lib/authStore";
import { usePersonalKyc } from "@/lib/kycStore";
import { useStudioScroll } from "./SmoothScrollProvider";

/* ============================================================
   偏旁广告 · 微信直连（18382693016）与全站线上客服消息回复系统
   - 右下角悬浮高定入口：实时在线状态灯 + 微信直连卡 + 展开客服对话窗
   - 双页签架构：
     1) 「在线消息回复」：实时对话流 + 智能语义秒回引擎（覆盖报价/视频/素材AI/合同发票/人工微信）
        + 富媒体微信名片气泡 + 站内直达动作按钮 + 聊天记录本地持久化
     2) 「微信直连与留言」：主理人微信 18382693016 一键复制名片 + 留言工单提交
   - 可选配置 NEXT_PUBLIC_SUPPORT_WEBHOOK 将客户留言实时转发至企业微信/飞书/后端
   ============================================================ */

interface ChatAction {
  label: string;
  target?: string;
  copyWechat?: boolean;
}

interface ChatMessage {
  id: string;
  role: "agent" | "user";
  text: string;
  ts: number;
  showWechatCard?: boolean;
  actions?: ChatAction[];
}

const CHAT_KEY = "pianpang-support-chat-v1";
const OPEN_EVENT = "pianpang:support-open";
const SUPPORT_WEBHOOK = (process.env.NEXT_PUBLIC_SUPPORT_WEBHOOK || "").trim();

const QUICK_REPLIES = [
  "怎么报价？",
  "加主理人微信",
  "定制视频宣传片",
  "上传素材看AI预览",
  "工期与合同发票",
  "转人工对接",
];

function fmtTime(ts: number) {
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function makeWelcomeMessage(): ChatMessage {
  return {
    id: "welcome-1",
    role: "agent",
    ts: Date.now(),
    text: `您好，欢迎来到偏旁广告！我是线上客服顾问。您可以直接发消息咨询报价、视频宣传定制、素材 AI 预览或合作流程；如需人工极速沟通，欢迎直接添加主理人微信 ${site.wechat}（手机同号）。`,
    showWechatCard: true,
    actions: [
      { label: "查看 25 大类明码", target: "categories" },
      { label: "体验素材 AI 预览", target: "extract" },
    ],
  };
}

function generateSmartReply(input: string, nickname?: string): Omit<ChatMessage, "id" | "role" | "ts"> {
  const q = input.trim().toLowerCase();
  const greet = nickname ? `${nickname} 您好，` : "";

  if (/微信|wx|wechat|电话|手机|人工|联系|加你|怎么找/.test(q)) {
    return {
      text: `${greet}主理人官方微信号为 ${site.wechat}（手机同号），备注「官网咨询」优先通过。您也可以点击下方按钮一键复制微信号，或直接在这里留下需求，我们会同步建档回复。`,
      showWechatCard: true,
      actions: [
        { label: `一键复制微信 ${site.wechat}`, copyWechat: true },
        { label: "预约 30 分钟沟通", target: "booking" },
      ],
    };
  }

  if (/价格|报价|多少钱|费用|预算|贵不贵|明码/.test(q)) {
    return {
      text: `${greet}偏旁全站 25 大类、150 项服务全部公开透明标价：\n• 活动海报 / 主视觉：¥229 起\n• 短视频脚本与剪辑：¥329 – ¥529 起\n• Logo / 包装 / 视觉识别：¥499 – ¥799 起\n• 60 秒品牌形象大片：¥829 起\n新客手机号一键注册还会自动激活满 300 减 30（XINKE30）权益！`,
      actions: [
        { label: "打开 25 大类典籍价目", target: "categories" },
        { label: "去智能预算器算账", target: "pricing" },
      ],
    };
  }

  if (/视频|短片|宣传片|广告片|短剧|剪辑|tvc|拍摄/.test(q)) {
    return {
      text: `${greet}我们的新版「影像宣传与定制大厅」提供 6 条真实商业样片即点即播，涵盖品牌 60s 形象大片（¥829 起）、AI 商业广告（¥629 起）、抖音/小红书竖屏剪辑（¥329 起），最快 3 天极速出片。您可直接在影像大厅发布需求，或加微信 ${site.wechat} 发参考片快速估价。`,
      actions: [
        { label: "进入影像定制大厅", target: "showreel" },
        { label: `加微信 ${site.wechat} 发参考片`, copyWechat: true },
      ],
    };
  }

  if (/素材|预览|提取|效果图|ai|p图|修图|海报/.test(q)) {
    return {
      text: `${greet}您可以直接打开站内的「偏旁天工 · 素材提取系统」，把产品图、门店照或 Logo 拖进去（或 Ctrl+V 粘贴），3 秒自动提取 5 大东方主色并实时生成 6 套高定 AI 商业预览图与原图分屏对比，满意可直接导出 PNG 或交给我们精修落地！`,
      actions: [
        { label: "立即体验素材提取 AI", target: "extract" },
        { label: "加微信发高清原图", copyWechat: true },
      ],
    };
  }

  if (/工期|多久|加急|合同|发票|源文件|保障|流程|实名/.test(q)) {
    return {
      text: `${greet}我们的合作保障非常实在：\n1. 交付周期：轻量海报/快剪 3–5 天，品牌/包装/形象片 1–4 周；\n2. 交付标准：全套可编辑源文件 + 字体素材说明 + 正式合同与发票；\n3. 分阶段确认：每一节点确认满意再推进下一阶段，绝无隐形增项。`,
      actions: [
        { label: "去会员中心/实名认证", target: "portal" },
        { label: `加微信 ${site.wechat} 确认档期`, copyWechat: true },
      ],
    };
  }

  const ticketNo = `TK-${Date.now().toString(36).toUpperCase().slice(-4)}`;
  return {
    text: `${greet}已收到您的消息并生成跟进工单【${ticketNo}】！我已记录您提到的需求方向，您可以继续补充预算与期望时间，或直接添加主理人微信 ${site.wechat}（手机同号）获取 1 对 1 极速方案与案例原片。`,
    showWechatCard: true,
    actions: [
      { label: `复制微信号 ${site.wechat}`, copyWechat: true },
      { label: "去填写完整咨询单", target: "contact" },
    ],
  };
}

export function openSupportChat(initialTab: "chat" | "wechat" = "chat") {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: initialTab }));
  }
}

export function LiveSupportChat() {
  const { go } = useStudioScroll();
  const session = useAuth();
  const kyc = usePersonalKyc(session?.user.phone);

  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"chat" | "wechat">("chat");
  const [unread, setUnread] = useState(1);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);
  const [copiedWechat, setCopiedWechat] = useState(false);
  const [copiedBrief, setCopiedBrief] = useState(false);

  // Offline callback form state
  const [cbName, setCbName] = useState("");
  const [cbContact, setCbContact] = useState("");
  const [cbNote, setCbNote] = useState("");
  const [cbDone, setCbDone] = useState("");

  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CHAT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ChatMessage[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMessages(parsed);
          return;
        }
      }
    } catch {
      /* ignore */
    }
    setMessages([makeWelcomeMessage()]);
  }, []);

  useEffect(() => {
    if (messages.length === 0) return;
    try {
      window.localStorage.setItem(CHAT_KEY, JSON.stringify(messages.slice(-40)));
    } catch {
      /* ignore */
    }
    requestAnimationFrame(() => {
      if (listRef.current) {
        listRef.current.scrollTop = listRef.current.scrollHeight;
      }
    });
  }, [messages, typing, open]);

  useEffect(() => {
    const onOpen = (e: Event) => {
      const targetTab = (e as CustomEvent<"chat" | "wechat">).detail || "chat";
      setTab(targetTab);
      setOpen(true);
      setUnread(0);
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (session) {
      if (!cbName) setCbName(session.user.nickname);
      if (!cbContact) setCbContact(session.user.phone);
    }
  }, [session, cbName, cbContact]);

  const copyWechat = async () => {
    try {
      await navigator.clipboard.writeText(site.wechat);
    } catch {
      /* fallback */
    }
    setCopiedWechat(true);
    window.setTimeout(() => setCopiedWechat(false), 2200);
  };

  const copyChatTranscript = async () => {
    const lines = [
      "【偏旁广告 · 官网线上客服沟通记录】",
      session ? `会员：${session.user.nickname}（${session.user.maskedPhone}${kyc ? " · 已实名" : ""}）` : "访客咨询",
      ...messages.slice(-10).map(m => `${m.role === "user" ? "客户" : "客服"}：${m.text.replace(/\n/g, " ")}`),
    ].join("\n");
    try {
      await navigator.clipboard.writeText(lines);
    } catch {
      /* noop */
    }
    setCopiedBrief(true);
    window.setTimeout(() => setCopiedBrief(false), 2200);
  };

  const sendMessage = (textRaw: string) => {
    const text = textRaw.trim();
    if (!text || typing) return;
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text,
      ts: Date.now(),
    };
    setMessages(prev => [...prev, userMsg]);
    setDraft("");
    setTyping(true);

    if (SUPPORT_WEBHOOK) {
      fetch(SUPPORT_WEBHOOK, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "pianpang-live-chat",
          message: text,
          user: session?.user.maskedPhone || "guest",
          kycVerified: Boolean(kyc),
          ts: Date.now(),
        }),
      }).catch(() => {});
    }

    window.setTimeout(() => {
      const reply = generateSmartReply(text, session?.user.nickname);
      const botMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: "agent",
        ts: Date.now(),
        ...reply,
      };
      setMessages(prev => [...prev, botMsg]);
      setTyping(false);
    }, 480);
  };

  const submitCallbackTicket = (e: React.FormEvent) => {
    e.preventDefault();
    const note = cbNote.trim();
    if (!note) return;
    const summary = `【人工留言工单】称呼：${cbName || "未填"}｜联系：${cbContact || "未填"}｜需求：${note}`;
    setTab("chat");
    sendMessage(summary);
    setCbNote("");
    setCbDone("已提交留言并在对话中生成工单，也可直接添加微信 18382693016 极速响应！");
    window.setTimeout(() => setCbDone(""), 4000);
  };

  const resetChat = () => {
    const fresh = [makeWelcomeMessage()];
    setMessages(fresh);
    try {
      window.localStorage.setItem(CHAT_KEY, JSON.stringify(fresh));
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="lsc-root">
      {/* Floating Docked Trigger Pill (Bottom-Right, cleanly above bottom dock) */}
      {!open && (
        <div className="lsc-fab-stack" aria-label="微信直连与在线客服">
          <button
            type="button"
            className="lsc-fab-wechat"
            onClick={() => {
              setTab("wechat");
              setOpen(true);
              setUnread(0);
            }}
            aria-label={`主理人微信 ${site.wechat}`}
          >
            <span className="lsc-wx-badge">微信</span>
            <small className="mono">{site.wechat}</small>
          </button>

          <button
            type="button"
            className="lsc-fab-chat"
            onClick={() => {
              setTab("chat");
              setOpen(true);
              setUnread(0);
            }}
            aria-label="打开偏旁在线客服消息系统"
          >
            <span className="lsc-online-dot" aria-hidden="true" />
            <strong>在线客服</strong>
            {unread > 0 && <em className="lsc-unread">{unread}</em>}
          </button>
        </div>
      )}

      {/* Interactive Online Support Chat & WeChat Card Panel */}
      {open && (
        <section className="lsc-panel" role="dialog" aria-label="偏旁在线客服与微信直连">
          <header className="lsc-header">
            <div className="lsc-h-left">
              <span className="lsc-avatar" aria-hidden="true">偏</span>
              <div>
                <div className="lsc-h-title">
                  <strong>偏旁在线客服</strong>
                  <span className="lsc-h-live"><i />在线秒回</span>
                </div>
                <small className="mono">微信 / 手机同号：{site.wechat}</small>
              </div>
            </div>
            <div className="lsc-h-right">
              <button type="button" className="lsc-h-wx" onClick={() => void copyWechat()}>
                {copiedWechat ? "已复制 ✓" : "复制微信"}
              </button>
              <button type="button" className="lsc-h-close" onClick={() => setOpen(false)} aria-label="收起客服窗口">
                ×
              </button>
            </div>
          </header>

          {/* Dual Tab Switcher */}
          <div className="lsc-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={tab === "chat"}
              className={tab === "chat" ? "is-on" : ""}
              onClick={() => setTab("chat")}
            >
              在线消息回复
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === "wechat"}
              className={tab === "wechat" ? "is-on" : ""}
              onClick={() => setTab("wechat")}
            >
              微信直连 / 留言
            </button>
          </div>

          {tab === "chat" ? (
            <>
              <div className="lsc-messages" ref={listRef}>
                {messages.map(msg => (
                  <div key={msg.id} className={"lsc-msg is-" + msg.role}>
                    {msg.role === "agent" && <span className="lsc-msg-seal" aria-hidden="true">偏</span>}
                    <div className="lsc-bubble">
                      <p className="lsc-msg-text">{msg.text}</p>

                      {msg.showWechatCard && (
                        <div className="lsc-wx-mini-card">
                          <div>
                            <span className="mono">WECHAT · 主理人微信直连</span>
                            <strong>{site.wechat}</strong>
                            <small>长按或点击右侧按钮复制 · 手机同号</small>
                          </div>
                          <button type="button" onClick={() => void copyWechat()}>
                            {copiedWechat ? "已复制 ✓" : "复制微信号"}
                          </button>
                        </div>
                      )}

                      {msg.actions && msg.actions.length > 0 && (
                        <div className="lsc-msg-actions">
                          {msg.actions.map(act => (
                            <button
                              key={act.label}
                              type="button"
                              onClick={() => {
                                if (act.copyWechat) {
                                  void copyWechat();
                                } else if (act.target) {
                                  setOpen(false);
                                  go(act.target);
                                }
                              }}
                            >
                              {act.label} ↗
                            </button>
                          ))}
                        </div>
                      )}
                      <span className="lsc-msg-time mono">{fmtTime(msg.ts)}</span>
                    </div>
                  </div>
                ))}

                {typing && (
                  <div className="lsc-msg is-agent">
                    <span className="lsc-msg-seal" aria-hidden="true">偏</span>
                    <div className="lsc-bubble is-typing">
                      <span>客服正在整理回复</span>
                      <i /><i /><i />
                    </div>
                  </div>
                )}
              </div>

              {/* Quick Reply Chips */}
              <div className="lsc-quick-bar" aria-label="快捷提问">
                {QUICK_REPLIES.map(q => (
                  <button key={q} type="button" onClick={() => sendMessage(q)}>
                    {q}
                  </button>
                ))}
              </div>

              {/* Chat Composer */}
              <form
                className="lsc-composer"
                onSubmit={e => {
                  e.preventDefault();
                  sendMessage(draft);
                }}
              >
                <input
                  type="text"
                  value={draft}
                  onChange={e => setDraft(e.target.value)}
                  placeholder="输入您的问题（如：报价、视频定制、加微信）..."
                  aria-label="输入客服咨询消息"
                />
                <button type="submit" disabled={!draft.trim() || typing}>
                  发送
                </button>
              </form>

              <footer className="lsc-chat-foot">
                <button type="button" onClick={() => void copyChatTranscript()}>
                  {copiedBrief ? "已复制记录 ✓ 可直接粘贴到微信" : "复制聊天记录转微信"}
                </button>
                <button type="button" onClick={resetChat}>清空对话</button>
              </footer>
            </>
          ) : (
            <div className="lsc-wechat-tab">
              {/* Warm Vellum WeChat Business Card */}
              <div className="lsc-wx-card">
                <div className="lsc-wx-card-silk" aria-hidden="true" />
                <div className="lsc-wx-card-top">
                  <span className="mono">PIANPANG · OFFICIAL WECHAT</span>
                  <span className="lsc-wx-seal">微</span>
                </div>
                <h3>偏旁广告主理人微信</h3>
                <div className="lsc-wx-number mono">{site.wechat}</div>
                <p>手机与微信同号 · 支持直接发送参考图、预算范围与需求文档，工作日 15 分钟内响应。</p>
                <div className="lsc-wx-card-btns">
                  <button type="button" className="lsc-wx-copy-main" onClick={() => void copyWechat()}>
                    {copiedWechat ? "已复制微信号 18382693016 ✓" : "一键复制微信号"}
                  </button>
                  <a href={`tel:${site.wechat}`} className="lsc-wx-tel">
                    拨打电话 ↗
                  </a>
                </div>
              </div>

              {/* Direct Human Callback Ticket Form */}
              <form className="lsc-cb-form" onSubmit={submitCallbackTicket}>
                <span className="mono">LEAVE A MESSAGE · 留下人工回电/回信工单</span>
                <div className="lsc-cb-row">
                  <input
                    type="text"
                    value={cbName}
                    onChange={e => setCbName(e.target.value)}
                    placeholder="您的称呼"
                  />
                  <input
                    type="text"
                    value={cbContact}
                    onChange={e => setCbContact(e.target.value)}
                    placeholder="您的微信或手机号"
                  />
                </div>
                <textarea
                  rows={3}
                  required
                  value={cbNote}
                  onChange={e => setCbNote(e.target.value)}
                  placeholder="简要说明想做的项目（品牌/视频/海报/素材AI精修）及预期预算..."
                />
                {cbDone && <p className="lsc-cb-done">{cbDone}</p>}
                <button type="submit" className="lsc-cb-submit">
                  提交留言并生成客服工单 ↗
                </button>
              </form>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
