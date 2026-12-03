import Link from "next/link";
import { prisma } from "@/lib/db";
import { rub } from "@/lib/catalog";
import { OrdersTable } from "./OrdersTable";

export default async function Dashboard() {
  const since = new Date(Date.now() - 30 * 864e5);
  const [paid30, toShip, low, recent, reqNew] = await Promise.all([
    prisma.order.aggregate({ where: { status: { in: ["paid", "shipped", "delivered"] }, createdAt: { gte: since } }, _sum: { total: true }, _count: true }),
    prisma.order.count({ where: { status: "paid" } }),
    prisma.product.count({ where: { published: true, unique: false, stock: { lte: 0 } } }),
    prisma.order.findMany({ orderBy: { id: "desc" }, take: 8 }),
    prisma.customRequest.count({ where: { status: "new" } }),
  ]);
  return (
    <>
      <h1 style={{ marginBottom: 18 }}>Сводка</h1>
      <div className="stats">
        <div className="stat"><span className="muted small">Выручка за 30 дней</span><b>{rub(paid30._sum.total ?? 0)}</b></div>
        <div className="stat"><span className="muted small">Оплаченных заказов за 30 дней</span><b>{paid30._count}</b></div>
        <div className="stat"><span className="muted small">Ждут отправки</span><b>{toShip}</b></div>
        <div className="stat"><span className="muted small">Размерных товаров нет в наличии</span><b>{low}</b></div>
        <Link className="stat" href="/admin/requests" style={{ textDecoration: "none", color: "inherit" }}><span className="muted small">Новых заявок «Сшить похожую»</span><b>{reqNew}</b></Link>
      </div>
      <h2 style={{ fontSize: 30, marginBottom: 12 }}>Последние заказы</h2>
      <OrdersTable orders={recent} />
      {!recent.length && <p className="muted">Заказов пока нет.</p>}
    </>
  );
}

