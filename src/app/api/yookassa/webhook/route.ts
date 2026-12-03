import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getPayment, yookassaEnabled } from "@/lib/yookassa";
import { markPaid } from "@/lib/orders";

// Уведомления ЮKassa: в личном кабинете укажите https://ваш-домен/api/yookassa/webhook
// и события payment.succeeded, payment.canceled.
// Телу уведомления не доверяем: статус перепроверяем запросом к API ЮKassa.
export async function POST(req: Request) {
  if (!yookassaEnabled()) return NextResponse.json({ ok: true });
  const body = await req.json().catch(() => null);
  const id: string | undefined = body?.object?.id;
  if (!id) return NextResponse.json({ ok: true });
  try {
    const pay = await getPayment(id);
    const order = await prisma.order.findFirst({ where: { paymentId: pay.id } });
    if (!order) return NextResponse.json({ ok: true });
    if (pay.status === "succeeded") await markPaid(order.id, pay.status);
    else if (pay.status === "canceled" && order.status === "awaiting_payment")
      await prisma.order.update({ where: { id: order.id }, data: { status: "cancelled", paymentStatus: pay.status } });
    else await prisma.order.update({ where: { id: order.id }, data: { paymentStatus: pay.status } });
  } catch (e) {
    console.error("yookassa webhook", e);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
