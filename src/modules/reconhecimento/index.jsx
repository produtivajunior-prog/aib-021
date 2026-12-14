import './reconhecimento.css';
import { Fragment, useMemo, useState } from 'react';
import { Icon } from '../../hub/icons.jsx';
import { COR_NIVEL, LABEL, PROJETOS, STATUS, addDays, agora, brl, diff, faltando, fmtData, fmtDataHora, hojeISO, prazoDe, seed, situacaoPrazo, uid } from './data.js';

const KEY = 'hubvp.reconhecimento.v2';
const Badge = ({ c, children }) => <span className="hub-badge" style={{ '--c': c }}><i />{children}</span>;
const AUTOR = 'Diretoria da VP (demo)';
const VAZIO = { consultor: '', projeto: '', tipo: '', data: hojeISO(), bonificacao: '', valor: '', prazoDias: 45, solicitou: '', dataSolicitacao: '', status: 'aguardando_solicitacao', responsavel: AUTOR, obs: '' };

function Form({ reg, tipos, consultores, onSalvar, onFechar }) {
  const [v, setV] = useState(reg ? { ...reg } : VAZIO); const [nota, setNota] = useState(''); const [err, setErr] = useState('');
  const set = (k, x) => setV((o) => {
    const n = { ...o, [k]: x };
    if (k === 'bonificacao') n.status = x === 'Não' ? 'sem_bonificacao' : o.status === 'sem_bonificacao' ? 'aguardando_solicitacao' : o.status;
    if (k === 'solicitou' && x === 'Sim' && o.status === 'aguardando_solicitacao') n.status = 'solicitada';
    return n;
  });
  const salvar = () => {
    const falta = ['consultor', 'projeto', 'tipo', 'data', 'bonificacao', 'responsavel'].filter((k) => !String(v[k]).trim()).map((k) => LABEL[k]);
    if (falta.length) return setErr(`Preencha: ${falta.join(', ')}.`);
    const r = onSalvar(v, nota); if (r?.erro) setErr(r.erro);
  };
  const F = ({ k, children, full }) => <label className={'hub-field' + (full ? ' full' : '')}><span>{LABEL[k]}</span>{children}</label>;
  const sim = v.bonificacao === 'Sim';
  return (
    <div className="hub-overlay" onMouseDown={(e) => e.target === e.currentTarget && onFechar()}>
      <div className="hub-modal">
        <div className="hub-modal-h"><h3>{reg ? `Atualizar · ${reg.consultor}` : 'Novo reconhecimento'}</h3><button onClick={onFechar} aria-label="Fechar">×</button></div>
        <div className="hub-modal-b">
          {reg && <p className="hub-muted hub-small full" style={{ margin: 0 }}>A atualização cria uma nova linha no histórico: o que existia antes continua guardado, com data e responsável.</p>}
          <F k="consultor"><input list="rc-cons" value={v.consultor} onChange={(e) => set('consultor', e.target.value)} /></F><datalist id="rc-cons">{consultores.map((c) => <option key={c} value={c} />)}</datalist>
          <F k="projeto"><select value={v.projeto} onChange={(e) => set('projeto', e.target.value)}><option value="">Selecione…</option>{PROJETOS.map((p) => <option key={p}>{p}</option>)}</select></F>
          <F k="tipo"><select value={v.tipo} onChange={(e) => set('tipo', e.target.value)}><option value="">Selecione…</option>{tipos.map((t) => <option key={t}>{t}</option>)}</select></F>
          <F k="data"><input type="date" value={v.data} onChange={(e) => set('data', e.target.value)} /></F>
          <F k="bonificacao"><select value={v.bonificacao} onChange={(e) => set('bonificacao', e.target.value)}><option value="">Selecione…</option><option>Sim</option><option>Não</option></select></F>
          {sim && <F k="valor"><input type="number" min="0" step="0.01" value={v.valor} onChange={(e) => set('valor', e.target.value)} placeholder="R$ 0,00" /></F>}
          {sim && <F k="prazoDias"><input type="number" min="1" value={v.prazoDias} onChange={(e) => set('prazoDias', e.target.value)} /></F>}
          {sim && <F k="solicitou"><select value={v.solicitou} onChange={(e) => set('solicitou', e.target.value)}><option value="">Ainda não sei</option><option>Sim</option><option>Não</option></select></F>}
          {sim && v.solicitou === 'Sim' && <F k="dataSolicitacao"><input type="date" value={v.dataSolicitacao} onChange={(e) => set('dataSolicitacao', e.target.value)} /></F>}
          <F k="status"><select value={v.status} onChange={(e) => set('status', e.target.value)}>{Object.entries(STATUS).map(([k, s]) => <option key={k} value={k}>{s.label}</option>)}</select></F>
          <F k="responsavel"><input value={v.responsavel} onChange={(e) => set('responsavel', e.target.value)} /></F>
          <F k="obs" full><textarea rows={2} value={v.obs} onChange={(e) => set('obs', e.target.value)} /></F>
          {reg && <label className="hub-field full"><span>Observação desta atualização (o que mudou e por quê)</span><textarea rows={2} value={nota} onChange={(e) => setNota(e.target.value)} /></label>}
          {err && <div className="hub-err">{err}</div>}
        </div>
        <div className="hub-modal-f"><button className="hub-btn ghost" onClick={onFechar}>Cancelar</button><button className="hub-btn primary" onClick={salvar}>{reg ? 'Registrar atualização' : 'Salvar'}</button></div>
      </div>
    </div>
  );
}

