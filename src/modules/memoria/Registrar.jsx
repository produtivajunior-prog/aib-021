import { useMi } from './store.jsx';
import { Btn, Card, Sec, Empty } from './ui.jsx';
import { LinhaReg } from './VisaoGeral.jsx';

// Área 2 — Registro de acontecimentos: atalhos por categoria + últimos registros
export default function Registrar() {
  const { s, regs, isVP, setModal } = useMi();
  const recentes = [...regs].sort((a, b) => b.criadoEm.localeCompare(a.criadoEm)).slice(0, 6);
  return (
    <>
      <Card className="hero">
        <div>
          <h2>Algo relevante aconteceu? Registre.</h2>
          <p className="muted">O sistema organiza o acontecimento. Depois, a gestão consulta o histórico e acompanha a evolução. Se o acontecimento evoluir (ex.: o PPJ foi pago), <b>atualize o registro existente</b>: o histórico anterior é preservado.</p>
        </div>
        <div className="hero-btns"><Btn variant="primary big" onClick={() => setModal({ kind: 'form' })}>+ Novo registro</Btn><Btn variant="ghost" onClick={() => setModal({ kind: 'form', rapido: true })}>⚡ Registro rápido</Btn></div>
      </Card>
      <Sec title="Escolha o que aconteceu" sub="Cada tipo mostra só os campos necessários">
        <div className="cats">
          {s.categorias.map((c) => (
            <Card key={c.id} className="cat" style={{ '--cc': c.cor }}>
              <h4>{c.nome}</h4><p className="muted small">{c.desc}</p>
              <div className="tipos">{c.tipos.map((t) => <button key={t.id} onClick={() => setModal({ kind: 'form', tipo: t.id })}>{t.nome}</button>)}</div>
            </Card>
          ))}
          {isVP && <Card className="cat add" onClick={() => setModal({ kind: 'categorias' })}><h4>+ Gerenciar categorias</h4><p className="muted small">Criar novas categorias e tipos. Nada é apagado: o histórico antigo continua consultável.</p></Card>}
        </div>
      </Sec>
      <Sec title="Últimos registros criados">
        <Card>{recentes.length === 0 ? <Empty>Nenhum registro ainda.</Empty> : recentes.map((r) => <LinhaReg key={r.id} r={r} />)}</Card>
      </Sec>
    </>
  );
}
