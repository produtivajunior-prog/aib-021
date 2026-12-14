import { Suspense, useEffect, useState } from 'react';
import { GRUPOS, MODULES, getModule } from './modules.js';
import { Icon, Mark } from './icons.jsx';
import Home from './Home.jsx';
import Entrada from './Entrada.jsx';
import AreaMembros from './AreaMembros.jsx';
import './hub.css';

// Navegação por "#/rota" (funciona na Vercel sem configuração extra e permite compartilhar o link de cada módulo)
const useRota = () => {
  const ler = () => window.location.hash.replace(/^#\/?/, '').split('/')[0];
  const [rota, setRota] = useState(ler);
  useEffect(() => { const f = () => setRota(ler()); window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f); }, []);
  return rota;
};

// Ambiente escolhido (DEMONSTRAÇÃO: sem login real ainda). Fica salvo neste navegador.
const KEY = 'hubvp.ambiente';
const useAmbiente = () => {
  const [amb, setAmb] = useState(() => { try { return localStorage.getItem(KEY); } catch { return null; } });
  const escolher = (v) => { try { v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY); } catch {} setAmb(v); if (v) window.location.hash = '#/'; };
  return [amb, escolher];
};

export default function HubApp() {
  const rota = useRota(); const [amb, escolher] = useAmbiente();
  // Quem não está no ambiente da VP nunca recebe a estrutura (menu, módulos) da VP
  if (amb !== 'vp' && amb !== 'membro') return <Entrada escolher={escolher} />;
  if (amb === 'membro') return <AreaMembros sair={() => escolher(null)} />;
  const mod = getModule(rota); const Comp = mod?.component;
  return (
    <div className="hub">
      <aside className="hub-side">
        <a className="hub-brand" href="#/" style={{ textDecoration: 'none', color: 'inherit' }}>
          <Mark /><div><b>PRODUTIVA</b><small>JÚNIOR</small></div>
        </a>
        <nav className="hub-nav">
          <a className={'hub-item' + (!mod ? ' on' : '')} href="#/"><Icon name="home" />Início</a>
          {GRUPOS.map((g) => (
            <div key={g.id}><div className="hub-label sp">{g.nome}</div>
              {MODULES.filter((m) => m.grupo === g.id).map((m) => (
                <a key={m.id} className={'hub-item' + (mod?.id === m.id ? ' on' : '')} href={`#/${m.path}`}><Icon name={m.icon} />{m.nome}{m.selo === 'mvp' && <span className="soon">MVP</span>}{m.novo && <span className="soon novo">Novo</span>}</a>))}
            </div>))}
        </nav>
        <div className="hub-foot">Hub da VP · Vice-Presidência<br />Protótipo com dados demonstrativos</div>
      </aside>
      <div className="hub-main">
        <header className="hub-top">
          <div className="crumb"><a href="#/">Hub da Produtiva Jr.</a><span>›</span>{mod ? <><a href="#/">Hub da VP</a><span>›</span><b>{mod.nome}</b></> : <b>Hub da VP</b>}</div>
          <div className="row-r"><span className="hub-chip">Ambiente da VP · demonstração</span><button className="hub-btn ghost sm" onClick={() => escolher(null)}><Icon name="swap" />Trocar ambiente</button></div>
        </header>
        <div className="hub-content">
          <div className="hub-note warn"><b>Informações fictícias.</b> Todos os nomes, valores e registros deste Hub são exemplos para demonstração. Nada aqui é dado real.</div>
          {!mod && <Home />}
          {mod && Comp && <Suspense fallback={<p className="hub-sub">Carregando módulo…</p>}><Comp /></Suspense>}
        </div>
      </div>
    </div>
  );
}
