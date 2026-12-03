import { prisma } from "./db";
import { createCdekOrder } from "./cdek";

// Вызывается, когда заказ оплачен: списываем остатки и пробуем создать накладную СДЭК.
export async function markPaid(orderId: number, paymentStatus: string) {
  const order = await prisma.order.findUnique({ where: { id: orderId }, include: { items: { include: { product: true } } } });
  if (!order || order.status === "paid" || order.status === "shipped" || order.status === "delivered") return;
  await prisma.$transaction([
    prisma.order.update({ where: { id: orderId }, data: { status: "paid", paymentStatus } }),
    ...order.items
      .filter((i) => i.productId)
      .map((i) => prisma.product.update({ where: { id: i.productId! }, data: { stock: { decrement: i.qty } } })),
  ]);
  const clash = order.items.filter((i) => i.product && i.product.stock - i.qty < 0);
  if (clash.length) {
    // вещь успели оплатить двое: накладную не создаём, владелица свяжется с покупателем
    await prisma.order.update({
      where: { id: orderId },
      data: { adminNote: `${order.adminNote}\nВНИМАНИЕ: «${clash.map((c) => c.title).join("», «")}» уже продано в другом заказе. Свяжитесь с покупателем: замена, похожая на заказ или возврат денег.`.trim() },
    });
    return;
  }
  try {
    const uuid = await createCdekOrder({
      ...order,
      items: order.items.map((i) => ({ ...i, weight: i.product?.weight ?? 800 })),
    });
    await prisma.order.update({ where: { id: orderId }, data: { cdekUuid: uuid, cdekError: null } });
  } catch (e) {
    await prisma.order.update({ where: { id: orderId }, data: { cdekError: (e as Error).message.slice(0, 500) } });
  }
}
