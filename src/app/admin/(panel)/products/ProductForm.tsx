"use client";
import { useActionState, useState } from "react";
import { saveProduct } from "../../actions";
import { CATEGORIES } from "@/lib/catalog";

type P = {
  id?: number; slug?: string; title?: string; category?: string; description?: string; details?: string; price?: number;
  oldPrice?: number | null; images?: string[]; sizes?: string; stock?: number; weight?: number; badge?: string | null; published?: boolean; sort?: number; style?: string; unique?: boolean;
};

export function ProductForm({ p = {}, saved, styles = [] }: { p?: P; saved?: boolean; styles?: string[] }) {
  const [unique, setUnique] = useState(p.unique ?? false);
  const [state, action, pending] = useActionState(saveProduct, null);
  const [images, setImages] = useState<string[]>(p.images ?? []);
  const [previews, setPreviews] = useState<string[]>([]);
  const move = (i: number, d: number) => setImages((a) => { const b = [...a]; const j = i + d; if (j < 0 || j >= b.length) return a; [b[i], b[j]] = [b[j], b[i]]; return b; });
  return (
    <form action={action} className="cgrid">
      <input type="hidden" name="id" value={p.id ?? ""} />
      <input type="hidden" name="keepImages" value={JSON.stringify(images)} />
      <div className="paper">
        <div className="field"><label htmlFor="title">Название</label><input id="title" name="title" defaultValue={p.title} required /></div>
        <div className="grid2">
          <div className="field"><label htmlFor="category">Категория</label>
            <select id="category" name="category" defaultValue={p.category ?? "acc"}>{CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}</select>
          </div>
          <div className="field"><label htmlFor="slug">Адрес страницы (латиницей)</label><input id="slug" name="slug" defaultValue={p.slug} placeholder="создастся из названия" /></div>
        </div>
        <div className="field">
          <label htmlFor="style">Фасон</label>
          <input id="style" name="style" defaultValue={p.style} list="styles-list" placeholder="Например: Сердце-обвес средний" />
          <datalist id="styles-list">{styles.map((s) => <option key={s} value={s} />)}</datalist>
          <small className="muted">По фасону покупатель фильтрует каталог и заказывает похожую вещь.</small>
        </div>
        <div className="field"><label htmlFor="description">Описание</label><textarea id="description" name="description" defaultValue={p.description} /></div>
        <div className="field"><label htmlFor="details">Состав и уход — по пункту на строку</label><textarea id="details" name="details" defaultValue={p.details} /></div>
        <b>Фото</b> <span className="small muted">первое — обложка</span>
        <div className="imgs">
          {images.map((src, i) => (
            <figure key={src}>
              <img src={src} alt="" />
              <button type="button" aria-label="Убрать фото" onClick={() => setImages((a) => a.filter((x) => x !== src))}>×</button>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <button type="button" className="linkbtn" style={{ position: "static", background: "none", color: "inherit", width: "auto", height: "auto" }} onClick={() => move(i, -1)} aria-label="Левее">←</button>
                <button type="button" className="linkbtn" style={{ position: "static", background: "none", color: "inherit", width: "auto", height: "auto" }} onClick={() => move(i, 1)} aria-label="Правее">→</button>
              </div>
            </figure>
          ))}
          {previews.map((src) => <figure key={src}><img src={src} alt="" style={{ opacity: 0.7 }} /></figure>)}
        </div>
        <div className="field">
          <label htmlFor="newImages">Добавить фото</label>
          <input id="newImages" name="newImages" type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple
            onChange={(e) => setPreviews(Array.from(e.target.files ?? []).map((f) => URL.createObjectURL(f)))} />
        </div>
      </div>
      <div className="paper">
        <div className="grid2">
          <div className="field"><label htmlFor="price">Цена, ₽</label><input id="price" name="price" type="number" min="1" defaultValue={p.price} required /></div>
          <div className="field"><label htmlFor="oldPrice">Старая цена, ₽</label><input id="oldPrice" name="oldPrice" type="number" min="0" defaultValue={p.oldPrice ?? ""} /></div>
          <div className="field"><label htmlFor="stock">Остаток, шт.</label><input id="stock" name="stock" type="number" min="0" max={unique ? 1 : undefined} defaultValue={p.stock ?? 1} /></div>
          <div className="field"><label htmlFor="weight">Вес в упаковке, г</label><input id="weight" name="weight" type="number" min="50" defaultValue={p.weight ?? 800} /></div>
        </div>
        <div className="field"><label htmlFor="sizes">Размеры через запятую</label><input id="sizes" name="sizes" defaultValue={p.sizes} placeholder="XS–S, M–L (пусто — без размера)" /></div>
        <div className="grid2">
          <div className="field"><label htmlFor="badge">Метка</label><input id="badge" name="badge" defaultValue={p.badge ?? ""} placeholder="Новинка" /></div>
          <div className="field"><label htmlFor="sort">Порядок</label><input id="sort" name="sort" type="number" defaultValue={p.sort ?? 0} /></div>
        </div>
        <label style={{ display: "flex", gap: 10, alignItems: "flex-start", marginBottom: 12 }}>
          <input type="checkbox" name="unique" checked={unique} onChange={(e) => setUnique(e.target.checked)} style={{ width: 22, height: 22, flex: "none" }} />
          <span>Единственный экземпляр <span className="small muted">(после продажи вещь уйдёт в архив «Было на сцене», а покупатели смогут заказать похожую)</span></span>
        </label>
        <label style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 16 }}>
          <input type="checkbox" name="published" defaultChecked={p.published ?? true} style={{ width: 22, height: 22 }} /> Показывать на сайте
        </label>
        {state?.error && <p className="err">{state.error}</p>}
        {saved && !state && <p className="ok">Сохранено</p>}
        <button className="btn velvet wide" disabled={pending}>{pending ? "Сохраняем…" : "Сохранить"}</button>
      </div>
    </form>
  );
}
