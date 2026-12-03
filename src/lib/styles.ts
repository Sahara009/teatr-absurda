import { prisma } from "./db";

/** Все фасоны, которые уже есть у товаров, — для подсказки в админке */
export async function allStyles() {
  const rows = await prisma.product.findMany({ where: { style: { not: "" } }, select: { style: true }, distinct: ["style"] });
  return rows.map((r) => r.style).sort((a, b) => a.localeCompare(b, "ru"));
}
