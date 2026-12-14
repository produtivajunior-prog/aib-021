import { useState } from 'react';
// Peças de tela reutilizadas pelos módulos operacionais e pelos formulários dos membros.
export const Campo = ({ label, full, children }) => <label className={'hub-field' + (full ? ' full' : '')}><span>{label}</span>{children}</label>;
export function Janela({ titulo, onFechar, onSalvar, salvar = 'Salvar', erro, children }) {
  return (
    <div className="hub-overlay" onMouseDown={(e) => e.target === e.currentTarget && onFechar()}>
      <div className="hub-modal">
        <div className="hub-modal-h"><h3>{titulo}</h3><button onClick={onFechar} aria-label="Fechar">×</button></div>
        <div className="hub-modal-b">{children}{erro && <div className="hub-err full">{erro}</div>}</div>
        <div className="hub-modal-f"><button className="hub-btn ghost" onClick={onFechar}>Cancelar</button><button className="hub-btn primary" onClick={onSalvar}>{salvar}</button></div>
      </div>
    </div>
  );
}
export const Selo = ({ c, children }) => <span className="hub-badge" style={{ '--c': c }}><i />{children}</span>;
export function useAviso() {
  const [t, setT] = useState(null);
  return [t && <div className="hub-toast">{t}</div>, (m) => { setT(m); setTimeout(() => setT(null), 3000); }];
}
