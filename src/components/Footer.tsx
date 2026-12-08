import Link from "next/link";
import { Sparkles } from "./Sparkles";
import { NeonSign } from "./NeonSign";
import { SELLER } from "@/lib/seller";

export function Footer() {
  return (
    <footer className="band ftr">
      <Sparkles preset="night" />
      <NeonSign />
      <nav aria-label="Информация">
        <Link href="/catalog">Каталог</Link>
        <Link href="/about">О бренде</Link>
        <Link href="/collection">Фактурный бриз</Link>
        <Link href="/offline">Офлайн</Link>
        <Link href="/delivery">Доставка и оплата</Link>
        <Link href="/offer">Публичная оферта</Link>
        <Link href="/privacy">Политика конфиденциальности</Link>
        <Link href="/consent">Согласие на обработку данных</Link>
      </nav>
      <p>Ручная работа · апсайклинг · доставка СДЭК</p>
      <p className="ftr-req">{SELLER.name} · {SELLER.status} · ИНН {SELLER.inn} · {SELLER.email}</p>
    </footer>
  );
}
