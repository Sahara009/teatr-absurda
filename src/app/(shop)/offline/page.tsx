import Link from "next/link";
import { PlaceCard } from "@/components/PlaceCard";
import { pastPlaces, upcomingPlaces } from "@/lib/offline";
import { DecoImg } from "@/components/Deco";

export const dynamic = "force-dynamic";
export const metadata = { title: "Офлайн: где купить вживую" };

export default async function Offline() {
  const [now, past] = await Promise.all([upcomingPlaces(), pastPlaces()]);
  const markets = now.filter((p) => p.kind === "market");
  const shops = now.filter((p) => p.kind !== "market");
  return (
    <>
      <section className="band phead circus ruffle">
        <small>Гастроли труппы</small>
        <h1>Офлайн</h1>
      </section>
      <section className="band offline-page deco-host">
        <DecoImg name="garland-wood" className="garland g-offline" />
        <div className="wrap">
          <p className="lead-c">Вещи «Театра Абсурда» можно потрогать, примерить и унести домой сразу. Здесь маркеты, где мы стоим, и места, где наши вещи есть всегда.</p>
          {markets.length > 0 && (
            <>
              <h2>Ближайшие маркеты</h2>
              <div className="places">{markets.map((p) => <PlaceCard key={p.id} p={p} />)}</div>
            </>
          )}
          {shops.length > 0 && (
            <>
              <h2>Где мы есть всегда</h2>
              <div className="places">{shops.map((p) => <PlaceCard key={p.id} p={p} />)}</div>
            </>
          )}
          {!markets.length && !shops.length && (
            <div className="empty">
              <h3>Сейчас мы между гастролями</h3>
              <p className="muted">Новые маркеты скоро появятся здесь. А пока всё можно купить <Link href="/catalog">в каталоге</Link>.</p>
            </div>
          )}
          {past.length > 0 && (
            <>
              <h2 className="muted-h">Уже отыграли</h2>
              <div className="places">{past.map((p) => <PlaceCard key={p.id} p={p} />)}</div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
