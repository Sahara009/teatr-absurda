"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

// Большой логотип в подвале: собирается, когда страницу долистали до конца.
// Сердце выпрыгивает, звезда падает и вращается, надпись проявляется слева направо.
export function FooterLogo() {
  const ref = useRef<HTMLAnchorElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <Link ref={ref} className={`ftr-big${on ? " on" : ""}`} href="/" aria-label="Театр Абсурда, на главную">
      <span className="fb-glow" aria-hidden="true" />
      <img className="fb-heart" src="/brand/logo-heart-light.png" alt="" width={566} height={442} loading="lazy" />
      <img className="fb-star" src="/brand/logo-star.png" alt="" width={566} height={442} loading="lazy" />
      <img className="fb-text" src="/brand/logo-text-light.png" alt="Театр Абсурда" width={566} height={442} loading="lazy" />
    </Link>
  );
}
