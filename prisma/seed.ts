import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Демонстрационные товары по фото бренда. Названия и цены условные — меняются в админке.
type Seed = {
  slug: string; title: string; category: string; price: number; images: string[]; weight: number; description: string; details: string;
  sizes?: string; badge?: string; style?: string; unique?: boolean; stock?: number; published?: boolean;
};

const products: Seed[] = [
  // ---- аксессуары: каждая вещь в одном экземпляре, общий только фасон ----
  { slug: "heart-caramel", title: "Сумка-сердце «Карамель»", category: "acc", price: 4900, images: ["/products/p1.jpg"], badge: "Новинка", weight: 400, unique: true, style: "Сумка-сердце",
    description: "Фетровое сердце в атласном рюше, расшитое жемчугом, сердоликом и золотыми звёздами. Завязывается бархатной лентой.",
    details: "Фетр, атлас, бусины, жемчуг\nДлина ленты регулируется\nРучная работа, единственный экземпляр" },
  { slug: "heart-cherry", title: "Сумка-сердце «Вишня»", category: "acc", price: 4900, images: ["/products/p4.jpg"], weight: 400, unique: true, style: "Сумка-сердце",
    description: "Вишнёвый вельвет, пудровый рюш и двойная дорожка из жемчуга. Носится на длинном хлопковом ремне.",
    details: "Вельвет, атлас, жемчуг\nРемень из хлопковой тесьмы" },
  { slug: "tote-harlequin", title: "Шоппер «Арлекин»", category: "acc", price: 6800, images: ["/products/p2.jpg", "/products/tote-harlequin-2.jpg", "/products/tote-harlequin-3.jpg"], weight: 700, unique: true, style: "Шоппер-клетка",
    description: "Лоскутный шоппер: горчичный трикотаж и бархат со звёздами, по краю кружевной рюш. Сердце-брошь в комплекте.",
    details: "Бархат, трикотаж, кружево\nВмещает формат А4" },
  { slug: "tote-cherry-check", title: "Шоппер «Вишнёвая клетка»", category: "acc", price: 6800, images: ["/products/tote-cherry-1.jpg"], weight: 700, unique: true, style: "Шоппер-клетка",
    description: "Лоскутная клетка из вишнёвого и пудрового драпа, длинные ручки на плечо. Пара к «Арлекину», но в ягодных тонах.",
    details: "Пальтовый драп, подкладка из хлопка\nВмещает формат А4\nАпсайклинг: ткань получила вторую жизнь" },
  { slug: "bag-starfall", title: "Сумка «Звездопад»", category: "acc", price: 5900, images: ["/products/bag-starfall-1.jpg"], badge: "Новинка", weight: 600, unique: true, style: "Сумка-полумесяц",
    description: "Шоколадный вельвет с карамельными звёздами, рюш из клетчатой рубашки по краю и сердце-обвес на ремне.",
    details: "Вельвет, хлопок в клетку, фетр\nРегулируемый ремень через плечо\nАпсайклинг: рубашка и вельвет получили вторую жизнь" },
  { slug: "bag-cloud", title: "Сумка «Облако»", category: "acc", price: 5600, images: ["/products/p8.jpg", "/products/bag-cloud-2.jpg"], weight: 600, unique: true, style: "Сумка-облако",
    description: "Букле и жаккард с цветочным узором, мягкие складки и плетёная ручка из шерсти. Внутри — вельветовая подкладка.",
    details: "Букле, жаккард, вельвет\nЗастёжка-молния" },
  { slug: "heart-sky", title: "Сердце-обвес «Небо»", category: "acc", price: 2400, images: ["/products/hearts-1.jpg"], weight: 150, unique: true, style: "Сердце-обвес средний",
    description: "Шоколадное фетровое сердце в голубом атласном рюше, с бирюзовым бантом, жемчугом и стеклянной бусиной. Вешается на сумку или ремень.",
    details: "Фетр, атлас, жемчуг, бусины\nКарабин для крепления\nНа фото рядом — другие сердца из этой же серии" },
  { slug: "heart-margarita", title: "Сердце-обвес «Маргарита»", category: "acc", price: 2900, images: ["/products/heart-margarita-1.jpg"], badge: "Новинка", weight: 150, unique: true, style: "Сердце-обвес большой",
    description: "Чёрный бархат со звёздами, золотой атласный рюш, жемчужная окантовка и бордовый бант. Для тех, кто перечитывал «Мастера и Маргариту».",
    details: "Бархат, атлас, жемчуг\nЦепочка с подвеской" },
  { slug: "heart-picnic", title: "Сердце-обвес «Пикник»", category: "acc", price: 2200, images: ["/products/heart-picnic-1.jpg"], weight: 120, unique: true, style: "Сердце-обвес средний",
    description: "Красная клетка, как скатерть на пикнике, в молочном рюше. Расшито вишнёвыми бусинами и жемчугом.",
    details: "Хлопок в клетку, атлас, бусины\nКрепится на ремень сумки или пояс" },

  // ---- хлопковые вещи с размерным рядом ----
  { slug: "suit-caramel", title: "Костюм «Карамельный клоун»", category: "suit", price: 12900, images: ["/products/p5.jpg", "/products/p7.jpg"], sizes: "XS–S,M–L,XL–XXL", weight: 1100,
    description: "Рубашка с рукавами-фонарями и широкие брюки с рюшем по низу. Свободный крой, который садится на любую фигуру.",
    details: "100% хлопок\nРезинка на поясе\nСтирка при 30°" },
  { slug: "suit-powder", title: "Костюм «Пудровый Пьеро»", category: "suit", price: 12900, images: ["/products/p6.jpg", "/products/p7.jpg"], sizes: "XS–S,M–L,XL–XXL", badge: "Новинка", weight: 1100,
    description: "Рубашка на запах с завязками и брюки-фонари на кулисках. Розовый, как пуанты.",
    details: "100% хлопок\nБрюки на кулиске внизу\nСтирка при 30°" },
  { slug: "blouse-pink", title: "Блуза «Антракт» розовая", category: "suit", price: 7400, images: ["/products/blouse-pink-1.jpg", "/products/blouse-pink-2.jpg", "/products/blouse-pink-3.jpg"], sizes: "XS–S,M–L,XL–XXL", weight: 450, style: "Блуза «Антракт»",
    description: "Хлопковая блуза на завязках, рукава-фонари на кулиске и рюш по низу. Носится навыпуск или с брюками-фонарями.",
    details: "100% хлопок\nЗавязки спереди\nСтирка при 30°" },
  { slug: "blouse-milk", title: "Блуза «Антракт» молочная", category: "suit", price: 7400, images: ["/products/blouse-milk-1.jpg", "/products/blouses-line.jpg"], sizes: "XS–S,M–L,XL–XXL", weight: 450, style: "Блуза «Антракт»",
    description: "Та же «Антракт» в цвете топлёного молока: объёмные рукава-фонари, завязки-банты и свободный крой.",
    details: "100% хлопок\nЗавязки спереди\nСтирка при 30°" },
  { slug: "blouse-terracotta", title: "Блуза «Антракт» терракотовая", category: "suit", price: 7400, images: ["/products/blouse-terra-1.jpg", "/products/blouses-line.jpg"], sizes: "XS–S,M–L,XL–XXL", weight: 450, style: "Блуза «Антракт»",
    description: "Тёплый терракотовый хлопок, рукава-фонари с рюшем на манжетах. Осенний акт программы.",
    details: "100% хлопок\nЗавязки спереди\nСтирка при 30°" },

  // ---- пальто: пока скрыто, появится, когда будут модели ----
  { slug: "coat-blue-night", title: "Пальто «Синяя ночь»", category: "out", price: 18500, images: ["/products/p3.jpg"], sizes: "S–M,L–XL", weight: 1800, published: false,
    description: "Оверсайз-пальто из шерстяной ткани с огромным воротником-капюшоном. Сумка-карман пристёгивается на ремне.",
    details: "Шерсть 70%, полиэстер 30%\nКнопки-заклёпки\nХимчистка" },
];

