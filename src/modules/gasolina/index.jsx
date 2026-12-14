import { useState } from 'react';
import { Icon } from '../../hub/icons.jsx';
import { Campo, Janela, Selo, useAviso } from '../../hub/ui.jsx';
import { useLocal, brl, fmtData, hojeISO, mesAtual, uid } from '../../hub/useLocal.js';

const ST = { pendente: ['Aguardando', '#f59e0b'], aprovado: ['Aprovado', '#2a8fbd'], pago: ['Pago', '#10b981'], recusado: ['Recusado', '#ef4444'] };
const seed = () => { const h = hojeISO(); const r = (membro, destino, valor, status, dd) => ({ id: uid(), membro, destino, valor, status, data: dd || h }); return [r('Thiago Ribeiro', 'Visita ao cliente', 7.06, 'pendente'), r('Thiago Ribeiro', 'Reunião de prospecção', 9.64, 'pendente'), r('Mariana Duarte', 'Evento do cliente', 42.5, 'aprovado'), r('Carlos Eduardo Nunes', 'Visita ao cliente', 28, 'pago'), r('Rafael Souza', 'Reunião presencial', 15.3, 'recusado')]; };
export default function Gasolina() {
  const [l, setL] = useLocal('hubvp.gasolina.v1', seed); const [fs, setFs] = useState(''); const [ed, setEd] = useState(null); const [aviso, avisar] = useAviso();
  const mes = mesAtual(); const doMes = l.filter((x) => x.data.startsWith(mes));
  const set = (id, status) => { setL((p) => p.map((x) => (x.id === id ? { ...x, status } : x))); avisar('Situação atualizada'); };
  const salvar = () => { if (!ed.membro.trim() || !ed.destino.trim() || !(Number(ed.valor) > 0)) return setEd({ ...ed, erro: 'Preencha membro, destino e valor maior que zero.' }); setL((p) => [{ id: uid(), membro: ed.membro.trim(), destino: ed.destino.trim(), valor: Number(ed.valor), status: 'pendente', data: ed.data }, ...p]); setEd(null); avisar('Registro criado'); };
  const porMembro = [...new Set(l.map((x) => x.membro))].map((m) => ({ m, t: l.filter((x) => x.membro === m).reduce((a, x) => a + x.valor, 0), n: l.filter((x) => x.membro === m).length })).sort((a, b) => b.t - a.t);
  const vis = l.filter((x) => !fs || x.status === fs).sort((a, b) => b.data.localeCompare(a.data));
  return (
    <div className="gs-root">
      <div className="hub-pg-h"><div><h1>Gestão de Gasolina</h1><p className="hub-muted" style={{ margin: '4px 0 0' }}>Reembolsos de gasolina dos membros e situação de cada um.</p></div>
        <button className="hub-btn primary" onClick={() => setEd({ membro: '', destino: '', valor: '', data: hojeISO() })}><Icon name="plus" />Novo registro</button></div>
      <div className="hub-note"><b>Prévia:</b> estrutura para quando o sistema de gasolina for migrado. Dados fictícios, guardados só neste navegador. O sistema atual não é alterado.</div>
      <div className="hub-kpis">
        <div className="hub-kpi" style={{ '--t': '#2a8fbd' }}><span>Solicitado no mês</span><b>{brl(doMes.reduce((a, x) => a + x.valor, 0))}</b><em>{doMes.length} registro(s)</em></div>
        <div className="hub-kpi" style={{ '--t': '#f59e0b' }}><span>Aguardando</span><b>{l.filter((x) => x.status === 'pendente').length}</b><em>{brl(l.filter((x) => x.status === 'pendente').reduce((a, x) => a + x.valor, 0))}</em></div>
        <div className="hub-kpi" style={{ '--t': '#10b981' }}><span>Pago</span><b>{brl(l.filter((x) => x.status === 'pago').reduce((a, x) => a + x.valor, 0))}</b><em>{l.filter((x) => x.status === 'pago').length} registro(s)</em></div>
      </div>
      <div className="hub-two">
        <div className="hub-panel"><div className="hub-filters" style={{ padding: '14px 20px 0' }}><label><span>Situação</span><select value={fs} onChange={(e) => setFs(e.target.value)}><option value="">Todas</option>{Object.entries(ST).map(([k, v]) => <option key={k} value={k}>{v[0]}</option>)}</select></label></div>
          <div className="hub-tbl-wrap"><table className="hub-tbl"><thead><tr><th>Data</th><th>Membro</th><th>Destino</th><th className="r">Valor</th><th>Situação</th></tr></thead>
            <tbody>{vis.map((x) => <tr key={x.id}><td>{fmtData(x.data)}</td><td><b>{x.membro}</b></td><td>{x.destino}</td><td className="r">{brl(x.valor)}</td>
              <td><select value={x.status} onChange={(e) => set(x.id, e.target.value)} style={{ font: 'inherit', fontSize: 12.5, padding: 4, border: '1px solid var(--line2)', borderRadius: 7 }}>{Object.entries(ST).map(([k, v]) => <option key={k} value={k}>{v[0]}</option>)}</select></td></tr>)}</tbody></table></div></div>
        <div className="hub-panel pad"><h3>Total por membro</h3>{porMembro.map((p) => <div className="hub-bar-row" key={p.m}><span>{p.m}</span><div><i style={{ width: `${(p.t / porMembro[0].t) * 100}%` }} /></div><b>{brl(p.t)}</b></div>)}</div>
      </div>
      {ed && <Janela titulo="Novo registro de gasolina" onFechar={() => setEd(null)} onSalvar={salvar} erro={ed.erro}>
        <Campo label="Membro *"><input value={ed.membro} onChange={(e) => setEd({ ...ed, membro: e.target.value })} /></Campo>
        <Campo label="Data"><input type="date" value={ed.data} onChange={(e) => setEd({ ...ed, data: e.target.value })} /></Campo>
        <Campo label="Destino / motivo *" full><input value={ed.destino} onChange={(e) => setEd({ ...ed, destino: e.target.value })} /></Campo>
        <Campo label="Valor (R$) *"><input type="number" min="0" step="0.01" value={ed.valor} onChange={(e) => setEd({ ...ed, valor: e.target.value })} /></Campo></Janela>}
      {aviso}
    </div>
  );
}
