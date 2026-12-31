"use client";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { caseImage, site } from "@/content/site";
import { useStudioScroll } from "./SmoothScrollProvider";

const pad = (n: number) => String(n + 1).padStart(2, "0");

/* ============================================================
   SCENE 01 · 粒子开场 — 水下蓝的光束与缓慢流动的粒子
   ============================================================ */
export function ParticleCanvas({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    let w = 0, h = 0, dpr = 1, t = 0, raf = 0, visible = true;
    type Dot = { x: number; y: number; z: number; r: number; ph: number; sp: number; big: boolean };
    let dots: Dot[] = [];
    const pointer = { x: -9999, y: -9999, active: false };

    // warm champagne gold & crystal dust sprite
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 64;
    const sctx = sprite.getContext("2d")!;
    const sg = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    sg.addColorStop(0, "rgba(255,248,230,1)");
    sg.addColorStop(.24, "rgba(232,196,128,.82)");
    sg.addColorStop(.58, "rgba(128,168,214,.22)");
    sg.addColorStop(1, "rgba(12,24,48,0)");
    sctx.fillStyle = sg;
    sctx.fillRect(0, 0, 64, 64);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width; h = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 1.6);
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(950, Math.max(240, (w * h) / 1750)));
      dots = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        z: .25 + Math.random() * .75, r: .32 + Math.random() * 1.5,
        ph: Math.random() * Math.PI * 2, sp: .45 + Math.random() * .9,
        big: Math.random() < .045,
      }));
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const move = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left; pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };
    const leave = () => { pointer.active = false; };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);

    const step = () => {
      t += .016;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      for (const d of dots) {
        // slow aquatic flow field: a diagonal current falling from the light at top center
        const a = Math.sin(d.y * .0045 + t * .32 + d.x * .0012) * .95
          + Math.cos(d.x * .0034 - t * .21 + d.y * .0009) * .8;
        let vx = Math.sin(a) * .42 * d.sp - .12 * d.sp;
        let vy = (.2 + .5 * d.z) * d.sp + Math.cos(a * .7) * .26;
        if (pointer.active) {
          const dx = d.x - pointer.x, dy = d.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 180 && dist > .01) {
            const f = (1 - dist / 180) * 2.1;
            vx += (-dy / dist * .9 + dx / dist * .65) * f;
            vy += (dx / dist * .9 + dy / dist * .65) * f - f * .28;
          }
        }
        d.x += vx; d.y += vy;
        if (d.y > h + 14) { d.y = -14; d.x = Math.random() * w; }
        if (d.x < -14) d.x = w + 14; else if (d.x > w + 14) d.x = -14;
        const twinkle = .5 + .5 * Math.sin(t * 1.6 + d.ph);
        const size = d.r * (1 + d.z * 2.5) * (d.big ? 11 : 4.4);
        ctx.globalAlpha = (d.big ? .10 : (.08 + .72 * d.z) * twinkle * .88);
        ctx.drawImage(sprite, d.x - size / 2, d.y - size / 2, size, size);
      }
      // light from above: a soft cone of bright motes
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    };

    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (visible && !reduced.matches) step();
    };
    if (reduced.matches) step(); else frame();

    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: .02 });
    io.observe(canvas);
    const onMedia = () => { if (reduced.matches) step(); };
    reduced.addEventListener("change", onMedia);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect(); io.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      reduced.removeEventListener("change", onMedia);
    };
  }, []);
  return <canvas ref={ref} className={className} aria-hidden="true" />;
}

/* ============================================================
   SCENE 02 · 环绕作品 — 围绕中心灯管的 3D 旋转画廊
   ============================================================ */
