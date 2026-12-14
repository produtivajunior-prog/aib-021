// Módulo "Planejamento Estratégico" — independente do Hub: tem seu próprio estado, dados e estilos.
// Visão única e simples, de todos os núcleos (sem Constelação e sem "Meu Núcleo").
import { AppProvider, useApp } from './store.jsx';
import Planejamento from './Planejamento.jsx';
import { FormModal } from './ui.jsx';
import './planejamento.css';

function Modulo() {
  const { modal, close, toast, reset } = useApp();
  return (
    <div className="pe-root">
      <header className="pe-head">
        <div>
          <h1>Planejamento Estratégico</h1>
          <p className="muted">Objetivos, metas e o que falta decidir, de todos os núcleos</p>
        </div>
        <div className="pe-tools">
          <span className="demo-chip" title="Todos os números e nomes são fictícios">● Dados demonstrativos</span>
          <button className="reset" onClick={reset} title="Volta os dados demonstrativos ao início">Restaurar demo</button>
        </div>
      </header>
      <main className="pe-content">
        <Planejamento />
      </main>
      {modal && <FormModal key={modal.title} cfg={modal} onClose={close} />}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

export default function PlanejamentoEstrategico() {
  return <AppProvider><Modulo /></AppProvider>;
}
