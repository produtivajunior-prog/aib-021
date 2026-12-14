import { useState } from 'react';
import { STATUS } from './constants.js';
import { alertasDe, aberto, fmtData, prazoRef, nomeNucleo, contextoDe } from './logic.js';
import { useMi } from './store.jsx';
import { Btn, Card, Empty, Filtro, Kpi, Pill } from './ui.jsx';

const COLS = [['aberta', 'Em aberto'], ['andamento', 'Em andamento'], ['aguardando_terceiros', 'Aguardando terceiros'], ['concluida', 'Concluídas']];

export default function Pendencias() {
  const { regs, hoje, abrirRegistro, setModal } = useMi();
  const todas = regs.filter((r) => r.tipo === 'pendencia'); const [resp, setResp] = useState('');
  const resps = [...new Set(todas.map((r) => r.responsavel).filter(Boolean))];
  const lista = todas.filter((r) => !resp || r.responsavel === resp);
  const atras = lista.filter((r) => aberto(r) && alertasDe(r, hoje).some((a) => a.nivel === 'red'));
  return (
    <>
      <div className="pg-h"><div><h2>Pendências institucionais</h2><p className="muted">Assuntos que precisam de atenção, com responsável, prazo e próxima ação. Não é um controle financeiro.</p></div>
        <Btn variant="primary" onClick={() => setModal({ kind: 'form', cat: 'pend' })}>+ Novo registro</Btn></div>
      <div className="kpis">
        {COLS.map(([k, n]) => <Kpi key={k} label={n} value={lista.filter((r) => r.status === k).length} hint=" " tone={STATUS[k].color} />)}
        <Kpi label="Atrasadas" value={atras.length} hint={atras.length ? 'prazo vencido' : 'nenhuma'} tone={atras.length ? '#ef4444' : '#10b981'} />
      </div>
      <div className="mi-filters"><Filtro label="Responsável" value={resp} onChange={setResp} options={resps.map((x) => ({ value: x, label: x }))} /></div>
      <div className="kanban">
        {COLS.map(([k, n]) => {
          const l = lista.filter((r) => r.status === k).sort((a, b) => (prazoRef(a) || '9').localeCompare(prazoRef(b) || '9'));
          return (
            <div key={k} className="kb-col"><h4 style={{ '--c': STATUS[k].color }}><i />{n} <span>{l.length}</span></h4>
              {l.length === 0 && <Empty>Nenhuma.</Empty>}
              {l.map((r) => { const al = alertasDe(r, hoje); return (
                <Card key={r.id} className={'kb-card' + (al.some((a) => a.nivel === 'red') ? ' red' : '')} onClick={() => abrirRegistro(r.id)}>
                  <b>{r.titulo}</b>
                  <div className="small muted">{r.responsavel?.replace(' (demo)', '')}{r.nucleoId ? ` · ${nomeNucleo(r.nucleoId)}` : ''}</div>
                  <div className="small"><span className="muted">Prazo:</span> {r.campos.prazo ? fmtData(r.campos.prazo) : <i>não definido</i>}</div>
                  <div className="small"><span className="muted">Próxima ação:</span> {r.campos.proximaAcao}</div>
                  {al.map((a, i) => <div key={i} className={a.nivel === 'red' ? 'late' : 'pend'}>{a.txt}</div>)}
                </Card>); })}
            </div>);
        })}
      </div>
    </>
  );
}