function CoreArt() {
  return <svg viewBox="0 0 260 520" aria-hidden="true">
    <defs>
      <linearGradient id="core-bar" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffffff" stopOpacity=".98" />
        <stop offset=".5" stopColor="#bcd6ff" stopOpacity=".85" />
        <stop offset="1" stopColor="#5f86ff" stopOpacity=".25" />
      </linearGradient>
      <radialGradient id="core-halo" cx="50%" cy="38%" r="55%">
        <stop offset="0" stopColor="#9dc3ff" stopOpacity=".55" />
        <stop offset=".55" stopColor="#3c63ff" stopOpacity=".18" />
        <stop offset="1" stopColor="#0a1020" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="core-cable" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#eaf2ff" stopOpacity=".75" />
        <stop offset="1" stopColor="#6f8fcc" stopOpacity=".12" />
      </linearGradient>
    </defs>
    <ellipse cx="130" cy="190" rx="128" ry="200" fill="url(#core-halo)" />
    <g fill="none" stroke="url(#core-cable)" strokeWidth="1.4">
      <path d="M118 26 C 62 110, 54 250, 104 420" />
      <path d="M142 26 C 198 110, 206 250, 156 420" />
      <path d="M122 40 C 88 150, 96 300, 118 470" />
      <path d="M138 40 C 172 150, 164 300, 142 470" />
      <path d="M112 60 C 40 150, 34 320, 92 488" />
      <path d="M148 60 C 220 150, 226 320, 168 488" />
    </g>
    <g fill="none" stroke="#dbe8ff" strokeOpacity=".32" strokeWidth="1">
      <ellipse cx="130" cy="44" rx="30" ry="7" />
      <ellipse cx="130" cy="150" rx="44" ry="10" />
      <ellipse cx="130" cy="300" rx="46" ry="11" />
      <ellipse cx="130" cy="440" rx="38" ry="9" />
    </g>
    <rect x="116" y="20" width="28" height="450" rx="14" fill="url(#core-bar)" opacity=".88" />
    <rect x="124" y="30" width="12" height="430" rx="6" fill="#ffffff" opacity=".85" />
    <rect x="86" y="150" width="88" height="2" fill="#dbe8ff" opacity=".35" />
    <rect x="80" y="300" width="100" height="2" fill="#dbe8ff" opacity=".3" />
  </svg>;
}

