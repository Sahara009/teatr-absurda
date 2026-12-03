"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { BRIZ } from "@/lib/collection";

const ALT = "Пальто из коллекции «Фактурный бриз»";

/** Волны внизу секции: три слоя, бегут только пока секция видна */
export function Waves({ className = "" }: { className?: string }) {
  const d = "M0 30 Q 50 10 100 30 T 200 30 T 300 30 T 400 30 T 500 30 T 600 30 T 700 30 T 800 30 V60 H0Z";
  return (
    <div className={`bz-waves ${className}`} aria-hidden>
      {[0, 1, 2].map((i) => (
        <svg key={i} className={`w${i}`} viewBox="0 0 800 60" preserveAspectRatio="none">
          <path d={d} />
          <path d={d} transform="translate(800 0)" />
        </svg>
      ))}
    </div>
  );
}

// линия стирания: наклонная волна, x в процентах для y = 0..100
const STEPS = 14;
function waveLine(pos: number) {
  const pts: [number, number][] = [];
  for (let k = 0; k <= STEPS; k++) {
    const y = (k / STEPS) * 100;
    const x = pos + (y - 50) * 0.32 + Math.sin((y / 100) * Math.PI * 3 + pos / 18) * 3.2;
    pts.push([x, y]);
  }
  return pts;
}

/**
 * Лента-шторм: секция закрепляется, и при прокрутке каждое фото
 * «смывается» волной по линии, открывая следующее.
 */
export function BrizWipe({ photos, notes, side, per = 70 }: { photos: number[]; notes?: string[]; side: ReactNode; per?: number }) {
  const host = useRef<HTMLElement>(null);
  const imgs = useRef<(HTMLDivElement | null)[]>([]);
  const foam = useRef<SVGPathElement>(null);
  const [idx, setIdx] = useState(0);
  const n = photos.length;

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let raf = 0, cur = -1, visible = false;
    const upd = () => {
      raf = 0;
      const r = el.getBoundingClientRect();
      const total = el.offsetHeight - innerHeight;
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, total)));
      const seg = p * (n - 1);
      const i = Math.min(n - 1, Math.floor(seg));
      // небольшая «пауза» на каждом кадре: стираем в середине отрезка
      const raw = seg - i;
      const t = Math.min(1, Math.max(0, (raw - 0.18) / 0.64));
      imgs.current.forEach((d, k) => {
        if (!d) return;
        if (k < i || (k === i && t >= 1 && k < n - 1)) d.style.clipPath = "inset(0 0 0 100%)";
        else if (k === i && t > 0 && k < n - 1) {
          const pos = -30 + t * 160;
          const line = waveLine(pos);
          d.style.clipPath = `polygon(${line.map(([x, y]) => `${x.toFixed(2)}% ${y}%`).join(",")},140% 100%,140% 0%)`;
        } else d.style.clipPath = "none";
      });
      if (foam.current) {
        if (t > 0 && t < 1 && i < n - 1) {
          const line = waveLine(-30 + t * 160);
          foam.current.setAttribute("d", "M" + line.map(([x, y]) => `${x.toFixed(2)} ${y}`).join(" L"));
          foam.current.style.opacity = "1";
        } else foam.current.style.opacity = "0";
      }
      const show = t > 0.5 ? Math.min(n - 1, i + 1) : i;
      if (show !== cur) { cur = show; setIdx(show); }
      el.style.setProperty("--bzp", p.toFixed(4));
    };
    const on = () => { if (visible && !raf) raf = requestAnimationFrame(upd); };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) on(); });
    io.observe(el);
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", on);
    upd();
    return () => { io.disconnect(); removeEventListener("scroll", on); removeEventListener("resize", on); cancelAnimationFrame(raf); };
  }, [n]);

  return (
    <section ref={host} className="bzw" style={{ height: `calc(${(n - 1) * per}svh + 100svh)` }}>
      <div className="bzw-sticky">
        <div className="bzw-in">
          <div className="bzw-side">
            {side}
            <div className="bzw-count" aria-hidden>
              <b>{String(idx + 1).padStart(2, "0")}</b><span>/ {String(n).padStart(2, "0")}</span>
            </div>
            {notes && <p className="bzw-note" key={idx}>{notes[idx]}</p>}
          </div>
          <div className="bzw-frame">
            {photos.map((ph, k) => {
              const p = BRIZ.photos[ph];
              return (
                <div key={ph} className="bzw-img" ref={(d) => { imgs.current[k] = d; }} style={{ zIndex: n - k }}>
                  <Image src={p.src} alt={k === 0 ? ALT : ""} width={p.w} height={p.h} sizes="(max-width:760px) 86vw, 560px" loading={k < 2 ? "eager" : "lazy"} />
                </div>
              );
            })}
            <svg className="bzw-foam" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
              <path ref={foam} />
            </svg>
            <span className="bzw-hint" aria-hidden>листайте ↓</span>
          </div>
        </div>
        <div className="bzw-bar" aria-hidden><i /></div>
      </div>
    </section>
  );
}

export function BrizTeaserSide() {
  return (
    <>
      <small className="bz-eyebrow">{BRIZ.eyebrow}</small>
      <h2 className="bzw-title">«{BRIZ.title}: <em>{BRIZ.sub}</em>»</h2>
      <p className="bzw-text">Пять объёмных пальто, от кокона до трапеции. Драп глубины, кашемир мокрого песка и кружевная пена, всё из обрезков тканей с производств.</p>
      <Link className="btn" href={BRIZ.href}>Подняться на борт</Link>
    </>
  );
}
