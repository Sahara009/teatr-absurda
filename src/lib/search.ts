import { categoryTitle, type ProductView } from "./catalog";

// Поиск без учёта регистра и «ё», по названию, описанию, составу и категории.
// SQLite не умеет регистронезависимо искать кириллицу, поэтому фильтруем в коде — товаров немного.
const norm = (s: string) => s.toLowerCase().replace(/ё/g, "е");

export function matches(p: ProductView, q: string) {
  const hay = norm([p.title, p.description, p.details.join(" "), categoryTitle(p.category), p.badge ?? ""].join(" "));
  // «сердце» найдёт «сердца», «рюши» — «рюшем»: сравниваем по основе слова
  return norm(q)
    .split(/\s+/)
    .filter(Boolean)
    .every((w) => hay.includes(w.length > 4 ? w.slice(0, -1) : w));
}
