import Link from "next/link";
import { BRIZ } from "@/lib/collection";
import { BrizWipe, Waves } from "@/components/Briz";

export const metadata = {
  title: "Фактурный бриз — коллекция верхней одежды",
  description: "Дипломная коллекция «Театра Абсурда»: пять объёмных пальто с морской образностью, апсайклинг и ручная сборка фактур.",
};

const ORDER = [2, 0, 1, 4, 6, 3, 7, 5, 8, 9];
// шуточные записи бортового журнала: настроение кадра, а не описание моделей
const NOTES = [
  "Тёмно-синий драп: глубина, в которую хочется завернуться.",
  "Штиль. Капитан в шляпе-кораблике проверяет курс.",
  "Порыв ветра. Рукава-рюши подняли паруса.",
  "Идём по причалу, волнение драпа: три балла.",
  "Замечен берег из листвы. Держим объём.",
  "Верблюжий кашемир цвета мокрого песка.",
  "Привал на сундуке с сокровищами. Сокровище: пальто.",
  "Отдать швартовы! Канат держит крепко.",
  "Ловим ветер воротником.",
  "Тихий час на палубе. Тепло телу и душе.",
];

export default function Collection() {
  return (
    <>
      <BrizWipe
        photos={ORDER}
        notes={NOTES}
        per={60}
        side={
          <>
            <small className="bz-eyebrow">{BRIZ.eyebrow}</small>
            <h1 className="bzw-title big">«{BRIZ.title}: <em>{BRIZ.sub}</em>»</h1>
          </>
        }
      />

      <section className="band bz-manifest">
        <div className="wrap">
          <small className="bz-eyebrow dark">о коллекции</small>
          <p className="bz-words">
            Это океан, в котором столкнулись фактуры, ручная работа и массивные объёмные формы. Пять моделей пальто, от кокона до трапеции, объединены морской образностью.
          </p>
        </div>
      </section>

      <section className="bz-flags-band">
        <div className="wrap">
          <h2>Сигнальные флаги</h2>
          <p className="bz-flags-sub">Каждая ткань в коллекции подаёт свой морской сигнал</p>
        </div>
        <div className="bz-flags">
          <svg className="rope" viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden><path d="M0 8 Q 500 70 1000 8" /></svg>
          <ul>
            {BRIZ.fabrics.map((f, k) => (
              <li key={f.name} style={{ ["--c" as string]: f.color, animationDelay: `${-k * 0.7}s` }}>
                <span className="flag" />
                <b>{f.name}</b>
                <i>{f.sea}</i>
              </li>
            ))}
          </ul>
        </div>
        <p className="bz-up">Вся коллекция создана в технике апсайклинга: из обрезков тканей с производств, с ручной сборкой фактур и вышивкой.</p>
      </section>

      <section className="bz-outro">
        <Waves className="top" />
        <div className="wrap bz-outro-in">
          <div className="bz-bottle" aria-hidden>
            <svg viewBox="0 0 120 220">
              <path className="gl" d="M48 8h24v34c0 8 22 22 22 52v100c0 10-8 18-18 18H44c-10 0-18-8-18-18V94c0-30 22-44 22-52z" />
              <rect className="cork" x="46" y="0" width="28" height="16" rx="4" />
              <g className="msg"><rect x="40" y="96" width="40" height="78" rx="6" /><path d="M46 112h28M46 124h22M46 136h26M46 148h18" /></g>
            </svg>
          </div>
          <div>
            <h2>Письмо в бутылке</h2>
            <p>Аксессуары и другие штучки к «Бризу» ещё шьются. Как только причалят, они появятся здесь и в каталоге.</p>
            <blockquote>
              Коллекция для тех, кто устал от скучных форм, ценит ручной труд и хочет согревать не только тело, но и душу.
              <span>Добро пожаловать на борт «Театра Абсурда».</span>
            </blockquote>
            <div className="cta">
              <Link className="btn" href="/catalog">Смотреть каталог</Link>
              <Link className="btn ghost" href="/offline">Где увидеть вживую</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
