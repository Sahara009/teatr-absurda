// ЮKassa API v3: https://yookassa.ru/developers/api
import crypto from "node:crypto";

const API = "https://api.yookassa.ru/v3";

export const yookassaEnabled = () => Boolean(process.env.YOOKASSA_SHOP_ID && process.env.YOOKASSA_SECRET_KEY);

function auth() {
  return "Basic " + Buffer.from(`${process.env.YOOKASSA_SHOP_ID}:${process.env.YOOKASSA_SECRET_KEY}`).toString("base64");
}

type Item = { title: string; price: number; qty: number };

export async function createPayment(opts: {
  orderId: number;
  amount: number;
  email: string;
  phone: string;
  items: Item[];
  delivery: number;
  returnUrl: string;
}) {
  const body: Record<string, unknown> = {
    amount: { value: opts.amount.toFixed(2), currency: "RUB" },
    capture: true,
    confirmation: { type: "redirect", return_url: opts.returnUrl },
    description: `Заказ №${opts.orderId} в Teatr Absurda`,
    metadata: { orderId: String(opts.orderId) },
  };
  if (process.env.YOOKASSA_RECEIPTS === "1") {
    const vat = Number(process.env.YOOKASSA_VAT_CODE || 1);
    const lines = opts.items.map((i) => ({
      description: i.title.slice(0, 128),
      quantity: String(i.qty),
      amount: { value: i.price.toFixed(2), currency: "RUB" },
      vat_code: vat,
      payment_mode: "full_payment",
      payment_subject: "commodity",
    }));
    if (opts.delivery > 0)
      lines.push({
        description: "Доставка СДЭК",
        quantity: "1",
        amount: { value: opts.delivery.toFixed(2), currency: "RUB" },
        vat_code: vat,
        payment_mode: "full_payment",
        payment_subject: "service",
      });
    body.receipt = { customer: { email: opts.email }, items: lines };
  }
  const r = await fetch(`${API}/payments`, {
    method: "POST",
    headers: {
      Authorization: auth(),
      "Idempotence-Key": crypto.randomUUID(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });
  const j = await r.json();
  if (!r.ok) throw new Error(`ЮKassa ${r.status}: ${j.description ?? "ошибка"}`);
  return { id: j.id as string, url: j.confirmation?.confirmation_url as string, status: j.status as string };
}

export async function getPayment(id: string) {
  const r = await fetch(`${API}/payments/${encodeURIComponent(id)}`, {
    headers: { Authorization: auth() },
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`ЮKassa ${r.status}`);
  return (await r.json()) as { id: string; status: string; paid: boolean; metadata?: { orderId?: string } };
}
