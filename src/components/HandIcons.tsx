// Иконки, нарисованные «от руки»: неровные линии, разная толщина, лёгкий перехлёст.
type P = { size?: number; className?: string };

export function HandCart({ size = 34, className }: P) {
  return (
    <svg className={`hand ${className ?? ""}`} width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="M3.5 9.2c2.6-.4 4.8-.2 6.6.3l5.9 22.6c.3 1.1 1.2 1.7 2.4 1.7l19.4-.4" strokeWidth="2.6" />
      <path d="M11.6 14.3c9.8-.6 19.9-.9 31.3-.2-.9 4.6-2.3 9.3-4 13.9-6.7.6-13.6.9-20.6.7" strokeWidth="2.4" />
      <path d="M16.8 20.6c6.3.2 13.4 0 21.1-.6M19 26.4c5.1.1 10.7-.1 16.9-.5" strokeWidth="1.5" opacity=".75" />
      <path d="M20.2 40.6a2.9 3.1 8 1 1 .1-.1M35.6 40.3a3 2.8-12 1 1 .2.2" strokeWidth="2.4" />
      <path d="M26.5 14.6c-.6-4 1.2-7.6 4.6-7.9 3.2-.2 4.9 3.3 4.2 7.6" strokeWidth="1.8" />
    </svg>
  );
}

export function HandSearch({ size = 32, className }: P) {
  return (
    <svg className={`hand ${className ?? ""}`} width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="M20.3 6.4c7.9-.6 14.2 5.1 14 12.6-.3 7.6-6.6 13-14.3 12.5-7.2-.5-12.4-6.3-11.9-13.1.4-6.4 5.4-11.4 12.6-12.2 2.6-.2 4.6.2 6.4 1" strokeWidth="2.6" />
      <path d="M14.4 15.8c1-3 3.4-4.9 6.4-5.3" strokeWidth="1.6" opacity=".7" />
      <path d="M29.8 28.4c3.6 3.1 7.4 6.6 11.6 10.9M31.6 27.1c3.4 3.4 6.9 7 10.6 10.9" strokeWidth="2.8" />
    </svg>
  );
}

export function HandClose({ size = 28 }: P) {
  return (
    <svg className="hand" width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <path d="M10.5 9.8c8.6 8.4 17.3 17.6 27.4 28.1M37.2 10.4C28.6 19 19.9 28.3 10.8 38.6" strokeWidth="3" />
    </svg>
  );
}

// Неровная «рукописная» линия под полем поиска
export function HandLine() {
  return (
    <svg className="hand hand-line" viewBox="0 0 600 14" preserveAspectRatio="none" fill="none" aria-hidden="true">
      <path d="M2 8.5C80 5.2 160 9.8 240 7.1s170-3.4 250 .8c40 2 72 1.1 106-1.4" strokeWidth="2.4" />
      <path d="M30 11.2c90-2.6 200-1.2 300-2.4 90-1 170 .3 240 1.6" strokeWidth="1.1" opacity=".6" />
    </svg>
  );
}
