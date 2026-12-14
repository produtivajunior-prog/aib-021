import { useState } from 'react';
import { STATUS } from './constants.js';
import { fmtData, gestaoDe, nomeNucleo, nomeProjeto, textoBusca } from './logic.js';
import { useMi } from './store.jsx';
import { Btn, Card, Empty, Filtro, Kpi, Pill } from './ui.jsx';

export default function Decisoes() {
  const { regs, s, abrirRegistro, setModal, hoje } = useMi();
  const [q, setQ] = useState(''); const [cat, setCat] = useState(''); const [gest, setGest] = useState(''); const [st, setSt] = useState('');
  const todas = regs.filter((r) => r.tipo === 'decisao').sort((a, b) => b.data.localeCompare(a.data));
  const gestoes = [...new Set(todas.map(gestaoDe))];
  const lista = todas.filter((r) => (!q || textoBusca(r).includes(q.toLowerCase())) && (!cat || r.campos.categoriaDec === cat) && (!gest || gestaoDe(r) === gest) && (!st || r.status === st));
  const grupos = gestoes.filter((g) => lista.some((r) => gestaoDe(r) === g));
  const atual = `Gestão ${hoje.slice(0, 4)}`;
  return (
    <>
      <div className="pg-h"><div><h2>Decisões e acontecimentos institucionais</h2><p className="muted">A memória da gestão: o que foi decidido, por quê e quem estava envolvido. Pesquise por qualquer palavra.</p></div>
        <Btn variant="primary" onClick={() => setModal({ kind: 'form', cat: 'dec' })}>+ Novo registro</Btn></div>
      <div className="kpis">
        <Kpi label="Registradas" value={todas.length} hint={`${todas.filter((r) => gestaoDe(r) === atual).length} na gestão atual`} tone="#2a8fbd" />
        <Kpi label="De gestões anteriores" value={todas.filter((r) => gestaoDe(r) !== atual).length} hint="continuam consultáveis" tone="#6b7686" />
        <Kpi label="Em acompanhamento" value={todas.filter((r) => r.status === 'em_acompanhamento').length} hint="exigem verificação" tone="#7e3ff2" />
      </div>
      <Card className="busca"><input className="mi-search" placeholder="Buscar em decisões (ex.: bonificação, jantar, federação)…" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="mi-filters tight"><Filtro label="Categoria" value={cat} onChange={setCat} options={s.listas.decCategorias.map((c) => ({ value: c, label: c }))} /><Filtro label="Gestão" value={gest} onChange={setGest} options={gestoes.map((g) => ({ value: g, label: g }))} /><Filtro label="Situação" value={st} onChange={setSt} options={['vigente', 'em_acompanhamento', 'concluida', 'revogada'].map((k) => ({ value: k, label: STATUS[k].label }))} /></div></Card>
      {lista.length === 0 && <Empty>Nenhuma decisão encontrada.</Empty>}
      {grupos.map((g) => (
        <section key={g} className="mi-sec"><div className="mi-sec-h"><h3>{g}{g !== atual && <span className="muted small"> · gestão anterior</span>}</h3></div>
          <div className="dec-list">{lista.filter((r) => gestaoDe(r) === g).map((r) => (
            <Card key={r.id} className="dec-card" onClick={() => abrirRegistro(r.id)}>
              <div className="row gap wrap"><Pill color={STATUS[r.status].color}>{STATUS[r.status].label}</Pill>{r.campos.categoriaDec && <Pill color="#2a8fbd">{r.campos.categoriaDec}</Pill>}<span className="muted small">{fmtData(r.data)} · {r.responsavel?.replace(' (demo)', '')}{r.responsavelAtivo === false ? ' (já fora da gestão)' : ''}</span></div>
              <h4>{r.titulo}</h4>
              <p className="small">{r.campos.decisao}</p>
              {r.campos.motivo && <p className="small muted"><b>Por quê:</b> {r.campos.motivo}</p>}
            </Card>))}</div></section>))}
    </>
  );
}
