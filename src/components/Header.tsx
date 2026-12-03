"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useCart } from "./CartProvider";
import { HandCart, HandSearch } from "./HandIcons";
import { SearchPanel } from "./SearchPanel";
import { FX } from "@/lib/fx";

const MOBILE_LINKS: [string, string][] = [
  ["/catalog", "Каталог"],
  ["/collection", "Фактурный бриз"],
  ["/about", "О бренде"],
  ["/offline", "Офлайн"],
  ["/delivery", "Доставка и оплата"],
  ["/#contact", "Связаться с нами"],
];

export function Header() {
  const { count } = useCart();
  const [search, setSearch] = useState(false);
  const [menu, setMenu] = useState(false);
  const path = usePathname();
  // светлые страницы (оформление, карточка товара) — шапке нужна подложка сразу
  const light = path.startsWith("/checkout") || path.startsWith("/product");
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  // мобильное меню: закрываем при переходе, по Esc, блокируем прокрутку под ним
  useEffect(() => setMenu(false), [path]);
  useEffect(() => {
    if (!menu) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const k = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    window.addEventListener("keydown", k);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", k); };
  }, [menu]);
  const clicks = useRef<number[]>([]);

  // «Бис!»: три быстрых клика по логотипу — занавес закрывается и открывается снова
  const onLogo = (e: React.MouseEvent) => {
    if (!FX.encore) return;
    const now = Date.now();
    clicks.current = [...clicks.current.filter((t) => now - t < 900), now];
    if (clicks.current.length >= 3) {
      e.preventDefault();
      clicks.current = [];
      window.dispatchEvent(new Event("ta:encore"));
    }
  };

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === "/" && !(e.target as HTMLElement).closest("input,textarea")) {
        e.preventDefault();
        setSearch(true);
      }
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);

  return (
    <>
    <header className={`hdr${scrolled || light ? " solid" : ""}${light ? " light-page" : ""}`}>
      <nav className="nav" aria-label="Главное меню">
        <Link className="medal" href="/" onClick={onLogo} aria-label="Театр Абсурда, на главную">
          <Image src="/brand/logo-light.png" alt="Театр Абсурда" width={566} height={442} priority />
        </Link>
        <div className="menu">
          <Link className="l" href="/catalog">Каталог</Link>
          <i className="wide" aria-hidden="true">★</i>
          <Link className="l wide" href="/about">О бренде</Link>
          <i aria-hidden="true">★</i>
          <Link className="l" href="/offline">Офлайн</Link>
          <i className="wide" aria-hidden="true">★</i>
          <Link className="l wide" href="/delivery">Доставка</Link>
        </div>
        <div className="hdr-tools">
        <button className="iconbtn" onClick={() => setSearch(true)} aria-label="Поиск">
          <HandSearch />
          <span className="hand-label">поиск</span>
        </button>
        <Link className="iconbtn cart-ico" id="cart-icon" href="/cart" aria-label={`Корзина, товаров: ${count}`}>
          <HandCart />
          <span className="hand-label">корзина</span>
          {count > 0 && <b className="cart-count" suppressHydrationWarning>{count}</b>}
        </Link>
        <button className={`burger${menu ? " x" : ""}`} onClick={() => setMenu((v) => !v)} aria-label={menu ? "Закрыть меню" : "Открыть меню"} aria-expanded={menu} aria-controls="mmenu">
          <span /><span /><span />
        </button>
        </div>
      </nav>
    </header>
      {search && <SearchPanel onClose={() => setSearch(false)} />}
      <div className={`mmenu${menu ? " open" : ""}`} id="mmenu" aria-hidden={!menu} onClick={(e) => e.target === e.currentTarget && setMenu(false)}>
        <div className="mmenu-panel">
          <small className="mmenu-hand">программа вечера</small>
          <nav aria-label="Мобильное меню">
            {MOBILE_LINKS.map(([href, label], k) => (
              <Link key={href} href={href} tabIndex={menu ? 0 : -1} style={{ transitionDelay: menu ? `${0.08 + k * 0.05}s` : "0s" }} onClick={() => setMenu(false)}>
                <i aria-hidden="true">{["I", "II", "III", "IV", "V", "VI"][k]}</i>{label}
              </Link>
            ))}
          </nav>
          <p className="mmenu-foot">✦ ручная работа · доставка СДЭК ✦</p>
        </div>
      </div>
    </>
  );
}
