"use server";
import crypto from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { clearAdminCookie, passwordOk, requireAdmin, setAdminCookie } from "@/lib/auth";
import { cdekOrderInfo, createCdekOrder } from "@/lib/cdek";
import { ORDER_STATUSES, REQUEST_STATUSES } from "@/lib/catalog";

export async function login(_: unknown, fd: FormData) {
  if (!passwordOk(String(fd.get("password") ?? ""))) {
    await new Promise((r) => setTimeout(r, 600));
    return { error: process.env.ADMIN_PASSWORD ? "Неверный пароль" : "Задайте ADMIN_PASSWORD в файле .env" };
  }
  await setAdminCookie();
  redirect("/admin");
}

export async function logout() {
  await clearAdminCookie();
  redirect("/admin/login");
}

const slugify = (s: string) => {
  const map: Record<string, string> = { а:"a",б:"b",в:"v",г:"g",д:"d",е:"e",ё:"e",ж:"zh",з:"z",и:"i",й:"y",к:"k",л:"l",м:"m",н:"n",о:"o",п:"p",р:"r",с:"s",т:"t",у:"u",ф:"f",х:"h",ц:"c",ч:"ch",ш:"sh",щ:"sch",ъ:"",ы:"y",ь:"",э:"e",ю:"yu",я:"ya" };
  return s.toLowerCase().split("").map((c) => map[c] ?? c).join("").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "item";
};

async function saveUploads(files: File[]) {
  const dir = path.join(process.cwd(), "uploads");
  await mkdir(dir, { recursive: true });
  const out: string[] = [];
  for (const f of files) {
    if (!f || typeof f === "string" || f.size === 0) continue;
    if (f.size > 12 * 1024 * 1024) throw new Error("Фото больше 12 МБ");
    const ext = (f.name.match(/\.(jpe?g|png|webp|avif)$/i)?.[0] ?? "").toLowerCase();
    if (!ext) throw new Error("Можно загружать JPG, PNG, WEBP или AVIF");
    const name = `${Date.now().toString(36)}-${crypto.randomBytes(4).toString("hex")}${ext}`;
    await writeFile(path.join(dir, name), Buffer.from(await f.arrayBuffer()));
    out.push(`/media/${name}`);
  }
  return out;
}

export async function saveProduct(_: unknown, fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("id")) || null;
  const title = String(fd.get("title") ?? "").trim();
  const price = Math.round(Number(fd.get("price")));
  if (!title) return { error: "Укажите название" };
  if (!Number.isFinite(price) || price <= 0) return { error: "Укажите цену" };
  let images: string[] = [];
  try {
    images = JSON.parse(String(fd.get("keepImages") ?? "[]"));
    images = images.concat(await saveUploads(fd.getAll("newImages") as File[]));
  } catch (e) {
    return { error: (e as Error).message };
  }
  const old = Number(fd.get("oldPrice"));
  const data = {
    title,
    category: String(fd.get("category") ?? "acc"),
    description: String(fd.get("description") ?? ""),
    details: String(fd.get("details") ?? ""),
    price,
    oldPrice: old > 0 ? Math.round(old) : null,
    sizes: String(fd.get("sizes") ?? "").split(",").map((s) => s.trim()).filter(Boolean).join(","),
    stock: fd.get("unique") === "on" ? Math.min(1, Math.max(0, Math.round(Number(fd.get("stock")) || 0))) : Math.max(0, Math.round(Number(fd.get("stock")) || 0)),
    style: String(fd.get("style") ?? "").trim().slice(0, 80),
    unique: fd.get("unique") === "on",
    weight: Math.max(50, Math.round(Number(fd.get("weight")) || 800)),
    badge: String(fd.get("badge") ?? "").trim() || null,
    published: fd.get("published") === "on",
    sort: Math.round(Number(fd.get("sort")) || 0),
    images: JSON.stringify(images),
  };
  let slug = String(fd.get("slug") ?? "").trim() || slugify(title);
  slug = slugify(slug);
  const clash = await prisma.product.findFirst({ where: { slug, NOT: id ? { id } : undefined } });
  if (clash) slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
  const saved = id ? await prisma.product.update({ where: { id }, data: { ...data, slug } }) : await prisma.product.create({ data: { ...data, slug } });
  revalidatePath("/", "layout");
  redirect(`/admin/products/${saved.id}?saved=1`);
}

