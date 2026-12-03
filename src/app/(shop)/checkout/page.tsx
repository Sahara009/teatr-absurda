"use client";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useCart } from "@/components/CartProvider";
import { rub } from "@/lib/catalog";

type City = { code: number; name: string };
type Point = { code: string; name: string; address: string; workTime: string };
type Tariff = { price: number; days: string };

export default function Checkout() {
  const { lines, total, count, ready } = useCart();
  const [form, setForm] = useState({ name: "", phone: "", email: "", comment: "", address: "" });
  const [cityQ, setCityQ] = useState("");
  const [cities, setCities] = useState<City[]>([]);
  const [city, setCity] = useState<City | null>(null);
  const [type, setType] = useState<"pvz" | "door">("pvz");
  const [points, setPoints] = useState<Point[]>([]);
  const [pointQ, setPointQ] = useState("");
  const [point, setPoint] = useState<Point | null>(null);
  const [tariff, setTariff] = useState<Tariff | null>(null);
  const [agree, setAgree] = useState(false);
  const [consent, setConsent] = useState(false);
  const [err, setErr] = useState("");
  const [cdekErr, setCdekErr] = useState("");
  const [busy, setBusy] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const items = useMemo(() => lines.map((l) => ({ productId: l.productId, size: l.size, qty: l.qty })), [lines]);

  // подсказки городов
  useEffect(() => {
    clearTimeout(timer.current);
    if (city && cityQ === city.name) return;
    if (cityQ.trim().length < 2) return setCities([]);
    timer.current = setTimeout(async () => {
      const r = await fetch(`/api/cdek/cities?q=${encodeURIComponent(cityQ.trim())}`);
      const j = await r.json();
      if (Array.isArray(j)) { setCities(j); setCdekErr(""); } else setCdekErr(j.error || "СДЭК не отвечает");
    }, 300);
  }, [cityQ, city]);

  // пункты выдачи
  useEffect(() => {
    setPoints([]); setPoint(null);
    if (!city) return;
    fetch(`/api/cdek/points?city=${city.code}`).then((r) => r.json()).then((j) => {
      if (Array.isArray(j)) setPoints(j); else setCdekErr(j.error || "Не удалось загрузить пункты");
    });
  }, [city]);

  // расчёт доставки
  useEffect(() => {
    setTariff(null);
    if (!city || !items.length) return;
    fetch("/api/cdek/calc", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ cityCode: city.code, type, items }) })
      .then((r) => r.json())
      .then((j) => (j.error ? setCdekErr(j.error) : (setTariff(j), setCdekErr(""))));
  }, [city, type, items]);

  const shown = useMemo(() => {
    const q = pointQ.trim().toLowerCase();
    return (q ? points.filter((p) => (p.address + " " + p.name).toLowerCase().includes(q)) : points).slice(0, 60);
  }, [points, pointQ]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    if (!city) return setErr("Выберите город из списка");
    if (type === "pvz" && !point) return setErr("Выберите пункт выдачи СДЭК");
    if (!agree) return setErr("Нужно принять условия оферты");
    if (!consent) return setErr("Нужно согласие на обработку персональных данных — без него мы не сможем отправить заказ");
    setBusy(true);
    try {
      const r = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, city: city.name, cityCode: city.code, deliveryType: type, pvzCode: point?.code, pvzAddress: point ? `${point.address} (${point.code})` : undefined, agree, consent, items }),
      });
      const j = await r.json();
      if (j.redirect) { window.location.href = j.redirect; return; }
      setErr(j.error || "Не получилось оформить заказ");
    } catch {
      setErr("Нет связи с сервером, попробуйте ещё раз");
    }
    setBusy(false);
  };

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  if (ready && !lines.length)
    return (
      <section className="band"><div className="empty"><h3>Корзина пуста</h3><Link className="btn" href="/catalog">В каталог</Link></div></section>
    );

  return (
    <>
      <section className="band phead circus ruffle"><small>Последний акт</small><h1>Оформление заказа</h1></section>
      <section className="band">
        <form className="wrap cgrid" onSubmit={submit} noValidate>
          <div style={{ display: "grid", gap: 22 }}>
            <div className="paper">
              <h3 style={{ marginBottom: 14 }}>Получатель</h3>
              <div className="field"><label htmlFor="name">Имя и фамилия</label><input id="name" autoComplete="name" required value={form.name} onChange={set("name")} /></div>
              <div className="grid2">
                <div className="field"><label htmlFor="phone">Телефон</label><input id="phone" type="tel" autoComplete="tel" placeholder="+7 900 000-00-00" required value={form.phone} onChange={set("phone")} /></div>
                <div className="field"><label htmlFor="email">E-mail для чека</label><input id="email" type="email" autoComplete="email" required value={form.email} onChange={set("email")} /></div>
              </div>
            </div>
            <div className="paper">
              <h3 style={{ marginBottom: 14 }}>Доставка СДЭК</h3>
              <div className="field">
                <label htmlFor="city">Город</label>
                <input id="city" autoComplete="off" placeholder="Начните вводить город" value={cityQ} onChange={(e) => { setCityQ(e.target.value); setCity(null); }} />
                {!city && cities.length > 0 && (
                  <ul className="suggest">
                    {cities.map((c) => (
                      <li key={c.code}><button type="button" onClick={() => { setCity(c); setCityQ(c.name); setCities([]); }}>{c.name}</button></li>
                    ))}
                  </ul>
                )}
              </div>
              <div className="seg" role="group" aria-label="Способ доставки">
                <button type="button" className="chip" aria-pressed={type === "pvz"} onClick={() => setType("pvz")}>Пункт выдачи</button>
                <button type="button" className="chip" aria-pressed={type === "door"} onClick={() => setType("door")}>Курьер до двери</button>
              </div>
              {type === "door" ? (
                <div className="field"><label htmlFor="address">Адрес: улица, дом, квартира</label><input id="address" autoComplete="street-address" value={form.address} onChange={set("address")} /></div>
              ) : city ? (
                <>
                  <div className="field" style={{ marginBottom: 0 }}>
                    <label htmlFor="pq">Пункт выдачи {points.length ? `(${points.length})` : ""}</label>
                    <input id="pq" placeholder="Поиск по улице или метро" value={pointQ} onChange={(e) => setPointQ(e.target.value)} />
                  </div>
                  <div className="points">
                    {shown.map((p) => (
                      <button type="button" key={p.code} className="point" aria-pressed={point?.code === p.code} onClick={() => setPoint(p)}>
                        <b>{p.address}</b><span>{p.workTime || p.name}</span>
                      </button>
                    ))}
                    {!points.length && !cdekErr && <p className="muted small">Загружаем пункты…</p>}
                  </div>
                </>
              ) : (
                <p className="muted small">Сначала выберите город.</p>
              )}
              {cdekErr && <p className="err">{cdekErr}</p>}
            </div>
            <div className="paper">
              <div className="field"><label htmlFor="comment">Комментарий к заказу</label><textarea id="comment" value={form.comment} onChange={set("comment")} /></div>
              <label className="consent">
                <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
                <span>Принимаю условия <Link href="/offer" target="_blank">публичной оферты</Link></span>
              </label>
              <label className="consent">
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                <span>Даю <Link href="/consent" target="_blank">согласие на обработку персональных данных</Link> в соответствии с <Link href="/privacy" target="_blank">политикой</Link>, чтобы оформить и доставить заказ</span>
              </label>
            </div>
          </div>
          <aside className="ticket">
            <h3>Ваш билет</h3>
            {lines.map((l) => (
              <div className="ln" key={l.key}><span>{l.title}{l.size ? `, ${l.size}` : ""} × {l.qty}</span><span>{rub(l.price * l.qty)}</span></div>
            ))}
            <div className="ln" style={{ marginTop: 10 }}><span>Товары ({count})</span><span>{rub(total)}</span></div>
            <div className="ln"><span>Доставка{tariff ? `, ${tariff.days} дн.` : ""}</span><span>{tariff ? rub(tariff.price) : "—"}</span></div>
            <div className="ln tot"><span>Итого</span><span>{rub(total + (tariff?.price ?? 0))}</span></div>
            {err && <p className="err" style={{ color: "#ffb3b3" }}>{err}</p>}
            <button className="btn wide" disabled={busy || !tariff}>{busy ? "Переходим к оплате…" : "Оплатить"}</button>
            <small>Оплата картой или СБП через ЮKassa</small>
          </aside>
        </form>
      </section>
    </>
  );
}
