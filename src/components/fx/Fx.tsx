"use client";
import { useEffect, useRef } from "react";
import { FX } from "@/lib/fx";

// Один слой для всех «живых» эффектов сайта. Каждый включается флагом в src/lib/fx.ts.
export function Fx() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const turb = useRef<SVGFETurbulenceElement>(null);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(pointer: fine)").matches;
    const offs: (() => void)[] = [];
    const on = <K extends keyof WindowEventMap>(t: K, f: (e: WindowEventMap[K]) => void, o?: AddEventListenerOptions) => {
      window.addEventListener(t, f, o);
      offs.push(() => window.removeEventListener(t, f));
    };

    // 1. «Кипящая» линия у нарисованных иконок: меняем зерно шума 8 раз в секунду
    if (FX.handIcons && !reduce) {
      // шум крутится только пока курсор над иконкой, иначе фильтр не пересчитывается
      let seed = 1;
      let id = 0;
      const start = (e: PointerEvent) => {
        if (id || !(e.target as HTMLElement).closest?.(".iconbtn")) return;
        id = window.setInterval(() => turb.current?.setAttribute("seed", String((seed = (seed % 5) + 1))), 125);
      };
      const stop = (e: PointerEvent) => {
        if (!id || (e.relatedTarget as HTMLElement | null)?.closest?.(".iconbtn")) return;
        clearInterval(id); id = 0;
      };
      on("pointerover", start, { passive: true });
      on("pointerout", stop, { passive: true });
      offs.push(() => clearInterval(id));
    }

    // 2. Прожектор на первом экране
    if (FX.spotlight && fine) {
      on("pointermove", (e) => {
        const el = (e.target as HTMLElement).closest<HTMLElement>("[data-spot]");
        if (!el) return;
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
        el.classList.add("lit");
      }, { passive: true });
    }

    // 3. Наклон карточек
    if (FX.cardTilt && fine && !reduce) {
      on("pointermove", (e) => {
        const card = (e.target as HTMLElement).closest<HTMLElement>(".card");
        document.querySelectorAll<HTMLElement>(".card.tilt").forEach((c) => {
          if (c !== card) { c.classList.remove("tilt"); c.style.removeProperty("--rx"); c.style.removeProperty("--ry"); }
        });
        if (!card) return;
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.classList.add("tilt");
        card.style.setProperty("--rx", `${(-y * 8).toFixed(2)}deg`);
        card.style.setProperty("--ry", `${(x * 10).toFixed(2)}deg`);
        card.style.setProperty("--gx", `${((x + 0.5) * 100).toFixed(1)}%`);
      }, { passive: true });
    }

    // 3б. Секции за пределами экрана: ставим их бесконечные анимации на паузу
    {
      const vis = new IntersectionObserver((es) => es.forEach((en) => en.target.classList.toggle("offscreen", !en.isIntersecting)), { rootMargin: "100px 0px" });
      const watch = () => document.querySelectorAll("main section, footer").forEach((n) => vis.observe(n));
      watch();
      const mo2 = new MutationObserver(watch);
      mo2.observe(document.body, { childList: true, subtree: true });
      offs.push(() => { mo2.disconnect(); vis.disconnect(); });
    }

    // 4. Появление блоков «из люка»
    let io: IntersectionObserver | null = null;
    if (FX.reveal && !reduce) {
      document.documentElement.classList.add("fx-reveal");
      io = new IntersectionObserver((es) => es.forEach((en) => en.isIntersecting && (en.target.classList.add("in"), io?.unobserve(en.target))), { rootMargin: "0px 0px -8% 0px" });
      const scan = () => document.querySelectorAll("[data-reveal]:not(.in)").forEach((n) => io!.observe(n));
      scan();
      const mo = new MutationObserver(scan);
      mo.observe(document.body, { childList: true, subtree: true });
      offs.push(() => { mo.disconnect(); io?.disconnect(); });
    }

    // 5. Искры за курсором + полёт билетика в корзину — на одном canvas
    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const size = () => { cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; };
    size();
    on("resize", size);
    let wake = () => {};
    type Spark = { x: number; y: number; vx: number; vy: number; life: number; s: number; r: number };
    const sparks: Spark[] = [];
    let last = 0;
    if (FX.cursorStars && fine && !reduce) {
      on("pointermove", (e) => {
        const now = performance.now();
        if (now - last < 28) return;
        last = now;
        sparks.push({ x: e.clientX, y: e.clientY, vx: (Math.random() - 0.5) * 0.6, vy: 0.4 + Math.random() * 0.6, life: 1, s: 3 + Math.random() * 4, r: Math.random() * 6 });
        if (sparks.length > 60) sparks.shift();
        wake();
      }, { passive: true });
    }
    const star = (x: number, y: number, s: number, r: number, a: number) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(r);
      ctx.globalAlpha = a;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 ? s * 0.42 : s;
        const ang = (i * Math.PI) / 5 - Math.PI / 2;
        ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      }
      ctx.closePath();
      ctx.fillStyle = "#e6c487";
      ctx.shadowColor = "#f0d49a";
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.restore();
    };

    type Flight = { img: HTMLImageElement; x0: number; y0: number; x1: number; y1: number; t0: number; w: number };
    const flights: Flight[] = [];
    if (FX.flyToCart) {
      on("ta:fly" as keyof WindowEventMap, (ev) => {
        const d = (ev as CustomEvent<{ x: number; y: number; img: string }>).detail;
        const target = document.getElementById("cart-icon")?.getBoundingClientRect();
        const done = () => {
          const c = document.getElementById("cart-icon");
          c?.classList.remove("bump");
          void c?.offsetWidth;
          c?.classList.add("bump");
        };
        if (!target || reduce) return done();
        const img = new Image();
        img.src = d.img;
        flights.push({ img, x0: d.x, y0: d.y, x1: target.left + target.width / 2, y1: target.top + target.height / 2, t0: performance.now(), w: 70 });
        wake();
        setTimeout(done, 760);
      });
    }

    let raf = 0;
    const loop = (now: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.x += p.vx; p.y += p.vy; p.vy += 0.03; p.life -= 0.022; p.r += 0.05;
        if (p.life <= 0) { sparks.splice(i, 1); continue; }
        star(p.x, p.y, p.s * p.life, p.r, p.life);
      }
      for (let i = flights.length - 1; i >= 0; i--) {
        const f = flights[i];
        const t = Math.min(1, (now - f.t0) / 750);
        if (t >= 1) { flights.splice(i, 1); continue; }
        const e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
        // дуга вверх, как брошенный билет
        const cx = (f.x0 + f.x1) / 2, cy = Math.min(f.y0, f.y1) - 160;
        const x = (1 - e) ** 2 * f.x0 + 2 * (1 - e) * e * cx + e * e * f.x1;
        const y = (1 - e) ** 2 * f.y0 + 2 * (1 - e) * e * cy + e * e * f.y1;
        const w = f.w * (1 - 0.75 * e), h = w * 1.25;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(e * Math.PI * 1.5);
        ctx.fillStyle = "#f8ecd0";
        ctx.strokeStyle = "#b88a4a";
        ctx.lineWidth = 2;
        ctx.shadowColor = "#0006"; ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.roundRect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8, 6);
        ctx.fill(); ctx.stroke();
        ctx.shadowBlur = 0;
        if (f.img.complete && f.img.naturalWidth) ctx.drawImage(f.img, -w / 2, -h / 2, w, h);
        ctx.restore();
        if (Math.random() < 0.6) sparks.push({ x, y, vx: (Math.random() - 0.5), vy: Math.random(), life: 0.8, s: 4, r: 0 });
      }
      // кадры крутим, только пока есть что рисовать
      raf = sparks.length || flights.length ? requestAnimationFrame(loop) : 0;
    };
    wake = () => { if (!raf) raf = requestAnimationFrame(loop); };
    offs.push(() => cancelAnimationFrame(raf));
    return () => offs.forEach((f) => f());
  }, []);

  return (
    <>
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
        <filter id="boil">
          <feTurbulence ref={turb} type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="1" />
          <feDisplacementMap in="SourceGraphic" scale="2.6" />
        </filter>
      </svg>
      <canvas ref={canvas} className="fx-canvas" aria-hidden="true" />
    </>
  );
}

// Запуск полёта товара в корзину из любой кнопки «В корзину»
export function flyToCart(from: HTMLElement | null, img: string) {
  if (!from) return;
  const card = from.closest(".card")?.querySelector(".ph img") ?? from.closest(".pgrid")?.querySelector(".gallery .main img") ?? null;
  const r = (card ?? from).getBoundingClientRect();
  window.dispatchEvent(new CustomEvent("ta:fly", { detail: { x: r.left + r.width / 2, y: r.top + r.height / 2, img } }));
}
