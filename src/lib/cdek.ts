// Клиент СДЭК API v2: https://api-docs.cdek.ru
const API = () => process.env.CDEK_API || "https://api.edu.cdek.ru/v2";

// CDEK_API="mock" — офлайн-режим с выдуманными городами и пунктами, чтобы проверить сайт без интернета.
export const cdekMock = () => process.env.CDEK_API === "mock";
const MOCK_CITIES = [
  { code: 44, name: "Москва, Россия" },
  { code: 137, name: "Санкт-Петербург, Россия" },
  { code: 270, name: "Новосибирск, Новосибирская обл., Россия" },
  { code: 250, name: "Екатеринбург, Свердловская обл., Россия" },
  { code: 424, name: "Казань, Республика Татарстан, Россия" },
];

let cached: { token: string; exp: number } | null = null;

async function token() {
  if (cached && cached.exp > Date.now() + 30_000) return cached.token;
  const id = process.env.CDEK_CLIENT_ID;
  const secret = process.env.CDEK_CLIENT_SECRET;
  if (!id || !secret) throw new Error("СДЭК не настроен: заполните CDEK_CLIENT_ID и CDEK_CLIENT_SECRET");
  const body = new URLSearchParams({ grant_type: "client_credentials", client_id: id, client_secret: secret });
  const r = await fetch(`${API()}/oauth/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`СДЭК: ошибка авторизации ${r.status}`);
  const j = (await r.json()) as { access_token: string; expires_in: number };
  cached = { token: j.access_token, exp: Date.now() + j.expires_in * 1000 };
  return j.access_token;
}

async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
  const t = await token();
  const r = await fetch(`${API()}${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${t}`, "Content-Type": "application/json", ...(init.headers || {}) },
    cache: "no-store",
  });
  const text = await r.text();
  if (!r.ok) throw new Error(`СДЭК ${r.status}: ${text.slice(0, 300)}`);
  return (text ? JSON.parse(text) : {}) as T;
}

export type CdekCity = { code: number; city: string; region?: string; sub_region?: string };

export async function searchCities(q: string) {
  if (cdekMock()) return MOCK_CITIES.filter((c) => c.name.toLowerCase().includes(q.toLowerCase()));
  try {
    // Подсказки по названию города
    const list = await call<{ code: number; full_name: string }[]>(
      `/location/suggest/cities?${new URLSearchParams({ name: q, country_code: "RU" })}`,
    );
    return list.slice(0, 10).map((c) => ({ code: c.code, name: c.full_name }));
  } catch {
    // Запасной вариант — справочник городов
    const list = await call<CdekCity[]>(`/location/cities?${new URLSearchParams({ city: q, country_codes: "RU", size: "10" })}`);
    return list.map((c) => ({ code: c.code, name: [c.city, c.region].filter(Boolean).join(", ") }));
  }
}

export type CdekPoint = {
  code: string;
  name: string;
  address: string;
  workTime: string;
  lat: number;
  lng: number;
};

export async function pickupPoints(cityCode: number): Promise<CdekPoint[]> {
  if (cdekMock())
    return ["ул. Театральная, 1", "Цирковой пр-д, 7", "ул. Бархатная, 12, ТЦ «Арлекин»"].map((a, i) => ({
      code: `MOCK${cityCode}${i}`, name: `Пункт ${i + 1}`, address: a, workTime: "Пн–Вс 10:00–21:00", lat: 0, lng: 0,
    }));
  const params = new URLSearchParams({ city_code: String(cityCode), type: "PVZ", country_code: "RU" });
  const list = await call<
    {
      code: string;
      name: string;
      work_time?: string;
      location: { address_full?: string; address: string; latitude: number; longitude: number };
    }[]
  >(`/deliverypoints?${params}`);
  return list.map((p) => ({
    code: p.code,
    name: p.name,
    address: p.location.address || p.location.address_full || "",
    workTime: p.work_time || "",
    lat: p.location.latitude,
    lng: p.location.longitude,
  }));
}

export type Pack = { weight: number; length: number; width: number; height: number };

export function packFor(weightGrams: number): Pack {
  // Упрощённая упаковка: одна коробка, размер зависит от веса.
  if (weightGrams <= 1000) return { weight: Math.max(weightGrams, 300), length: 30, width: 25, height: 10 };
  if (weightGrams <= 3000) return { weight: weightGrams, length: 40, width: 30, height: 15 };
  return { weight: weightGrams, length: 50, width: 40, height: 25 };
}

export function tariffFor(type: "pvz" | "door") {
  return Number(type === "pvz" ? process.env.CDEK_TARIFF_PVZ || 136 : process.env.CDEK_TARIFF_DOOR || 137);
}

export async function calcTariff(toCityCode: number, type: "pvz" | "door", weightGrams: number) {
  if (cdekMock())
    return { price: (type === "pvz" ? 390 : 690) + Math.ceil(weightGrams / 1000) * 60, days: toCityCode === 44 ? "1–2" : "3–6", tariffCode: tariffFor(type) };
  const body = {
    tariff_code: tariffFor(type),
    from_location: { code: Number(process.env.CDEK_FROM_CITY_CODE || 44) },
    to_location: { code: toCityCode },
    packages: [packFor(weightGrams)],
  };
  const r = await call<{ delivery_sum: number; total_sum?: number; period_min: number; period_max: number }>(
    `/calculator/tariff`,
    { method: "POST", body: JSON.stringify(body) },
  );
  return {
    price: Math.ceil(r.total_sum ?? r.delivery_sum),
    days: r.period_min === r.period_max ? `${r.period_min}` : `${r.period_min}–${r.period_max}`,
    tariffCode: body.tariff_code,
  };
}

type OrderForCdek = {
  id: number;
  customerName: string;
  phone: string;
  email: string;
  cityCode: number;
  deliveryType: string;
  pvzCode: string | null;
  address: string | null;
  tariffCode: number;
  items: { title: string; price: number; qty: number; productId: number | null; weight: number }[];
};

export async function createCdekOrder(o: OrderForCdek) {
  if (cdekMock()) return `mock-${o.id}`;
  const shipmentPoint = process.env.CDEK_SHIPMENT_POINT;
  if (!shipmentPoint) throw new Error("Не задан CDEK_SHIPMENT_POINT — накладную нужно создать вручную");
  const weight = o.items.reduce((s, i) => s + i.weight * i.qty, 0);
  const pack = packFor(weight);
  const body: Record<string, unknown> = {
    number: `TA-${o.id}`,
    tariff_code: o.tariffCode,
    shipment_point: shipmentPoint,
    sender: { name: process.env.CDEK_SENDER_NAME || "Teatr Absurda", phones: [{ number: process.env.CDEK_SENDER_PHONE || "" }] },
    recipient: { name: o.customerName, email: o.email, phones: [{ number: o.phone }] },
    packages: [
      {
        number: `TA-${o.id}-1`,
        ...pack,
        items: o.items.map((i) => ({
          name: i.title,
          ware_key: String(i.productId ?? i.title).slice(0, 50),
          payment: { value: 0 }, // заказ уже оплачен на сайте
          cost: i.price,
          weight: i.weight,
          amount: i.qty,
        })),
      },
    ],
  };
  if (o.deliveryType === "pvz") body.delivery_point = o.pvzCode;
  else body.to_location = { code: o.cityCode, address: o.address };
  const r = await call<{ entity?: { uuid: string }; requests?: { errors?: { message: string }[] }[] }>(`/orders`, {
    method: "POST",
    body: JSON.stringify(body),
  });
  const err = r.requests?.[0]?.errors?.map((e) => e.message).join("; ");
  if (err) throw new Error(err);
  return r.entity?.uuid ?? null;
}

export async function cdekOrderInfo(uuid: string) {
  const r = await call<{ entity?: { cdek_number?: string; statuses?: { name: string }[] } }>(`/orders/${uuid}`);
  return { number: r.entity?.cdek_number ?? null, status: r.entity?.statuses?.[0]?.name ?? null };
}
