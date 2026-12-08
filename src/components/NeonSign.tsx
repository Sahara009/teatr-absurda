"use client";

import { useEffect, useRef } from "react";

/**
 * Неоновая вывеска «Театр Абсурда» в подвале — как светильник бренда.
 * Пока не видна — трубки погашены (тусклые). Когда подвал показался на экране,
 * вывеска пару раз мигает, «схватывается» и загорается полностью, на стену падает тёплый свет.
 */
export function NeonSign() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { el.classList.add("on", "steady"); return; }
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      el.classList.add("on");
      window.setTimeout(() => el.classList.add("steady"), 2600);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className="neon" ref={ref} role="img" aria-label="Театр Абсурда">
      <span className="neon-glow" aria-hidden />
      <span className="neon-tube" aria-hidden>Театр Абсурда</span>
      <span className="neon-lit" aria-hidden>Театр Абсурда</span>
    </div>
  );
}
