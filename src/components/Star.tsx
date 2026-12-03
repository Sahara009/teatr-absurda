export function Star({ style }: { style?: React.CSSProperties }) {
  return (
    <svg className="star" style={style} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 1l2.6 7.4H22l-6 4.6 2.3 7.5L12 16l-6.3 4.5L8 13 2 8.4h7.4z" />
    </svg>
  );
}
