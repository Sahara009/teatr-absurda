import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { categoryTitle, rub, toView } from "@/lib/catalog";
import { matches } from "@/lib/search";

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q")?.trim() ?? "";
  if (q.length < 2) return NextResponse.json([]);
  const all = await prisma.product.findMany({ where: { published: true }, orderBy: [{ sort: "asc" }, { id: "desc" }] });
  const hits = all.map(toView).filter((p) => matches(p, q)).slice(0, 8);
  return NextResponse.json(hits.map((p) => ({ slug: p.slug, title: p.title, price: rub(p.price), image: p.images[0], category: categoryTitle(p.category) })));
}
