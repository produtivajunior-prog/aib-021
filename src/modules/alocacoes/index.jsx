import { useState } from 'react';
import { Icon } from '../../hub/icons.jsx';
import { Campo, Janela, Selo, useAviso } from '../../hub/ui.jsx';
import { useLocal, fmtData, hojeISO, uid } from '../../hub/useLocal.js';

const seed = () => { const h = hojeISO(); const a = (membro, projeto, papel, pct, ativo = true) => ({ id: uid(), membro, projeto, papel, pct, inicio: h, ativo }); return [a('Ana Beatriz Lima', 'Projeto Aurora', 'Consultora', 50), a('Ana Beatriz Lima', 'Projeto Cedro', 'Consultora', 40), a('Carlos Eduardo Nunes', 'Projeto Aurora', 'Gerente de projeto', 60), a('Mariana Duarte', 'Projeto Beta', 'Consultora', 70), a('Mariana Duarte', 'Projeto Aurora', 'Consultora', 50), a('Rafael Souza', 'Projeto Cedro', 'Consultor', 30)]; };
export default function Alocacoes() {
  const [l, setL] = useLocal('hubvp.alocacoes.v1', seed); const [ed, setEd] = useState(null); const [fp, setFp] = useState(''); const [aviso, avisar] = useAviso();
  const ativos = l.filter((x) => x.ativo); const projetos = [...new Set(l.map((x) => x.projeto))].sort();
  const porMembro = [...new Set(ativos.map((x) => x.membro))].map((m) => ({ m, t: ativos.filter((x) => x.membro === m).reduce((a, x) => a + x.pct, 0), n: ativos.filter((x) => x.membro === m).length })).sort((a, b) => b.t - a.t);
  const salvar = () => { if (!ed.membro.trim() || !ed.projeto.trim() || !(Number(ed.pct) > 0 && Number(ed.pct) <= 100)) return setEd({ ...ed, erro: 'Preencha membro, projeto e uma dedicação entre 1 e 100%.' }); const n = { ...ed, pct: Number(ed.pct) }; delete n.erro; setL((p) => (ed.id ? p.map((x) => (x.id === ed.id ? n : x)) : [{ ...n, id: uid(), ativo: true }, ...p])); setEd(null); avisar('Salvo'); };
  const vis = l.filter((x) => !fp || x.projeto === fp);
  return (
    <div className="al-root">
      <div className="hub-pg-h"><div><h1>Gestão de Alocações</h1><p className="hub-muted" style={{ margin: '4px 0 0' }}>Quem está alocado em cada projeto e quanto do tempo de cada membro já está comprometido.</p></div>
        <button className="hub-btn primary" onClick={() => setEd({ membro: '', projeto: '', papel: '', pct: '', inicio: hojeISO(), ativo: true })}><Icon name="plus" />Nova alocação</button></div>
      <div className="hub-note"><b>Prévia:</b> estrutura para quando as alocações forem migradas. Dados fictícios, guardados só neste navegador. “Dedicação” é a parte do tempo do membro dedicada ao projeto.</div>
      <div className="hub-two">
        <div className="hub-panel"><div className="hub-filters" style={{ padding: '14px 20px 0' }}><label><span>Projeto</span><select value={fp} onChange={(e) => setFp(e.target.value)}><option value="">Todos</option>{projetos.map((p) => <option key={p}>{p}</option>)}</select></label></div>
          <div className="hub-tbl-wrap"><table className="hub-tbl"><thead><tr><th>Membro</th><th>Projeto</th><th>Papel</th><th className="r">Dedicação</th><th>Desde</th><th>Situação</th><th></th></tr></thead>
            <tbody>{vis.map((x) => <tr key={x.id}><td><b>{x.membro}</b></td><td>{x.projeto}</td><td>{x.papel || '—'}</td><td className="r">{x.pct}%</td><td>{fmtData(x.inicio)}</td><td><Selo c={x.ativo ? '#10b981' : '#9aa3b2'}>{x.ativo ? 'Ativa' : 'Encerrada'}</Selo></td>
              <td className="r"><span style={{ display: 'inline-flex', gap: 6 }}><button className="hub-btn sm ghost" onClick={() => setEd({ ...x })}>Editar</button><button className="hub-btn sm ghost" onClick={() => { setL((p) => p.map((y) => (y.id === x.id ? { ...y, ativo: !y.ativo } : y))); avisar(x.ativo ? 'Alocação encerrada' : 'Alocação reativada'); }}>{x.ativo ? 'Encerrar' : 'Reativar'}</button></span></td></tr>)}</tbody></table></div></div>
        <div className="hub-panel pad"><h3>Dedicação total por membro</h3><p className="hub-muted hub-small">Soma das alocações ativas. Acima de 100% significa sobrecarga.</p>
          {porMembro.map((p) => <div className="hub-bar-row" key={p.m}><span>{p.m}</span><div><i style={{ width: `${Math.min(100, p.t)}%`, background: p.t > 100 ? '#ef4444' : undefined }} /></div><b style={{ color: p.t > 100 ? '#ef4444' : undefined }}>{p.t}%</b></div>)}</div>
      </div>
      {ed && <Janela titulo={ed.id ? 'Editar alocação' : 'Nova alocação'} onFechar={() => setEd(null)} onSalvar={salvar} erro={ed.erro}>
        <Campo label="Membro *"><input value={ed.membro} onChange={(e) => setEd({ ...ed, membro: e.target.value })} /></Campo>
        <Campo label="Projeto *"><input list="al-p" value={ed.projeto} onChange={(e) => setEd({ ...ed, projeto: e.target.value })} /><datalist id="al-p">{projetos.map((p) => <option key={p} value={p} />)}</datalist></Campo>
        <Campo label="Papel"><input value={ed.papel} onChange={(e) => setEd({ ...ed, papel: e.target.value })} /></Campo>
        <Campo label="Dedicação (%) *"><input type="number" min="1" max="100" value={ed.pct} onChange={(e) => setEd({ ...ed, pct: e.target.value })} /></Campo>
        <Campo label="Desde"><input type="date" value={ed.inicio} onChange={(e) => setEd({ ...ed, inicio: e.target.value })} /></Campo></Janela>}
      {aviso}
    </div>
  );
}
