import { useState } from 'react';
import { STATUS } from './constants.js';
import { atrasado, brl, fmtData, num, prazoRec, situacaoPrazo, nomeProjeto, aberto, faltandoDe } from './logic.js';
import { useMi } from './store.jsx';
import { Btn, Card, Empty, Filtro, Kpi, Pill, Sec, StatusBadge } from './ui.jsx';
import { TabelaRegs } from './comuns.jsx';

const SUBS = [['resumo', 'Resumo por projeto'], ['raf', 'RAFs'], ['jantar', 'Jantares de finalização'], ['recon', 'Reconhecimentos']];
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

function Recon({ lista }) {
  const { abrirRegistro, hoje } = useMi();
  const porConsultor = [...new Set(lista.map((r) => r.campos.consultor))].map((nome) => {
    const l = lista.filter((r) => r.campos.consultor === nome);
    return { nome, n: l.length, bonif: l.filter((r) => r.campos.temBonificacao === 'Sim').length, solic: l.filter((r) => ['solicitada', 'paga'].includes(r.status)).length, pend: l.filter((r) => r.status === 'aguardando_solicitacao').length, pagas: l.filter((r) => r.status === 'paga').length };
  }).sort((a, b) => b.n - a.n);
  return (
    <>
      <Sec title="Histórico por consultor" sub="Quem foi reconhecido, quem solicitou a bonificação e quem ainda não solicitou">
        <Card className="tbl-wrap"><table className="mi-tbl static"><thead><tr><th>Consultor</th><th className="r">Reconhecimentos</th><th className="r">Com bonificação</th><th className="r">Solicitaram</th><th className="r">Pagas</th><th className="r">Ainda não solicitaram</th></tr></thead>
          <tbody>{porConsultor.map((c) => <tr key={c.nome}><td><b>{c.nome}</b></td><td className="r">{c.n}</td><td className="r">{c.bonif}</td><td className="r">{c.solic}</td><td className="r">{c.pagas}</td><td className="r">{c.pend ? <b className="pend">{c.pend}</b> : 0}</td></tr>)}</tbody></table></Card>
      </Sec>
      <Sec title="Reconhecimentos e prazos">
        <Card className="tbl-wrap">{lista.length === 0 ? <Empty>Nenhum reconhecimento encontrado.</Empty> : (
          <table className="mi-tbl"><thead><tr><th>Consultor</th><th>Projeto</th><th>Tipo</th><th>Data</th><th className="r">Bonificação</th><th>Solicitou?</th><th>Prazo para solicitar</th><th>Situação</th></tr></thead>
            <tbody>{lista.map((r) => { const s = situacaoPrazo(r, hoje); const c = r.campos; return (
              <tr key={r.id} onClick={() => abrirRegistro(r.id)}>
                <td><b>{c.consultor}</b>{faltandoDe(r).length > 0 && <div className="pend small">Informação pendente</div>}</td><td className="small">{nomeProjeto(r.projetoId)}</td><td className="small">{c.tipoReconhecimento}</td><td>{fmtData(r.data)}</td>
                <td className="r">{c.temBonificacao === 'Sim' ? brl(c.valorBonificacao) : <span className="muted">sem bonificação</span>}</td>
                <td className="small">{c.temBonificacao !== 'Sim' ? '—' : c.solicitou === 'Sim' ? `Sim, em ${fmtData(c.dataSolicitacao)}` : 'Não'}</td>
                <td className="small">{c.temBonificacao === 'Sim' && prazoRec(r) ? <><b>{fmtData(prazoRec(r))}</b>{s && <div><Pill color={NIVEL[s.nivel]}>{s.txt}</Pill></div>}</> : '—'}</td>
                <td><StatusBadge r={r} small /></td></tr>); })}</tbody></table>)}</Card>
      </Sec>
    </>
  );
}

