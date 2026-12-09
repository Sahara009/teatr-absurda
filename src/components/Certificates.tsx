"use client";
import { useEffect, useRef } from "react";

// Подарочные сертификаты: открытки-карточки.
// На компьютере карточка переворачивается при наведении,
// на телефоне — сама, по мере прокрутки (чем ниже, тем больше повёрнута).
const CERTS = [
  { v: 500, tone: "red" },
  { v: 1000, tone: "cream" },
  { v: 2000, tone: "blue" },
] as const;

export function Certificates() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const touch = window.matchMedia("(hover: none)");
    const cards = Array.from(root.querySelectorAll<HTMLElement>(".cert"));
    let raf = 0;

    const tick = () => {
      raf = 0;
      if (!touch.matches) {
        cards.forEach((c) => c.style.removeProperty("--r"));
        return;
      }
      const vh = window.innerHeight;
      cards.forEach((c) => {
        const r = c.getBoundingClientRect();
        const mid = r.top + r.height / 2;
        // начинает поворачиваться, когда карточка на 78% высоты экрана, полностью повёрнута к 38%
        const t = Math.min(1, Math.max(0, (vh * 0.78 - mid) / (vh * 0.4)));
        const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        c.style.setProperty("--r", `${(e * 180).toFixed(1)}deg`);
      });
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(tick); };
    tick();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    touch.addEventListener?.("change", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      touch.removeEventListener?.("change", on);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className="band cert-band" id="certificates">
      <div className="wrap">
        <div className="cert-head" data-reveal>
          <h2>Подарочные сертификаты</h2>
        </div>

        <div className="cert-row" ref={ref}>
          {CERTS.map((c, i) => (
            <div key={c.v} className={`cert cert-${c.tone}`} style={{ "--i": i } as React.CSSProperties} tabIndex={0} aria-label={`Сертификат на ${c.v} ₽`}>
              <div className="cert-flip">
                <div className="cert-face front">
                  <img src={`/certs/cert-${c.v}-front.webp`} alt={`Подарочный сертификат на ${c.v} ₽`} width={1200} height={846} loading="lazy" />
                </div>
                <div className="cert-face back">
                  <img src={`/certs/cert-${c.v}-back.webp`} alt="" width={1200} height={846} loading="lazy" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
