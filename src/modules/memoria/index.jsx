import './memoria.css';
import { NUCLEOS } from './constants.js';
import { MiProvider, useMi } from './store.jsx';
import { Btn } from './ui.jsx';
import VisaoGeral from './VisaoGeral.jsx';
import Registrar from './Registrar.jsx';
import Historico from './Historico.jsx';
import Analises from './Analises.jsx';
import RegistroForm from './RegistroForm.jsx';
import { CategoriasModal, ImportModal } from './Modais.jsx';

const ABAS = [['visao', 'Visão geral'], ['registrar', 'Registro de Acontecimentos'], ['historico', 'Histórico e Consulta'], ['analises', 'Análises Gerenciais']];

function Conteudo() {
  const { tab, setTab, setNav, perfil, setPerfil, isVP, setModal, modal, s, toast, reset } = useMi();
  const reg = modal?.registroId ? s.registros.find((r) => r.id === modal.registroId) : null;
  return (
    <div className="mi-root">
      <header className="mi-head">
        <div><h1>Hub de Gestão e Memória Institucional</h1><p className="muted">Aconteceu algo relevante? Registre. O sistema organiza e a gestão consulta, acompanha e analisa.</p></div>
        <div className="mi-actions">
          <label className="mi-filter"><span>Perfil (demonstração)</span>
            <select value={isVP ? 'vp' : perfil.nucleoId} onChange={(e) => setPerfil(e.target.value === 'vp' ? { tipo: 'vp', nucleoId: 'proj' } : { tipo: 'nucleo', nucleoId: e.target.value })}>
              <option value="vp">Diretoria da VP</option>
              {NUCLEOS.filter((n) => n.id !== 'vp').map((n) => <option key={n.id} value={n.id}>Diretor(a) — {n.nome}</option>)}
            </select></label>
          <Btn variant="primary big" onClick={() => setModal({ kind: 'form' })}>+ Novo registro</Btn>
        </div>
      </header>
      <nav className="mi-tabs">
        {ABAS.map(([k, n]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => { setTab(k); if (k === 'historico') setNav({ registroId: null }); }}>{n}</button>)}
        <span className="grow" />
        <button className="util" onClick={() => setModal({ kind: 'form', rapido: true })}>⚡ Registro rápido</button>
        <button className="util" onClick={() => setModal({ kind: 'import' })}>⇩ Importar extrato (demo)</button>
        {isVP && <button className="util" onClick={() => setModal({ kind: 'categorias' })}>⚙ Categorias</button>}
        <button className="util" onClick={reset} title="Volta os dados de exemplo ao estado inicial">↺ Restaurar demo</button>
      </nav>
      <div className="mi-demo">Dados fictícios para demonstração · salvos apenas neste navegador · sem integrações reais</div>
      <main className="mi-main">
        {tab === 'visao' && <VisaoGeral />}{tab === 'registrar' && <Registrar />}{tab === 'historico' && <Historico />}{tab === 'analises' && <Analises />}
      </main>
      {modal?.kind === 'form' && <RegistroForm key={modal.registroId || modal.tipo || String(modal.rapido)} registro={reg} tipoInicial={modal.tipo} rapido={modal.rapido} />}
      {modal?.kind === 'import' && <ImportModal />}
      {modal?.kind === 'categorias' && <CategoriasModal />}
      {toast && <div className="mi-toast">{toast}</div>}
    </div>
  );
}
export default function MemoriaInstitucional() { return <MiProvider><Conteudo /></MiProvider>; }