export async function deleteProduct(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("id"));
  const used = await prisma.orderItem.count({ where: { productId: id } });
  if (used) await prisma.product.update({ where: { id }, data: { published: false } });
  else await prisma.product.delete({ where: { id } });
  revalidatePath("/", "layout");
  redirect("/admin/products");
}

export async function updateOrder(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("id"));
  const status = String(fd.get("status"));
  await prisma.order.update({
    where: { id },
    data: {
      ...(status in ORDER_STATUSES ? { status } : {}),
      cdekNumber: String(fd.get("cdekNumber") ?? "").trim() || null,
      adminNote: String(fd.get("adminNote") ?? ""),
    },
  });
  revalidatePath(`/admin/orders/${id}`);
  redirect(`/admin/orders/${id}?saved=1`);
}

export async function retryCdek(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("id"));
  const o = await prisma.order.findUnique({ where: { id }, include: { items: { include: { product: true } } } });
  if (!o) redirect("/admin/orders");
  try {
    if (o.cdekUuid) {
      const info = await cdekOrderInfo(o.cdekUuid);
      await prisma.order.update({ where: { id }, data: { cdekNumber: info.number ?? o.cdekNumber, cdekError: null } });
    } else {
      const uuid = await createCdekOrder({ ...o, items: o.items.map((i) => ({ ...i, weight: i.product?.weight ?? 800 })) });
      await prisma.order.update({ where: { id }, data: { cdekUuid: uuid, cdekError: null } });
    }
  } catch (e) {
    await prisma.order.update({ where: { id }, data: { cdekError: (e as Error).message.slice(0, 500) } });
  }
  redirect(`/admin/orders/${id}`);
}

// ---------- заявки «Сшить похожую» ----------
export async function updateRequest(fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("id"));
  const status = String(fd.get("status"));
  await prisma.customRequest.update({
    where: { id },
    data: { ...(status in REQUEST_STATUSES ? { status } : {}), adminNote: String(fd.get("adminNote") ?? "").slice(0, 2000) },
  });
  revalidatePath("/admin/requests");
  redirect("/admin/requests?saved=" + id);
}

export async function deleteRequest(fd: FormData) {
  await requireAdmin();
  await prisma.customRequest.delete({ where: { id: Number(fd.get("id")) } });
  revalidatePath("/admin/requests");
  redirect("/admin/requests");
}

// ---------- офлайн: маркеты и точки ----------
const day = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "").trim();
  return /^\d{4}-\d{2}-\d{2}$/.test(s) ? new Date(`${s}T12:00:00+03:00`) : null;
};

export async function savePlace(_: unknown, fd: FormData) {
  await requireAdmin();
  const id = Number(fd.get("id")) || null;
  const title = String(fd.get("title") ?? "").trim();
  if (!title) return { error: "Укажите название" };
  const kind = fd.get("kind") === "shop" ? "shop" : "market";
  let dateFrom = day(fd.get("dateFrom"));
  let dateTo = day(fd.get("dateTo"));
  if (kind === "market" && !dateFrom) return { error: "Укажите дату маркета" };
  if (dateFrom && dateTo && dateTo < dateFrom) [dateFrom, dateTo] = [dateTo, dateFrom];
  const link = String(fd.get("link") ?? "").trim();
  if (link && !/^https?:\/\//.test(link)) return { error: "Ссылка должна начинаться с https://" };
  const data = {
    title,
    kind,
    city: String(fd.get("city") ?? "").trim(),
    address: String(fd.get("address") ?? "").trim(),
    dateFrom: kind === "market" ? dateFrom : null,
    dateTo: kind === "market" ? dateTo : null,
    hours: String(fd.get("hours") ?? "").trim(),
    link,
    note: String(fd.get("note") ?? "").trim().slice(0, 400),
    published: fd.get("published") === "on",
    sort: Math.round(Number(fd.get("sort")) || 0),
  };
  if (id) await prisma.offlinePlace.update({ where: { id }, data });
  else await prisma.offlinePlace.create({ data });
  revalidatePath("/", "layout");
  redirect("/admin/offline?saved=1");
}

export async function deletePlace(fd: FormData) {
  await requireAdmin();
  await prisma.offlinePlace.delete({ where: { id: Number(fd.get("id")) } });
  revalidatePath("/", "layout");
  redirect("/admin/offline");
}
