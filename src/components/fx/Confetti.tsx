"use client";
import { useEffect, useRef } from "react";
import { FX } from "@/lib/fx";

// Звёздный салют: золотые звёзды и бархатные ленты падают 3 секунды
export function Confetti() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!FX.confetti || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    cv.width = innerWidth; cv.height = innerHeight;
    const cols = ["#e6c487", "#b88a4a", "#7a1a26", "#f3dfb4", "#a8683a"];
    const ps = Array.from({ length: 140 }, () => ({
      x: innerWidth / 2 + (Math.random() - 0.5) * 200, y: innerHeight * 0.35,
      vx: (Math.random() - 0.5) * 14, vy: -6 - Math.random() * 10, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.3,
      s: 5 + Math.random() * 7, c: cols[Math.floor(Math.random() * cols.length)], star: Math.random() < 0.5,
    }));
    const t0 = performance.now();
    let raf = 0;
    const loop = (now: number) => {
      ctx.clearRect(0, 0, cv.width, cv.height);
      const fade = Math.max(0, 1 - (now - t0 - 2200) / 900);
      ps.forEach((p) => {
        p.vy += 0.28; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.globalAlpha = fade; ctx.fillStyle = p.c;
        if (p.star) {
          ctx.beginPath();
          for (let i = 0; i < 10; i++) { const rr = i % 2 ? p.s * 0.42 : p.s; const a = (i * Math.PI) / 5; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
          ctx.fill();
        } else ctx.fillRect(-p.s, -p.s / 4, p.s * 2, p.s / 2);
        ctx.restore();
      });
      if (fade > 0) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  return <canvas ref={ref} className="fx-canvas" style={{ zIndex: 60 }} aria-hidden="true" />;
}
