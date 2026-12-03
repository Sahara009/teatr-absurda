import Link from "next/link";
import { prisma } from "@/lib/db";
import { categoryTitle, rub, toView } from "@/lib/catalog";

export default async function Products() {
  const list = await prisma.product.findMany({ orderBy: [{ sort: "asc" }, { id: "desc" }] });
  return (
    <>
      <div className="head-row" style={{ marginBottom: 18 }}>
        <h1>Товары</h1>
        <Link className="btn velvet" href="/admin/products/new">Добавить товар</Link>
      </div>
      <table className="tbl stack">
        <thead><tr><th>Фото</th><th>Название</th><th>Категория / фасон</th><th>Цена</th><th>Остаток</th><th>На сайте</th></tr></thead>
        <tbody>
          {list.map((raw) => {
            const p = toView(raw);
            return (
              <tr key={p.id}>
                <td><img src={p.images[0]} alt="" /></td>
                <td><Link href={`/admin/products/${p.id}`}>{p.title}</Link></td>
                <td>{categoryTitle(p.category)}{p.style ? <><br /><span className="small muted">{p.style}</span></> : null}</td>
                <td className="num">{rub(p.price)}</td>
                <td className="num">{p.gone ? <span className="muted">продана</span> : p.stock}{p.unique && !p.gone ? " · одна" : ""}</td>
                <td>{raw.published ? "да" : <span className="muted">скрыт</span>}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </>
  );
}
