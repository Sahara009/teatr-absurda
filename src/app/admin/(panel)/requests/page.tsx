import Link from "next/link";
import { prisma } from "@/lib/db";
import { REQUEST_STATUSES } from "@/lib/catalog";
import { deleteRequest, updateRequest } from "../../actions";

export default async function Requests({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const saved = Number((await searchParams).saved) || 0;
  const list = await prisma.customRequest.findMany({ orderBy: { id: "desc" }, include: { product: true }, take: 200 });
  const dt = (d: Date) => d.toLocaleString("ru-RU", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Moscow" });
  return (
    <>
      <h1>Заявки «Сшить похожую»</h1>
      <p className="muted small">Покупатели оставляют их на странице товара. Свяжитесь, обсудите ткань, сроки и цену; статус и заметки видите только вы.</p>
      {!list.length && <p className="muted">Заявок пока нет.</p>}
      <div className="req-list">
        {list.map((r) => (
          <form key={r.id} action={updateRequest} className={`paper req ${r.status}`}>
            <input type="hidden" name="id" value={r.id} />
            <div className="req-head">
              <b>№{r.id} · {r.name}</b>
              <span className="small muted">{dt(r.createdAt)}</span>
            </div>
            <p><b>Связь:</b> {r.contact}</p>
            <p>
              <b>Вещь:</b>{" "}
              {r.product ? <Link href={`/admin/products/${r.product.id}`}>{r.product.title}</Link> : "—"}
              {r.style ? <> · фасон «{r.style}»</> : null}
            </p>
            {r.wishes && <p className="req-wish">{r.wishes}</p>}
            <div className="grid2">
              <div className="field">
                <label htmlFor={`st${r.id}`}>Статус</label>
                <select id={`st${r.id}`} name="status" defaultValue={r.status}>
                  {Object.entries(REQUEST_STATUSES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
              </div>
              <div className="field"><label htmlFor={`nt${r.id}`}>Заметка</label><input id={`nt${r.id}`} name="adminNote" defaultValue={r.adminNote} /></div>
            </div>
            <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
              <button className="btn velvet">Сохранить</button>
              {saved === r.id && <span className="ok">Сохранено</span>}
              <button className="linkbtn" formAction={deleteRequest}>Удалить заявку</button>
            </div>
          </form>
        ))}
      </div>
    </>
  );
}
