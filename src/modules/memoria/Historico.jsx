import { Fragment, useMemo, useState } from 'react';
import { NUCLEOS, PROJETOS, STATUS, CAMPOS } from './constants.js';
import { atrasado, brl, fmtData, fmtDataHora, gestaoDe, nomeNucleo, nomeProjeto, prazoRef, tipoDef, valorPrincipal, valorTexto, sentidoDe, LABEL } from './logic.js';
import { useMi } from './store.jsx';
import { Btn, Card, Empty, Filtro, OrigemBadge, Pill, Sec, StatusBadge } from './ui.jsx';

const tipoNome = (s, id) => { for (const c of s.categorias) { const t = c.tipos.find((x) => x.id === id); if (t) return t.nome; } return id; };

function Lista() {
  const { s, regs, hoje, isVP, abrirRegistro, projetosVisiveis, nucleosVisiveis } = useMi();
  const [q, setQ] = useState(''); const [f, setF] = useState({ cat: '', nuc: '', proj: '', resp: '', st: '', mov: '', de: '', ate: '' });
  const set = (k) => (v) => setF((o) => ({ ...o, [k]: v }));
  const resps = [...new Set(regs.map((r) => r.responsavel).filter(Boolean))];
  const lista = useMemo(() => regs.filter((r) => {
    const t = (r.titulo + ' ' + r.descricao + ' ' + (r.campos.referencia || '') + ' ' + (r.responsavel || '')).toLowerCase();
    return (!q || t.includes(q.toLowerCase())) && (!f.cat || r.categoriaId === f.cat) && (!f.nuc || r.nucleoId === f.nuc) && (!f.proj || r.projetoId === f.proj)
      && (!f.resp || r.responsavel === f.resp) && (!f.st || (f.st === 'atrasado' ? atrasado(r, hoje) : r.status === f.st)) && (!f.mov || sentidoDe(r) === f.mov)
      && (!f.de || r.data >= f.de) && (!f.ate || r.data <= f.ate);
  }).sort((a, b) => b.data.localeCompare(a.data)), [regs, q, f, hoje]);
  return (
    <>
      <Card className="busca">
        <input className="mi-search" placeholder="Buscar por título, descrição, referência (ex.: PPJ 033) ou responsável…" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="mi-filters tight">
          <label className="mi-filter"><span>De</span><input type="date" value={f.de} onChange={(e) => set('de')(e.target.value)} /></label>
          <label className="mi-filter"><span>Até</span><input type="date" value={f.ate} onChange={(e) => set('ate')(e.target.value)} /></label>
          <Filtro label="Categoria" value={f.cat} onChange={set('cat')} options={s.categorias.map((c) => ({ value: c.id, label: c.nome }))} />
          {isVP && <Filtro label="Núcleo" value={f.nuc} onChange={set('nuc')} options={NUCLEOS.map((n) => ({ value: n.id, label: n.nome }))} />}
          <Filtro label="Projeto" value={f.proj} onChange={set('proj')} options={projetosVisiveis.map((p) => ({ value: p.id, label: p.nome }))} />
          <Filtro label="Responsável" value={f.resp} onChange={set('resp')} options={resps.map((x) => ({ value: x, label: x }))} />
          <Filtro label="Status" value={f.st} onChange={set('st')} options={[...Object.entries(STATUS).map(([k, v]) => ({ value: k, label: v.label })), { value: 'atrasado', label: 'Atrasado' }]} />
          <Filtro label="Movimentação" value={f.mov} onChange={set('mov')} options={[{ value: 'receber', label: 'Recebimentos' }, { value: 'pagar', label: 'Pagamentos' }]} />
        </div>
      </Card>
      <p className="muted small res">{lista.length} registro(s) encontrado(s)</p>
      <Card className="tbl-wrap">
        {lista.length === 0 ? <Empty>Nenhum registro com esses filtros.</Empty> : (
          <table className="mi-tbl">
            <thead><tr><th>Data</th><th>Acontecimento</th><th>Tipo</th><th>Núcleo / Projeto</th><th className="r">Valor</th><th>Status</th><th>Última atualização</th></tr></thead>
            <tbody>{lista.map((r) => (
              <tr key={r.id} onClick={() => abrirRegistro(r.id)}>
                <td>{fmtData(r.data)}</td>
                <td><b>{r.titulo}</b>{r.acompanhar && <span className="star" title="Em acompanhamento pela VP"> ★</span>}<div className="muted small">{r.responsavel || <i>sem responsável</i>}</div></td>
                <td className="small">{tipoNome(s, r.tipo)}</td>
                <td className="small">{[r.nucleoId && nomeNucleo(r.nucleoId), r.projetoId && nomeProjeto(r.projetoId)].filter(Boolean).join(' · ') || '—'}</td>
                <td className="r">{valorPrincipal(r) !== null ? brl(valorPrincipal(r)) : '—'}</td>
                <td><StatusBadge r={r} hoje={hoje} small /></td>
                <td className="small muted">{fmtData(r.atualizadoEm)}{r.historico.length > 1 && <span> · {r.historico.length - 1} atualização(ões)</span>}</td>
              </tr>))}</tbody>
          </table>)}
      </Card>
    </>
  );
}