export default function Projetos() {
  const { regs, hoje, subs, setSub, projetosVisiveis, setModal, isVP } = useMi();
  const sub = subs.proj; const [fp, setFp] = useState(''); const [fs, setFs] = useState('');
  const por = (tipo) => regs.filter((r) => r.tipo === tipo);
  const rafs = por('raf'); const jan = por('jantar'); const rec = por('reconhecimento');
  const filtro = (l) => l.filter((r) => (!fp || r.projetoId === fp) && (!fs || r.status === fs)).sort((a, b) => b.data.localeCompare(a.data));
  const ult = (l, pid) => l.filter((r) => r.projetoId === pid).sort((a, b) => b.data.localeCompare(a.data))[0];
  const nPend = rec.filter((r) => r.status === 'aguardando_solicitacao').length; const nVenc = rec.filter((r) => situacaoPrazo(r, hoje)?.nivel === 'venc' && r.status === 'aguardando_solicitacao').length;
  return (
    <>
      <div className="pg-h"><div><h2>Projetos e acontecimentos dos projetos</h2><p className="muted">RAF, jantar de finalização e reconhecimento de consultores. Os custos detalhados dos projetos ficam no controle próprio.</p></div>
        <div className="row gap wrap"><Btn variant="primary" onClick={() => setModal({ kind: 'form', cat: 'proj' })}>+ Novo registro</Btn></div></div>
      <div className="kpis">
        <Kpi label="RAFs previstas / realizadas" value={`${rafs.filter((r) => aberto(r)).length} / ${rafs.filter((r) => r.status === 'realizado').length}`} hint={`${rafs.filter((r) => r.status === 'adiado').length} adiada(s)`} tone="#10b981" />
        <Kpi label="Jantares previstos / realizados" value={`${jan.filter((r) => aberto(r)).length} / ${jan.filter((r) => r.status === 'realizado').length}`} hint={`${jan.filter((r) => r.status === 'cancelado').length} cancelado(s)`} tone="#10b981" />
        <Kpi label="Reconhecimentos" value={rec.length} hint={`${rec.filter((r) => r.campos.temBonificacao === 'Sim').length} com bonificação`} tone="#2a8fbd" />
        <Kpi label="Bonificações a solicitar" value={nPend} hint={nVenc ? `${nVenc} com prazo vencido` : 'nenhuma vencida'} tone={nVenc ? '#ef4444' : '#f59e0b'} />
      </div>
      <div className="subtabs">{SUBS.map(([k, n]) => <button key={k} className={sub === k ? 'on' : ''} onClick={() => setSub('proj', k)}>{n}</button>)}</div>

      {sub === 'resumo' && (
        <Card className="tbl-wrap"><table className="mi-tbl static"><thead><tr><th>Projeto</th><th>Situação</th><th>RAF</th><th>Jantar de finalização</th><th>Reconhecimentos</th></tr></thead>
          <tbody>{projetosVisiveis.map((p) => { const rc = rec.filter((r) => r.projetoId === p.id); return (
            <tr key={p.id}><td><b>{p.nome}</b><div className="muted small">{p.cliente}</div></td><td className="small">{p.situacao}</td>
              <td><Marco r={ult(rafs, p.id)} tipo="raf" /></td><td><Marco r={ult(jan, p.id)} tipo="jantar" /></td>
              <td className="small">{rc.length ? <>{rc.length} reconhecimento(s)<div className="muted">{rc.filter((r) => r.status === 'aguardando_solicitacao').length} aguardando solicitação</div></> : <span className="muted">Sem registro</span>}</td></tr>); })}</tbody></table>
          <p className="muted small nota">“Sem registro” significa que ninguém registrou o acontecimento, não necessariamente que ele não ocorreu.</p></Card>
      )}
      {(sub === 'raf' || sub === 'jantar') && (
        <>
          <div className="mi-filters"><Filtro label="Projeto" value={fp} onChange={setFp} options={projetosVisiveis.map((p) => ({ value: p.id, label: p.nome }))} />
            <Filtro label="Situação" value={fs} onChange={setFs} options={(sub === 'raf' ? ['previsto', 'realizado', 'adiado', 'cancelado'] : ['previsto', 'realizado', 'cancelado']).map((k) => ({ value: k, label: STATUS[k].label }))} /></div>
          <Card><TabelaRegs lista={filtro(sub === 'raf' ? rafs : jan)} vazio="Nenhum registro com esses filtros." /></Card>
        </>
      )}
      {sub === 'recon' && <Recon lista={filtro(rec).sort((a, b) => (prazoRec(a) || '9').localeCompare(prazoRec(b) || '9'))} />}
    </>
  );
}
