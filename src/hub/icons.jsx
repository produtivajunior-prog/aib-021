// Ícones de linha simples (mesmo estilo do menu de referência)
const P = {
  home: <><path d="M3 11.5 12 4l9 7.5" /><path d="M5 10v10h14V10" /></>,
  target: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.5" /></>,
  archive: <><rect x="3" y="4" width="18" height="5" rx="1" /><path d="M5 9v10h14V9" /><path d="M10 13h4" /></>,
};
export function Icon({ name }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true">{P[name] || P.target}</svg>;
}
export const Mark = () => (
  <svg className="mark" viewBox="0 0 34 34" aria-hidden="true">
    <rect x="6" y="14" width="4" height="12" rx="1" fill="#5bb6e8" />
    <rect x="13" y="8" width="4" height="18" rx="1" fill="#5bb6e8" opacity=".75" />
    <path d="M20 8h5a5 5 0 0 1 0 10h-5z" fill="none" stroke="#5bb6e8" strokeWidth="3" />
  </svg>
);
