"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Первый экран: иллюстрация-мастерская на сцене, бархатные шторы по бокам.
 * Объём: сцена слегка поворачивается за курсором (perspective + rotate),
 * а слои (небо, шторы, золотая пыль) смещаются с разной скоростью.
 * На телефоне — от наклона устройства (если браузер даёт без запроса), иначе статично.
 */
export function AtelierHero({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let tx = 0, ty = 0, x = 0, y = 0, raf = 0, visible = true;
    const tick = () => {
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      el.style.setProperty("--px", x.toFixed(4));
      el.style.setProperty("--py", y.toFixed(4));
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.0005 && visible ? requestAnimationFrame(tick) : 0;
    };
    const kick = () => { if (!raf && visible) raf = requestAnimationFrame(tick); };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = el.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      kick();
    };
    const onLeave = () => { tx = 0; ty = 0; kick(); };

    let base: number | null = null;
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      if (base == null) base = e.beta;
      tx = Math.max(-1, Math.min(1, e.gamma / 20));
      ty = Math.max(-1, Math.min(1, (e.beta - base) / 20));
      kick();
    };

    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) kick(); });
    io.observe(el);

    const coarse = matchMedia("(pointer: coarse)").matches;
    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", onLeave);
    // iOS требует разрешения на датчики — там просто остаётся статичная сцена
    const needsPerm = typeof (DeviceOrientationEvent as unknown as { requestPermission?: unknown }).requestPermission === "function";
    if (coarse && !needsPerm) window.addEventListener("deviceorientation", onTilt, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("deviceorientation", onTilt);
    };
  }, []);

  return (
    <section ref={ref} className="band stage atelier ruffle" data-spot>
      <div className="at-sky" aria-hidden />
      <div className="at-stage" aria-hidden>
        <div className="at-tilt">
          <picture>
            {/* картинка увеличена нейросетью в 2 раза; большим экранам — крупная версия */}
            <source media="(max-width:760px)" srcSet="/hero/atelier-900.webp" />
            <source media="(min-width:1500px), (min-resolution:1.5dppx)" srcSet="/hero/atelier-2400.webp" />
            <img src="/hero/atelier.webp" alt="" width={1600} height={1165} fetchPriority="high" decoding="async" />
          </picture>
          <span className="at-glow l" />
          <span className="at-glow r" />
        </div>
      </div>
      <div className="at-dust" aria-hidden>
        {Array.from({ length: 10 }, (_, i) => <i key={i} />)}
      </div>
      <img className="at-cur l" src="/hero/curtain-l.webp" alt="" aria-hidden />
      <img className="at-cur r" src="/hero/curtain-r.webp" alt="" aria-hidden />
      {children}
    </section>
  );
}
