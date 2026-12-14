import { MODULES } from './modules.js';
import { Icon } from './icons.jsx';

export default function Home() {
  const ativos = MODULES.filter((m) => m.status === 'ativo').length;
  return (
    <>
      <h1 className="hub-title">Hub da VP</h1>
      <p className="hub-sub">Ambiente da Vice-Presidência. Escolha um módulo para começar.</p>
      <div className="hub-sec-h"><h2>Módulos</h2><span>{MODULES.length} módulos · {ativos} ativo(s)</span></div>
      <div className="hub-cards">
        {MODULES.map((m) => (
          <a key={m.id} href={`#/${m.path}`} className="hub-card mod" style={{ textDecoration: 'none', color: 'inherit' }}>
            <div className="top"><span className={'hub-pill ' + (m.status === 'ativo' ? 'ok' : 'soon')}>{m.status === 'ativo' ? 'Ativo' : 'Em preparação'}</span><Icon name={m.icon} /></div>
            <h3>{m.nome}</h3>
            <p>{m.desc}</p>
            <span className="cta">{m.status === 'ativo' ? 'Abrir módulo →' : 'Ver detalhes →'}</span>
          </a>
        ))}
      </div>
    </>
  );
}
