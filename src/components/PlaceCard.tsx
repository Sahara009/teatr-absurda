import type { PlaceView } from "@/lib/offline";

// Карточка-афиша: маркет с датами или постоянная точка
export function PlaceCard({ p }: { p: PlaceView }) {
  const map = p.address ? `https://yandex.ru/maps/?text=${encodeURIComponent(`${p.city} ${p.address}`.trim())}` : "";
  return (
    <article className={`place ${p.kind}${p.past ? " past" : ""}`} data-reveal>
      <div className="place-top">
        <span className="place-kind">{p.kind === "market" ? "Маркет" : "Постоянно"}</span>
        {p.when && <span className="place-when">{p.when}</span>}
      </div>
      <h3>{p.title}</h3>
      {(p.city || p.address) && <p className="place-addr">{[p.city, p.address].filter(Boolean).join(", ")}</p>}
      {p.hours && <p className="place-hours">{p.hours}</p>}
      {p.note && <p className="place-note">{p.note}</p>}
      <div className="place-links">
        {map && !p.past && <a href={map} target="_blank" rel="noopener noreferrer">На карте</a>}
        {p.link && <a href={p.link} target="_blank" rel="noopener noreferrer">Подробнее</a>}
      </div>
    </article>
  );
}
