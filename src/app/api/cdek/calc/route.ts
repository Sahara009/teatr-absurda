import { NextResponse } from "next/server";
import { z } from "zod";
import { calcTariff } from "@/lib/cdek";
import { ItemsSchema, resolveItems } from "@/lib/checkout";

const Body = z.object({ cityCode: z.number().int().positive(), type: z.enum(["pvz", "door"]), items: ItemsSchema });

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Неверные данные" }, { status: 400 });
  try {
    const { weight } = await resolveItems(parsed.data.items);
    return NextResponse.json(await calcTariff(parsed.data.cityCode, parsed.data.type, weight));
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 502 });
  }
}
