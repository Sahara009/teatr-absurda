"use client";

import { useEffect, useRef } from "react";

/**
 * Свадебные платья — редакционная вёрстка «как в журнале»: заглавная буква-вензель,
 * бледное слово Wedding на фоне, небольшие фото без рамок разбросаны по сетке,
 * текстовые блоки стоят вразнобой. При прокрутке фото чуть смещаются с разной скоростью.
 */
export function Wedding() {
  const host = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const reveal = el.querySelectorAll<HTMLElement>("[data-wd]");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      reveal.forEach((n) => n.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }),
      { threshold: 0.15 },
    );
    reveal.forEach((n) => io.observe(n));

    const layers = el.querySelectorAll<HTMLElement>("[data-speed]");
    let raf = 0;
    const upd = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      const p = (innerHeight / 2 - (r.top + r.height / 2)) / innerHeight;
      layers.forEach((n) => n.style.setProperty("--py", `${(p * Number(n.dataset.speed) * 100).toFixed(1)}px`));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(upd); };
    addEventListener("scroll", on, { passive: true });
    upd();
    return () => { io.disconnect(); removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, []);

  return (
    <section ref={host} className="wd" id="wedding">
      <div className="wd-board">
        <span className="wd-bg" aria-hidden data-speed="-0.3">Wedding</span>

        <h2 className="wd-title wd-r" data-wd><em>С</em>вадебные платья</h2>
        <p className="wd-intro wd-r" data-wd>
          Свадебное платье — тоже спектакль, только главная роль в нём ваша. Шьём по индивидуальным меркам,
          в единственном экземпляре — <b>и вы в центре события.</b>
        </p>

        <img className="wd-ph wd-a wd-r" data-wd data-speed="0.35" src="/wedding/wed-bw.webp" alt="Чёрно-белое фото: драпировка свадебного платья и букет" width={507} height={760} loading="lazy" decoding="async" />
        <img className="wd-ph wd-b wd-r" data-wd data-speed="-0.25" src="/wedding/wed-stars.webp" alt="Невеста оглядывается через плечо, кружевной рукав" width={428} height={760} loading="lazy" decoding="async" />

        <p className="wd-mission wd-r" data-wd>
          <em>Корсет со шнуровкой, кружевные рукава-фонарики, мягкие драпировки атласа.</em> Вместе продумываем эскиз,
          подбираем ткани и проводим примерки — платье рождается под вас, а не под размерную сетку.
          <a className="wd-link" href="#contact">Записаться на примерку →</a>
        </p>

        <img className="wd-ph wd-c wd-r" data-wd data-speed="0.5" src="/wedding/wed-main.webp" alt="Невеста в атласном платье-корсете с кружевными рукавами" width={734} height={1100} loading="lazy" decoding="async" />
        <img className="wd-ph wd-d wd-r" data-wd data-speed="-0.4" src="/wedding/wed-couple.webp" alt="Жених и невеста держатся за руки, вид со спины" width={428} height={760} loading="lazy" decoding="async" />
      </div>
    </section>
  );
}
