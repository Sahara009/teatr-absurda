import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { ORDER_STATUSES, rub } from "@/lib/catalog";
import { retryCdek, updateOrder } from "../../../actions";

export default async function OrderAdmin({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const o = await prisma.order.findUnique({ where: { id: Number((await params).id) || 0 }, include: { items: true } });
  if (!o) notFound();
  const saved = (await searchParams).saved;
  return (
    <>
      <p className="small"><Link href="/admin/orders">← Все заказы</Link></p>
      <h1 style={{ marginBottom: 6 }}>Заказ №{o.id}</h1>
      <p className="muted" style={{ marginTop: 0 }}>{o.createdAt.toLocaleString("ru-RU")} · <span className={`badge ${o.status}`}>{ORDER_STATUSES[o.status]}</span> · оплата: {o.paymentStatus ?? "—"}</p>
      <div className="cgrid">
        <div style={{ display: "grid", gap: 18 }}>
          <div className="paper">
            <h3>Состав</h3>
            <table className="tbl" style={{ marginTop: 10 }}>
              <tbody>
                {o.items.map((i) => (
                  <tr key={i.id}><td>{i.image && <img src={i.image} alt="" />}</td><td>{i.title}{i.size && <><br /><span className="small muted">Размер {i.size}</span></>}</td><td className="num">{i.qty} × {rub(i.price)}</td></tr>
                ))}
                <tr><td /><td>Доставка СДЭК ({o.tariffCode}), {o.deliveryDays} дн.</td><td className="num">{rub(o.deliveryPrice)}</td></tr>
                <tr><td /><td><b>Итого</b></td><td className="num"><b>{rub(o.total)}</b></td></tr>
              </tbody>
            </table>
          </div>
          <div className="paper">
            <h3>Покупатель и доставка</h3>
            <p>{o.customerName}<br />{o.phone}<br />{o.email}</p>
            <p><b>{o.city}</b> (код СДЭК {o.cityCode})<br />{o.deliveryType === "pvz" ? `ПВЗ: ${o.pvzAddress}` : `Курьер: ${o.address}`}</p>
            {o.comment && <p><b>Комментарий:</b> {o.comment}</p>}
          </div>
        </div>
        <div style={{ display: "grid", gap: 18 }}>
          <form action={updateOrder} className="paper">
            <input type="hidden" name="id" value={o.id} />
            <div className="field">
              <label htmlFor="status">Статус</label>
              <select id="status" name="status" defaultValue={o.status}>
                {Object.entries(ORDER_STATUSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div className="field"><label htmlFor="cdekNumber">Трек-номер СДЭК</label><input id="cdekNumber" name="cdekNumber" defaultValue={o.cdekNumber ?? ""} /></div>
            <div className="field"><label htmlFor="adminNote">Заметка (видна только вам)</label><textarea id="adminNote" name="adminNote" defaultValue={o.adminNote} /></div>
            {saved && <p className="ok">Сохранено</p>}
            <button className="btn velvet wide">Сохранить</button>
          </form>
          <form action={retryCdek} className="paper">
            <input type="hidden" name="id" value={o.id} />
            <h3>Накладная СДЭК</h3>
            <p className="small">{o.cdekUuid ? `Создана, UUID ${o.cdekUuid}` : "Ещё не создана"}</p>
            {o.cdekError && <p className="err">{o.cdekError}</p>}
            <button className="btn ghost wide">{o.cdekUuid ? "Обновить трек-номер из СДЭК" : "Создать накладную в СДЭК"}</button>
          </form>
        </div>
      </div>
    </>
  );
}