function Detalhe({ id }) {
  const { s, regs, hoje, setNav, setModal, alternarAcompanhar, isVP, abrirRegistro } = useMi();
  const r = regs.find((x) => x.id === id) || s.registros.find((x) => x.id === id);
  if (!r) return <Empty>Registro não encontrado.</Empty>;
  const def = tipoDef(r.tipo); const late = atrasado(r, hoje);
  const campos = [...new Set([...(def.ini || []), ...(def.fim || []), ...Object.keys(r.campos)])].filter((k) => CAMPOS[k]);
  const comparavel = r.campos.valorPrevisto !== undefined && r.campos.valorEfetivo !== undefined;
  const dif = comparavel ? Number(r.campos.valorEfetivo) - Number(r.campos.valorPrevisto) : null;
  const atraso = r.campos.previsaoData && r.campos.dataEfetiva ? Math.round((new Date(r.campos.dataEfetiva) - new Date(r.campos.previsaoData)) / 86400000) : null;
  return (
    <>
      <button className="back" onClick={() => setNav({ registroId: null })}>← Voltar ao histórico</button>
      <Card className="det-head">
        <div>
          <div className="row gap"><StatusBadge r={r} hoje={hoje} /><Pill color="#2a8fbd">{tipoNome(s, r.tipo)}</Pill><Pill color="#6b7686">{gestaoDe(r)}</Pill><OrigemBadge r={r} />{r.acompanhar && <Pill color="#f59e0b">★ Em acompanhamento da VP</Pill>}</div>
          <h2>{r.titulo}</h2>
          <p className="muted small">Acontecimento de {fmtData(r.data)} · {[r.nucleoId && nomeNucleo(r.nucleoId), r.projetoId && nomeProjeto(r.projetoId)].filter(Boolean).join(' · ') || 'Institucional'}</p>
        </div>
        <div className="row gap wrap">
          <Btn variant="primary" onClick={() => setModal({ kind: 'form', registroId: r.id })}>Atualizar registro</Btn>
          {isVP && <Btn variant="ghost" onClick={() => alternarAcompanhar(r.id)}>{r.acompanhar ? '★ Deixar de acompanhar' : '☆ Acompanhar'}</Btn>}
        </div>
      </Card>
      {r.status === 'pendente_info' && <div className="mi-warn">Registro <b>pendente de informação</b>{r.faltando?.length ? <>: falta {r.faltando.join(', ')}.</> : '.'} Use “Atualizar registro” para completar sem perder o histórico.</div>}
      {late && <div className="mi-err">Atrasado: o prazo/previsão era {fmtData(prazoRef(r))} e o registro ainda não foi concluído.</div>}
      {r.responsavelAtivo === false && <div className="mi-warn">Quem registrou este acontecimento ({r.responsavel}) já não está na gestão atual. O histórico continua preservado para consulta.</div>}
      <div className="two">
        <Card className="pad">
          <h4>Informações</h4>
          <dl className="kv">
            <dt>Responsável</dt><dd>{r.responsavel || '—'}{r.responsavelAtivo === false && <span className="muted small"> (gestão anterior)</span>}</dd>
            {campos.map((k) => <Fragment key={k}><dt>{LABEL[k]}</dt><dd>{valorTexto(k, r.campos[k])}</dd></Fragment>)}
            {r.refExterna && <><dt>Referência do extrato</dt><dd>{r.refExterna}</dd></>}
          </dl>
          {comparavel && (
            <div className="pxe">
              <div><span className="muted small">Previsto</span><b>{brl(r.campos.valorPrevisto)}</b><span className="small">{fmtData(r.campos.previsaoData)}</span></div>
              <div className="arrow">→</div>
              <div><span className="muted small">Efetivo</span><b>{brl(r.campos.valorEfetivo)}</b><span className="small">{fmtData(r.campos.dataEfetiva)}</span></div>
              <div className="small muted">{dif === 0 ? 'Valor igual ao previsto' : `Diferença: ${brl(dif)}`}{atraso !== null && (atraso === 0 ? ' · no prazo' : atraso > 0 ? ` · ${atraso} dia(s) depois do previsto` : ` · ${-atraso} dia(s) antes do previsto`)}</div>
            </div>)}
          <h4 className="mt">Descrição / contexto</h4>
          <p className="desc">{r.descricao || <span className="muted">Sem descrição.</span>}</p>
          <h4 className="mt">Anexos</h4>
          {r.anexos?.length ? <ul className="anx">{r.anexos.map((a) => <li key={a.nome}>📎 {a.nome} <span className="muted small">(arquivo simulado na demonstração)</span></li>)}</ul> : <p className="muted small">Nenhum anexo.</p>}
        </Card>
        <Card className="pad">
          <h4>Linha do tempo (nada é apagado)</h4>
          <p className="muted small">Criado por {r.criadoPor} em {fmtDataHora(r.criadoEm)} · última atualização em {fmtDataHora(r.atualizadoEm)}</p>
          <ol className="tl">
            {[...r.historico].reverse().map((h, i, arr) => (
              <li key={h.id} className={h.tipo === 'criacao' ? 'ini' : ''}>
                <i className={i === 0 ? 'now' : ''} />
                <div className="tl-h"><b>{h.tipo === 'criacao' ? 'Registro criado' : 'Atualização'}</b>{i === 0 && <span className="mi-tag">Estado atual</span>}<span className="muted small">{fmtDataHora(h.quando)} · {h.autor}</span></div>
                {h.nota && <p className="small">{h.nota}</p>}
                {h.mudancas?.length > 0 && <ul className="chg">{h.mudancas.map((m, j) => <li key={j}><span>{m.campo}:</span> <s>{m.de}</s> <b>→ {m.para}</b></li>)}</ul>}
              </li>))}
          </ol>
        </Card>
      </div>
    </>
  );
}

export default function Historico() {
  const { nav } = useMi();
  return nav.registroId ? <Detalhe id={nav.registroId} /> : <><Sec title="Histórico e consulta" sub="Todos os registros da instituição, inclusive de gestões anteriores. Clique em uma linha para ver o detalhe." /><Lista /></>;
}
