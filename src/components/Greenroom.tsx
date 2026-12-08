"use client";

import { useEffect, useRef } from "react";
import { Plaque } from "./Deco";

/**
 * «Записки из гримёрки». Секция закрыта бархатным занавесом.
 * Долистали — экран закрепляется, золотые ножницы (две половинки вокруг винта, по-настоящему щёлкают)
 * режут бархат по диагонали от правого верхнего угла к левому нижнему; из разреза пробивается свет.
 * Потом обе половинки под своим весом падают вниз — открывается гримёрка:
 * записки висят на золотом шнуре, как бирки на костюмах.
 */
const NOTES = [
  { t: "Шьём вручную", d: "Каждый рюш собираем по сантиметру, поэтому вещи живут долго и не повторяются." },
  { t: "Вторая роль", d: "Драп от пальто, подаренные отрезы и обрезки с производств: ткань получает новую жизнь, а не уходит в мусор." },
  { t: "Доставка СДЭК", d: "По всей России. Упакуем как подарок, трек-номер пришлём на почту." },
  { t: "Одна на сцене", d: "Каждая вещь — в единственном экземпляре. Понравилась — не ждите антракта." },
];

// направление лезвий на картинке ножниц (вверх-вправо), в градусах от оси x
const BLADE = -60;
const clamp = (v: number) => Math.min(1, Math.max(0, v));

export function Greenroom() {
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const a = useRef<HTMLDivElement>(null);
  const b = useRef<HTMLDivElement>(null);
  const sc = useRef<HTMLDivElement>(null);
  const bladeA = useRef<HTMLImageElement>(null);
  const bladeB = useRef<HTMLImageElement>(null);
  const hint = useRef<HTMLSpanElement>(null);
  const cut = useRef<SVGLineElement>(null);
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const tr = track.current, st = stage.current;
    if (!tr || !st) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { st.classList.add("open", "static"); return; }
    let raf = 0, opened = false;
    const upd = () => {
      raf = 0;
      const r = tr.getBoundingClientRect();
      const run = Math.max(1, tr.offsetHeight - innerHeight);
      const p = clamp(-r.top / run);
      const W = st.clientWidth, H = st.clientHeight;
      svg.current?.setAttribute("viewBox", `0 0 ${W} ${H}`);

      // 1) разрез: ножницы идут из правого верхнего угла в левый нижний
      const c = clamp(p / 0.5);
      const ease = c * c * (3 - 2 * c);
      const x = W * (1 - ease), y = H * ease;
      const ang = (Math.atan2(H, -W) * 180) / Math.PI - BLADE;
      // щёлк: половинки сходятся и расходятся вокруг винта, пока идёт разрез
      const close = c > 0 && c < 1 ? (1 - Math.cos(c * Math.PI * 2 * 9)) / 2 : 1;
      const t = -5 + close * 13;
      if (bladeA.current) bladeA.current.style.transform = `rotate(${t.toFixed(2)}deg)`;
      if (bladeB.current) bladeB.current.style.transform = `rotate(${(-t).toFixed(2)}deg)`;
      // 2) обе половинки занавеса падают вниз под своим весом (верхняя — чуть позже)
      const o = clamp((p - 0.5) / 0.28);
      const fa = clamp((p - 0.54) / 0.26), fb = clamp((p - 0.5) / 0.24);
      if (sc.current) {
        sc.current.style.transform = `translate(${(x - o * W * 0.2).toFixed(1)}px,${(y + o * H * 0.3).toFixed(1)}px) rotate(${(ang - o * 40).toFixed(1)}deg)`;
        sc.current.style.opacity = String(1 - o * 1.4);
      }
      cut.current?.setAttribute("x1", String(W));
      cut.current?.setAttribute("x2", x.toFixed(1));
      cut.current?.setAttribute("y2", y.toFixed(1));
      if (cut.current) cut.current.style.opacity = String(1 - Math.min(fa, fb) * 2);
      if (hint.current) hint.current.style.opacity = String(Math.max(0, 1 - c * 4));
      if (a.current) a.current.style.transform = `translate(${(-fa * W * 0.08).toFixed(1)}px,${(fa * fa * H * 1.7).toFixed(1)}px) rotate(${(-fa * 9).toFixed(2)}deg)`;
      if (b.current) b.current.style.transform = `translate(${(fb * W * 0.1).toFixed(1)}px,${(fb * fb * H * 1.5).toFixed(1)}px) rotate(${(fb * 10).toFixed(2)}deg)`;
      st.style.setProperty("--o", o.toFixed(3));
      const now = o > 0.35;
      if (now !== opened) { opened = now; st.classList.toggle("open", now); }
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(upd); };
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    upd();
    return () => { removeEventListener("scroll", on); removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, []);

  return (
    <section className="gx" aria-label="Записки из гримёрки">
      <div className="gx-track" ref={track}>
        <div className="gx-sticky">
          <div className="gx-stage" ref={stage}>
            {/* гримёрка: открывается под тканью */}
            <div className="gx-room">
              <Plaque sub="пишем от руки, как в старом театре">Записки из гримёрки</Plaque>
              <div className="gx-cord" aria-hidden />
              <ul className="gx-tags">
                {NOTES.map((n, k) => (
                  <li key={n.t} className={`gx-tag t${k + 1}`} style={{ ["--i" as string]: k }}>
                    <div className="gx-paper">
                      <span className="gx-n">№{k + 1}</span>
                      <h3>{n.t}</h3>
                      <p>{n.d}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* ткань: две половинки по диагонали */}
            <div className="gx-cloth" aria-hidden>
              <div className="gx-half a" ref={a}><div /></div>
              <div className="gx-half b" ref={b}><div /></div>
            </div>
            <svg ref={svg} className="gx-cut" aria-hidden><line ref={cut} x1="0" y1="0" x2="0" y2="0" /></svg>
            <span ref={hint} className="gx-hint" aria-hidden>листайте — разрежем занавес</span>
            <div ref={sc} className="gx-scissors" aria-hidden>
              <img ref={bladeB} src="/deco/scissors-b.webp" alt="" width={393} height={550} />
              <img ref={bladeA} src="/deco/scissors-a.webp" alt="" width={393} height={550} />
              <img src="/deco/scissors-screw.webp" alt="" width={393} height={550} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
