"use client";
import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useCart } from "./CartProvider";
import { rub, type ProductView } from "@/lib/catalog";
import { flyToCart } from "./fx/Fx";

export function ProductCard({ p }: { p: ProductView }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const needsSize = p.sizes.length > 0;
  const sold = p.stock <= 0;
  return (
    <article className={`card${p.gone ? " is-gone" : ""}`} data-reveal>
      <Link className="ph" href={`/product/${p.slug}`}>
        <Image src={p.images[0]} alt={p.title} width={600} height={750} sizes="(max-width:600px) 90vw, 300px" />
      </Link>
      {p.gone ? (
        <span className="soldout gone">Нашла хозяйку</span>
      ) : (
        <>
          {/* все вещи в единственном экземпляре, поэтому метку «Одна такая» не показываем — только «Новинка» и т. п. */}
          {p.badge && <span className="tag burst"><span>{p.badge}</span></span>}
          {sold && <span className="soldout">Нет в наличии</span>}
        </>
      )}
      <h3><Link href={`/product/${p.slug}`}>{p.title}</Link></h3>
      <div className="row">
        <span className="price">
          {rub(p.price)}
          {p.oldPrice ? <s>{rub(p.oldPrice)}</s> : null}
        </span>
        {p.gone ? (
          <Link className="add" href={`/product/${p.slug}#similar`}>Хочу похожую</Link>
        ) : sold ? null : needsSize ? (
          <Link className="add" href={`/product/${p.slug}`}>Выбрать размер</Link>
        ) : (
          <button
            className={`add ${added ? "done" : ""}`}
            onClick={(e) => {
              flyToCart(e.currentTarget, p.images[0]);
              add({ productId: p.id, slug: p.slug, title: p.title, price: p.price, image: p.images[0], size: "" });
              setAdded(true);
            }}
          >
            {added ? "В корзине" : "В корзину"}
          </button>
        )}
      </div>
    </article>
  );
}
