// Módulo "Planejamento Estratégico" — independente do Hub: tem seu próprio estado, dados e estilos.
// O Hub só o encaixa na área de conteúdo (ver src/hub/modules.js).
import { AppProvider, useApp } from './store.jsx';
import Constelacao from './Constelacao.jsx';
import Planejamento from './Planejamento.jsx';
import MeuNucleo from './MeuNucleo.jsx';
import { FormModal } from './ui.jsx';
import './planejamento.css';

function Modulo() {
  const { tab, setTab, perfil, setPerfil, s, isDir, modal, close, toast, reset } = useApp();
  const tabs = [['constelacao', 'Constelação'], ['planejamento', 'Planejamento Estratégico'], ['nucleo', 'Meu Núcleo']];
  return (
    <div className="pe-root">
      <header className="pe-head">
        <div>
          <h1>Planejamento Estratégico</h1>
          <p className="muted">Gestão 2026 · Ciclo demonstrativo</p>
        </div>
        <div className="pe-tools">
          <span className="demo-chip" title="Todos os números e nomes são fictícios">● Dados demonstrativos</span>
          <label className="perfil">
            <span>Perfil</span>
            <select value={perfil.tipo} onChange={(e) => setPerfil({ ...perfil, tipo: e.target.value })}>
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
      <nav className="tabs">
        {tabs.map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}
      </nav>
      <main className="pe-content">
        {tab === 'constelacao' && <Constelacao />}
        {tab === 'planejamento' && <Planejamento />}
        {tab === 'nucleo' && <MeuNucleo />}
      </main>
      {modal && <FormModal key={modal.title} cfg={modal} onClose={close} />}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

export default function PlanejamentoEstrategico() {
  return <AppProvider><Modulo /></AppProvider>;
}