export function OrbitWorks({ open }: { open: (i: number) => void }) {
  const n = site.works.length;
  const step = 360 / n;
  const stage = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [front, setFront] = useState(0);
  const s = useRef({
    angle: 0, target: 0, dragging: false, moved: false, startX: 0, startAngle: 0,
    lastX: 0, lastT: 0, vel: 0, autoUntil: 0, nextAt: 0, visible: true, idx: 0,
  });

  useEffect(() => {
    const el = stage.current, rg = ring.current;
    if (!el || !rg) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    s.current.nextAt = performance.now() + 3600;
    let raf = 0;
    const tick = (now: number) => {
      const st = s.current;
      if (st.visible && !reduced.matches) {
        if (!st.dragging && now > st.autoUntil && now > st.nextAt) {
          const k = Math.round(-st.target / step);
          st.target = -(k + 1) * step;
          st.nextAt = now + 4600;
        }
        st.angle += (st.target - st.angle) * .085;
      } else if (st.visible && reduced.matches) {
        st.angle = st.target;
      }
      rg.style.transform = `translateZ(calc(var(--orbit-r) * -1)) rotateY(${st.angle.toFixed(2)}deg)`;
      const idx = ((Math.round(-st.angle / step) % n) + n) % n;
      if (idx !== st.idx) { st.idx = idx; setFront(idx); }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const io = new IntersectionObserver(([entry]) => { s.current.visible = entry.isIntersecting; }, { threshold: .05 });
    io.observe(el);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [n, step]);

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const st = s.current;
    st.dragging = true; st.moved = false; st.startX = e.clientX; st.startAngle = st.target;
    st.lastX = e.clientX; st.lastT = performance.now(); st.vel = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.classList.add("is-dragging");
  };
  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = s.current;
    if (!st.dragging) return;
    const dx = e.clientX - st.startX;
    if (Math.abs(dx) > 6) st.moved = true;
    const now = performance.now();
    const dt = Math.max(1, now - st.lastT);
    st.vel = (e.clientX - st.lastX) / dt;
    st.lastX = e.clientX; st.lastT = now;
    st.target = st.startAngle + dx * .32;
  };
  const onUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const st = s.current;
    if (!st.dragging) return;
    st.dragging = false;
    e.currentTarget.classList.remove("is-dragging");
    st.target += Math.max(-90, Math.min(90, st.vel * 180));
    st.target = -Math.round(-st.target / step) * step;
    st.autoUntil = performance.now() + 5000;
    st.nextAt = st.autoUntil;
    window.setTimeout(() => { st.moved = false; }, 30);
  };
  const jump = (dir: 1 | -1) => {
    const st = s.current;
    st.nextAt = performance.now() + 5600; st.autoUntil = 0;
    const k = Math.round(-st.target / step);
    st.target = -(k + dir) * step;
  };
  const face = (i: number) => {
    const st = s.current;
    st.nextAt = performance.now() + 4800; st.autoUntil = 0;
    let d = -i * step;
    d -= Math.round((d - st.target) / 360) * 360;
    st.target = d;
  };
  const activate = (i: number) => {
    if (s.current.moved) return;
    if (i === front) open(i); else face(i);
  };

  const current = site.works[front];
  return <section id="works" className="works orbit" aria-label="精选案例 · 环绕画廊">
    <div className="orbit-stage page-pad">
      <div className="orbit-head">
        <div className="orbit-head-title">
          <div className="section-tag mono"><i />ORBIT GALLERY <span>/ 环绕作品</span></div>
        </div>
        <div className="orbit-controls" role="group" aria-label="旋转作品集">
          <span className="mono">SCENE 02 / 04 — {pad(front)} / {pad(n - 1)}</span>
          <button type="button" aria-label="上一个案例" onClick={() => jump(-1)}>←</button>
          <button type="button" aria-label="下一个案例" onClick={() => jump(1)}>→</button>
        </div>
      </div>
      <div className="orbit-3d" ref={stage} role="group" aria-roledescription="旋转画廊" aria-label="拖动画面或使用左右按钮，环绕浏览作品"
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        <div className="orbit-halo" aria-hidden="true" />
        <div className="orbit-ring" ref={ring} style={{ "--step": step + "deg" } as CSSProperties}>
          <div className="orbit-core" aria-hidden="true"><CoreArt /></div>
          {site.works.map((work, i) => <button type="button" key={work.name} data-index={i}
            className={"orbit-card" + (work.visualTreatment === "campaign-poster" ? " orbit-card-poster" : "") + (i === front ? " is-front" : "")}
            style={{ "--i": i } as CSSProperties} onClick={() => activate(i)}
            aria-label={`${work.name}：${work.title}${i === front ? "，打开案例" : "，转到正面"}`}>
            <span className="orbit-card-inner">
              <img src={caseImage(work)} alt={work.alt} draggable={false} />
              <span className="orbit-card-label">
                <span className="mono">{pad(i)} / {work.tags[0]}</span>
                <strong>{work.name}</strong>
                <span className="mono orbit-open">{i === front ? "打开案例 ↗" : "转到正面"}</span>
              </span>
              {work.film && <span className="orbit-film mono"><span aria-hidden="true">▶</span> FILM · 00:15</span>}
            </span>
          </button>)}
        </div>
        <div className="orbit-floor" aria-hidden="true" />
      </div>
      <div className="orbit-caption">
        <div>
          <span className="mono">{pad(front)} — {current.tags.join(" / ")}</span>
          <h2>{current.name}</h2>
          <p>{current.title}</p>
        </div>
        <button type="button" className="orbit-open-btn" onClick={() => open(front)}>打开案例 <span>↗</span></button>
      </div>
    </div>
  </section>;
}

/* ============================================================
   SCENE 03 · 灯带空间 — 从天花垂落、沿地面铺开的光纤
   ============================================================ */
