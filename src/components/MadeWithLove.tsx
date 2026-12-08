"use client";

import { useEffect, useRef } from "react";

// Секция «Сделано с любовью»: крупные рукописные строки (едут при прокрутке), прямо в строки встроены
// маленькие фото-«пилюли» между словами — как в журнальной вёрстке;
// ниже — как рождается вещь: 4 записки, обведённые небрежной бордовой линией «от руки».
// строка = слова и фото по очереди; фото — строка, начинающаяся с «/»
const ROWS: string[][] = [
  ["made", "/collection/sets/set-07.webp", "with love", "/who/who-04.webp"],
  ["theatre", "/who/who-02.webp", "of the absurd", "/collection/sets/set-04.webp"],
  ["upcycled", "/collection/sets/set-05.webp", "with", "/who/who-07.webp", "love"],
];

const STEPS = [
  { t: "Спасаем ткани", d: "Забираем остатки и обрезки с производств: бархат, атлас, вельвет, кружево — всё, что иначе ушло бы в мусор." },
  { t: "Рисуем эскиз", d: "Придумываем форму и сочетания фактур, подбираем жемчуг, бусины и ленты." },
  { t: "Шьём вручную", d: "Кроим, собираем рюши по сантиметру и прошиваем каждую деталь с любовью." },
  { t: "Выход на сцену", d: "Пришиваем бирку «Театр Абсурда», бережно упаковываем — и вещь отправляется к вам." },
];

// обводки от руки (сгенерированы заранее): петля чуть больше круга, концы заходят друг на друга
const OUTLINES = [
  "M113.4 94.4C106.0 94.5 80.0 95.7 68.6 94.9C57.1 94.2 51.5 92.0 44.6 89.9C37.6 87.8 31.6 84.5 26.8 82.3C22.0 80.1 19.6 79.7 15.7 76.6C11.9 73.6 6.0 69.4 3.7 64.1C1.5 58.8 0.9 50.1 2.2 44.9C3.5 39.7 8.5 36.4 11.6 32.9C14.7 29.3 17.5 26.9 21.0 23.5C24.4 20.2 26.0 15.4 32.1 12.8C38.1 10.1 48.3 8.6 57.3 7.7C66.3 6.7 73.7 6.8 86.2 7.2C98.7 7.6 120.3 9.8 132.3 10.2C144.3 10.7 150.7 8.6 158.3 9.9C166.0 11.1 173.5 15.1 178.3 17.7C183.0 20.3 184.4 21.9 187.0 25.3C189.6 28.8 192.1 33.6 193.9 38.4C195.7 43.2 197.7 48.9 198.0 53.9C198.3 58.9 198.6 63.8 195.7 68.3C192.7 72.8 184.8 77.3 180.4 80.9C175.9 84.4 175.2 88.3 168.8 89.7C162.5 91.1 151.2 89.0 142.1 89.3C133.0 89.5 125.7 89.9 114.3 91.4C102.8 92.9 84.7 98.2 73.3 98.3C62.0 98.3 50.5 92.8 45.9 91.7",
  "M7.7 67.0C7.1 64.5 4.4 57.4 4.5 51.7C4.6 46.1 6.2 38.1 8.4 33.0C10.5 27.9 13.4 24.1 17.5 21.1C21.7 18.2 28.0 17.7 33.0 15.4C38.0 13.0 40.4 8.5 47.4 7.0C54.4 5.5 62.5 6.4 75.0 6.4C87.5 6.5 109.9 6.9 122.3 7.3C134.6 7.7 140.6 7.5 149.0 8.9C157.4 10.2 167.2 13.3 172.7 15.4C178.2 17.4 178.2 17.9 181.7 20.9C185.2 24.0 191.1 29.1 193.6 33.7C196.2 38.2 196.7 43.1 197.0 48.4C197.3 53.6 197.0 60.6 195.4 65.1C193.7 69.6 191.0 71.9 187.1 75.4C183.1 78.9 178.3 83.6 171.7 86.1C165.1 88.5 155.7 88.9 147.4 90.1C139.1 91.3 133.2 92.5 122.1 93.1C110.9 93.8 92.4 94.1 80.6 94.0C68.7 93.9 59.1 93.5 51.2 92.4C43.3 91.4 38.6 90.0 33.2 87.6C27.8 85.2 22.8 81.2 18.9 78.0C14.9 74.7 12.2 72.9 9.5 68.1C6.8 63.2 3.2 54.3 2.7 48.8C2.3 43.3 6.0 37.3 6.6 35.0",
  "M36.8 11.3C40.6 10.7 51.3 8.4 59.6 7.6C67.9 6.7 74.4 6.4 86.5 6.0C98.6 5.5 120.6 4.1 132.4 5.0C144.1 6.0 150.4 9.6 157.0 11.6C163.5 13.6 166.6 14.7 171.8 17.1C176.9 19.6 184.0 23.2 187.7 26.4C191.4 29.6 192.3 31.1 194.1 36.4C195.9 41.6 199.2 52.3 198.6 57.9C197.9 63.4 193.1 66.4 190.1 69.8C187.1 73.3 184.8 75.5 180.4 78.4C176.1 81.2 170.4 84.7 164.2 86.9C158.1 89.1 152.1 90.3 143.5 91.4C135.0 92.6 125.4 93.2 113.1 93.8C100.8 94.5 81.5 96.1 69.8 95.1C58.1 94.1 50.4 89.4 42.7 87.8C35.0 86.1 28.6 87.1 23.5 85.1C18.5 83.2 15.1 79.2 12.4 75.9C9.7 72.6 8.2 71.4 7.5 65.5C6.8 59.6 7.9 46.7 8.4 40.8C8.9 34.9 8.4 33.8 10.4 30.2C12.4 26.6 15.0 21.5 20.1 19.0C25.2 16.6 35.2 17.0 41.0 15.5C46.8 14.0 46.8 11.3 55.1 10.1C63.5 9.0 85.0 8.8 90.9 8.5",
  "M29.0 12.7C33.2 11.7 45.8 7.9 54.0 6.8C62.1 5.7 66.6 6.2 77.9 6.2C89.3 6.2 109.8 6.5 122.0 6.7C134.3 6.8 143.2 6.1 151.5 7.3C159.7 8.5 166.4 11.5 171.7 13.9C177.0 16.3 179.6 18.2 183.5 21.9C187.3 25.5 192.3 30.5 194.9 35.8C197.5 41.0 199.0 47.7 198.9 53.2C198.9 58.7 197.7 64.7 194.6 68.6C191.5 72.5 185.0 73.8 180.2 76.7C175.4 79.5 171.4 83.4 165.8 85.6C160.2 87.8 153.7 88.3 146.6 89.8C139.4 91.2 134.5 93.3 122.9 94.1C111.3 94.9 89.1 95.0 77.1 94.8C65.2 94.7 59.1 95.2 51.3 93.2C43.6 91.2 37.1 84.9 30.7 82.9C24.4 80.8 17.1 83.5 13.2 80.9C9.3 78.4 8.7 73.0 7.1 67.4C5.5 61.9 3.4 53.1 3.4 47.7C3.5 42.3 4.8 39.5 7.4 35.1C9.9 30.7 15.5 24.4 18.9 21.4C22.3 18.4 22.5 18.6 27.8 16.9C33.1 15.2 41.0 13.0 50.6 11.3C60.2 9.7 79.4 7.7 85.2 7.0",
];

