"use client";
import { useActionState } from "react";
import { login } from "../actions";

export default function Login() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", background: "var(--velvet)", padding: 16 }}>
      <form action={action} className="paper" style={{ width: "min(380px,100%)" }}>
        <p className="logo" style={{ color: "var(--velvet)", margin: "0 0 14px" }}>Teatr Absurda</p>
        <div className="field">
          <label htmlFor="password">Пароль администратора</label>
          <input id="password" name="password" type="password" autoComplete="current-password" required autoFocus />
        </div>
        {state?.error && <p className="err">{state.error}</p>}
        <button className="btn velvet wide" disabled={pending}>{pending ? "Проверяем…" : "Войти"}</button>
      </form>
    </div>
  );
}
