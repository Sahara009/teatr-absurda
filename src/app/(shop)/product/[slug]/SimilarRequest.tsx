"use client";
import Link from "next/link";
import { useState } from "react";

// Заявка «Сшить похожую на заказ»: без конструктора, просто пожелания словами.
export function SimilarRequest({ productId, title, style, gone }: { productId: number; title: string; style: string; gone: boolean }) {
  const [open, setOpen] = useState(gone);
  const [f, setF] = useState({ name: "", contact: "", wishes: "" });
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<"" | "busy" | "ok">("");
  const [err, setErr] = useState("");

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    if (!consent) return setErr("Нужно согласие на обработку персональных данных");
    setState("busy");
    try {
      const r = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...f, productId, consent }),
      });
      const j = await r.json();
      if (r.ok) return setState("ok");
      setErr(j.error || "Не получилось отправить");
    } catch {
      setErr("Нет связи с сервером, попробуйте ещё раз");
    }
    setState("");
  };

  return (
    <div className="similar paper">
      <div className="similar-head">
        <div>
          <h2>Сшить похожую на заказ</h2>
          <p className="muted">
            {style ? <>Фасон «{style}» можно повторить. </> : null}
            Ткань, пуговицы и бусины каждый раз свои: подберём из того, что есть в мастерской, и учтём ваши пожелания по цвету и настроению. Мы свяжемся, обсудим детали, сроки и цену. Заявка ни к чему не обязывает.
          </p>
        </div>
        {!open && state !== "ok" && <button className="btn velvet" type="button" onClick={() => setOpen(true)}>Хочу похожую</button>}
      </div>
      {state === "ok" ? (
        <p className="ok big-ok">Заявка у нас! Напишем вам в ближайшие дни.</p>
      ) : open ? (
        <form className="similar-form" onSubmit={send} noValidate>
          <div className="grid2">
            <div className="field"><label htmlFor="sr-name">Как к вам обращаться</label><input id="sr-name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required maxLength={80} /></div>
            <div className="field"><label htmlFor="sr-contact">Телефон, Telegram или e-mail</label><input id="sr-contact" value={f.contact} onChange={(e) => setF({ ...f, contact: e.target.value })} required maxLength={120} /></div>
          </div>
          <div className="field">
            <label htmlFor="sr-wishes">Пожелания</label>
            <textarea id="sr-wishes" value={f.wishes} onChange={(e) => setF({ ...f, wishes: e.target.value })} maxLength={1500} placeholder={`Например: как «${title}», но в зелёных тонах и с жемчугом`} />
          </div>
          <label className="consent">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            <span>Даю <Link href="/consent" target="_blank">согласие на обработку персональных данных</Link>, чтобы со мной связались по заявке</span>
          </label>
          {err && <p className="err">{err}</p>}
          <button className="btn velvet" disabled={state === "busy"}>{state === "busy" ? "Отправляем…" : "Отправить заявку"}</button>
        </form>
      ) : null}
    </div>
  );
}
