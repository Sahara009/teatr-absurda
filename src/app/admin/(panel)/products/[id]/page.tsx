import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { ProductForm } from "../ProductForm";
import { allStyles } from "@/lib/styles";
import { deleteProduct } from "../../../actions";

export default async function EditProduct({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> }) {
  const p = await prisma.product.findUnique({ where: { id: Number((await params).id) || 0 } });
  if (!p) notFound();
  let images: string[] = [];
  try { images = JSON.parse(p.images); } catch {}
  return (
    <>
      <p className="small"><Link href="/admin/products">← Все товары</Link> · <Link href={`/product/${p.slug}`} target="_blank">Открыть на сайте</Link></p>
      <h1 style={{ marginBottom: 18 }}>{p.title}</h1>
      <ProductForm p={{ ...p, images }} saved={!!(await searchParams).saved} styles={await allStyles()} />
      <form action={deleteProduct} style={{ marginTop: 22 }}>
        <input type="hidden" name="id" value={p.id} />
        <button className="linkbtn">Удалить товар (если по нему были заказы — он будет скрыт)</button>
      </form>
    </>
  );
}
