import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/db";
import { CATEGORIES, onStage, toView } from "@/lib/catalog";
import { ProductCard } from "@/components/ProductCard";
import { Star } from "@/components/Star";
import { ArchBulbs } from "@/components/fx/ArchBulbs";
import { FX } from "@/lib/fx";
import { rub } from "@/lib/catalog";
import { DecoImg, Plaque } from "@/components/Deco";
import { Spotlight } from "@/components/Spotlight";
import { PlaceCard } from "@/components/PlaceCard";
import { AtelierHero } from "@/components/AtelierHero";
import { BrizTeaserSide, BrizWipe } from "@/components/Briz";
import { ContactLetter } from "@/components/ContactLetter";
import { upcomingPlaces } from "@/lib/offline";

export const dynamic = "force-dynamic";

const actImages: Record<string, string> = { acc: "/products/p2.jpg", suit: "/products/p5.jpg", out: "/products/p3.jpg" };

const GREENROOM = [
  { t: "Шьём вручную", d: "Каждый рюш собираем по сантиметру, поэтому вещи живут долго и не повторяются." },
  { t: "Вторая роль", d: "Драп от пальто, подаренные отрезы и обрезки с производств: ткань получает новую жизнь, а не уходит в мусор." },
  { t: "Доставка СДЭК", d: "По всей России. Упакуем как подарок, трек-номер пришлём на почту." },
  { t: "Одна на сцене", d: "Многие модели существуют в единственном экземпляре. Понравилась — не ждите антракта." },
];

export default async function Home() {
  const products = (await prisma.product.findMany({ where: onStage, orderBy: [{ sort: "asc" }, { id: "desc" }], take: 8 })).map(toView);
  // пустые категории (например, пальто, пока их нет) на главной не показываем
  const liveCats = new Set((await prisma.product.findMany({ where: onStage, select: { category: true }, distinct: ["category"] })).map((c) => c.category));
  const acts = CATEGORIES.filter((c) => liveCats.has(c.id));
  const places = await upcomingPlaces(3);
  return (
    <>
      <AtelierHero>
        <h1 className="sr-only">Театр Абсурда — костюмы, сумки, верхняя одежда</h1>
        <div className="ticker wrap">
          <span>✦ ручная работа</span>
          <span>✦ доставка СДЭК по всей России</span>
          <span>✦ оплата картой и СБП</span>
        </div>
      </AtelierHero>

      <section className="band acts circus ruffle" id="acts">
        <div className="wrap">
          <h2 data-reveal className="sign flourish"><DecoImg name="spiral" className="spiral" />Программа вечера</h2>
          <p className="acts-lead" data-reveal>
            <b>Костюмы, сумки, верхняя одежда.</b> Рюши, бархат, жемчуг и немного цирка. Каждая вещь сшита вручную и выходит на сцену в единственном экземпляре или малым тиражом.
          </p>
          <div className={`grid n${acts.length}`}>
            {acts.map((c) => (
              <Link key={c.id} className="act" data-reveal href={`/catalog?cat=${c.id}`}>
                <Image src={actImages[c.id]} alt="" width={700} height={900} sizes="(max-width:760px) 90vw, 400px" />
                <div className="cap"><small>{c.act}</small><h3>{c.title}</h3></div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <BrizWipe photos={[0, 2, 5, 9, 4]} per={55} side={<BrizTeaserSide />} />

      <section className="band velvet-band ruffle deco-host">
        <div className="wrap">
          <div className="head-row">
            <h2>Сейчас на сцене</h2>
            <Link className="chip" href="/catalog">Весь каталог</Link>
          </div>
          <div className="products">
            {products.map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        </div>
      </section>

      <section className="band look ruffle">
        <div className="wrap lookin">
          <div className="look-ph">
            <Image src="/products/p6.jpg" alt="Розовый костюм на фоне бархатного занавеса" width={700} height={900} sizes="(max-width:760px) 90vw, 600px" />
            <DecoImg name="bow" className="look-bow" />
          </div>
          <div data-reveal>
            <h2>Театр, где абсурд — это норма</h2>
            <p>Мы шьём вещи, в которых обычный вторник превращается в премьеру. Сердца с жемчугом, рукава-фонарики, бархат со звёздами и лоскутные сумки: всё, что не встретишь в масс-маркете.</p>
            <Link className="btn" href="/about">О бренде</Link>
          </div>
        </div>
      </section>

      <Spotlight />

      <section className="band greenroom deco-host">
        <div className="wrap">
          <Plaque sub="пишем от руки, как в старом театре">Записки из гримёрки</Plaque>
          <div className="gr-board">
            <img className="gr-scissors" src="/deco/scissors.webp" alt="" width={393} height={550} loading="lazy" decoding="async" aria-hidden />
            {GREENROOM.map((n, k) => (
              <article key={n.t} className={`gr-card c${k + 1}`} data-reveal>
                <h3>{n.t}</h3>
                <p>{n.d}</p>
              </article>
            ))}
          </div>
        </div>
        <DecoImg name="lace-corner" className="lace-br" />
      </section>


      {places.length > 0 && (
        <section className="band offline-band ruffle">
          <div className="wrap">
            <div className="head-row">
              <h2 data-reveal>Где нас найти вживую</h2>
              <Link className="chip" href="/offline">Все адреса</Link>
            </div>
            <div className="places">{places.map((pl) => <PlaceCard key={pl.id} p={pl} />)}</div>
          </div>
        </section>
      )}

      <HowToBuy />
      <ContactLetter />
    </>
  );
}

function HowToBuy() {
  return (
    <section className="band brown-band">
      <div className="wrap">
        <h2 data-reveal>Как купить</h2>
        <div className="steps">
          <div className="step" data-reveal><svg viewBox="0 0 24 24"><path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z" /></svg><h3>Выберите вещь</h3><p>Добавьте в корзину сумки, костюмы или пальто.</p></div>
          <div className="step" data-reveal><svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 1 7 7c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 7-7z" /><circle cx="12" cy="9" r="2.5" /></svg><h3>Пункт СДЭК</h3><p>Укажите город, выберите пункт выдачи или курьера — стоимость посчитается сразу.</p></div>
          <div className="step" data-reveal><svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="13" rx="2" /><path d="M3 10h18M7 15h4" /></svg><h3>Оплата онлайн</h3><p>Картой или через СБП, чек придёт на почту.</p></div>
          <div className="step" data-reveal><svg viewBox="0 0 24 24"><path d="M3 8l9-5 9 5v8l-9 5-9-5z" /><path d="M3 8l9 5 9-5M12 13v8" /></svg><h3>Получите посылку</h3><p>Трек-номер СДЭК придёт в письме, посылку бережно упакуем.</p></div>
        </div>
      </div>
    </section>
  );
}
