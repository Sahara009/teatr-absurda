import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { ORDER_STATUSES, rub } from "@/lib/catalog";
import { getPayment, yookassaEnabled } from "@/lib/yookassa";
import { markPaid } from "@/lib/orders";
import { ClearCart } from "./ClearCart";
import { Confetti } from "@/components/fx/Confetti";

export const dynamic = "force-dynamic";
export const metadata = { title: "Заказ", robots: { index: false } };

export default async function OrderPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ k?: string; demo?: string }> }) {
  const { id } = await params;
  const { k, demo } = await searchParams;
  let order = await prisma.order.findUnique({ where: { id: Number(id) || 0 }, include: { items: true } });
  if (!order || !k || order.accessKey !== k) notFound();

  // Если уведомление ЮKassa ещё не пришло (например, при запуске на localhost) — проверяем сами.
  if (order.status === "awaiting_payment" && order.paymentId && yookassaEnabled()) {
    try {
      const pay = await getPayment(order.paymentId);
      if (pay.status === "succeeded") await markPaid(order.id, pay.status);
      else if (pay.status === "canceled") await prisma.order.update({ where: { id: order.id }, data: { status: "cancelled", paymentStatus: pay.status } });
      order = await prisma.order.findUnique({ where: { id: order.id }, include: { items: true } });
    } catch {}
  }
  if (!order) notFound();
  const paid = ["paid", "shipped", "delivered"].includes(order.status);

  return (
    <>
      <section className="band phead circus ruffle">
        <small>{paid ? "Браво!" : "Антракт"}</small>
        <h1>Заказ №{order.id}</h1>
      </section>
      <section className="band">
        <div className="wrap cgrid">
          <div className="paper">
            {paid && <><ClearCart /><Confetti /></>}
            <h3>{paid ? "Спасибо! Заказ оплачен" : order.status === "cancelled" ? "Оплата не прошла" : "Ждём оплату"}</h3>
            <p className="muted">
              {paid
                ? `Мы соберём заказ и передадим в СДЭК. Трек-номер придёт на ${order.email}.`
                : order.status === "cancelled"
                  ? "Платёж отменён. Можно оформить заказ ещё раз из корзины."
                  : "Если вы уже оплатили, обновите страницу через минуту."}
            </p>
            {demo && <p className="small" style={{ background: "#f6d9a0", padding: "8px 12px", borderRadius: 10 }}>Демо-режим: ключи ЮKassa не заданы, заказ отмечен оплаченным без списания денег.</p>}
            <p><b>Статус:</b> {ORDER_STATUSES[order.status] ?? order.status}</p>
            <p><b>Доставка:</b> СДЭК, {order.city}, {order.deliveryType === "pvz" ? `пункт выдачи: ${order.pvzAddress}` : `курьер: ${order.address}`}</p>
            {order.cdekNumber && <p><b>Трек-номер СДЭК:</b> {order.cdekNumber}</p>}
            <Link className="btn" href="/catalog">Вернуться в каталог</Link>
          </div>
          <aside className="ticket">
            <h3>Ваш билет</h3>
            {order.items.map((i) => (
              <div className="ln" key={i.id}><span>{i.title}{i.size ? `, ${i.size}` : ""} × {i.qty}</span><span>{rub(i.price * i.qty)}</span></div>
            ))}
            <div className="ln" style={{ marginTop: 10 }}><span>Доставка</span><span>{rub(order.deliveryPrice)}</span></div>
            <div className="ln tot"><span>Итого</span><span>{rub(order.total)}</span></div>
          </aside>
        </div>
      </section>
    </>
  );
}
