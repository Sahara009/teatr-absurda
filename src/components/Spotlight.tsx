"use client";
import { useEffect, useRef } from "react";

/**
 * Софит: текст почти не виден в темноте и проявляется там, куда светит луч.
 * Луч идёт из прожектора справа сверху и следует за курсором.
 * На телефоне луч сам медленно скользит по тексту.
 */
export function Spotlight() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = matchMedia("(pointer: fine)").matches;
    let tx = 0.45, ty = 0.45, x = tx, y = ty, raf = 0, visible = false, auto = !fine, t0 = performance.now();

    const apply = () => {
      const r = el.getBoundingClientRect();
      const px = x * r.width, py = y * r.height;
      // прожектор висит справа сверху
      const ox = r.width * 0.94, oy = -10;
      const dx = px - ox, dy = py - oy;
      const len = Math.hypot(dx, dy);
      const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
      el.style.setProperty("--sx", `${px.toFixed(1)}px`);
      el.style.setProperty("--sy", `${py.toFixed(1)}px`);
      el.style.setProperty("--blen", `${(len + 160).toFixed(1)}px`);
      el.style.setProperty("--bang", `${ang.toFixed(2)}deg`);
      el.style.setProperty("--bang-lamp", `${(ang - 90).toFixed(2)}deg`);
      const ir = el.querySelector(".spot-in")?.getBoundingClientRect();
      if (ir) {
        el.style.setProperty("--ox", `${(ir.left - r.left).toFixed(1)}px`);
        el.style.setProperty("--oy", `${(ir.top - r.top).toFixed(1)}px`);
      }
    };
    const tick = (now: number) => {
      raf = 0;
      if (auto && !reduce) {
        const s = (now - t0) / 1000;
        tx = 0.42 + Math.sin(s * 0.45) * 0.3;
        ty = 0.5 + Math.sin(s * 0.31 + 1) * 0.22;
      }
      x += (tx - x) * 0.1;
      y += (ty - y) * 0.1;
      apply();
      if (visible && (auto || Math.abs(tx - x) + Math.abs(ty - y) > 0.001)) raf = requestAnimationFrame(tick);
    };
    const kick = () => { if (!raf && visible) raf = requestAnimationFrame(tick); };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = el.getBoundingClientRect();
      tx = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      ty = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
      auto = false;
      kick();
    };
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; kick(); });
    io.observe(el);
    el.addEventListener("pointermove", onMove, { passive: true });
    apply();
    return () => { io.disconnect(); el.removeEventListener("pointermove", onMove); cancelAnimationFrame(raf); };
  }, []);

  const text = (
    <>
      <small className="spot-eyebrow">из-за кулис</small>
      <h2>Свет на сцену</h2>
      <p>Всё началось с драпа, которому не нашлось места ни в одном шкафу. Мы не выбросили его, а пришили рюш, и он заговорил.</p>
      <p>Так появился «Театр Абсурда»: мастерская, где обрезки тканей с производств, старые пальто и подаренные отрезы получают вторую роль.</p>
      <p>Здесь нет конвейера и одинаковых костюмов. Каждая вещь долго репетирует: её кроят, собирают, вышивают, распарывают и снова собирают, пока она не будет готова выйти к зрителю.</p>
      <p>Мы верим, что одежда может быть представлением, а обычный вторник премьерой. Нужно только, чтобы кто-то включил свет.</p>
      <span className="spot-sign">ваш Театр Абсурда</span>
    </>
  );

  return (
    <section ref={ref} className="spot" aria-label="История бренда">
      <div className="spot-beam" aria-hidden />
      <svg className="spot-lamp" viewBox="0 0 120 120" aria-hidden>
        <rect x="52" y="0" width="16" height="26" rx="3" />
        <g style={{ transform: "rotate(var(--bang-lamp, 40deg))", transformOrigin: "60px 40px" }}>
          <rect className="body" x="30" y="24" width="60" height="38" rx="8" />
          <ellipse className="lens" cx="60" cy="62" rx="26" ry="7" />
        </g>
      </svg>
      <div className="spot-in">
        <div className="spot-text dim">{text}</div>
        <div className="spot-text lit" aria-hidden>{text}</div>
      </div>
    </section>
  );
}
