import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { calcTariff } from "@/lib/cdek";
import { ItemsSchema, resolveItems } from "@/lib/checkout";
import { createPayment, yookassaEnabled } from "@/lib/yookassa";
import { markPaid } from "@/lib/orders";

const Body = z
  .object({
    name: z.string().trim().min(2, "Укажите имя и фамилию").max(120),
    phone: z.string().trim().regex(/^\+?[\d\s()-]{10,20}$/, "Проверьте телефон"),
    email: z.string().trim().email("Проверьте e-mail"),
    comment: z.string().max(1000).default(""),
    city: z.string().trim().min(2).max(200),
    cityCode: z.number().int().positive(),
    deliveryType: z.enum(["pvz", "door"]),
    pvzCode: z.string().max(50).optional(),
    pvzAddress: z.string().max(300).optional(),
    address: z.string().max(300).optional(),
    agree: z.literal(true, { errorMap: () => ({ message: "Нужно принять условия оферты" }) }),
    consent: z.literal(true, { errorMap: () => ({ message: "Нужно согласие на обработку персональных данных" }) }),
    items: ItemsSchema,
  })
  .refine((b) => (b.deliveryType === "pvz" ? !!b.pvzCode : !!b.address && b.address.trim().length > 5), {
    message: "Выберите пункт выдачи или укажите адрес",
  });

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Неверные данные" }, { status: 400 });
  const b = parsed.data;
  try {
    const { lines, itemsTotal, weight } = await resolveItems(b.items);
    const tariff = await calcTariff(b.cityCode, b.deliveryType, weight);
    const order = await prisma.order.create({
      data: {
        status: "awaiting_payment",
        customerName: b.name,
        phone: b.phone,
        email: b.email,
        comment: b.comment,
        city: b.city,
        cityCode: b.cityCode,
        deliveryType: b.deliveryType,
        pvzCode: b.deliveryType === "pvz" ? b.pvzCode : null,
        pvzAddress: b.deliveryType === "pvz" ? b.pvzAddress : null,
        address: b.deliveryType === "door" ? b.address : null,
        tariffCode: tariff.tariffCode,
        deliveryPrice: tariff.price,
        deliveryDays: tariff.days,
        itemsTotal,
        total: itemsTotal + tariff.price,
        consentAt: new Date(),
        items: { create: lines.map((l) => ({ productId: l.product.id, title: l.title, size: l.size, qty: l.qty, price: l.price, image: l.image })) },
      },
    });
    const site = process.env.SITE_URL || new URL(req.url).origin;
    const back = `${site}/order/${order.id}?k=${order.accessKey}`;

    if (!yookassaEnabled()) {
      // Демо-режим: ключей ЮKassa нет — считаем заказ оплаченным, чтобы проверить весь путь.
      await markPaid(order.id, "demo");
      return NextResponse.json({ redirect: `${back}&demo=1` });
    }
    const pay = await createPayment({
      orderId: order.id,
      amount: order.total,
      email: b.email,
      phone: b.phone,
      items: lines.map((l) => ({ title: l.size ? `${l.title} (${l.size})` : l.title, price: l.price, qty: l.qty })),
      delivery: tariff.price,
      returnUrl: back,
    });
    await prisma.order.update({ where: { id: order.id }, data: { paymentId: pay.id, paymentStatus: pay.status } });
    return NextResponse.json({ redirect: pay.url });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
