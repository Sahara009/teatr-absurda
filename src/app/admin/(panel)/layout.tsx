import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { logout } from "../actions";

export const dynamic = "force-dynamic";

export default async function Panel({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <>
      <div className="abar">
        <Link className="logo" href="/admin">Teatr Absurda</Link>
        <nav>
          <Link href="/admin">Сводка</Link>
          <Link href="/admin/orders">Заказы</Link>
          <Link href="/admin/products">Товары</Link>
          <Link href="/admin/requests">Заявки</Link>
          <Link href="/admin/offline">Офлайн</Link>
          <Link href="/" target="_blank">Открыть сайт</Link>
        </nav>
        <form action={logout}><button className="chip" style={{ color: "var(--cream)" }}>Выйти</button></form>
      </div>
      <div className="band"><div className="wrap">{children}</div></div>
    </>
  );
}