async function main() {
  // Безопасно запускать повторно: новые товары добавляются, ваши правки в админке не затираются.
  for (const [i, p] of products.entries()) {
    const unique = p.unique ?? false;
    const data = {
      ...p,
      images: JSON.stringify(p.images),
      sizes: p.sizes ?? "",
      style: p.style ?? "",
      unique,
      sort: i,
      stock: p.stock ?? (unique ? 1 : 3),
      published: p.published ?? true,
    };
    const old = await prisma.product.findUnique({ where: { slug: p.slug } });
    if (!old) {
      await prisma.product.create({ data });
      continue;
    }
    // у существующих: добавить новые фото и заполнить фасон, если он пустой
    let imgs: string[] = [];
    try { imgs = JSON.parse(old.images); } catch {}
    const more = p.images.filter((x) => !imgs.includes(x));
    await prisma.product.update({
      where: { slug: p.slug },
      data: {
        ...(more.length ? { images: JSON.stringify([...imgs, ...more]) } : {}),
        ...(!old.style && p.style ? { style: p.style, unique, ...(unique && old.stock > 1 ? { stock: 1 } : {}) } : {}),
      },
    });
  }
  console.log(`Товаров в базе: ${await prisma.product.count()}`);
}

main().finally(() => prisma.$disconnect());
