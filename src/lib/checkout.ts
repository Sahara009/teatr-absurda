import { z } from "zod";
import { prisma } from "./db";

export const ItemsSchema = z
  .array(z.object({ productId: z.number().int().positive(), size: z.string().max(40).default(""), qty: z.number().int().min(1).max(20) }))
  .min(1)
  .max(30);

// Цены и вес берём только из базы — данным из браузера не доверяем.
export async function resolveItems(items: z.infer<typeof ItemsSchema>) {
  const products = await prisma.product.findMany({ where: { id: { in: items.map((i) => i.productId) }, published: true } });
  const lines = items.map((i) => {
    const p = products.find((x) => x.id === i.productId);
    if (!p) throw new Error("Один из товаров больше не продаётся. Обновите корзину.");
    const sizes = p.sizes.split(",").map((s) => s.trim()).filter(Boolean);
    if (sizes.length && !sizes.includes(i.size)) throw new Error(`Выберите размер для «${p.title}»`);
    let image = "";
    try {
      image = JSON.parse(p.images)[0] ?? "";
    } catch {}
    return { product: p, title: p.title, size: i.size, qty: i.qty, price: p.price, weight: p.weight, image };
  });
  for (const p of products) {
    const need = lines.filter((l) => l.product.id === p.id).reduce((s, l) => s + l.qty, 0);
    if (need > p.stock) throw new Error(`«${p.title}»: в наличии ${Math.max(p.stock, 0)} шт.`);
  }
  return {
    lines,
    itemsTotal: lines.reduce((s, l) => s + l.price * l.qty, 0),
    weight: lines.reduce((s, l) => s + l.weight * l.qty, 0),
  };
}
