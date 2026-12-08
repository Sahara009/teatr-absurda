"use client";

import { useEffect, useRef } from "react";

// Кадры плёнки: фото бренда (public/who), высота файлов 640px
const FRAMES: { src: string; w: number; alt: string }[] = [
  { src: "/who/who-01.webp", w: 853, alt: "Пять девушек в кремовых костюмах идут через летнее поле" },
  { src: "/who/who-02.webp", w: 480, alt: "Кружево и розовые рюши в коробке мастерской" },
  { src: "/who/who-03.webp", w: 854, alt: "Девушка в кремовом костюме с объёмными рукавами и шляпой-бантом" },
  { src: "/who/who-04.webp", w: 480, alt: "Шоколадная сумка-сердце с жемчугом и атласным рюшем" },
  { src: "/who/who-05.webp", w: 659, alt: "Сумки-сердца на полке у окна в кирпичной нише" },
  { src: "/who/who-06.webp", w: 480, alt: "Девушка в кремовом костюме держит бумажную звезду у арочного окна" },
  { src: "/who/who-07.webp", w: 853, alt: "Эскизы коллекции «За рамки» с лоскутами тканей" },
  { src: "/who/who-08.webp", w: 480, alt: "Сумка в шахматную клетку с коричневым рюшем и жемчугом" },
  { src: "/who/who-09.webp", w: 853, alt: "Девушка в кремовом жакете с рукавами-фонариками под деревом" },
  { src: "/who/who-10.webp", w: 486, alt: "Косметички с жемчужными сердцами на полке" },
  { src: "/who/who-11.webp", w: 434, alt: "Съёмка на закате у моря: рубашка в полоску и сети" },
  { src: "/who/who-12.webp", w: 488, alt: "Сумка-сердце с зелёным бархатом и жемчугом в рамке со звёздами" },
  { src: "/who/who-13.webp", w: 480, alt: "Корсет с чёрным кружевом и шнуровкой" },
];

/**
 * Киноплёнка с фото бренда. При прокрутке страницы лента едет влево
 * (на всю свою длину, пока секция проходит через экран), перфорация едет вместе с ней.
 */
export function FilmStrip() {
  const film = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = film.current, tr = track.current;
    if (!el || !tr) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { el.classList.add("manual"); return; }
    let raf = 0, visible = false;
    const upd = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight + r.height)));
      const run = Math.max(0, tr.scrollWidth - el.clientWidth);
      tr.style.transform = `translate3d(${(-p * run).toFixed(1)}px,0,0)`;
    };
    const on = () => { if (visible && !raf) raf = requestAnimationFrame(upd); };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; on(); }, { rootMargin: "100px 0px" });
    io.observe(el);
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    upd();
    return () => { io.disconnect(); removeEventListener("scroll", on); removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, []);

  return (
    <div className="film" ref={film}>
      <div className="film-track" ref={track}>
        {FRAMES.map((f) => (
          <figure className="film-frame" key={f.src}>
            <img src={f.src} alt={f.alt} width={f.w} height={640} loading="lazy" decoding="async" />
          </figure>
        ))}
      </div>
    </div>
  );
}
