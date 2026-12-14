import { STATUS } from './constants.js';
import { brl, statusRotulo, atrasado } from './logic.js';

export const Card = ({ children, className = '', ...r }) => <div className={'mi-card ' + className} {...r}>{children}</div>;
export const Btn = ({ children, variant = '', ...r }) => <button className={'mi-btn ' + variant} {...r}>{children}</button>;
export const Empty = ({ children }) => <div className="mi-empty">{children}</div>;
export const Sec = ({ title, sub, action, children }) => (
  <section className="mi-sec">
    <div className="mi-sec-h"><div><h3>{title}</h3>{sub && <p className="muted small">{sub}</p>}</div>{action}</div>
    {children}
  </section>
);

// Cartão de indicador no estilo do sistema financeiro de referência (rótulo, valor grande, legenda)
export function Kpi({ label, value, hint, tone, onClick }) {
  return (
    <div className={'kpi' + (onClick ? ' click' : '')} onClick={onClick} style={tone ? { '--t': tone } : undefined}>
      <span className="kpi-l">{label}</span>
      <b className="kpi-v">{value}</b>
      <span className="kpi-h">{hint}</span>
    </div>
  );
}

export function StatusBadge({ r, hoje, small }) {
  const late = hoje && atrasado(r, hoje);
  const c = late ? '#ef4444' : STATUS[r.status]?.color || '#6b7686';
  return <span className={'mi-badge' + (small ? ' sm' : '')} style={{ '--c': c }}><i />{late ? 'Atrasado' : statusRotulo(r)}</span>;
}
export const Pill = ({ children, color = '#6b7686' }) => <span className="mi-badge sm" style={{ '--c': color }}>{children}</span>;
export const OrigemBadge = ({ r }) => (r.origem === 'importado'
  ? <span className="mi-tag imp" title={r.fonte}>⇩ Importado · {r.refExterna}</span>
  : <span className="mi-tag">✎ Manual</span>);

export function Filtro({ label, value, onChange, options, all = 'Todos' }) {
  return (
    <label className="mi-filter"><span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{all}</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
}

// Gráfico de barras agrupadas simples (SVG). valores null = sem informação (não vira zero).
export function BarChart({ labels, series, money = true, height = 230 }) {
  const W = 760; const H = height; const L = 62; const B = 30; const T = 12;
  const all = series.flatMap((s) => s.values).filter((v) => v !== null && v !== undefined);
  const max = Math.max(1, ...all);
  const step = Math.pow(10, Math.floor(Math.log10(max))); const top = Math.ceil(max / step) * step; // teto "redondo"
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * top);
  const gw = (W - L - 10) / labels.length; const bw = Math.min(26, (gw - 10) / series.length);
  const y = (v) => T + (H - T - B) * (1 - v / top);
  const fmt = (v) => (money ? (v >= 1000 ? `R$ ${(v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}k` : `R$ ${v}`) : String(v));
  return (
    <div className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img">
        {ticks.map((t, i) => <g key={i}><line x1={L} x2={W - 6} y1={y(t)} y2={y(t)} stroke="#e6eaf0" /><text x={L - 8} y={y(t) + 4} textAnchor="end" className="ax">{fmt(t)}</text></g>)}
        {labels.map((lb, i) => (
          <g key={lb + i}>
            <text x={L + gw * i + gw / 2} y={H - 9} textAnchor="middle" className="ax">{lb}</text>
            {series.map((s, k) => {
              const v = s.values[i]; const x = L + gw * i + gw / 2 - (series.length * bw) / 2 + k * bw;
              if (v === null || v === undefined) return <text key={k} x={x + bw / 2} y={y(0) - 4} textAnchor="middle" className="ni">?</text>;
              return <rect key={k} x={x + 1} y={y(v)} width={bw - 2} height={Math.max(0, y(0) - y(v))} rx="3" fill={s.color}><title>{`${s.name} · ${lb}: ${money ? brl(v) : v}`}</title></rect>;
            })}
          </g>
        ))}
      </svg>
      <div className="legend">{series.map((s) => <span key={s.name}><i style={{ background: s.color }} />{s.name}</span>)}{series.some((s) => s.values.some((v) => v === null)) && <span><b>?</b> não informado</span>}</div>
    </div>
  );
}

export function Modal({ title, onClose, children, wide }) {
  return (
    <div className="mi-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={'mi-modal' + (wide ? ' wide' : '')}>
        <div className="mi-modal-h"><h3>{title}</h3><button className="x" onClick={onClose} aria-label="Fechar">×</button></div>
        {children}
      </div>
    </div>
  );
}
