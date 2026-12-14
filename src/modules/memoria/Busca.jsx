import { useMemo, useState } from 'react';
import { CATS, NUCLEOS, STATUS } from './constants.js';
import { textoBusca } from './logic.js';
import { useMi } from './store.jsx';
import { Card, Filtro, Sec } from './ui.jsx';
import { TabelaRegs } from './comuns.jsx';

export default function Busca() {
  const { regs, isVP, projetosVisiveis } = useMi();
  const [q, setQ] = useState(''); const [f, setF] = useState({ cat: '', nuc: '', proj: '', cons: '', resp: '', st: '', de: '', ate: '' });
  const set = (k) => (v) => setF((o) => ({ ...o, [k]: v }));
  const consultores = [...new Set(regs.map((r) => r.campos.consultor).filter(Boolean))].sort();
  const resps = [...new Set(regs.map((r) => r.responsavel).filter(Boolean))].sort();
  const lista = useMemo(() => regs.filter((r) => (!q || textoBusca(r).includes(q.toLowerCase())) && (!f.cat || r.cat === f.cat) && (!f.nuc || r.nucleoId === f.nuc) && (!f.proj || r.projetoId === f.proj)
    && (!f.cons || r.campos.consultor === f.cons) && (!f.resp || r.responsavel === f.resp) && (!f.st || r.status === f.st) && (!f.de || r.data >= f.de) && (!f.ate || r.data <= f.ate)).sort((a, b) => b.data.localeCompare(a.data)), [regs, q, f]);
  return (
    <>
      <div className="pg-h"><div><h2>Busca e consulta</h2><p className="muted">Encontre qualquer acontecimento, inclusive de gestões anteriores. Digite uma palavra (ex.: “RAF Aurora”, “Ana Beatriz”, “PPJ”) ou use os filtros.</p></div></div>
      <Card className="busca">
        <input className="mi-search" placeholder="Buscar por título, descrição, projeto, consultor, responsável…" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="mi-filters tight">
          <Filtro label="Categoria" value={f.cat} onChange={set('cat')} options={CATS.map((c) => ({ value: c.id, label: c.curto }))} />
          <label className="mi-filter"><span>De</span><input type="date" value={f.de} onChange={(e) => set('de')(e.target.value)} /></label>
          <label className="mi-filter"><span>Até</span><input type="date" value={f.ate} onChange={(e) => set('ate')(e.target.value)} /></label>
          <Filtro label="Projeto" value={f.proj} onChange={set('proj')} options={projetosVisiveis.map((p) => ({ value: p.id, label: p.nome }))} />
          {isVP && <Filtro label="Núcleo" value={f.nuc} onChange={set('nuc')} options={NUCLEOS.map((n) => ({ value: n.id, label: n.nome }))} />}
          <Filtro label="Consultor" value={f.cons} onChange={set('cons')} options={consultores.map((x) => ({ value: x, label: x }))} />
          <Filtro label="Responsável" value={f.resp} onChange={set('resp')} options={resps.map((x) => ({ value: x, label: x }))} />
          <Filtro label="Situação" value={f.st} onChange={set('st')} options={Object.entries(STATUS).map(([k, v]) => ({ value: k, label: v.label }))} />
        </div>
      </Card>
      <p className="muted small res">{lista.length} registro(s) encontrado(s)</p>
      <Card><TabelaRegs lista={lista} mostrarCat vazio="Nenhum registro com esses filtros." /></Card>
    </>
  );
}
