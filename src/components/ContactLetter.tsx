"use client";
import Link from "next/link";
import { useState } from "react";

const TOPICS = ["Вопрос о вещи", "Сшить на заказ", "Сотрудничество", "Другое"];

// «Связаться с нами»: конверт с клапаном и сургучной печатью, форма на рваной бумаге.
// Письма попадают в админку, раздел «Заявки».
export function ContactLetter() {
  const [f, setF] = useState({ name: "", contact: "", topic: TOPICS[0], wishes: "" });
  const [consent, setConsent] = useState(false);
  const [state, setState] = useState<"" | "busy" | "ok">("");
  const [err, setErr] = useState("");

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    if (f.wishes.trim().length < 3) return setErr("Напишите пару слов о том, что вас интересует");
    if (!consent) return setErr("Нужно согласие на обработку персональных данных");
    setState("busy");
    try {
      const r = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...f, consent }),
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
    <section className={`letter-band${state === "ok" ? " sent" : ""}`} id="contact">
      <div className="env-flap" aria-hidden>
        <svg viewBox="0 0 1000 200" preserveAspectRatio="none">
          <path className="fl" d="M0 0H1000L500 200Z" />
          <path className="ln" d="M0 0L500 200L1000 0" />
        </svg>
      </div>
      <h2 className="env-title" data-reveal>
        <small>почта театра</small>
        Связаться с нами
      </h2>
      <img className="env-seal" src="/letter/seal.webp" alt="" width={420} height={409} aria-hidden />

      <div className="torn" data-reveal>
        {state === "ok" ? (
          <div className="letter-ok">
            <b>Письмо запечатано и отправлено!</b>
            <p>Ответим в ближайшие дни тем способом, который вы указали.</p>
          </div>
        ) : (
          <form className="letter-form" onSubmit={send} noValidate>
            <p className="letter-lead">Вопрос о вещи, заказ по вашим меркам, сотрудничество или просто тёплые слова: пишите, мы читаем каждое письмо.</p>
            <div className="grid2">
              <div className="field"><label htmlFor="cl-name">Как к вам обращаться</label><input id="cl-name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required maxLength={80} /></div>
              <div className="field"><label htmlFor="cl-contact">Телефон, Telegram или e-mail</label><input id="cl-contact" value={f.contact} onChange={(e) => setF({ ...f, contact: e.target.value })} required maxLength={120} /></div>
            </div>
            <div className="letter-topics" role="radiogroup" aria-label="Тема письма">
              {TOPICS.map((t) => (
                <button key={t} type="button" role="radio" aria-checked={f.topic === t} className={f.topic === t ? "on" : ""} onClick={() => setF({ ...f, topic: t })}>{t}</button>
              ))}
            </div>
            <div className="field">
              <label htmlFor="cl-msg">Письмо</label>
              <textarea id="cl-msg" value={f.wishes} onChange={(e) => setF({ ...f, wishes: e.target.value })} maxLength={1500} placeholder="Здравствуйте! Хочу…" />
            </div>
            <label className="consent">
              <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
              <span>Даю <Link href="/consent" target="_blank">согласие на обработку персональных данных</Link>, чтобы мне ответили</span>
            </label>
            {err && <p className="err">{err}</p>}
            <button className="btn velvet" disabled={state === "busy"}>{state === "busy" ? "Запечатываем…" : "Отправить письмо"}</button>
          </form>
        )}
      </div>
    </section>
  );
}
