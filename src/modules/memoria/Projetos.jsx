import { useState } from 'react';
import { STATUS } from './constants.js';
import { atrasado, brl, fmtData, num, prazoRec, situacaoPrazo, nomeProjeto, aberto, faltandoDe } from './logic.js';
import { useMi } from './store.jsx';
import { Btn, Card, Empty, Filtro, Kpi, Pill, Sec, StatusBadge } from './ui.jsx';
import { TabelaRegs } from './comuns.jsx';

const SUBS = [['resumo', 'Resumo por projeto'], ['raf', 'RAFs'], ['jantar', 'Jantares de finalização']];
const NIVEL = { ok: '#10b981', prox: '#f59e0b', venc: '#ef4444', info: '#6b7686' };

function Marco({ r, tipo }) {
  const { abrirRegistro, hoje } = useMi();
  if (!r) return <span className="muted small">Sem registro</span>;
  const dt = r.campos.dataEfetiva || r.campos.dataPrevista;
  return (
    <div className="marco-cel" onClick={() => abrirRegistro(r.id)}>
      <Pill color={atrasado(r, hoje) ? '#ef4444' : STATUS[r.status].color}>{atrasado(r, hoje) ? 'Data prevista passou' : STATUS[r.status].label}</Pill>
      <span className="small">{r.status === 'realizado' ? 'em ' : r.status === 'cancelado' ? '' : 'prevista para '}{r.status !== 'cancelado' && fmtData(dt)}</span>
      {tipo === 'jantar' && r.status === 'realizado' && <span className="small muted">{num(r.campos.valorGasto) !== null ? brl(r.campos.valorGasto) : 'valor não informado'}</span>}
    </div>
  );
}

export default function Projetos() {
  const { regs, hoje, subs, setSub, projetosVisiveis, setModal, isVP } = useMi();
  const sub = subs.proj; const [fp, setFp] = useState(''); const [fs, setFs] = useState('');
  const por = (tipo) => regs.filter((r) => r.tipo === tipo);
  const rafs = por('raf'); const jan = por('jantar');
  const filtro = (l) => l.filter((r) => (!fp || r.projetoId === fp) && (!fs || r.status === fs)).sort((a, b) => b.data.localeCompare(a.data));
  const ult = (l, pid) => l.filter((r) => r.projetoId === pid).sort((a, b) => b.data.localeCompare(a.data))[0];
  return (
    <>
      <div className="pg-h"><div><h2>Projetos e acontecimentos dos projetos</h2><p className="muted">RAF e jantar de finalização. Os custos detalhados dos projetos ficam no controle próprio.</p></div>
        <div className="row gap wrap"><Btn variant="primary" onClick={() => setModal({ kind: 'form', cat: 'proj' })}>+ Novo registro</Btn></div></div>
      <div className="kpis">
        <Kpi label="RAFs previstas / realizadas" value={`${rafs.filter((r) => aberto(r)).length} / ${rafs.filter((r) => r.status === 'realizado').length}`} hint={`${rafs.filter((r) => r.status === 'adiado').length} adiada(s)`} tone="#10b981" />
        <Kpi label="Jantares previstos / realizados" value={`${jan.filter((r) => aberto(r)).length} / ${jan.filter((r) => r.status === 'realizado').length}`} hint={`${jan.filter((r) => r.status === 'cancelado').length} cancelado(s)`} tone="#10b981" />
      </div>
      <div className="subtabs">{SUBS.map(([k, n]) => <button key={k} className={sub === k ? 'on' : ''} onClick={() => setSub('proj', k)}>{n}</button>)}</div>

      {sub === 'resumo' && (
        <Card className="tbl-wrap"><table className="mi-tbl static"><thead><tr><th>Projeto</th><th>Situação</th><th>RAF</th><th>Jantar de finalização</th></tr></thead>
          <tbody>{projetosVisiveis.map((p) => { return (
            <tr key={p.id}><td><b>{p.nome}</b><div className="muted small">{p.cliente}</div></td><td className="small">{p.situacao}</td>
              <td><Marco r={ult(rafs, p.id)} tipo="raf" /></td><td><Marco r={ult(jan, p.id)} tipo="jantar" /></td></tr>); })}</tbody></table>
          <p className="muted small nota">“Sem registro” significa que ninguém registrou o acontecimento, não necessariamente que ele não ocorreu.</p></Card>
      )}
      {(sub === 'raf' || sub === 'jantar') && (
        <>
          <div className="mi-filters"><Filtro label="Projeto" value={fp} onChange={setFp} options={projetosVisiveis.map((p) => ({ value: p.id, label: p.nome }))} />
            <Filtro label="Situação" value={fs} onChange={setFs} options={(sub === 'raf' ? ['previsto', 'realizado', 'adiado', 'cancelado'] : ['previsto', 'realizado', 'cancelado']).map((k) => ({ value: k, label: STATUS[k].label }))} /></div>
          <Card><TabelaRegs lista={filtro(sub === 'raf' ? rafs : jan)} vazio="Nenhum registro com esses filtros." /></Card>
        </>
      )}
    </>
  );
}
