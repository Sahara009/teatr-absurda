"use client";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";

type Pick = { slug: string; title: string; image: string; price: string };

// «Касса судьбы»: дёргаешь рычаг — выезжает билет с предсказанием и вещью дня.
const PHRASES = [
  "Сегодня вам к лицу рюши. Не спорьте с судьбой.",
  "Звёзды говорят: пора выйти на сцену в чём-то невозможном.",
  "Ваш тайный талант — носить бархат по вторникам.",
  "Скоро вы встретите сердце. Возможно, оно будет сумкой.",
  "Карты шепчут: обычный день отменяется, сегодня премьера.",
  "Клоун внутри вас просит карамельный цвет.",
  "Лучший костюм — тот, в котором хочется кланяться.",
];

export function Fortune({ picks }: { picks: Pick[] }) {
  const [ticket, setTicket] = useState<{ phrase: string; pick: Pick; n: number } | null>(null);
  const [pulling, setPulling] = useState(false);
  const pull = () => {
    if (pulling || !picks.length) return;
    setPulling(true);
    setTicket(null);
    setTimeout(() => {
      setTicket({
        phrase: PHRASES[Math.floor(Math.random() * PHRASES.length)],
        pick: picks[Math.floor(Math.random() * picks.length)],
        n: 100000 + Math.floor(Math.random() * 899999),
      });
      setPulling(false);
    }, 700);
  };
  return (
    <div className="booth" data-reveal>
      <div className="booth-top"><span>Касса судьбы</span></div>
      <div className="booth-body">
        <p className="booth-hint">Дёрните рычаг — театр подскажет, что вам надеть</p>
        <button className={`lever ${pulling ? "pulled" : ""}`} onClick={pull} aria-label="Дёрнуть рычаг">
          <span className="lever-stick" /><span className="lever-knob" />
        </button>
        <div className="slot" />
        {ticket && (
          <div className="fticket" key={ticket.n} role="status">
            <small>Билет № {ticket.n}</small>
            <p>{ticket.phrase}</p>
            <Link href={`/product/${ticket.pick.slug}`} className="fpick">
              <Image src={ticket.pick.image} alt="" width={120} height={150} />
              <span><b>{ticket.pick.title}</b><br />{ticket.pick.price}</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
