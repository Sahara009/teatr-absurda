import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { categoryTitle, onStage, rub, toView } from "@/lib/catalog";
import { SimilarRequest } from "./SimilarRequest";
import { ProductBuy } from "./ProductBuy";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

async function get(slug: string) {
  const p = await prisma.product.findUnique({ where: { slug } });
  return p && p.published ? toView(p) : null;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = await get((await params).slug);
  return p ? { title: p.title, description: p.description, openGraph: { images: [p.images[0]] } } : {};
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = await get((await params).slug);
  if (!p) notFound();
  // сначала вещи того же фасона, потом остальные из категории
  const more = (await prisma.product.findMany({ where: { AND: [onStage, { category: p.category, id: { not: p.id } }] }, take: 12 }))
    .map(toView)
    .sort((a, b) => Number(b.style === p.style && !!p.style) - Number(a.style === p.style && !!p.style))
    .slice(0, 4);
  return (
    <>
      <section className="band">
        <div className="wrap">
          <p className="small muted" style={{ marginTop: 0 }}>
            <Link href="/catalog">Каталог</Link> · <Link href={`/catalog?cat=${p.category}`}>{categoryTitle(p.category)}</Link>
          </p>
          <ProductBuy p={p} priceLabel={rub(p.price)} oldPriceLabel={p.oldPrice ? rub(p.oldPrice) : null} />
        </div>
      </section>
      {(p.unique || p.style || p.gone) && (
        <section className="band similar-band" id="similar">
          <div className="wrap">
            <SimilarRequest productId={p.id} title={p.title} style={p.style} gone={p.gone} />
          </div>
        </section>
      )}
      {more.length > 0 && (
        <section className="band velvet-band">
          <div className="wrap">
            <h2>{p.style ? "Ещё на сцене" : "Из той же программы"}</h2>
            <div className="products">{more.map((m) => <ProductCard key={m.id} p={m} />)}</div>
          </div>
        </section>
      )}
    </>
  );
}
