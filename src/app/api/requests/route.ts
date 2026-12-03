import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";

const Body = z.object({
  productId: z.number().int().positive().optional(),
  name: z.string().trim().min(2, "Как к вам обращаться?").max(80),
  contact: z.string().trim().min(5, "Оставьте телефон, Telegram или e-mail").max(120),
  wishes: z.string().trim().max(1500).default(""),
  topic: z.string().trim().max(60).optional(),
  consent: z.literal(true, { errorMap: () => ({ message: "Нужно согласие на обработку персональных данных" }) }),
});

// простая защита от спама: не больше 5 заявок в час с одного адреса
const hits = new Map<string, number[]>();

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < 3600_000);
  if (list.length >= 5) return NextResponse.json({ error: "Слишком много заявок, попробуйте позже" }, { status: 429 });
  hits.set(ip, [...list, now]);

  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Проверьте поля" }, { status: 400 });
  const b = parsed.data;
  const product = b.productId ? await prisma.product.findUnique({ where: { id: b.productId } }) : null;
  await prisma.customRequest.create({
    data: {
      productId: product?.id ?? null,
      // письма из формы «Связаться с нами» помечаются темой
      style: product ? product.style : b.topic ? `Письмо: ${b.topic}` : "",
      name: b.name,
      contact: b.contact,
      wishes: b.wishes,
      consentAt: new Date(),
    },
  });
  return NextResponse.json({ ok: true });
}
