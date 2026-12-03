import type { Product } from "@prisma/client";

export const CATEGORIES = [
  { id: "acc", title: "Аксессуары", act: "Акт первый" },
  { id: "suit", title: "Костюмы", act: "Акт второй" },
  { id: "out", title: "Верхняя одежда", act: "Акт третий" },
] as const;

export type CategoryId = (typeof CATEGORIES)[number]["id"];

export const categoryTitle = (id: string) =>
  CATEGORIES.find((c) => c.id === id)?.title ?? id;

export type ProductView = {
  id: number;
  slug: string;
  title: string;
  category: string;
  description: string;
  details: string[];
  price: number;
  oldPrice: number | null;
  images: string[];
  sizes: string[];
  stock: number;
  badge: string | null;
  style: string;
  unique: boolean;
  /** уникальная вещь продана — показывается в архиве «Было на сцене» */
  gone: boolean;
};

/** Товары, которые сейчас в продаже (без проданных уникальных вещей) */
export const onStage = { published: true, NOT: { unique: true, stock: { lte: 0 } } };
/** Архив: проданные уникальные вещи */
export const backstage = { published: true, unique: true, stock: { lte: 0 } };

export function toView(p: Product): ProductView {
  let images: string[] = [];
  try {
    images = JSON.parse(p.images);
  } catch {}
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    category: p.category,
    description: p.description,
    details: p.details.split("\n").map((s) => s.trim()).filter(Boolean),
    price: p.price,
    oldPrice: p.oldPrice,
    images: images.length ? images : ["/products/placeholder.svg"],
    sizes: p.sizes.split(",").map((s) => s.trim()).filter(Boolean),
    stock: p.stock,
    badge: p.badge,
    style: p.style,
    unique: p.unique,
    gone: p.unique && p.stock <= 0,
  };
}

export const rub = (n: number) => n.toLocaleString("ru-RU") + " ₽";

export const ORDER_STATUSES: Record<string, string> = {
  new: "Новый",
  awaiting_payment: "Ждёт оплаты",
  paid: "Оплачен",
  shipped: "Передан в СДЭК",
  delivered: "Получен",
  cancelled: "Отменён",
};

export const REQUEST_STATUSES: Record<string, string> = { new: "Новая", talk: "Обсуждаем", work: "В работе", done: "Готово", declined: "Отказ" };
