import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { backstage, CATEGORIES, categoryTitle, onStage, toView } from "@/lib/catalog";
import { ProductCard } from "@/components/ProductCard";
import { matches } from "@/lib/search";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Каталог" };

const SORTS = { new: "Сначала новые", cheap: "Дешевле", dear: "Дороже" } as const;

export default async function Catalog({ searchParams }: { searchParams: Promise<{ cat?: string; sort?: string; q?: string; style?: string; archive?: string }> }) {
  const { cat, sort, q: query, style: styleQ, archive: archiveQ } = await searchParams;
  const archive = archiveQ === "1";
  const term = query?.trim().slice(0, 60) || "";
  const valid = CATEGORIES.some((c) => c.id === cat) ? cat : undefined;
  const s = (sort && sort in SORTS ? sort : "new") as keyof typeof SORTS;
  const orderBy =
    s === "cheap" ? [{ price: "asc" as const }] : s === "dear" ? [{ price: "desc" as const }] : [{ sort: "asc" as const }, { id: "desc" as const }];
  const base = archive ? backstage : onStage;
  // категории и фасоны показываем только те, где есть вещи
  const live = await prisma.product.findMany({ where: base, select: { category: true, style: true } });
  const cats = CATEGORIES.filter((c) => live.some((l) => l.category === c.id));
  const styles = Array.from(new Set(live.filter((l) => !valid || l.category === valid).map((l) => l.style.trim()).filter(Boolean))).sort((a, b) => a.localeCompare(b, "ru"));
  const style = styleQ && styles.includes(styleQ) ? styleQ : undefined;
  const products = (await prisma.product.findMany({ where: { ...base, ...(valid ? { category: valid } : {}), ...(style ? { style } : {}) }, orderBy }))
    .map(toView)
    .filter((p) => !term || matches(p, term));
  const goneCount = archive ? 0 : await prisma.product.count({ where: backstage });
  const q = (o: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    const m = { cat: valid, sort: s === "new" ? undefined : s, q: term || undefined, style, archive: archive ? "1" : undefined, ...o };
    Object.entries(m).forEach(([k, v]) => v && p.set(k, v));
    const str = p.toString();
    return `/catalog${str ? `?${str}` : ""}`;
  };
  return (
    <>
      <section className="band phead circus ruffle">
        <small>{archive ? "Архив труппы" : valid ? CATEGORIES.find((c) => c.id === valid)?.act : "Вся программа"}</small>
        <h1>{term ? `Поиск: «${term}»` : archive ? "Было на сцене" : valid ? categoryTitle(valid) : "Каталог"}</h1>
        {archive && <p className="phead-note">Эти вещи уже нашли хозяек. Каждая была в одном экземпляре, но похожую можно заказать: откройте вещь и нажмите «Сшить похожую».</p>}
        {term && <p><Link className="chip" href={q({ q: undefined })} style={{ color: "var(--cream)" }}>Сбросить поиск</Link></p>}
      </section>
      <section className="band">
        <div className="wrap">
          <div className="head-row">
            <nav className="filters" aria-label="Категории">
              <Link className={`chip ${!valid ? "on" : ""}`} href={q({ cat: undefined, style: undefined })}>Все</Link>
              {cats.map((c) => (
                <Link key={c.id} className={`chip ${valid === c.id ? "on" : ""}`} href={q({ cat: c.id, style: undefined })}>{c.title}</Link>
              ))}
              {archive ? (
                <Link className="chip" href={q({ archive: undefined, cat: undefined, style: undefined })}>← В продаже</Link>
              ) : goneCount > 0 ? (
                <Link className="chip gone-chip" href={q({ archive: "1", cat: undefined, style: undefined })}>Было на сцене · {goneCount}</Link>
              ) : null}
            </nav>
            <nav className="filters" aria-label="Сортировка">
              {Object.entries(SORTS).map(([k, v]) => (
                <Link key={k} className={`chip ${s === k ? "on" : ""}`} href={q({ sort: k === "new" ? undefined : k })}>{v}</Link>
              ))}
            </nav>
          </div>
          {/* фасоны — только внутри выбранной категории, одной лентой */}
          {valid && styles.length > 1 && (
            <div className="style-strip">
              <span className="style-label">Фасон</span>
              <nav className="style-scroll" aria-label="Фасоны">
                <Link className={`schip ${!style ? "on" : ""}`} href={q({ style: undefined })}>любой</Link>
                {styles.map((st) => (
                  <Link key={st} className={`schip ${style === st ? "on" : ""}`} href={q({ style: st })}>{st}</Link>
                ))}
              </nav>
            </div>
          )}
          {products.length ? (
            <div className="products">{products.map((p) => <ProductCard key={p.id} p={p} />)}</div>
          ) : (
            <div className="empty"><h3>В этом акте пока антракт</h3><p className="muted">Новые вещи скоро появятся.</p></div>
          )}
        </div>
      </section>
    </>
  );
}
