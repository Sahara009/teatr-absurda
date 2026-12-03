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

/** Котик спит на верхнем краю подвала */
export function SleepyCat() {
  return (
    <div className="sleepy-cat" aria-hidden="true">
      <img src="/deco/cat.webp" alt="" loading="lazy" decoding="async" />
      <span className="zzz"><i>z</i><i>z</i><i>z</i></span>
    </div>
  );
}
