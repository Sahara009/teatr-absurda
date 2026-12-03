"use client";
import { useEffect, useState } from "react";
import { FX } from "@/lib/fx";

// «Браво!» в подвале: по клику из кнопки вылетают сердца, счётчик хранится в браузере
export function Applause() {
  const [n, setN] = useState(0);
  const [hearts, setHearts] = useState<{ id: number; x: number; r: number }[]>([]);
  useEffect(() => {
    try { setN(Number(localStorage.getItem("ta-bravo") || 0)); } catch {}
  }, []);
  if (!FX.applause) return null;
  const clap = () => {
    const v = n + 1;
    setN(v);
    try { localStorage.setItem("ta-bravo", String(v)); } catch {}
    const id = Date.now();
    const burst = Array.from({ length: 6 }, (_, i) => ({ id: id + i, x: (Math.random() - 0.5) * 160, r: (Math.random() - 0.5) * 60 }));
    setHearts((h) => [...h, ...burst]);
    setTimeout(() => setHearts((h) => h.filter((x) => x.id < id)), 1300);
  };
  return (
    <div className="bravo">
      <button className="btn" onClick={clap}>Браво!{n > 0 ? ` × ${n}` : ""}</button>
      {hearts.map((h) => (
        <svg key={h.id} className="fly-heart" style={{ "--x": `${h.x}px`, "--r": `${h.r}deg` } as React.CSSProperties} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 21s-7.5-4.6-9.3-10A5 5 0 0 1 12 6a5 5 0 0 1 9.3 5c-1.8 5.4-9.3 10-9.3 10z" />
        </svg>
      ))}
    </div>
  );
}
