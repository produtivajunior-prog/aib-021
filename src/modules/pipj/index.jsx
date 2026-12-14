import './index.css';
import { useState } from 'react';
import { Icon } from '../../hub/icons.jsx';
import { Campo, Janela, Selo, useAviso } from '../../hub/ui.jsx';
import { useLocal, agoraISO, brl, fmtData, fmtHora, fmtMes, mesAtual, uid } from '../../hub/useLocal.js';
import { LIMITE_MENSAL, PIPJ_KEY, seedPipj } from '../../hub/pipjData.js';

const AUTOR = 'Diretoria da VP (demo)';
const COR = { pendente: '#f59e0b', aprovada: '#10b981', recusada: '#ef4444' };
const ROT = { pendente: 'Aguardando aprovação', aprovada: 'Aprovada', recusada: 'Recusada' };

export default function Pipj() {
  const [d, setD] = useLocal(PIPJ_KEY, seedPipj);
  const [aba, setAba] = useState('visao'); const [lancar, setLancar] = useState(null); const [recusa, setRecusa] = useState(null); const [aviso, avisar] = useAviso();
  const mes = mesAtual();
  const log = (texto) => ({ id: uid(), quando: agoraISO(), autor: AUTOR, texto });
  const credita = (saldos, membro, valor) => saldos.some((s) => s.membro === membro) ? saldos.map((s) => (s.membro === membro ? { ...s, saldo: s.saldo + valor } : s)) : [...saldos, { id: uid(), membro, nucleo: '—', saldo: valor }];
  const totalCirc = d.saldos.reduce((a, s) => a + s.saldo, 0);
  const aprovadoMes = d.solicitacoes.filter((q) => q.status === 'aprovada' && q.mes === mes).reduce((a, q) => a + Number(q.valor), 0) + d.lancamentos.filter((l) => l.mes === mes).reduce((a, l) => a + Number(l.valor), 0);
  const pend = d.solicitacoes.filter((q) => q.status === 'pendente');

  function aprovar(q) {
    if (aprovadoMes + Number(q.valor) > LIMITE_MENSAL && !window.confirm(`Aprovar ${brl(q.valor)} ultrapassa o limite mensal de ${brl(LIMITE_MENSAL)}. Aprovar mesmo assim?`)) return;
    setD((p) => ({ ...p, saldos: credita(p.saldos, q.membro, Number(q.valor)), solicitacoes: p.solicitacoes.map((x) => (x.id === q.id ? { ...x, status: 'aprovada', decididoEm: agoraISO() } : x)), registros: [log(`Aprovou ${brl(q.valor)} de PIPJ para ${q.membro}`), ...p.registros] }));
    avisar('Solicitação aprovada e saldo atualizado');
  }
  function recusar() {
    if (!recusa.motivo.trim()) return setRecusa({ ...recusa, erro: 'Informe o motivo da recusa.' });
    setD((p) => ({ ...p, solicitacoes: p.solicitacoes.map((x) => (x.id === recusa.q.id ? { ...x, status: 'recusada', motivoRecusa: recusa.motivo.trim(), decididoEm: agoraISO() } : x)), registros: [log(`Recusou a solicitação de ${brl(recusa.q.valor)} de ${recusa.q.membro}: ${recusa.motivo.trim()}`), ...p.registros] }));
    setRecusa(null); avisar('Solicitação recusada');
  }
  function lancarPipj() {
    const v = Number(lancar.valor); if (!lancar.membro.trim() || !(v > 0) || !lancar.motivo.trim()) return setLancar({ ...lancar, erro: 'Preencha membro, valor maior que zero e motivo.' });
    setD((p) => ({ ...p, saldos: credita(p.saldos, lancar.membro.trim(), v), lancamentos: [{ id: uid(), membro: lancar.membro.trim(), mes: lancar.mes, valor: v, motivo: lancar.motivo.trim(), criadoEm: agoraISO() }, ...p.lancamentos], registros: [log(`Lançou ${brl(v)} de PIPJ para ${lancar.membro.trim()} (${fmtMes(lancar.mes)})`), ...p.registros] }));
    setLancar(null); avisar('PIPJ lançado');
  }
  const Tab = ({ k, n, c }) => <button className={aba === k ? 'on' : ''} onClick={() => setAba(k)}>{n}{c > 0 && <span className="pj-n">{c}</span>}</button>;
  const maiores = [...d.saldos].sort((a, b) => b.saldo - a.saldo).slice(0, 5);

  return (
    <div className="pj-root">
      <div className="hub-pg-h"><div><h1>Gestão de PIPJ</h1><p className="hub-muted" style={{ margin: '4px 0 0' }}>Aprovação das solicitações dos membros, saldos da equipe e registro das alterações.</p></div>
        <button className="hub-btn primary" onClick={() => setLancar({ membro: '', mes, valor: '', motivo: '' })}><Icon name="plus" />Lançar PIPJ</button></div>
      <div className="hub-note"><b>Estrutura pronta para importação:</b> o sistema de PIPJ que já existe será importado para cá depois. Por enquanto, as abas funcionam com dados fictícios, guardados só neste navegador. As solicitações enviadas pela Área dos membros (neste mesmo navegador) aparecem em Aprovação.</div>
      <div className="hub-tabs"><Tab k="visao" n="Visão geral" /><Tab k="aprov" n="Aprovação" c={pend.length} /><Tab k="ger" n="Gerenciamento" /><Tab k="hist" n="Registros de alterações" /></div>

      {aba === 'visao' && (<>
        <div className="hub-kpis">
          <div className="hub-kpi" style={{ '--t': '#10b981' }}><span>Total de PIPJ em circulação</span><b>{brl(totalCirc)}</b><em>soma dos saldos da equipe</em></div>
          <div className="hub-kpi" style={{ '--t': '#2a8fbd' }}><span>Limite mensal de aprovação</span><b>{brl(Math.max(0, LIMITE_MENSAL - aprovadoMes))}</b><em>{brl(aprovadoMes)} aprovado de {brl(LIMITE_MENSAL)} em {fmtMes(mes)}</em></div>
          <div className="hub-kpi" style={{ '--t': '#f59e0b' }}><span>Aguardando aprovação</span><b>{pend.length}</b><em>solicitação(ões) dos membros</em></div>
          <div className="hub-kpi" style={{ '--t': '#7e3ff2' }}><span>Ausências registradas</span><b>{d.ausencias.length}</b><em>enviadas pelos membros</em></div>
        </div>
        <div className="hub-two">
          <div className="hub-panel pad"><h3>Maiores saldos de PIPJ</h3>{maiores.map((s, i) => <div className="pj-row" key={s.id}><span className="pj-pos">{i + 1}</span><div><b>{s.membro}</b><div className="hub-muted hub-small">{s.nucleo}</div></div><b style={{ color: '#0b8f63' }}>{brl(s.saldo)}</b></div>)}</div>
          <div className="hub-panel pad"><h3>Movimentações recentes</h3>{d.lancamentos.length === 0 && <div className="hub-empty">Nenhum lançamento.</div>}{d.lancamentos.slice(0, 5).map((l) => <div className="pj-row" key={l.id}><span className="pj-pos">↗</span><div><b>{l.membro}</b><div className="hub-muted hub-small">PIPJ {fmtMes(l.mes)} · {fmtData(l.criadoEm)}</div></div><b style={{ color: '#0b8f63' }}>+{brl(l.valor)}</b></div>)}</div>
        </div>
      </>)}

      {aba === 'aprov' && (<>
        <div className="hub-panel"><div style={{ padding: '16px 20px 0' }}><h3>Solicitações de PIPJ</h3></div>
          {d.solicitacoes.length === 0 ? <div className="hub-empty">Nenhuma solicitação.</div> : (
            <div className="hub-tbl-wrap"><table className="hub-tbl"><thead><tr><th>Membro</th><th>Mês</th><th className="r">Valor</th><th>Motivo</th><th>Enviada em</th><th>Situação</th><th></th></tr></thead>
              <tbody>{[...d.solicitacoes].sort((a, b) => (a.status === 'pendente' ? -1 : 1) - (b.status === 'pendente' ? -1 : 1) || b.criadoEm.localeCompare(a.criadoEm)).map((q) => (
                <tr key={q.id}><td><b>{q.membro}</b></td><td>{fmtMes(q.mes)}</td><td className="r">{brl(q.valor)}</td><td>{q.motivo}{q.motivoRecusa && <div className="hub-muted hub-small">Recusa: {q.motivoRecusa}</div>}</td><td>{fmtHora(q.criadoEm)}</td><td><Selo c={COR[q.status]}>{ROT[q.status]}</Selo></td>
                  <td className="r">{q.status === 'pendente' && <span style={{ display: 'inline-flex', gap: 6 }}><button className="hub-btn sm primary" onClick={() => aprovar(q)}>Aprovar</button><button className="hub-btn sm ghost" onClick={() => setRecusa({ q, motivo: '' })}>Recusar</button></span>}</td></tr>))}</tbody></table></div>)}
        </div>
        <div className="hub-panel" style={{ marginTop: 14 }}><div style={{ padding: '16px 20px 0' }}><h3>Ausências registradas pelos membros</h3></div>
          {d.ausencias.length === 0 ? <div className="hub-empty">Nenhuma ausência registrada.</div> : (
            <div className="hub-tbl-wrap"><table className="hub-tbl"><thead><tr><th>Membro</th><th>De</th><th>Até</th><th>Motivo</th><th>Registrada em</th></tr></thead>
              <tbody>{[...d.ausencias].sort((a, b) => b.criadoEm.localeCompare(a.criadoEm)).map((a) => <tr key={a.id}><td><b>{a.membro}</b></td><td>{fmtData(a.inicio)}</td><td>{fmtData(a.fim)}</td><td>{a.motivo}</td><td>{fmtHora(a.criadoEm)}</td></tr>)}</tbody></table></div>)}
        </div>
      </>)}

      {aba === 'ger' && (
        <div className="hub-panel"><div style={{ padding: '16px 20px 0' }}><h3>Saldos da equipe</h3></div>
          <div className="hub-tbl-wrap"><table className="hub-tbl"><thead><tr><th>Membro</th><th>Núcleo</th><th className="r">Saldo de PIPJ</th><th></th></tr></thead>
            <tbody>{[...d.saldos].sort((a, b) => b.saldo - a.saldo).map((s) => <tr key={s.id}><td><b>{s.membro}</b></td><td>{s.nucleo}</td><td className="r">{brl(s.saldo)}</td><td className="r"><button className="hub-btn sm ghost" onClick={() => setLancar({ membro: s.membro, mes, valor: '', motivo: '' })}>Lançar PIPJ</button></td></tr>)}</tbody></table></div></div>)}

      {aba === 'hist' && (
        <div className="hub-panel"><div className="hub-tbl-wrap"><table className="hub-tbl"><thead><tr><th>Quando</th><th>Quem</th><th>O que mudou</th></tr></thead>
          <tbody>{d.registros.map((r) => <tr key={r.id}><td>{fmtHora(r.quando)}</td><td>{r.autor}</td><td>{r.texto}</td></tr>)}</tbody></table></div></div>)}

      {lancar && <Janela titulo="Lançar PIPJ" salvar="Lançar" onFechar={() => setLancar(null)} onSalvar={lancarPipj} erro={lancar.erro}>
        <Campo label="Membro *" full><input list="pj-m" value={lancar.membro} onChange={(e) => setLancar({ ...lancar, membro: e.target.value })} /><datalist id="pj-m">{d.saldos.map((s) => <option key={s.id} value={s.membro} />)}</datalist></Campo>
        <Campo label="Mês de referência"><input type="month" value={lancar.mes} onChange={(e) => setLancar({ ...lancar, mes: e.target.value })} /></Campo>
        <Campo label="Valor (R$) *"><input type="number" min="0" step="0.01" value={lancar.valor} onChange={(e) => setLancar({ ...lancar, valor: e.target.value })} /></Campo>
        <Campo label="Motivo *" full><textarea rows={2} value={lancar.motivo} onChange={(e) => setLancar({ ...lancar, motivo: e.target.value })} /></Campo></Janela>}
      {recusa && <Janela titulo={`Recusar solicitação de ${recusa.q.membro}`} salvar="Recusar" onFechar={() => setRecusa(null)} onSalvar={recusar} erro={recusa.erro}>
        <Campo label="Motivo da recusa *" full><textarea rows={3} value={recusa.motivo} onChange={(e) => setRecusa({ ...recusa, motivo: e.target.value })} /></Campo></Janela>}
      {aviso}
    </div>
  );
}