export function MadeWithLove() {
  const host = useRef<HTMLElement>(null);
  const rows = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // обводка растянута по записке, поэтому её длину на экране меряем сами (с учётом растяжения),
    // иначе штрих «дорисовывается» только наполовину
    const rings = Array.from(el.querySelectorAll<SVGSVGElement>(".mwl-ring"));
    const measure = () => rings.forEach((svg) => {
      const path = svg.querySelector("path");
      if (!path) return;
      const b = svg.getBoundingClientRect();
      const sx = b.width / 200, sy = b.height / 100;
      const total = path.getTotalLength();
      let len = 0, prev = path.getPointAtLength(0);
      for (let i = 1; i <= 240; i++) {
        const pt = path.getPointAtLength((total * i) / 240);
        len += Math.hypot((pt.x - prev.x) * sx, (pt.y - prev.y) * sy);
        prev = pt;
      }
      svg.style.setProperty("--len", (len + 4).toFixed(0));
      svg.classList.add("ready");
    });
    measure();
    addEventListener("resize", measure);

    // записки: обводка рисуется, когда записка появилась на экране
    const notes = el.querySelectorAll(".mwl-note");
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("drawn"); io.unobserve(e.target); } }), { threshold: 0.4 });
    notes.forEach((n) => (reduce ? n.classList.add("drawn") : io.observe(n)));
    if (reduce) return () => { io.disconnect(); removeEventListener("resize", measure); };

    let raf = 0;
    const upd = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const p = (innerHeight - r.top) / (innerHeight + r.height);
      rows.current.forEach((d, k) => {
        if (d) d.style.transform = `translate3d(${((k % 2 ? 1 : -1) * (p * 30 - 15) - 33).toFixed(2)}%,0,0)`;
      });
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(upd); };
    addEventListener("scroll", on, { passive: true });
    upd();
    return () => { io.disconnect(); removeEventListener("resize", measure); removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, []);

  return (
    <section ref={host} className="band mwl deco-host">
      <div className="mwl-hero" aria-label="Made with love — сшито с любовью">
        {ROWS.map((r, k) => (
          <div key={k} className="mwl-row" ref={(d) => { rows.current[k] = d; }} aria-hidden>
            {Array.from({ length: 3 }, (_, rep) => (
              <span key={rep} className="mwl-run">
                {r.map((part, i) => part.startsWith("/")
                  ? <img key={i} className="mwl-pill" src={part} alt="" loading="lazy" decoding="async" />
                  : <span key={i}>{part}</span>)}
                <i className="mwl-dot">✦</i>
              </span>
            ))}
          </div>
        ))}
      </div>

      <div className="wrap mwl-how">
        <h2 data-reveal><small>how it&apos;s made</small>Как рождается вещь</h2>
        <ol className="mwl-notes">
          {STEPS.map((s, k) => (
            <li key={s.t} className="mwl-note">
              <span className="mwl-n">{k + 1}</span>
              <svg className="mwl-ring" viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden>
                <path d={OUTLINES[k]} />
              </svg>
              <h3>{s.t}</h3>
              <p>{s.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
