import Link from "next/link";
import { ORDER_STATUSES, rub } from "@/lib/catalog";

export function OrdersTable({ orders }: { orders: { id: number; createdAt: Date; customerName: string; city: string; total: number; status: string }[] }) {
  return (
    <table className="tbl stack">
      <thead><tr><th>№</th><th>Дата</th><th>Покупатель</th><th>Город</th><th>Сумма</th><th>Статус</th></tr></thead>
      <tbody>
        {orders.map((o) => (
          <tr key={o.id}>
            <td><Link href={`/admin/orders/${o.id}`}>№{o.id}</Link></td>
            <td>{o.createdAt.toLocaleString("ru-RU", { dateStyle: "short", timeStyle: "short" })}</td>
            <td>{o.customerName}</td>
            <td>{o.city}</td>
            <td className="num">{rub(o.total)}</td>
            <td><span className={`badge ${o.status}`}>{ORDER_STATUSES[o.status] ?? o.status}</span></td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
