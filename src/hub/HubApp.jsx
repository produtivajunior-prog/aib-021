import { Suspense, useEffect, useState } from 'react';
import { MODULES, getModule } from './modules.js';
import { Icon, Mark } from './icons.jsx';
import Home from './Home.jsx';
import EmBreve from './EmBreve.jsx';
import './hub.css';

// Navegação por "#/rota" (funciona na Vercel sem configuração extra e permite compartilhar o link de cada módulo)
const useRota = () => {
  const ler = () => window.location.hash.replace(/^#\/?/, '').split('/')[0];
  const [rota, setRota] = useState(ler);
  useEffect(() => {
    const f = () => setRota(ler());
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, []);
  return rota;
};

export default function HubApp() {
  const rota = useRota();
  const mod = getModule(rota);
  const Comp = mod?.component;
  return (
    <div className="hub">
      <aside className="hub-side">
        <a className="hub-brand" href="#/" style={{ textDecoration: 'none', color: 'inherit' }}>
          <Mark />
          <div><b>PRODUTIVA</b><small>JÚNIOR</small></div>
        </a>
        <nav className="hub-nav">
          <div className="hub-label">Menu</div>
          <a className={'hub-item' + (!mod ? ' on' : '')} href="#/"><Icon name="home" />Hub da VP</a>
          <div className="hub-label sp">Módulos</div>
          {MODULES.map((m) => (
            <a key={m.id} className={'hub-item' + (mod?.id === m.id ? ' on' : '')} href={`#/${m.path}`}>
              <Icon name={m.icon} />{m.nome}{m.status === 'em-breve' && <span className="soon">Em breve</span>}
            </a>
          ))}
        </nav>
        <div className="hub-foot">Hub da VP · Vice-Presidência<br />Protótipo com dados demonstrativos</div>
      </aside>
      <div className="hub-main">
        <header className="hub-top">
          <div className="crumb"><a href="#/">Hub da VP</a>{mod && <><span>›</span><b>{mod.nome}</b></>}</div>
          <span className="hub-chip">Protótipo</span>
        </header>
        <div className="hub-content">
          {!mod && <Home />}
          {mod && Comp && <Suspense fallback={<p className="hub-sub">Carregando módulo…</p>}><Comp /></Suspense>}
          {mod && !Comp && <EmBreve modulo={mod} />}
        </div>
      </div>
    </div>
  );
}
