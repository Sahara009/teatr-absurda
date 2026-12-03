import { FX } from "@/lib/fx";

// Лампочки по контуру арки, как у вывески циркового шатра. Бегущий огонь — на CSS.
export function ArchBulbs({ n = 34 }: { n?: number }) {
  if (!FX.archBulbs) return null;
  // контур: левая сторона снизу вверх → полуэллипс → правая сторона вниз
  const pts: [number, number][] = [];
  const side = 0.62, top = 0.38; // доли высоты: прямые бока и купол
  const L = 2 * side + (Math.PI * (0.5 + top)) / 2; // примерная длина в условных единицах
  for (let i = 0; i < n; i++) {
    let d = (i / (n - 1)) * L;
    if (d < side) { pts.push([0, 100 - (d / side) * side * 100]); continue; }
    d -= side;
    const arc = L - 2 * side;
    if (d < arc) {
      const a = Math.PI - (d / arc) * Math.PI;
      pts.push([50 + 50 * Math.cos(a), top * 100 - top * 100 * Math.sin(a)]);
      continue;
    }
    d -= arc;
    pts.push([100, (1 - side) * 100 + (d / side) * side * 100]);
  }
  return (
    <div className="bulbs" aria-hidden="true">
      {pts.map(([x, y], i) => (
        <i key={i} style={{ left: `${x.toFixed(2)}%`, top: `${y.toFixed(2)}%`, animationDelay: `${(i % 3) * 0.33}s` }} />
      ))}
    </div>
  );
}
