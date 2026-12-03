"use client";
import { useActionState, useState } from "react";
import { savePlace } from "../../actions";

export type PlaceInput = {
  id?: number; title?: string; kind?: string; city?: string; address?: string; dateFrom?: string; dateTo?: string;
  hours?: string; link?: string; note?: string; published?: boolean; sort?: number;
};

export function PlaceForm({ p = {}, onDone }: { p?: PlaceInput; onDone?: string }) {
  const [state, action, pending] = useActionState(savePlace, null);
  const [kind, setKind] = useState(p.kind ?? "market");
  return (
    <form action={action} className="paper place-form">
      <input type="hidden" name="id" value={p.id ?? ""} />
      <div className="grid2">
        <div className="field"><label>Название</label><input name="title" defaultValue={p.title} required placeholder="Маркет «Ламбада»" /></div>
        <div className="field">
          <label>Тип</label>
          <select name="kind" value={kind} onChange={(e) => setKind(e.target.value)}>
            <option value="market">Маркет (с датами)</option>
            <option value="shop">Постоянная точка (магазин, шоурум)</option>
          </select>
        </div>
      </div>
      {kind === "market" && (
        <div className="grid2">
          <div className="field"><label>Дата начала</label><input type="date" name="dateFrom" defaultValue={p.dateFrom} required /></div>
          <div className="field"><label>Дата окончания (если несколько дней)</label><input type="date" name="dateTo" defaultValue={p.dateTo} /></div>
        </div>
      )}
      <div className="grid2">
        <div className="field"><label>Город</label><input name="city" defaultValue={p.city} placeholder="Москва" /></div>
        <div className="field"><label>Адрес</label><input name="address" defaultValue={p.address} placeholder="Ленинградский пр., 31, Дизайн-завод" /></div>
        <div className="field"><label>Время работы</label><input name="hours" defaultValue={p.hours} placeholder="12:00–21:00" /></div>
        <div className="field"><label>Ссылка (страница маркета, соцсети)</label><input name="link" defaultValue={p.link} placeholder="https://" /></div>
      </div>
      <div className="field"><label>Примечание</label><input name="note" defaultValue={p.note} placeholder="Ищите стойку с бархатным занавесом, место 24" /></div>
      <div className="grid2">
        <label style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <input type="checkbox" name="published" defaultChecked={p.published ?? true} style={{ width: 22, height: 22 }} /> Показывать на сайте
        </label>
        <div className="field"><label>Порядок</label><input name="sort" type="number" defaultValue={p.sort ?? 0} /></div>
      </div>
      {state?.error && <p className="err">{state.error}</p>}
      <button className="btn velvet" disabled={pending}>{pending ? "Сохраняем…" : p.id ? "Сохранить" : "Добавить"}</button>
      {onDone && null}
    </form>
  );
}
