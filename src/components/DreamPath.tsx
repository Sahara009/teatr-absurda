"use client";

import { useEffect, useRef } from "react";
import { SunMoonArch } from "./SunMoonArch";

// Путь индивидуального заказа: длинная секция с куполами, луной и солнцем.
// Всё появляется при прокрутке: заголовок по словам, пунктирная нить «прорастает» вниз вслед за скроллом,
// этапы выплывают с разных сторон, римские цифры проявляются из размытия, звёздочки на нити вспыхивают.
const DREAM = [
  { n: "I", t: "Вы рассказываете", d: "Пишете нам, какой аксессуар хотите: форма, цвета, настроение, повод. Можно прислать картинки-вдохновения." },
  { n: "II", t: "Подбираем ткани", d: "Ищем фактуры среди производственных тканей и текстиля: бархат, атлас, кружево — у каждого отреза своя история." },
  { n: "III", t: "Рисуем эскиз", d: "Согласовываем форму, размер и детали: рюши, жемчуг, бусины, вышивку." },
  { n: "IV", t: "Шьём вручную", d: "Собираем вещь с любовью, сантиметр за сантиметром, и показываем, как она рождается." },
  { n: "V", t: "Премьера", d: "Бережно упаковываем и отправляем СДЭК. Ваш аксессуар мечты выходит на сцену." },
];
const TITLE = ["Аксессуар", "вашей", "мечты"];

export function DreamPath() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const items = el.querySelectorAll<HTMLElement>("[data-dr]");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      items.forEach((n) => n.classList.add("in"));
      el.style.setProperty("--lp", "1");
      return;
    }
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }),
      { threshold: 0.25, rootMargin: "0px 0px -8% 0px" },
    );
    items.forEach((n) => io.observe(n));

    // нить растёт вслед за прокруткой: до середины экрана
    const path = el.querySelector<HTMLElement>(".dream-path");
    let raf = 0;
    const upd = () => {
      raf = 0;
      if (!path) return;
      const r = path.getBoundingClientRect();
      const lp = Math.min(1, Math.max(0, (innerHeight * 0.6 - r.top) / r.height));
      path.style.setProperty("--lp", lp.toFixed(3));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(upd); };
    addEventListener("scroll", on, { passive: true });
    upd();
    return () => { io.disconnect(); removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, []);

  return (
    <SunMoonArch className="dream">
      <div ref={root}>
        <div className="dream-head">
          <small className="dream-eyebrow dr-fade" data-dr>индивидуальный заказ</small>
          <h2 className="dr-words" data-dr aria-label={TITLE.join(" ")}>
            {TITLE.map((w, k) => (
              <span key={w} aria-hidden style={{ transitionDelay: `${0.12 + k * 0.14}s` }}>{w}</span>
            ))}
          </h2>
          <p className="dr-fade" data-dr style={{ transitionDelay: ".55s" }}>Каждую вещь мы создаём вместе с вами — от первой идеи до последнего стежка.</p>
        </div>
        <ol className="dream-path">
          {DREAM.map((s) => (
            <li key={s.n} data-dr>
              <span className="dream-n">{s.n}</span>
              <div>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="dream-cta dr-fade" data-dr><a className="btn velvet" href="#contact">Обсудить идею</a></p>
      </div>
    </SunMoonArch>
  );
}
