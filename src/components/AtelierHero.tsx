"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";
import { Sparkles } from "./Sparkles";

/**
 * Первый экран — «замочная скважина»: бордовая стена со сквозным проёмом в форме скважины,
 * сквозь проём идёт видео бренда. По бокам название, текст и кнопки.
 * При прокрутке экран закреплён, а скважина растёт — мы «входим» в неё: видео заполняет весь экран,
 * текст расходится в стороны, и дальше начинается сайт.
 * Стена — один слой с CSS-маской (public/hero/keyhole.svg, края размыты), размер маски задаёт переменная --s.
 * Видео: hero-1080.mp4 для компьютера, hero-720.mp4 для телефона.
 */
// Скважина: круг r=21 с центром (30, 60) в рамке 60×120, ножка до низа экрана (public/hero/keyhole.svg).
// Центр круга стоит на 42% высоты экрана; при входе скважина растёт вокруг этого центра.
const CY = 0.42;

// Видео за скважиной. Пока пусто — за проёмом тёмная глубина со светом.
// Чтобы поставить ролик: положить файлы в public/hero и вписать пути, например
// { desktop: "/hero/hero-1080.mp4", mobile: "/hero/hero-720.mp4", poster: "/hero/hero-poster.jpg" }
const VIDEO = null as { desktop: string; mobile: string; poster: string } | null;

export function AtelierHero({ children }: { children?: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  // видео: лёгкая версия для узких экранов; при «уменьшить движение» остаётся постер
  useEffect(() => {
    const v = video.current;
    if (!v || !VIDEO) return;
    v.src = matchMedia("(max-width: 900px)").matches ? VIDEO.mobile : VIDEO.desktop;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    v.play().catch(() => {});
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause(); });
    io.observe(v);
    return () => io.disconnect();
  }, []);

  // вход в скважину по прокрутке
  useEffect(() => {
    const el = ref.current, tr = track.current;
    if (!el || !tr) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, S = 8;
    const measure = () => {
      // во сколько раз увеличить скважину, чтобы её круг закрыл весь экран
      const kh = parseFloat(getComputedStyle(el).getPropertyValue("--khpx")) || innerHeight * 1.16;
      const r = kh * (21 / 120);
      S = Math.max(2, (Math.hypot(innerWidth / 2, innerHeight * Math.max(CY, 1 - CY)) / r) * 1.12);
    };
    const upd = () => {
      raf = 0;
      const r = tr.getBoundingClientRect();
      const run = Math.max(1, tr.offsetHeight - innerHeight);
      const p = reduce ? 0 : Math.min(1, Math.max(0, -r.top / run));
      const e = p * p * p * 0.35 + p * p * 0.65; // медленный старт, быстрый вход
      el.style.setProperty("--p", p.toFixed(4));
      el.style.setProperty("--s", (1 + e * (S - 1)).toFixed(4));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(upd); };
    const resize = () => { el.style.setProperty("--khpx", String(innerHeight * 1.16)); measure(); upd(); };
    resize();
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", resize);
    return () => { removeEventListener("scroll", on); removeEventListener("resize", resize); cancelAnimationFrame(raf); };
  }, []);

  return (
    <section ref={ref} className="kh">
      <div className="kh-track" ref={track}>
      <div className="kh-sticky">
        {VIDEO ? (
          <video ref={video} className="kh-video" muted loop playsInline preload="metadata" poster={VIDEO.poster} aria-hidden tabIndex={-1} />
        ) : (
          <div className="kh-video kh-empty" aria-hidden />
        )}
        <div className="kh-tint" aria-hidden />
        <div className="kh-wall" aria-hidden>
          <Sparkles preset="heroFar" />
        </div>
        <div className="kh-left">
          <small className="kh-eyebrow">апсайклинг &amp; ресайклинг</small>
          <h1><span>Театр</span> <span>Абсурда</span></h1>
          <p><span>аксессуары и одежда,</span> <span>сшитые с любовью</span></p>
        </div>
        <div className="kh-right">
          <p>Максималистичные театральные вещи из производственных тканей — уникальные, как билет на премьеру.</p>
          <div className="kh-cta">
            <Link className="btn" href="/catalog">В каталог</Link>
            <Link className="kh-link" href="/about">О нас →</Link>
          </div>
        </div>
        <span className="kh-hint" aria-hidden>листайте — войдите внутрь</span>
      </div>
      </div>
      {children}
    </section>
  );
}
