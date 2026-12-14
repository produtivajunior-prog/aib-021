import { useState } from 'react';
import { Icon } from '../../hub/icons.jsx';
import { Campo, Janela, Selo, useAviso } from '../../hub/ui.jsx';
import { useLocal, agoraISO, fmtData, fmtHora, hojeISO, mesAtual, uid } from '../../hub/useLocal.js';
import { PIPJ_KEY, seedPipj } from '../../hub/pipjData.js';

// Lê as ausências enviadas pelos membros (Área dos membros → Registrar ausência) e permite à VP gerenciá-las.
const sit = (a, h) => (a.fim < h ? ['Encerrada', '#9aa3b2'] : a.inicio > h ? ['Futura', '#2a8fbd'] : ['Em andamento', '#f59e0b']);
const dias = (a) => Math.round((new Date(a.fim + 'T00:00') - new Date(a.inicio + 'T00:00')) / 86400000) + 1;
export default function Ausencias() {
  const [d, setD] = useLocal(PIPJ_KEY, seedPipj); const [fs, setFs] = useState(''); const [fm, setFm] = useState(''); const [ed, setEd] = useState(null); const [aviso, avisar] = useAviso();
  const h = hojeISO(); const mes = mesAtual(); const l = d.ausencias;
  const membros = [...new Set(l.map((a) => a.membro))].sort();
  const emAndamento = l.filter((a) => sit(a, h)[0] === 'Em andamento'); const futuras = l.filter((a) => sit(a, h)[0] === 'Futura');
  const vis = l.filter((a) => (!fs || sit(a, h)[0] === fs) && (!fm || a.membro === fm)).sort((a, b) => b.inicio.localeCompare(a.inicio));
  const salvar = () => {
    if (!ed.membro.trim() || !ed.motivo.trim() || !ed.inicio || !ed.fim) return setEd({ ...ed, erro: 'Preencha membro, datas e motivo.' });
    if (ed.fim < ed.inicio) return setEd({ ...ed, erro: 'A data final não pode ser antes da inicial.' });
    const n = { ...ed, membro: ed.membro.trim(), motivo: ed.motivo.trim() }; delete n.erro;
    setD((p) => ({ ...p, ausencias: n.id ? p.ausencias.map((x) => (x.id === n.id ? n : x)) : [{ ...n, id: uid(), criadoEm: agoraISO() }, ...p.ausencias] })); setEd(null); avisar('Ausência salva');
  };
  const remover = (a) => { if (window.confirm(`Remover a ausência de ${a.membro}?`)) { setD((p) => ({ ...p, ausencias: p.ausencias.filter((x) => x.id !== a.id) })); avisar('Ausência removida'); } };
  return (
    <div className="au-root">
      <div className="hub-pg-h"><div><h1>Gestão de Ausências</h1><p className="hub-muted" style={{ margin: '4px 0 0' }}>Ausências registradas pelos membros na Área dos membros e as que a VP registra.</p></div>
        <button className="hub-btn primary" onClick={() => setEd({ membro: '', inicio: h, fim: h, motivo: '' })}><Icon name="plus" />Registrar ausência</button></div>
      <div className="hub-note"><b>Prévia:</b> as ausências enviadas pelos membros (neste mesmo navegador) aparecem aqui. Dados fictícios, guardados só neste navegador.</div>
      <div className="hub-kpis">
        <div className="hub-kpi" style={{ '--t': '#f59e0b' }}><span>Ausentes agora</span><b>{emAndamento.length}</b><em>{emAndamento.map((a) => a.membro).join(', ') || 'ninguém'}</em></div>
        <div className="hub-kpi" style={{ '--t': '#2a8fbd' }}><span>Próximas ausências</span><b>{futuras.length}</b><em>ainda vão começar</em></div>
        <div className="hub-kpi" style={{ '--t': '#7e3ff2' }}><span>Registradas no mês</span><b>{l.filter((a) => a.criadoEm.startsWith(mes)).length}</b><em>total: {l.length}</em></div>
      </div>
      <div className="hub-filters">
        <label><span>Situação</span><select value={fs} onChange={(e) => setFs(e.target.value)}><option value="">Todas</option><option>Em andamento</option><option>Futura</option><option>Encerrada</option></select></label>
        <label><span>Membro</span><select value={fm} onChange={(e) => setFm(e.target.value)}><option value="">Todos</option>{membros.map((m) => <option key={m}>{m}</option>)}</select></label>
      </div>
      <div className="hub-panel">{vis.length === 0 ? <div className="hub-empty">Nenhuma ausência encontrada.</div> : (
        <div className="hub-tbl-wrap"><table className="hub-tbl"><thead><tr><th>Membro</th><th>De</th><th>Até</th><th className="r">Dias</th><th>Motivo</th><th>Situação</th><th>Registrada em</th><th></th></tr></thead>
          <tbody>{vis.map((a) => { const [t, c] = sit(a, h); return <tr key={a.id}><td><b>{a.membro}</b></td><td>{fmtData(a.inicio)}</td><td>{fmtData(a.fim)}</td><td className="r">{dias(a)}</td><td>{a.motivo}</td><td><Selo c={c}>{t}</Selo></td><td>{fmtHora(a.criadoEm)}</td>
            <td className="r"><span style={{ display: 'inline-flex', gap: 6 }}><button className="hub-btn sm ghost" onClick={() => setEd({ ...a })}>Editar</button><button className="hub-btn sm ghost" onClick={() => remover(a)}>Remover</button></span></td></tr>; })}</tbody></table></div>)}</div>
      {ed && <Janela titulo={ed.id ? 'Editar ausência' : 'Registrar ausência'} onFechar={() => setEd(null)} onSalvar={salvar} erro={ed.erro}>
        <Campo label="Membro *" full><input list="au-m" value={ed.membro} onChange={(e) => setEd({ ...ed, membro: e.target.value })} /><datalist id="au-m">{membros.map((m) => <option key={m} value={m} />)}</datalist></Campo>
        <Campo label="De *"><input type="date" value={ed.inicio} onChange={(e) => setEd({ ...ed, inicio: e.target.value })} /></Campo>
        <Campo label="Até *"><input type="date" value={ed.fim} onChange={(e) => setEd({ ...ed, fim: e.target.value })} /></Campo>
        <Campo label="Motivo *" full><textarea rows={2} value={ed.motivo} onChange={(e) => setEd({ ...ed, motivo: e.target.value })} /></Campo></Janela>}
      {aviso}
    </div>
  );
}
