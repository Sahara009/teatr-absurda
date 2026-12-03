import { prisma } from "@/lib/db";
import { placeView } from "@/lib/offline";
import { deletePlace } from "../../actions";
import { PlaceForm } from "./PlaceForm";

const iso = (d: Date | null) => (d ? new Date(d.getTime() + 3 * 3600_000).toISOString().slice(0, 10) : "");

export default async function OfflineAdmin({ searchParams }: { searchParams: Promise<{ saved?: string; edit?: string }> }) {
  const { saved, edit } = await searchParams;
  const rows = await prisma.offlinePlace.findMany({ orderBy: [{ kind: "asc" }, { dateFrom: "desc" }, { sort: "asc" }] });
  const editing = rows.find((r) => r.id === Number(edit));
  return (
    <>
      <h1>Офлайн: маркеты и точки</h1>
      <p className="muted small">Всё отсюда появляется на странице «Офлайн» и в блоке «Где нас найти вживую» на главной. Прошедшие маркеты уходят вниз, в «Уже отыграли».</p>
      {saved && <p className="ok">Сохранено</p>}
      <h2 style={{ fontSize: 26 }}>{editing ? `Правка: ${editing.title}` : "Добавить"}</h2>
      <PlaceForm
        key={editing?.id ?? "new"}
        p={editing ? { ...editing, dateFrom: iso(editing.dateFrom), dateTo: iso(editing.dateTo) } : undefined}
      />
      <h2 style={{ fontSize: 26, marginTop: 30 }}>Все записи</h2>
      {!rows.length && <p className="muted">Пока пусто.</p>}
      <table className="tbl stack">
        <thead><tr><th>Название</th><th>Когда</th><th>Где</th><th>На сайте</th><th></th></tr></thead>
        <tbody>
          {rows.map((r) => {
            const v = placeView(r);
            return (
              <tr key={r.id} className={v.past ? "muted" : ""}>
                <td><a href={`/admin/offline?edit=${r.id}`}>{r.title}</a></td>
                <td>{r.kind === "market" ? v.when + (v.past ? " (прошёл)" : "") : "постоянно"}</td>
                <td>{[r.city, r.address].filter(Boolean).join(", ")}</td>
                <td>{r.published ? "да" : "скрыт"}</td>
                <td>
                  <form action={deletePlace}><input type="hidden" name="id" value={r.id} /><button className="linkbtn">Удалить</button></form>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
}