export function LightFieldCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let w = 0, h = 0, dpr = 1, t = 0, raf = 0, visible = true;
    const pointer = { x: .5, active: false };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width; h = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(canvas);
    const move = (e: PointerEvent) => { if (e.pointerType === "touch") return; pointer.x = e.clientX / window.innerWidth; pointer.active = true; };
    window.addEventListener("pointermove", move, { passive: true });

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      const small = w < 760;
      const S = small ? 26 : 46, F = small ? 26 : 44;
      const cx = w * ((pointer.active ? pointer.x : .5) * .08 + (.5 - .04));
      const floorY = h * .87;
      const sway = Math.sin(t * .35) * w * .012;

      // vertical column of golden Tyndall light
      const col = ctx.createLinearGradient(cx - w * .09, 0, cx + w * .09, 0);
      col.addColorStop(0, "rgba(216,178,108,0)");
      col.addColorStop(.45, "rgba(230,196,132,.11)");
      col.addColorStop(.5, "rgba(255,242,212,.22)");
      col.addColorStop(.55, "rgba(230,196,132,.11)");
      col.addColorStop(1, "rgba(216,178,108,0)");
      ctx.fillStyle = col;
      ctx.fillRect(cx - w * .09, 0, w * .18, floorY);

      // hanging strands
      for (let i = 0; i < S; i++) {
        const k = i / (S - 1), t0 = k * 2 - 1;
        const topX = cx + t0 * w * .62;
        const c1x = topX + t0 * w * .05 + Math.sin(t * .4 + i * .7) * (8 + Math.abs(t0) * 16);
        const c2x = cx + t0 * w * .06 + sway + Math.sin(t * .55 + i * .5) * 12;
        const endX = cx + t0 * w * .022;
        const alpha = .04 + .12 * Math.sin(Math.PI * Math.min(1, Math.max(0, k)));
        ctx.beginPath();
        ctx.moveTo(topX, -20);
        ctx.bezierCurveTo(c1x, h * .34, c2x, h * .62, endX, floorY);
        ctx.lineWidth = 6;
        ctx.strokeStyle = `rgba(212,175,106,${alpha})`;
        ctx.stroke();
        ctx.lineWidth = 1;
        ctx.strokeStyle = `rgba(252,236,204,${alpha * 1.6})`;
        ctx.stroke();
      }
      // floor strands spreading from the column
      for (let i = 0; i < F; i++) {
        const k = i / (F - 1), t0 = k * 2 - 1;
        const startX = cx + t0 * w * .016;
        const endX = cx + t0 * w * .64;
        const alpha = .035 + .11 * Math.sin(Math.PI * Math.min(1, Math.max(0, k)));
        ctx.beginPath();
        ctx.moveTo(startX, floorY);
        ctx.bezierCurveTo(cx + t0 * w * .045, floorY + (h - floorY) * .16, cx + t0 * w * .3, h * .985, endX, h * .985);
        ctx.lineWidth = 5;
        ctx.strokeStyle = `rgba(212,175,106,${alpha})`;
        ctx.stroke();
        ctx.lineWidth = 1;
        ctx.strokeStyle = `rgba(252,236,204,${alpha * 1.6})`;
        ctx.stroke();
      }
      // glow where strands meet the floor
      const g = ctx.createRadialGradient(cx, floorY, 0, cx, floorY, w * .3);
      g.addColorStop(0, "rgba(232,196,128,.24)");
      g.addColorStop(.4, "rgba(182,138,72,.08)");
      g.addColorStop(1, "rgba(8,14,26,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(cx, floorY, w * .3, h * .2, 0, 0, Math.PI * 2);
      ctx.fill();
      // drifting golden dust
      for (let i = 0; i < (small ? 30 : 60); i++) {
        const px = cx + Math.sin(i * 12.9898 + t * .12 * (1 + (i % 3))) * w * (.06 + (i % 9) * .06);
        const py = ((i * 173.3 + t * (8 + (i % 5) * 4)) % h);
        const r = 1 + (i % 3) * .6;
        ctx.fillStyle = `rgba(244,216,156,${.18 + (i % 5) * .08})`;
        ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
    };

    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible || reduced.matches) return;
      t += .016; draw();
    };
    if (reduced.matches) draw(); else frame();
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: .02 });
    io.observe(canvas);

    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      window.removeEventListener("pointermove", move);
    };
  }, []);
  return <canvas ref={ref} className="statement-canvas" aria-hidden="true" />;
}

/* ============================================================
   SCENE 04 · 机械镜面 — 每一片镜子都回应观众的动作
   ============================================================ */
const MIRROR_COLS = 7;
const MIRROR_ROWS = 6;

