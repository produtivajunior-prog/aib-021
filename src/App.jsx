import { AppProvider, useApp } from './store.jsx';
import Constelacao from './Constelacao.jsx';
import Planejamento from './Planejamento.jsx';
import MeuNucleo from './MeuNucleo.jsx';
import { FormModal } from './ui.jsx';

const Logo = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#22d3ee" strokeWidth="1.8"><circle cx="5" cy="6" r="2" /><circle cx="19" cy="6" r="2" /><circle cx="12" cy="18" r="2" /><path d="M6.6 7.2 11 16M17.4 7.2 13 16M7 6h10" /></svg>
);
const MENU = [
  ['★', 'Estratégia', true],
  ['↺', 'Acompanh.', false],
  ['⫼', 'Indicadores', false],
  ['?', 'Ajuda', false],
  ['⚙', 'Ajustes', false],
];

function Shell() {
  const { tab, setTab, perfil, setPerfil, s, isDir, modal, close, toast, reset, toastMsg } = useApp();
  const tabs = [['constelacao', 'Constelação'], ['planejamento', 'Planejamento Estratégico'], ['nucleo', 'Meu Núcleo']];
  return (
    <div className="shell">
      <nav className="rail">
        <div className="logo"><Logo /></div>
        {MENU.map(([ic, label, on]) => (
          <button key={label} className={'rail-i' + (on ? ' on' : '')} onClick={() => !on && toastMsg('Esta área do Hub está fora do escopo deste protótipo')} title={on ? label : 'Fora do escopo deste protótipo'}>
            <span>{ic}</span><small>{label}</small>
          </button>
        ))}
        <div className="grow" />
        <div className="avatar" title={isDir ? 'Diretoria autorizada' : 'Membro'}>{isDir ? 'DI' : 'ME'}</div>
      </nav>

      <div className="main">
        <header className="top">
          <div className="top-l">
            <h1>Estratégia</h1>
            <span className="crumb">Gestão 2026 <i>›</i> Ciclo demonstrativo</span>
          </div>
          <nav className="tabs">
            {tabs.map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}
          </nav>
          <div className="top-r">
            <span className="demo-chip" title="Todos os números e nomes são fictícios">● Dados demonstrativos</span>
            <label className="perfil">
              <span>Perfil</span>
              <select value={perfil.tipo} onChange={(e) => { setPerfil({ ...perfil, tipo: e.target.value }); if (e.target.value === 'membro' && tab === 'nucleo') setTab('nucleo'); }}>
                <option value="diretoria">Diretoria autorizada</option>
                <option value="membro">Membro de núcleo</option>
              </select>
            </label>
            {!isDir && (
              <label className="perfil">
                <span>Núcleo</span>
                <select value={perfil.nucleoId} onChange={(e) => setPerfil({ ...perfil, nucleoId: e.target.value })}>
                  {s.nucleos.map((n) => <option key={n.id} value={n.id}>{n.nome}</option>)}
                </select>
              </label>
            )}
            <button className="reset" onClick={reset} title="Volta os dados demonstrativos ao início">Restaurar demo</button>
          </div>
        </header>
        <main className="content">
          {tab === 'constelacao' && <Constelacao />}
          {tab === 'planejamento' && <Planejamento />}
          {tab === 'nucleo' && <MeuNucleo />}
        </main>
      </div>
      {modal && <FormModal key={modal.title} cfg={modal} onClose={close} />}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

export default function App() {
  return <AppProvider><Shell /></AppProvider>;
}
