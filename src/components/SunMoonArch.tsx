"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

/**
 * Длинная секция во всю ширину: бежевое полотно «старой бумаги» с круглым куполом сверху и снизу.
 * Купол — дуга окружности R=641 на ширине 1000 (высота 24% ширины), форму задаёт маска в CSS (.sm-paper).
 * Внутри купола — тонкая золотая дуга помягче, она не выходит за края бумаги
 * и переливается при прокрутке; по верхней катится луна, по нижней — солнце.
 */
const W = 1000, H = 240;
// золотая дуга: от края до края экрана, мягче купола (R≈919) и целиком внутри бумаги
const LINE_TOP = "M0 238 A919 919 0 0 1 1000 238";
const LINE_BOT = "M0 2 A919 919 0 0 0 1000 2";
const STARS = [0.14, 0.86];
const SHINE = 700; // длина одного «перелива» в единицах viewBox


// луна и солнце — золотые фигурки с фото (фон вырезан), public/deco/sm-*.webp
function Moon() {
  return <img src="/deco/sm-moon.webp" alt="" width={296} height={297} loading="lazy" decoding="async" />;
}

function Sun() {
  return <img src="/deco/sm-sun.webp" alt="" width={289} height={283} loading="lazy" decoding="async" />;
}

type CapRefs = { box: HTMLDivElement | null; path: SVGPathElement | null; grad: SVGLinearGradientElement | null; orb: HTMLSpanElement | null; stars: (HTMLSpanElement | null)[] };

function Cap({ side, refs }: { side: "top" | "bot"; refs: CapRefs }) {
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const top = side === "top";
  return (
    <div className={`sm-cap ${side}`} ref={(d) => { refs.box = d; }} aria-hidden="true">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        <defs>
          <linearGradient id={`g${id}`} ref={(g) => { refs.grad = g; }} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={SHINE} y2="0" spreadMethod="repeat">
            <stop offset="0" stopColor="#8a5a26" />
            <stop offset=".22" stopColor="#c9954f" />
            <stop offset=".4" stopColor="#fff3cf" />
            <stop offset=".5" stopColor="#ffe08f" />
            <stop offset=".62" stopColor="#c9954f" />
            <stop offset=".82" stopColor="#7a4a22" />
            <stop offset="1" stopColor="#8a5a26" />
          </linearGradient>
          <filter id={`b${id}`} x="-5%" y="-20%" width="110%" height="140%"><feGaussianBlur stdDeviation="3" /></filter>
        </defs>
        <path className="sm-glow" d={top ? LINE_TOP : LINE_BOT} stroke={`url(#g${id})`} filter={`url(#b${id})`} />
        <path className="sm-gold" ref={(p) => { refs.path = p; }} d={top ? LINE_TOP : LINE_BOT} stroke={`url(#g${id})`} />
      </svg>
      {STARS.map((_, i) => (
        <span key={i} className="sm-star" ref={(d) => { refs.stars[i] = d; }}><img src="/deco/sm-star.webp" alt="" width={80} height={72} loading="lazy" decoding="async" /></span>
      ))}
      <span className={`sm-orb ${top ? "moon" : "sun"}`} ref={(d) => { refs.orb = d; }}>{top ? <Moon /> : <Sun />}</span>
    </div>
  );
}

export function SunMoonArch({ children, className = "", id }: { children: ReactNode; className?: string; id?: string }) {
  const host = useRef<HTMLElement>(null);
  const topR = useRef<CapRefs>({ box: null, path: null, grad: null, orb: null, stars: [] }).current;
  const botR = useRef<CapRefs>({ box: null, path: null, grad: null, orb: null, stars: [] }).current;

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, visible = true;

    const at = (c: CapRefs, t: number) => {
      const pt = c.path!.getPointAtLength(c.path!.getTotalLength() * t);
      return [(pt.x / W) * c.box!.clientWidth, (pt.y / H) * c.box!.clientHeight] as const;
    };
    const put = (n: HTMLElement | null, x: number, y: number, rot = 0) => {
      if (n) n.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%) rotate(${rot.toFixed(1)}deg)`;
    };
    // 0 — купол только показался снизу, 1 — ушёл за верх экрана
    const progress = (box: HTMLElement) => {
      if (reduce) return 0.5;
      const r = box.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)));
      return p * p * (3 - 2 * p);
    };

    const upd = () => {
      raf = 0;
      if (!topR.box || !topR.path || !botR.box || !botR.path) return;
      // луна: слева направо
      const em = progress(topR.box);
      const tm = 0.12 + em * 0.76;
      const [mx, my] = at(topR, tm);
      put(topR.orb, mx, my, (tm - 0.5) * 30);
      // солнце: справа налево, слегка покачивается
      const es = progress(botR.box);
      const ts = 0.88 - es * 0.76;
      const [sx, sy] = at(botR, ts);
      put(botR.orb, sx, sy, (0.5 - ts) * 40);
      for (const c of [topR, botR]) STARS.forEach((t, i) => { const [x, y] = at(c, t); put(c.stars[i], x, y); });
      // перелив золота: блик бежит по линиям вслед за прокруткой
      if (!reduce) {
        const off = (scrollY * 0.9) % SHINE;
        topR.grad?.setAttribute("gradientTransform", `translate(${off.toFixed(1)} 0)`);
        botR.grad?.setAttribute("gradientTransform", `translate(${(-off).toFixed(1)} 0)`);
      }
    };
    const on = () => { if (visible && !raf) raf = requestAnimationFrame(upd); };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; on(); }, { rootMargin: "200px 0px" });
    io.observe(el);

    upd();
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    return () => { io.disconnect(); removeEventListener("scroll", on); removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, [topR, botR]);

  return (
    <section ref={host} className={`sm-band ${className}`} id={id}>
      <div className="sm-paper-wrap" aria-hidden="true"><div className="sm-paper" /></div>
      <Cap side="top" refs={topR} />
      <div className="sm-mid">{children}</div>
      <Cap side="bot" refs={botR} />
    </section>
  );
}
