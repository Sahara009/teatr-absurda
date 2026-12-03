"use client";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/components/CartProvider";
import { rub } from "@/lib/catalog";

export default function CartPage() {
  const { lines, total, count, setQty, remove, ready } = useCart();
  return (
    <>
      <section className="band phead circus ruffle"><small>Ваш билет</small><h1>Корзина</h1></section>
      <section className="band">
        <div className="wrap">
          {!ready ? null : lines.length === 0 ? (
            <div className="empty">
              <h3>Зал пока пуст</h3>
              <p className="muted">Добавьте вещи из программы, и билет появится здесь.</p>
              <Link className="btn" href="/catalog">В каталог</Link>
            </div>
          ) : (
            <div className="cgrid">
              <div>
                {lines.map((l) => (
                  <div className="line" key={l.key}>
                    <Image src={l.image} alt="" width={168} height={200} />
                    <div>
                      <Link href={`/product/${l.slug}`} style={{ textDecoration: "none" }}><b>{l.title}</b></Link>
                      {l.size && <span className="small muted">Размер {l.size} · </span>}
                      <span className="small">{rub(l.price)}</span>
                      <div><button className="linkbtn" onClick={() => remove(l.key)}>Удалить</button></div>
                    </div>
                    <div className="qty">
                      <button onClick={() => setQty(l.key, l.qty - 1)} aria-label="Меньше">−</button>
                      <span>{l.qty}</span>
                      <button onClick={() => setQty(l.key, l.qty + 1)} aria-label="Больше">+</button>
                    </div>
                  </div>
                ))}
              </div>
              <aside className="ticket">
                <h3>Ваш билет</h3>
                <div className="ln"><span>Товары ({count})</span><span>{rub(total)}</span></div>
                <div className="ln"><span>Доставка СДЭК</span><span>при оформлении</span></div>
                <div className="ln tot"><span>Итого</span><span>{rub(total)}</span></div>
                <Link className="btn wide" href="/checkout">Оформить заказ</Link>
              </aside>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
