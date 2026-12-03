"use client";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { HandClose, HandLine, HandSearch } from "./HandIcons";

type Hit = { slug: string; title: string; price: string; image: string; category: string };
const HINTS = ["сердце", "рюши", "костюм", "пальто", "бархат"];

export function SearchPanel({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[] | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    input.current?.focus();
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) return setHits(null);
    const t = setTimeout(async () => {
      const r = await fetch(`/api/search?q=${encodeURIComponent(term)}`);
      setHits(r.ok ? await r.json() : []);
    }, 200);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <div className="search" role="dialog" aria-label="Поиск по каталогу">
      <form
        className="search-in wrap"
        onSubmit={(e) => {
          e.preventDefault();
          if (q.trim()) {
            router.push(`/catalog?q=${encodeURIComponent(q.trim())}`);
            onClose();
          }
        }}
      >
        <HandSearch size={36} />
        <div className="search-field">
          <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="что ищем? например, сердце" aria-label="Поиск" />
          <HandLine />
        </div>
        <button type="button" className="iconbtn" onClick={onClose} aria-label="Закрыть поиск"><HandClose /></button>
      </form>
      <div className="wrap search-out">
        {hits === null ? (
          <p className="hand-hints">
            попробуйте:{" "}
            {HINTS.map((h) => (
              <button key={h} type="button" onClick={() => setQ(h)}>{h}</button>
            ))}
          </p>
        ) : hits.length ? (
          <ul className="hits">
            {hits.map((h) => (
              <li key={h.slug}>
                <Link href={`/product/${h.slug}`} onClick={onClose}>
                  <Image src={h.image} alt="" width={120} height={150} />
                  <span><b>{h.title}</b><small>{h.category} · {h.price}</small></span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="hand-hints">ничего не нашлось… может, «рюши»?</p>
        )}
      </div>
      <button className="search-scrim" aria-label="Закрыть поиск" onClick={onClose} />
    </div>
  );
}
