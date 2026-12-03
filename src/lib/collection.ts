// Дипломная коллекция «Фактурный бриз». Тексты — Тани, слегка отредактированы.
export const BRIZ = {
  href: "/collection",
  eyebrow: "Дипломная коллекция",
  title: "Фактурный бриз",
  sub: "на гребне абсурда",
  lead: "Авторская коллекция верхней одежды в духе «Театра Абсурда» и новая глава бренда: пальто выходят на сцену.",
  fabrics: [
    { name: "Тёмно-синий драп", sea: "глубина", color: "#1f2a4d" },
    { name: "Верблюжий кашемир", sea: "мокрый песок", color: "#b4744e" },
    { name: "Молочное кружево", sea: "пена", color: "#efe4cc" },
    { name: "Светло-синие волны", sea: "гребни", color: "#6f8fb8" },
    { name: "Саржа", sea: "корабельная мачта", color: "#7a6a55" },
  ],
  photos: Array.from({ length: 10 }, (_, i) => {
    const n = i + 1;
    const wide = n === 7;
    return { src: `/collection/briz/briz-${String(n).padStart(2, "0")}.jpg`, w: wide ? 1280 : 960, h: wide ? 960 : 1280 };
  }),
};
