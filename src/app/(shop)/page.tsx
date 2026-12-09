import Link from "next/link";
import { prisma } from "@/lib/db";
import { CATEGORIES, onStage, toView } from "@/lib/catalog";
import { ProductCard } from "@/components/ProductCard";
import { Star } from "@/components/Star";
import { ArchBulbs } from "@/components/fx/ArchBulbs";
import { FX } from "@/lib/fx";
import { rub } from "@/lib/catalog";
import { Plaque } from "@/components/Deco";
import { Spotlight } from "@/components/Spotlight";
import { Sparkles } from "@/components/Sparkles";
import { DreamPath } from "@/components/DreamPath";
import { ProgramLine } from "@/components/ProgramLine";
import { Greenroom } from "@/components/Greenroom";
import { FilmStrip } from "@/components/FilmStrip";
import { HeartsShow } from "@/components/HeartsShow";
import { MadeWithLove } from "@/components/MadeWithLove";
import { PlaceCard } from "@/components/PlaceCard";
import { AtelierHero } from "@/components/AtelierHero";
import { BrizTeaserSide, BrizWipe } from "@/components/Briz";
import { ContactLetter } from "@/components/ContactLetter";
import { Certificates } from "@/components/Certificates";
import { upcomingPlaces } from "@/lib/offline";

export const dynamic = "force-dynamic";



export default async function Home() {
  const products = (await prisma.product.findMany({ where: onStage, orderBy: [{ sort: "asc" }, { id: "desc" }], take: 8 })).map(toView);
  // пустые категории (например, пальто, пока их нет) на главной не показываем
  const liveCats = new Set((await prisma.product.findMany({ where: onStage, select: { category: true }, distinct: ["category"] })).map((c) => c.category));
  const acts = CATEGORIES.filter((c) => liveCats.has(c.id));
  const places = await upcomingPlaces(3);
  return (
    <>
      <AtelierHero>
        <div className="ticker wrap">
          <span>✦ ручная работа</span>
          <span>✦ доставка СДЭК по всей России</span>
          <span>✦ оплата картой и СБП</span>
        </div>
      </AtelierHero>

      <section className="band program-band" id="acts">
        <ProgramLine acts={acts.map((c) => ({ id: c.id, title: c.title, act: c.act }))} />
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

      <HeartsShow />

      <Certificates />

      <section className="band who has-spk deco-host" id="who">
        <Sparkles preset="light" className="on-light" />
        <div className="wrap who-head" data-reveal>
          <small className="who-eyebrow">кто мы</small>
          <h2>Театр, где абсурд — это норма</h2>
        </div>
        <FilmStrip />
        <div className="wrap who-text" data-reveal>
          <p className="who-lead">«Театр Абсурда» — это апсайклинг &amp; ресайклинг бренд аксессуаров и одежды, который занимается переработкой производственных тканей и текстиля.</p>
          <p>Бренд создаёт максималистичные театральные дизайнерские изделия — <em>уникальные, сшитые с любовью</em> и индивидуальным подходом к созданию вашего аксессуара мечты.</p>
          <Link className="btn velvet" href="/about">О бренде</Link>
        </div>
      </section>

      <MadeWithLove />

      <Spotlight />

      <Greenroom />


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

      <DreamPath />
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
