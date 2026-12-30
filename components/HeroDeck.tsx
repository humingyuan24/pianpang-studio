"use client";

import { useEffect, useRef, useState } from "react";

/* ============================================================
   首屏动态组件
   1. FlipWords：关键词纵向翻转，接住大标题
   2. HeroDeck：可交互 3D 反转字卡，自动翻转 + 鼠标视差
   ============================================================ */

const WORDS = ["海报抓人", "品牌立住", "短片带风", "文案接地气"];

export function FlipWords() {
  const [index, setIndex] = useState(0);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  useEffect(() => {
    if (reduced) return;
    const timer = window.setInterval(() => setIndex(i => (i + 1) % WORDS.length), 2200);
    return () => window.clearInterval(timer);
  }, [reduced]);

  return (
    <p className="hero-flip-line">
      小预算也能
      <span className="fw-window" aria-label={WORDS[index]}>
        <span className="fw-track" style={reduced ? undefined : { transform: `translateY(-${index * 1.32}em)` }}>
          {WORDS.map(word => <i key={word}>{word}</i>)}
        </span>
      </span>，几百块也整得板正。
    </p>
  );
}

export function HeroDeck() {
  const [flipped, setFlipped] = useState(false);
  const [reduced, setReduced] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  useEffect(() => {
    if (reduced) return;
    const timer = window.setInterval(() => setFlipped(v => !v), 4300);
    return () => window.clearInterval(timer);
  }, [reduced]);

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (reduced || event.pointerType === "touch") return;
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty("--rx", `${(-y * 7).toFixed(2)}deg`);
    el.style.setProperty("--ry", `${(x * 9).toFixed(2)}deg`);
    el.style.setProperty("--mx", `${((x + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty("--my", `${((y + 0.5) * 100).toFixed(1)}%`);
  };

  const resetTilt = () => {
    const el = stageRef.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return (
    <div className="hero-deck" aria-label="偏旁广告能力展示卡">
      <div className="hd-halo" aria-hidden="true" />
      <div className="hd-grid-lines" aria-hidden="true" />
      <div className="hd-orbit hd-orbit-a" aria-hidden="true"><i /></div>
      <div className="hd-orbit hd-orbit-b" aria-hidden="true" />

      <div
        ref={stageRef}
        className={"hd-stage" + (reduced ? " is-reduced" : "")}
        onPointerMove={onPointerMove}
        onPointerLeave={resetTilt}
      >
        <button
          type="button"
          className={"hd-card" + (flipped ? " is-flipped" : "")}
          onClick={() => setFlipped(v => !v)}
          aria-pressed={flipped}
          aria-label={flipped ? "翻转到偏旁正面" : "翻转到实在价格面"}
        >
          <span className="hd-face hd-front">
            <span className="hd-sheen" aria-hidden="true" />
            <span className="hd-top mono">
              <b>PIANPANG / RADICAL LAB</b>
              <i>01</i>
            </span>
            <span className="hd-glyph" aria-hidden="true">偏</span>
            <span className="hd-vertical mono">BRAND · PRINT · FILM · COPY</span>
            <span className="hd-bottom">
              <span>品牌识别 / 海报物料 / 短片文案</span>
              <em className="mono">FLIP ↻</em>
            </span>
          </span>

          <span className="hd-face hd-back">
            <span className="hd-sheen" aria-hidden="true" />
            <span className="hd-top mono">
              <b>REAL PRICE / NO ROUTINE</b>
              <i>¥229</i>
            </span>
            <span className="hd-back-title">小单也有<br /><strong>源文件。</strong></span>
            <span className="hd-price">几百块 <small>起步 · 明码算账</small></span>
            <span className="hd-bottom">
              <span>合同 / 发票 / 修改轮次写清楚</span>
              <em className="mono">BACK ↻</em>
            </span>
          </span>
        </button>
      </div>

      <div className="hd-chip hd-chip-a">
        <i /> 实在价 · 不玩套路
      </div>
      <div className="hd-chip hd-chip-b">3–14 天起步交付</div>
      <div className="hd-chip hd-chip-c">方案单可直接拍</div>
      <div className="hd-stamp" aria-hidden="true">靠谱<br />板正</div>
    </div>
  );
}