function Detalhe({ r, hoje, voltar, editar }) {
  const sp = situacaoPrazo(r, hoje); const p = prazoDe(r); const fl = faltando(r);
  const linhas = [['Projeto', r.projeto], ['Tipo de reconhecimento', r.tipo], ['Data do reconhecimento', fmtData(r.data)], ['Bonificação', r.bonificacao === 'Sim' ? brl(r.valor) : 'Sem bonificação'],
    ...(r.bonificacao === 'Sim' ? [['Solicitou o recebimento?', r.solicitou === 'Sim' ? `Sim, em ${fmtData(r.dataSolicitacao)}` : r.solicitou || '—'], ['Prazo para solicitar', p ? `${fmtData(p)} (${r.prazoDias} dias após o reconhecimento)` : '—']] : []), ['Responsável', r.responsavel + (r.ativo === false ? ' (gestão anterior)' : '')]];
  return (
    <>
      <button className="hub-btn ghost sm" onClick={voltar}>← Voltar</button>
      <div className="hub-panel pad" style={{ margin: '12px 0', display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
        <div><div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><Badge c={STATUS[r.status].color}>{STATUS[r.status].label}</Badge>{sp && <Badge c={COR_NIVEL[sp.nivel]}>{sp.txt}</Badge>}</div><h2 style={{ margin: '10px 0 2px' }}>{r.consultor}</h2><span className="hub-muted">{r.tipo} · {r.projeto}</span></div>
        <div><button className="hub-btn primary" onClick={editar}>Atualizar registro</button></div>
      </div>
      {fl.length > 0 && <div className="hub-note warn"><b>Informação pendente de atualização:</b> {fl.join(', ')}.</div>}
      {r.ativo === false && <div className="hub-note warn">Quem registrou ({r.responsavel}) já não está na gestão atual. O histórico continua preservado.</div>}
      <div className="hub-two">
        <div className="hub-panel pad"><h3>Informações</h3><dl style={{ display: 'grid', gridTemplateColumns: '190px 1fr', gap: '8px 12px', margin: 0 }}>{linhas.map(([k, x]) => <Fragment key={k}><dt className="hub-muted">{k}</dt><dd style={{ margin: 0 }}>{x}</dd></Fragment>)}</dl>{r.obs && <><h3 style={{ marginTop: 16 }}>Observações</h3><p>{r.obs}</p></>}</div>
        <div className="hub-panel pad"><h3>Histórico (nada é apagado)</h3><p className="hub-muted hub-small">Registrado por {r.criadoPor} em {fmtDataHora(r.criadoEm)} · última atualização em {fmtDataHora(r.atualizadoEm)}</p>
          <ol className="rc-tl">{[...r.historico].reverse().map((h, i) => (
            <li key={h.id}><i className={i === 0 ? 'now' : ''} /><div><b>{h.tipo === 'criacao' ? 'Registro criado' : 'Atualização'}</b> <span className="hub-muted hub-small">{fmtDataHora(h.quando)} · {h.autor}</span></div>
              {h.nota && <p className="hub-small" style={{ margin: '2px 0' }}>{h.nota}</p>}{h.mudancas?.length > 0 && <ul className="rc-chg">{h.mudancas.map((m, j) => <li key={j}>{m.campo}: <s>{m.de}</s> <b>→ {m.para}</b></li>)}</ul>}</li>))}</ol></div>
      </div>
    </>
  );
}

export default function Reconhecimento() {
  const [s, setS] = useState(() => { try { const x = localStorage.getItem(KEY); if (x) return JSON.parse(x); } catch {} return seed(); });
  const salvarEstado = (fn) => setS((p) => { const n = fn(p); try { localStorage.setItem(KEY, JSON.stringify(n)); } catch {} return n; });
  const [aba, setAba] = useState('visao'); const [sel, setSel] = useState(null); const [form, setForm] = useState(null); const [toast, setToast] = useState(null);
  const [fp, setFp] = useState(''); const [fs, setFs] = useState(''); const [fc, setFc] = useState('');
  const hoje = useMemo(hojeISO, []); const regs = s.registros;
  const consultores = [...new Set(regs.map((r) => r.consultor))].sort();
  const aviso = (m) => { setToast(m); setTimeout(() => setToast(null), 3000); };

  function salvar(v, nota) {
    if (form.reg) {
      const ant = form.reg; const novo = { ...ant, ...v, valor: v.bonificacao === 'Sim' ? v.valor : '', prazoDias: v.bonificacao === 'Sim' ? v.prazoDias : '', solicitou: v.bonificacao === 'Sim' ? v.solicitou : '', dataSolicitacao: v.solicitou === 'Sim' ? v.dataSolicitacao : '', ativo: true };
      const mud = diff(ant, novo); if (!mud.length && !nota.trim()) return { erro: 'Nada foi alterado. Mude algum campo ou escreva uma observação.' };
      const q = agora(); novo.atualizadoEm = q; novo.historico = [...ant.historico, { id: uid(), quando: q, autor: AUTOR, tipo: 'atualizacao', nota: nota.trim(), mudancas: mud }];
      salvarEstado((p) => ({ ...p, registros: p.registros.map((r) => (r.id === ant.id ? novo : r)) })); aviso('Atualização registrada no histórico');
    } else {
      const dup = regs.find((r) => r.consultor.trim().toLowerCase() === v.consultor.trim().toLowerCase() && r.projeto === v.projeto && r.tipo === v.tipo);
      if (dup && !form.ignorar) return { erro: `Já existe um reconhecimento igual (${dup.consultor} · ${dup.projeto}). Atualize o existente para preservar o histórico, ou clique em Salvar de novo para criar mesmo assim.`, _dup: true };
      const q = agora(); const id = uid();
      const novo = { ...v, id, ativo: true, valor: v.bonificacao === 'Sim' ? v.valor : '', prazoDias: v.bonificacao === 'Sim' ? v.prazoDias : '', criadoPor: AUTOR, criadoEm: q, atualizadoEm: q, historico: [{ id: id + 'h0', quando: q, autor: AUTOR, tipo: 'criacao', nota: 'Reconhecimento registrado', mudancas: [] }] };
      salvarEstado((p) => ({ ...p, registros: [novo, ...p.registros] })); aviso('Reconhecimento registrado'); setSel(novo.id);
    }
    setForm(null);
  }
  const bloqueio = (r) => { if (r?.erro && r._dup) setForm((f) => ({ ...f, ignorar: true })); return r; };

  const pend = regs.filter((r) => r.status === 'aguardando_solicitacao');
  const venc = pend.filter((r) => situacaoPrazo(r, hoje)?.nivel === 'venc'); const prox = pend.filter((r) => situacaoPrazo(r, hoje)?.nivel === 'prox');
  const lista = regs.filter((r) => (!fp || r.projeto === fp) && (!fs || r.status === fs) && (!fc || r.consultor === fc)).sort((a, b) => b.data.localeCompare(a.data));
  const porConsultor = consultores.map((nome) => ({ nome, l: regs.filter((r) => r.consultor === nome) })).sort((a, b) => b.l.length - a.l.length);
  const reg = sel && regs.find((r) => r.id === sel);

  const Linha = ({ r }) => { const sp = situacaoPrazo(r, hoje); return (
    <tr className="click" onClick={() => setSel(r.id)}><td><b>{r.consultor}</b>{faltando(r).length > 0 && <div style={{ color: '#b45309', fontSize: 12 }}>Informação pendente</div>}</td><td>{r.projeto}</td><td>{r.tipo}</td><td>{fmtData(r.data)}</td>
      <td className="r">{r.bonificacao === 'Sim' ? brl(r.valor) : <span className="hub-muted">sem bonificação</span>}</td>
      <td>{r.bonificacao !== 'Sim' ? '—' : r.solicitou === 'Sim' ? `Sim, em ${fmtData(r.dataSolicitacao)}` : 'Não'}</td>
      <td>{prazoDe(r) ? <><b>{fmtData(prazoDe(r))}</b>{sp && <div><Badge c={COR_NIVEL[sp.nivel]}>{sp.txt}</Badge></div>}</> : '—'}</td><td><Badge c={STATUS[r.status].color}>{STATUS[r.status].label}</Badge></td></tr>); };
  const Tabela = ({ l }) => l.length ? <div className="hub-tbl-wrap"><table className="hub-tbl"><thead><tr><th>Consultor</th><th>Projeto</th><th>Tipo</th><th>Data</th><th className="r">Bonificação</th><th>Solicitou?</th><th>Prazo para solicitar</th><th>Situação</th></tr></thead><tbody>{l.map((r) => <Linha key={r.id} r={r} />)}</tbody></table></div> : <div className="hub-empty">Nenhum registro encontrado.</div>;

  return (
    <div className="rc-root">
      <div className="hub-pg-h"><div><h1>Reconhecimento e Bonificações</h1><p className="hub-muted" style={{ margin: '4px 0 0' }}>Quem foi reconhecido, quem solicitou a bonificação e quais prazos estão próximos do vencimento.</p></div>
        <button className="hub-btn primary" onClick={() => { setSel(null); setForm({}); }}><Icon name="plus" />Novo reconhecimento</button></div>
      <div className="hub-note" style={{ marginTop: 14 }}><b>Prévia da migração:</b> mostra como o módulo ficará dentro do Hub, com dados fictícios. Os dados ficam salvos apenas neste navegador.</div>
      {reg ? <Detalhe r={reg} hoje={hoje} voltar={() => setSel(null)} editar={() => setForm({ reg })} /> : (
        <>
          <div className="hub-tabs">{[['visao', 'Visão geral'], ['lista', 'Reconhecimentos'], ['consultores', 'Por consultor']].map(([k, n]) => <button key={k} className={aba === k ? 'on' : ''} onClick={() => setAba(k)}>{n}</button>)}</div>
          {aba === 'visao' && (
            <>
              <div className="hub-kpis">
                <div className="hub-kpi" style={{ '--t': '#2a8fbd' }}><span>Reconhecimentos</span><b>{regs.length}</b><em>{consultores.length} consultores</em></div>
                <div className="hub-kpi" style={{ '--t': '#10b981' }}><span>Com bonificação</span><b>{regs.filter((r) => r.bonificacao === 'Sim').length}</b><em>{regs.filter((r) => r.status === 'solicitada' || r.status === 'paga').length} solicitada(s) ou paga(s)</em></div>
                <div className="hub-kpi" style={{ '--t': '#f59e0b' }}><span>Aguardando solicitação</span><b>{pend.length}</b><em>{prox.length} perto de vencer</em></div>
                <div className="hub-kpi" style={{ '--t': venc.length ? '#ef4444' : '#10b981' }}><span>Prazos vencidos</span><b>{venc.length}</b><em>{venc.length ? 'sem solicitação no prazo' : 'nenhum'}</em></div>
              </div>
              <div className="hub-panel"><div style={{ padding: '16px 20px 0' }}><h3>Bonificações aguardando solicitação, por prazo</h3></div>
                <Tabela l={[...pend].sort((a, b) => (prazoDe(a) || '9').localeCompare(prazoDe(b) || '9'))} /></div>
            </>)}
          {aba === 'lista' && (
            <>
              <div className="hub-filters">
                <label><span>Projeto</span><select value={fp} onChange={(e) => setFp(e.target.value)}><option value="">Todos</option>{PROJETOS.map((p) => <option key={p}>{p}</option>)}</select></label>
                <label><span>Consultor</span><select value={fc} onChange={(e) => setFc(e.target.value)}><option value="">Todos</option>{consultores.map((p) => <option key={p}>{p}</option>)}</select></label>
                <label><span>Situação</span><select value={fs} onChange={(e) => setFs(e.target.value)}><option value="">Todas</option>{Object.entries(STATUS).map(([k, x]) => <option key={k} value={k}>{x.label}</option>)}</select></label>
              </div>
              <div className="hub-panel"><Tabela l={lista} /></div>
            </>)}
          {aba === 'consultores' && (
            <div className="hub-panel"><div className="hub-tbl-wrap"><table className="hub-tbl"><thead><tr><th>Consultor</th><th className="r">Reconhecimentos</th><th className="r">Com bonificação</th><th className="r">Solicitaram</th><th className="r">Pagas</th><th className="r">Ainda não solicitaram</th><th></th></tr></thead>
              <tbody>{porConsultor.map(({ nome, l }) => <tr key={nome}><td><b>{nome}</b></td><td className="r">{l.length}</td><td className="r">{l.filter((r) => r.bonificacao === 'Sim').length}</td><td className="r">{l.filter((r) => r.status === 'solicitada' || r.status === 'paga').length}</td><td className="r">{l.filter((r) => r.status === 'paga').length}</td><td className="r">{l.filter((r) => r.status === 'aguardando_solicitacao').length || 0}</td><td><button className="hub-btn sm ghost" onClick={() => { setFc(nome); setAba('lista'); }}>Ver histórico</button></td></tr>)}</tbody></table></div></div>)}
        </>)}
      {form && <Form key={form.reg?.id || 'novo'} reg={form.reg} tipos={s.tipos} consultores={consultores} onSalvar={(v, n) => bloqueio(salvar(v, n))} onFechar={() => setForm(null)} />}
      {toast && <div className="hub-toast">{toast}</div>}
    </div>
  );
}
