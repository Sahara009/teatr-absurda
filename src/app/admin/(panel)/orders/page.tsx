import Link from "next/link";
import { prisma } from "@/lib/db";
import { ORDER_STATUSES } from "@/lib/catalog";
import { OrdersTable } from "../OrdersTable";

export default async function Orders({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams;
  const valid = status && status in ORDER_STATUSES ? status : undefined;
  const orders = await prisma.order.findMany({ where: valid ? { status: valid } : {}, orderBy: { id: "desc" }, take: 200 });
  return (
    <>
      <h1 style={{ marginBottom: 14 }}>Заказы</h1>
      <div className="filters" style={{ marginBottom: 18 }}>
        <Link className={`chip ${!valid ? "on" : ""}`} href="/admin/orders">Все</Link>
        {Object.entries(ORDER_STATUSES).map(([k, v]) => (
          <Link key={k} className={`chip ${valid === k ? "on" : ""}`} href={`/admin/orders?status=${k}`}>{v}</Link>
        ))}
      </div>
      {orders.length ? <OrdersTable orders={orders} /> : <p className="muted">Заказов с таким статусом нет.</p>}
    </>
  );
}
