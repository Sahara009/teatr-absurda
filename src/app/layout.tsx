import type { Metadata } from "next";
import { Poiret_One, Cormorant_Garamond, Manrope, Caveat, Mrs_Saint_Delafield, Great_Vibes } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import { Preloader } from "@/components/Preloader";
import { Fx } from "@/components/fx/Fx";

const logo = Poiret_One({ weight: "400", subsets: ["latin", "cyrillic"], variable: "--font-logo", display: "swap" });
const hand = Caveat({ weight: ["500", "700"], subsets: ["latin", "cyrillic"], variable: "--font-hand", display: "swap" });
const head = Cormorant_Garamond({ weight: ["500", "600", "700"], style: ["normal", "italic"], subsets: ["latin", "cyrillic"], variable: "--font-head", display: "swap" });
// рукописный английский для фоновых надписей
const script = Mrs_Saint_Delafield({ weight: "400", subsets: ["latin"], variable: "--font-script", display: "swap" });
// неоновая вывеска в подвале: рукописный шрифт, ближе всего к светильнику бренда
const neon = Great_Vibes({ weight: "400", subsets: ["latin", "cyrillic"], variable: "--font-neon", display: "swap" });
const body = Manrope({ weight: ["400", "600", "700"], subsets: ["latin", "cyrillic"], variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Teatr Absurda — костюмы, сумки, верхняя одежда", template: "%s · Teatr Absurda" },
  description: "Апсайклинг & ресайклинг бренд аксессуаров и одежды: максималистичные театральные вещи из переработанных производственных тканей. Ручная работа, доставка СДЭК по России.",
};

// Заставка показывается один раз за сессию: скрипт до отрисовки помечает html, чтобы не было вспышки.
const plScript = `document.documentElement.classList.add('js');try{if(sessionStorage.getItem('ta-pl')||location.pathname.startsWith('/admin'))document.documentElement.dataset.pl='skip'}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={`${logo.variable} ${head.variable} ${body.variable} ${hand.variable} ${script.variable} ${neon.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: plScript }} />
      </head>
      <body>
        <CartProvider>
          <Preloader />
          <div id="page">{children}</div>
          <Fx />
        </CartProvider>
      </body>
    </html>
  );
}
