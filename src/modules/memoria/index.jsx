import './memoria.css';
import { CATS, NUCLEOS } from './constants.js';
import { MiProvider, useMi } from './store.jsx';
import { Btn } from './ui.jsx';
import Visao from './Visao.jsx';
import Projetos from './Projetos.jsx';
import Engajamento from './Engajamento.jsx';
import Pendencias from './Pendencias.jsx';
import Decisoes from './Decisoes.jsx';
import Busca from './Busca.jsx';
import Paineis from './Paineis.jsx';
import Detalhe from './Detalhe.jsx';
import RegistroForm from './RegistroForm.jsx';
import Listas from './Listas.jsx';

const MENU = [['visao', 'Visão geral', '◧'], ...CATS.map((c) => [c.id, c.curto, '●', c.cor]), ['busca', 'Busca e consulta', '⌕'], ['paineis', 'Painéis e indicadores', '▥']];
const PAGINAS = { visao: Visao, proj: Projetos, eng: Engajamento, pend: Pendencias, dec: Decisoes, busca: Busca, paineis: Paineis };

function Conteudo() {
  const { pagina, setPagina, registroId, perfil, setPerfil, isVP, setModal, modal, s, toast, reset } = useMi();
  const Pg = PAGINAS[pagina]; const reg = modal?.registroId ? s.registros.find((r) => r.id === modal.registroId) : null;
  return (
    <div className="mi-root">
      <header className="mi-head">
        <div><h1>Memória Institucional</h1><p className="muted">Aconteceu algo relevante? Registre. A gestão consulta o histórico, acompanha a evolução e analisa.</p></div>
        <div className="mi-actions">
          <label className="mi-filter"><span>Perfil (demonstração)</span>
            <select value={isVP ? 'vp' : perfil.nucleoId} onChange={(e) => setPerfil(e.target.value === 'vp' ? { tipo: 'vp', nucleoId: 'proj' } : { tipo: 'dir', nucleoId: e.target.value })}>
              <option value="vp">VP — acesso completo</option>
              {NUCLEOS.filter((n) => n.id !== 'vp').map((n) => <option key={n.id} value={n.id}>Diretor(a) — {n.nome}</option>)}
            </select></label>
          <Btn variant="primary big" onClick={() => setModal({ kind: 'form' })}>+ Novo registro</Btn>
        </div>
      </header>
      <div className="mi-demo">Dados fictícios para demonstração · salvos apenas neste navegador · sem integrações reais</div>
      <div className="mi-layout">
        <nav className="mi-nav">
          {MENU.map(([k, n, ic, cor]) => <button key={k} className={pagina === k ? 'on' : ''} onClick={() => setPagina(k)}><i style={cor ? { color: cor } : undefined}>{ic}</i>{n}</button>)}
          <div className="nav-sep" />
          {isVP && <button className="util" onClick={() => setModal({ kind: 'listas' })}>⚙ Gerenciar categorias</button>}
          <button className="util" onClick={reset} title="Volta os dados de exemplo ao estado inicial">↺ Restaurar dados de exemplo</button>
        </nav>
        <main className="mi-main">{registroId ? <Detalhe id={registroId} /> : <Pg />}</main>
      </div>
      {modal?.kind === 'form' && <RegistroForm key={(modal.registroId || '') + (modal.tipo || '') + (modal.cat || '')} registro={reg} tipoInicial={modal.tipo} cat={modal.cat} />}
      {modal?.kind === 'listas' && <Listas />}
      {toast && <div className="mi-toast">{toast}</div>}
    </div>
  );
}
export default function MemoriaInstitucional() { return <MiProvider><Conteudo /></MiProvider>; }
