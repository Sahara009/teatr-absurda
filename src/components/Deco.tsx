import type { CSSProperties, ReactNode } from "react";

// Декор из картинок бренда (public/deco). Все — чистая картинка без событий:
// не мешают кликам и не читаются экранным диктором.

type NoteKind = "flower" | "stars" | "lace";

/** Записка на планшете с зажимом: рукописный текст поверх линованной бумаги */
export function Note({ kind, title, children, style }: { kind: NoteKind; title: string; children: ReactNode; style?: CSSProperties }) {
  return (
    <figure className={`note note-${kind}`} style={style} data-reveal>
      <img src={`/deco/note-${kind}.webp`} alt="" loading="lazy" decoding="async" />
      <figcaption>
        <b>{title}</b>
        <span>{children}</span>
      </figcaption>
    </figure>
  );
}

/** Коричневая табличка с рюшем и вышитой надписью */
export function Plaque({ children, sub }: { children: ReactNode; sub?: string }) {
  return (
    <div className="plaque" data-reveal>
      <img src="/deco/ruffle-plaque.webp" alt="" loading="lazy" decoding="async" />
      <div className="plaque-t">
        <h2>{children}</h2>
        {sub && <small>{sub}</small>}
      </div>
    </div>
  );
}

/** Гирлянда, висит от верхнего края блока и тихо качается */
export function Garland({ kind, className = "", style }: { kind: "wood" | "glitter"; className?: string; style?: CSSProperties }) {
  return <img className={`garland ${className}`} style={style} src={`/deco/garland-${kind}.webp`} alt="" aria-hidden="true" loading="lazy" decoding="async" />;
}

export function DecoImg({ name, className = "", style }: { name: string; className?: string; style?: CSSProperties }) {
  return <img className={`deco ${className}`} style={style} src={`/deco/${name}.webp`} alt="" aria-hidden="true" loading="lazy" decoding="async" />;
}

/** Сонная луна на верхнем краю подвала: тихо покачивается, рядом мерцают звёзды */
export function SleepyMoon() {
  return (
    <div className="sleepy-moon" aria-hidden="true">
      <svg viewBox="0 0 140 130">
        <defs>
          <radialGradient id="ta-moon-g" cx=".3" cy=".45" r=".8">
            <stop offset="0" stopColor="#fff3d1" />
            <stop offset=".55" stopColor="#f0cf86" />
            <stop offset="1" stopColor="#c99a4e" />
          </radialGradient>
          <mask id="ta-moon-m">
            <rect width="140" height="130" fill="#fff" />
            <circle cx="92" cy="50" r="46" fill="#000" />
          </mask>
        </defs>
        <circle cx="64" cy="66" r="56" fill="url(#ta-moon-g)" mask="url(#ta-moon-m)" />
        {/* лицо: закрытый глаз, ресницы, румянец, улыбка */}
        <path d="M19 68q8 8 16 0" fill="none" stroke="#7a4a2b" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M22 73l-2 4M27 75v4.5M32 73l2 4" stroke="#7a4a2b" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="25" cy="86" r="6" fill="#e8907a" opacity=".45" />
        <path d="M36 92q5 4 10 0" fill="none" stroke="#7a4a2b" strokeWidth="2.2" strokeLinecap="round" />
        <path className="mstar" d="M116 18c.6 4.6 3.4 7.4 8 8-4.6.6-7.4 3.4-8 8-.6-4.6-3.4-7.4-8-8 4.6-.6 7.4-3.4 8-8z" />
        <path className="mstar s2" d="M128 70c.4 3 2.2 4.8 5.2 5.2-3 .4-4.8 2.2-5.2 5.2-.4-3-2.2-4.8-5.2-5.2 3-.4 4.8-2.2 5.2-5.2z" />
      </svg>
      <span className="zzz"><i>z</i><i>z</i><i>z</i></span>
    </div>
  );
}
