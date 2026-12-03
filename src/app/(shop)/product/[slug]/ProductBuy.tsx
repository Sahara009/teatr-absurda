"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/components/CartProvider";
import type { ProductView } from "@/lib/catalog";
import { flyToCart } from "@/components/fx/Fx";

export function ProductBuy({ p, priceLabel, oldPriceLabel }: { p: ProductView; priceLabel: string; oldPriceLabel: string | null }) {
  const { add } = useCart();
  const [img, setImg] = useState(0);
  const [size, setSize] = useState(p.sizes.length === 1 ? p.sizes[0] : "");
  const [qty, setQty] = useState(1);
  const [msg, setMsg] = useState<"" | "need" | "added">("");
  const sold = p.stock <= 0;

  const buy = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (p.sizes.length && !size) return setMsg("need");
    flyToCart(e.currentTarget, p.images[img]);
    add({ productId: p.id, slug: p.slug, title: p.title, price: p.price, image: p.images[0], size }, qty);
    setMsg("added");
  };

  return (
    <div className="pgrid">
      <div className="gallery">
        <div className="main">
          <Image src={p.images[img]} alt={p.title} width={900} height={1125} priority sizes="(max-width:900px) 92vw, 600px" />
        </div>
        {p.images.length > 1 && (
          <div className="thumbs">
            {p.images.map((src, i) => (
              <button key={src + i} aria-pressed={i === img} aria-label={`Фото ${i + 1}`} onClick={() => setImg(i)}>
                <Image src={src} alt="" width={152} height={184} />
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="pinfo">
        {p.badge && !p.gone && <span className="badge" style={{ background: "var(--gold)" }}>{p.badge}</span>}
        {p.style && <span className="badge style-badge">фасон: {p.style}</span>}
        <h1 style={{ margin: "10px 0 8px" }}>{p.title}</h1>
        <p className="price">
          {priceLabel}
          {oldPriceLabel && <s>{oldPriceLabel}</s>}
        </p>
        <p>{p.description}</p>
        {p.sizes.length > 0 && (
          <>
            <b>Размер</b>
            <div className="sizes" role="group" aria-label="Размер">
              {p.sizes.map((s) => (
                <button key={s} className="chip" aria-pressed={size === s} onClick={() => { setSize(s); setMsg(""); }}>{s}</button>
              ))}
            </div>
          </>
        )}
        {p.unique && !sold && (
          <p className="one-of">★ Вещь в единственном экземпляре: ткань и фурнитура каждый раз разные, второй такой не будет.</p>
        )}
        {sold ? (
          p.gone ? (
            <div className="gone-box">
              <b>Эта вещь уже нашла хозяйку.</b>
              <p>Такой же не будет, но можно заказать похожую{p.style ? ` в фасоне «${p.style}»` : ""}: из других тканей и с другой фурнитурой.</p>
              <a className="btn velvet" href="#similar">Сшить похожую</a>
            </div>
          ) : (
            <p className="err">Сейчас нет в наличии. <a href="#similar">Оставьте заявку</a> — сошьём под заказ.</p>
          )
        ) : (
          <div className="qtyrow">
            {p.stock > 1 && (
              <div className="qty" aria-label="Количество">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Меньше">−</button>
                <span>{qty}</span>
                <button onClick={() => setQty((q) => Math.min(p.stock, q + 1))} aria-label="Больше">+</button>
              </div>
            )}
            <button className="btn velvet" onClick={buy}>В корзину</button>
            {msg === "added" && <Link className="btn ghost" href="/cart">Перейти в корзину</Link>}
          </div>
        )}
        {msg === "need" && <p className="err">Выберите размер</p>}
        {msg === "added" && <p className="ok">Добавлено в корзину</p>}
        {p.details.length > 0 && (
          <ul>{p.details.map((d) => <li key={d}>{d}</li>)}</ul>
        )}
        <p className="small muted">Доставка СДЭК по всей России, стоимость рассчитывается при оформлении.</p>
      </div>
    </div>
  );
}
