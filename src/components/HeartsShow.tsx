"use client";

import { useEffect, useRef, useState } from "react";

// Сердечки-брелоки (фото с вырезанным фоном, public/hearts). Названия — рабочие, можно поменять.
const PRICE = "1 000 ₽";
const HEARTS: { src: string; w: number; name: string; note: string }[] = [
  { src: "/hearts/heart-01.webp", w: 726, name: "Капучино", note: "вязаное сердце, атласный рюш, жемчуг и бантик" },
  { src: "/hearts/heart-03.webp", w: 766, name: "Молочный шоколад", note: "медный атлас и бархатная лента" },
  { src: "/hearts/heart-06.webp", w: 747, name: "Вишня в шоколаде", note: "алое плиссе, красные бусины" },
  { src: "/hearts/heart-07.webp", w: 727, name: "Пудра", note: "пыльная роза, жемчужный бант" },
  { src: "/hearts/heart-08.webp", w: 739, name: "Червонная дама", note: "красное сукно, чёрный атлас, брошь" },
];

/**
 * Витрина сердечек: секция закрепляется на экране, в центре всегда одно сердечко.
 * При прокрутке невидимая горизонтальная граница идёт снизу вверх: над ней ещё текущее сердце,
 * под ней уже следующее — оно лежит «вторым слоем» и проявляется по линии. На каждом сердце пауза.
 */
export function HeartsShow() {
  const host = useRef<HTMLElement>(null);
  const items = useRef<(HTMLDivElement | null)[]>([]);
  const [cur, setCur] = useState(0);
  const n = HEARTS.length;

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, last = -1, visible = false;
    const upd = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, el.offsetHeight - innerHeight)));
      const raw = p * (n - 1);
      const i = Math.min(n - 1, Math.floor(raw));
      const f = raw - i;
      // пауза на каждом сердце: двигаемся только в середине отрезка
      const g = reduce ? Math.round(f) : (() => { const x = Math.min(1, Math.max(0, (f - 0.22) / 0.56)); return x * x * (3 - 2 * x); })();
      const t = i + g;
      items.current.forEach((d, k) => {
        if (!d) return;
        let clip = "inset(0 0 100% 0)", vis = "hidden";
        if (k === i) { clip = `inset(-15% -15% ${g < 0.001 ? "-15" : (g * 100).toFixed(2)}% -15%)`; vis = "visible"; }
        else if (k === i + 1 && g > 0) { clip = `inset(${((1 - g) * 100).toFixed(2)}% -15% -15% -15%)`; vis = "visible"; }
        d.style.clipPath = clip;
        d.style.visibility = vis;
      });
      const show = Math.round(t);
      if (show !== last) { last = show; setCur(show); }
    };
    const on = () => { if (visible && !raf) raf = requestAnimationFrame(upd); };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; on(); });
    io.observe(el);
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    upd();
    return () => { io.disconnect(); removeEventListener("scroll", on); removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, [n]);

  const h = HEARTS[cur];
  return (
    <section ref={host} className="hs" style={{ ["--n" as string]: n }} aria-label="Сердечки-брелоки">
      <div className="hs-sticky">
        <div className="hs-stage">
          <div className="hs-sway">
            {HEARTS.map((it, k) => (
              <div key={it.src} className="hs-item" ref={(d) => { items.current[k] = d; }} style={{ zIndex: n - k }} aria-hidden={k !== cur}>
                <img src={it.src} alt={`Сердечко-брелок «${it.name}»`} width={it.w} height={760} loading={k < 2 ? "eager" : "lazy"} decoding="async" />
              </div>
            ))}
          </div>
        </div>
        <div className="hs-info">
          <small className="hs-eyebrow">брелоки ручной работы</small>
          <h2>Сердечки</h2>
          <p className="hs-price">{PRICE}</p>
          <div className="hs-now" key={cur}>
            <b>«{h.name}»</b>
            <span>{h.note}</span>
          </div>
          <a className="btn" href="#contact">Хочу это сердечко</a>
        </div>
        <div className="hs-count" aria-hidden>
          <b>{String(cur + 1).padStart(2, "0")}</b><span>/ {String(n).padStart(2, "0")}</span>
        </div>
      </div>
    </section>
  );
}
