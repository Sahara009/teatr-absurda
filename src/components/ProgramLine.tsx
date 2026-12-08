"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

/**
 * «Программа вечера» как театральная программка-приглашение:
 * сверху неделя; когда ряд появляется на экране, рамка-курсор пробегает по дням и останавливается
 * на сегодняшнем — он превращается в бордовое сердечко. Только после этого от сердечка вниз
 * начинает рисоваться плавная бордовая линия (по прокрутке), а по сторонам — акты (категории каталога).
 */
type Act = { id: string; title: string; act: string };

const INFO: Record<string, { time: string; img: string; alt: string; text: string; more: string }> = {
  acc: { time: "19:00", img: "/program/acc.webp", alt: "Сердечко-брелок с персиковым атласным рюшем и жемчугом", text: "Сумки-сердца, брелоки и косметички: рюши, жемчуг, бархат и банты.", more: "Смотреть аксессуары" },
  suit: { time: "20:00", img: "/program/suit.webp", alt: "Девушка в кремовом костюме и шляпе-кораблике под деревом", text: "Костюмы с рукавами-фонариками и объёмными воротниками — для сцены и для улицы.", more: "Смотреть костюмы" },
  out: { time: "21:00", img: "/collection/briz/briz-01.jpg", alt: "Пальто цвета карамели из коллекции «Фактурный бриз»", text: "Объёмные пальто коллекции «Фактурный бриз» из производственных тканей.", more: "Смотреть верхнюю одежду" },
};
const DAYS = ["вс", "пн", "вт", "ср", "чт", "пт", "сб"];
const N = 7, TODAY = 3; // неделя, сегодня — посередине

export function ProgramLine({ acts }: { acts: Act[] }) {
  const host = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const path = useRef<SVGPathElement>(null);
  const [days, setDays] = useState<{ d: number; w: string }[] | null>(null);
  const [sel, setSel] = useState(-1); // где сейчас рамка-курсор
  const [picked, setPicked] = useState(false); // сегодняшний день уже стал сердечком
  const pickedRef = useRef(false);

  // дни считаем в браузере, чтобы «сегодня» было сегодняшним у посетителя
  useEffect(() => {
    const now = new Date();
    setDays(Array.from({ length: N }, (_, i) => {
      const x = new Date(now);
      x.setDate(now.getDate() + i - TODAY);
      return { d: x.getDate(), w: DAYS[x.getDay()] };
    }));
  }, []);

  // выбор даты: рамка пробегает дни (с лёгким перелётом) и встаёт на сегодня → сердечко
  useEffect(() => {
    const row = host.current?.querySelector(".pg-days");
    if (!row) return;
    const done = () => { pickedRef.current = true; setPicked(true); setSel(TODAY); dispatchEvent(new Event("scroll")); };
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { done(); return; }
    const timers: number[] = [];
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const path = [0, 1, 2, 3, 4, 5, 4, 3];
      path.forEach((i, k) => timers.push(window.setTimeout(() => setSel(i), 220 + k * (k > 5 ? 300 : 190))));
      timers.push(window.setTimeout(done, 220 + 8 * 230 + 260));
    }, { threshold: 0.8 });
    io.observe(row);
    return () => { io.disconnect(); timers.forEach(clearTimeout); };
  }, []);

  useEffect(() => {
    const el = host.current, sv = svg.current, pa = path.current;
    if (!el || !sv || !pa) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let len = 0, raf = 0;

    // строим линию по реальным размерам: от сердечка — к фото каждого акта, между актами петля
    const build = () => {
      const b = el.getBoundingClientRect();
      const W = b.width, H = b.height;
      sv.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const heart = el.querySelector<HTMLElement>(".pg-today");
      const hb = heart?.getBoundingClientRect();
      const start = hb ? { x: hb.left + hb.width / 2 - b.left, y: hb.bottom - b.top - 4 } : { x: W / 2, y: 0 };
      const pts = Array.from(el.querySelectorAll<HTMLElement>(".pg-ph")).map((ph) => {
        const r = ph.getBoundingClientRect();
        return { x: r.left + r.width / 2 - b.left, y: r.top + r.height / 2 - b.top };
      });
      if (!pts.length) return;
      let d = `M${start.x} ${start.y}`;
      let prev = start;
      // плавные S-изгибы: от точки к точке через вертикальные касательные
      pts.forEach((p) => {
        const dy = p.y - prev.y;
        d += `C${prev.x} ${prev.y + dy * 0.55} ${p.x} ${p.y - dy * 0.55} ${p.x} ${p.y}`;
        prev = p;
      });
      d += `C${prev.x} ${prev.y + 120} ${W / 2} ${H - 140} ${W / 2} ${H}`;
      pa.setAttribute("d", d);
      len = pa.getTotalLength();
      pa.style.strokeDasharray = `${len}`;
      upd();
    };
    const upd = () => {
      raf = 0;
      if (!len) return;
      const r = el.getBoundingClientRect();
      const p = !pickedRef.current ? 0 : reduce ? 1 : Math.min(1, Math.max(0, (innerHeight * 0.72 - r.top) / r.height));
      pa.style.strokeDashoffset = `${(len * (1 - p)).toFixed(1)}`;
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(upd); };

    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.3 });
    el.querySelectorAll(".pg-act").forEach((n) => (reduce ? n.classList.add("in") : io.observe(n)));

    const ro = new ResizeObserver(build);
    ro.observe(el);
    addEventListener("scroll", on, { passive: true });
    // картинки грузятся лениво — после загрузки перестраиваем линию
    el.querySelectorAll("img").forEach((im) => im.addEventListener("load", build));
    build();
    return () => { ro.disconnect(); io.disconnect(); removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, [acts.length, days, picked]);

  return (
    <div className="pg" ref={host}>
      <svg ref={svg} className="pg-line" aria-hidden preserveAspectRatio="none"><path ref={path} /></svg>

      <div className="pg-top">
        <small className="pg-eyebrow">сегодня на сцене</small>
        <h2>Программа вечера</h2>
        <ol className="pg-days" aria-label="Дни недели">
          {(days ?? Array.from({ length: N }, () => null)).map((x, i) => (
            <li key={i} className={`${i === TODAY ? "pg-today" : ""}${sel === i && !picked ? " is-sel" : ""}${i === TODAY && picked ? " pg-heart" : ""}`} aria-current={i === TODAY ? "date" : undefined}>
              {i === TODAY && (
                <svg viewBox="0 0 32 29" aria-hidden><path d="M16 28.5S1 19.6 1 9.4A7.9 7.9 0 0 1 16 5.6 7.9 7.9 0 0 1 31 9.4C31 19.6 16 28.5 16 28.5z" /></svg>
              )}
              <b>{x ? x.d : "·"}</b>
              <small>{x ? x.w : ""}</small>
            </li>
          ))}
        </ol>
      </div>

      <ol className="pg-acts">
        {acts.map((a) => {
          const it = INFO[a.id];
          if (!it) return null;
          return (
            <li key={a.id} className="pg-act">
              <Link className="pg-ph" href={`/catalog?cat=${a.id}`} tabIndex={-1} aria-hidden>
                <img src={it.img} alt={it.alt} loading="lazy" decoding="async" />
              </Link>
              <div className="pg-tx">
                <span className="pg-time">{it.time}</span>
                <small className="pg-act-n">{a.act}</small>
                <h3>{a.title}</h3>
                <p>{it.text}</p>
                <Link className="pg-more" href={`/catalog?cat=${a.id}`}>{it.more} →</Link>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
