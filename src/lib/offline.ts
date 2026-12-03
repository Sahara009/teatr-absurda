import type { OfflinePlace } from "@prisma/client";
import { prisma } from "./db";

export type PlaceView = {
  id: number; title: string; kind: string; city: string; address: string; hours: string; link: string; note: string;
  dateFrom: string | null; dateTo: string | null; when: string; past: boolean;
};

const fmt = (d: Date) => d.toLocaleDateString("ru-RU", { day: "numeric", month: "long", timeZone: "Europe/Moscow" });
const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

export function placeView(p: OfflinePlace): PlaceView {
  const end = p.dateTo ?? p.dateFrom;
  let when = "";
  if (p.dateFrom && p.dateTo && fmt(p.dateFrom) !== fmt(p.dateTo)) {
    const sameMonth = p.dateFrom.getMonth() === p.dateTo.getMonth();
    when = sameMonth ? `${p.dateFrom.getDate()}–${fmt(p.dateTo)}` : `${fmt(p.dateFrom)} – ${fmt(p.dateTo)}`;
  } else if (p.dateFrom) when = fmt(p.dateFrom);
  return {
    id: p.id, title: p.title, kind: p.kind, city: p.city, address: p.address, hours: p.hours, link: p.link, note: p.note,
    dateFrom: p.dateFrom?.toISOString() ?? null, dateTo: p.dateTo?.toISOString() ?? null,
    when,
    past: !!end && end < startOfToday(),
  };
}

/** Ближайшие маркеты и постоянные точки */
export async function upcomingPlaces(take?: number) {
  const all = (await prisma.offlinePlace.findMany({ where: { published: true }, orderBy: [{ dateFrom: "asc" }, { sort: "asc" }, { id: "asc" }] })).map(placeView);
  const markets = all.filter((p) => p.kind === "market" && !p.past);
  const shops = all.filter((p) => p.kind !== "market");
  const list = [...markets, ...shops];
  return take ? list.slice(0, take) : list;
}

export async function pastPlaces(take = 6) {
  const all = (await prisma.offlinePlace.findMany({ where: { published: true, kind: "market" }, orderBy: { dateFrom: "desc" } })).map(placeView);
  return all.filter((p) => p.past).slice(0, take);
}