export function MirrorField() {
  const { go } = useStudioScroll();
  const wrap = useRef<HTMLDivElement>(null);
  const wall = useRef<HTMLDivElement>(null);
  const floorElRef = useRef<HTMLDivElement>(null);
  const tiles = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const wrapEl = wrap.current, wallEl = wall.current, floorEl = floorElRef.current;
    if (!wrapEl || !wallEl) return;
    const list = tiles.current.filter(Boolean) as HTMLSpanElement[];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const st = { tx: 0, ty: 0, x: 0, y: 0, hasPointer: false, visible: true, raf: 0 };
    const cols = MIRROR_COLS, rows = MIRROR_ROWS;

    const onMove = (e: PointerEvent) => {
      const r = wrapEl.getBoundingClientRect();
      const nx = (e.clientX - (r.left + r.width / 2)) / (Math.max(1, r.width / 2));
      const ny = (e.clientY - (r.top + r.height / 2)) / (Math.max(1, r.height / 2));
      st.tx = Math.max(-1, Math.min(1, nx));
      st.ty = Math.max(-1, Math.min(1, ny));
      st.hasPointer = true;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onMove, { passive: true });
    const io = new IntersectionObserver(([entry]) => { st.visible = entry.isIntersecting; }, { threshold: .05 });
    io.observe(wrapEl);

    let t = 0;
    // every mirror reflects a slightly different part of the room: reveal + tint variation per tile
    list.forEach((el, i) => {
      const c = i % cols, r = Math.floor(i / cols);
      const jitterA = ((i * 53) % 11 - 5) * 1.6, jitterB = ((i * 29) % 9 - 4) * 1.8;
      el.style.setProperty("--ox", (((c / (cols - 1)) * 2 - 1) * 34 + jitterA).toFixed(1) + "%");
      el.style.setProperty("--oy", (((r / (rows - 1)) * 2 - 1) * 30 + jitterB).toFixed(1) + "%");
      el.style.setProperty("--k", (0.66 + ((i * 37) % 11) * 0.032).toFixed(2));
    });
    const paint = () => {
      st.raf = requestAnimationFrame(paint);
      if (!st.visible) return;
      if (!reduced.matches) t += .016;
      // gentle idle sway when the visitor has not moved yet (and on touch devices)
      if (!st.hasPointer || window.matchMedia("(hover: none)").matches) {
        st.tx = Math.sin(t * .55) * .55;
        st.ty = Math.cos(t * .4) * .35;
      }
      st.x += (st.tx - st.x) * .08;
      st.y += (st.ty - st.y) * .08;
      const x = st.x, y = st.y;
      for (let i = 0; i < list.length; i++) {
        const c = i % cols, r = Math.floor(i / cols);
        const offX = (c / (cols - 1)) * 2 - 1;
        const offY = (r / (rows - 1)) * 2 - 1;
        const wave = Math.sin(t * 1.1 + c * .55 + r * .4) * 2.2;
        const ry = x * 32 + offX * 8 + wave;
        const rx = -y * 24 + offY * 4 + Math.cos(t * .9 + r * .5) * 1.4;
        list[i].style.transform = `rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg)`;
      }
      wallEl.style.setProperty("--mx", (50 + x * 34) + "%");
      wallEl.style.setProperty("--my", (50 + y * 34) + "%");
      floorEl?.style.setProperty("--gx", (50 + x * 26) + "%");
    };
    st.raf = requestAnimationFrame(paint);

    return () => {
      cancelAnimationFrame(st.raf); io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
    };
  }, []);

  return <section id="mirror" className="mirror" aria-labelledby="mirror-title">
    <div className="mirror-inner page-pad">
      <div className="mirror-copy">
        <div className="section-tag mono"><i />MECHANICAL MIRROR <span>/ 场景 04</span></div>
        <h2 id="mirror-title">把想法，<br />照进现实。</h2>
        <p>四十二片镜子会跟着你的动作转动，光斑落在地上。品牌也一样——它在被人看见的那一刻，才真正成立。</p>
        <button type="button" className="mirror-cta" onClick={() => go("contact")}>聊聊你的品牌 <span>↗</span></button>
      </div>
      <div className="mirror-wall-wrap" ref={wrap} aria-hidden="true">
        <div className="mirror-wall" ref={wall}>
          {Array.from({ length: MIRROR_COLS * MIRROR_ROWS }, (_, i) =>
            <span className="mirror-tile" key={i} ref={el => { tiles.current[i] = el; }}><i /></span>)}
        </div>
        <div className="mirror-floor" ref={floorElRef}><i /></div>
      </div>
    </div>
    <div className="mirror-meta mono page-pad" aria-hidden="true"><span>SCENE 04 / 04 — 机械镜面</span><span>42 MIRRORS · FOLLOW THE POINTER</span></div>
  </section>;
}