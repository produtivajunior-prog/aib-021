import { useState } from 'react';
import { STATUS, STATUS_ACAO, STATUS_PROPOSTA, fmtDate, fmtNum, pct, semMeta, useApp } from './store.jsx';

export function Badge({ map = STATUS, value, small }) {
  const m = map[value] || { label: value, color: '#7c88a8' };
  return (
    <span className={'badge' + (small ? ' sm' : '')} style={{ '--c': m.color }}>
      <i /> {m.label}
    </span>
  );
}
export const StatusBadge = (p) => <Badge map={STATUS} {...p} />;
export const AcaoBadge = (p) => <Badge map={STATUS_ACAO} {...p} />;
export const PropostaBadge = (p) => <Badge map={STATUS_PROPOSTA} {...p} />;

export function OrigemBadge({ origem }) {
  return origem === 'bottom-up'
    ? <span className="tag bu" title="Proposta originada pelo próprio núcleo">↑ Bottom-up</span>
    : <span className="tag td" title="Desdobramento de objetivo institucional">↓ Top-down</span>;
}

export function Progress({ value, color }) {
  return (
    <div className="bar"><div style={{ width: `${value}%`, background: color || 'var(--accent)' }} /></div>
  );
}

export const Card = ({ children, className = '', ...r }) => <div className={'card ' + className} {...r}>{children}</div>;
export const Section = ({ title, action, children, sub }) => (
  <section className="sec">
    <div className="sec-h"><div><h3>{title}</h3>{sub && <p className="muted">{sub}</p>}</div>{action}</div>
    {children}
  </section>
);
export const Empty = ({ children }) => <div className="empty">{children}</div>;
export const Btn = ({ children, variant = '', ...r }) => <button className={'btn ' + variant} {...r}>{children}</button>;

export function Filter({ label, value, onChange, options }) {
  return (
    <label className="filter">
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Todos</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
}

export function Restrito({ children }) {
  return <div className="locked"><span>🔒</span> {children || 'Conteúdo restrito ao núcleo e à diretoria autorizada'}</div>;
}

// ------- Indicador -------
export function Indicador({ ind, canUpdate, canEditMeta }) {
  const { A, nucleoNome } = useApp();
  const [open, setOpen] = useState(false);
  const p = pct(ind);
  const q = ind.tipo === 'qualitativo';
  const sm = semMeta(ind);
  const color = ind.status === 'em_risco' ? STATUS.em_risco.color : ind.status === 'concluido' ? STATUS.concluido.color : undefined;
  return (
    <div className="ind">
      <div className="ind-top">
        <div className="ind-name">
          {ind.nome}
          {ind.espelho && <span className="tag" title="Dado lido do cadastro da Gestão de Pessoas — não duplicado">espelho</span>}
        </div>
        <StatusBadge value={ind.status} small />
      </div>
      {ind.desc && <p className="muted small">{ind.desc}</p>}
      {q ? (
        <div className="qual"><div><span className="muted">Meta</span><b>{ind.meta}</b></div><div><span className="muted">Situação atual</span><b>{ind.atual}</b></div></div>
      ) : (
        <>
          <div className="nums">
            <div><span className="muted">Resultado atual</span><b>{fmtNum(ind.atual)} <em>{ind.unidade}</em></b></div>
            <div><span className="muted">Meta</span>{sm ? <b className="pend">a definir</b> : <b>{fmtNum(ind.meta)} <em>{ind.unidade}</em></b>}</div>
            <div className="pc"><b>{sm ? '—' : `${p}%`}</b></div>
          </div>
          <Progress value={sm ? 0 : p} color={color} />
          {sm && <p className="pend-note">Meta a ser definida no Planejamento Estratégico</p>}
        </>
      )}
      <div className="ind-meta muted small">
        {ind.nucleoId && <span>{nucleoNome(ind.nucleoId)}</span>}
        <span>Resp.: {ind.responsavel}</span><span>Prazo: {fmtDate(ind.prazo)}</span><span>Atualização: {ind.freq}</span>
      </div>
      <div className="ind-actions">
        {canUpdate && <Btn variant="mini" onClick={() => A.atualizarIndicador(ind)}>Atualizar resultado</Btn>}
        {canEditMeta && <Btn variant={sm ? 'mini primary' : 'mini ghost'} onClick={() => A.editarMeta(ind)}>{sm ? 'Definir meta' : 'Editar meta'}</Btn>}
        <Btn variant="mini ghost" onClick={() => setOpen(!open)}>Histórico ({ind.historico?.length || 0})</Btn>
      </div>
      {open && (
        <ul className="hist">
          {(ind.historico || []).length === 0 && <li className="muted">Sem atualizações registradas.</li>}
          {[...(ind.historico || [])].reverse().map((h, k) => (
            <li key={k}><span className="muted">{fmtDate(h.data)}</span><b>{fmtNum(h.valor)}{!q && ` ${ind.unidade}`}</b>{h.obs && <span className="muted">— {h.obs}</span>}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

// ------- Modal de formulário genérico -------
export function FormModal({ cfg, onClose }) {
  const [v, setV] = useState(() => {
    const o = { ...(cfg.initial || {}) };
    cfg.fields.forEach((f) => { if (f.type === 'lines' && Array.isArray(o[f.key])) o[f.key] = o[f.key].join('\n'); });
    return o;
  });
  const [err, setErr] = useState('');
  const set = (k, val) => setV((o) => ({ ...o, [k]: val }));
  const submit = (e) => {
    e.preventDefault();
    for (const f of cfg.fields) {
      if (f.showIf && !f.showIf(v)) continue;
      if (f.required && (v[f.key] === undefined || v[f.key] === '' || v[f.key] === null)) { setErr(`Preencha o campo "${f.label}".`); return; }
    }
    const out = { ...v };
    cfg.fields.forEach((f) => { if (f.type === 'lines') out[f.key] = String(v[f.key] || '').split('\n').map((x) => x.trim()).filter(Boolean); });
    cfg.onSubmit(out);
  };
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form className="modal" onSubmit={submit}>
        <div className="modal-h"><h3>{cfg.title}</h3><button type="button" className="x" onClick={onClose} aria-label="Fechar">×</button></div>
        <div className="grid2">
          {cfg.fields.filter((f) => !f.showIf || f.showIf(v)).map((f) => (
            <label key={f.key} className={'fld' + (f.half ? ' half' : '')}>
              <span>{f.label}{f.required && ' *'}</span>
              {f.type === 'textarea' || f.type === 'lines' ? (
                <textarea rows={f.type === 'lines' ? 3 : 2} value={v[f.key] ?? ''} onChange={(e) => set(f.key, e.target.value)} />
              ) : f.type === 'select' ? (
                <select value={v[f.key] ?? ''} disabled={f.disabled} onChange={(e) => set(f.key, e.target.value)}>
                  <option value="">Selecione…</option>
                  {f.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              ) : f.type === 'multi' ? (
                <div className="chips">
                  {f.options.map((o) => {
                    const on = (v[f.key] || []).includes(o.value);
                    return <button type="button" key={o.value} className={'chip' + (on ? ' on' : '')} onClick={() => set(f.key, on ? v[f.key].filter((x) => x !== o.value) : [...(v[f.key] || []), o.value])}>{o.label}</button>;
                  })}
                </div>
              ) : (
                <input type={f.type} step="any" placeholder={f.placeholder} value={v[f.key] ?? ''} onChange={(e) => set(f.key, e.target.value)} />
              )}
            </label>
          ))}
        </div>
        {err && <div className="err">{err}</div>}
        <div className="modal-f"><Btn type="button" variant="ghost" onClick={onClose}>Cancelar</Btn><Btn type="submit" variant="primary">{cfg.submitLabel || 'Salvar'}</Btn></div>
      </form>
    </div>
  );
}

// ------- Sinal (semáforo) e barra empilhada de indicadores -------
import { NIVEL } from './store.jsx';
export function Sinal({ level }) {
  const m = NIVEL[level];
  return <span className="sinal" style={{ '--c': m.color }}><i />{m.label}</span>;
}
export function StackBar({ counts, total }) {
  const seg = [['concluido', 'Meta atingida'], ['em_andamento', 'Em andamento'], ['em_risco', 'Em risco'], ['nao_iniciado', 'Não iniciado']];
  return (
    <>
      <div className="stack-bar" title="Situação dos indicadores do núcleo">
        {seg.map(([k]) => counts[k] > 0 && <span key={k} style={{ width: `${(counts[k] / total) * 100}%`, background: STATUS[k].color }} />)}
      </div>
      <div className="stack-leg">{seg.map(([k, l]) => counts[k] > 0 && <span key={k}><i style={{ background: STATUS[k].color }} />{counts[k]} {l.toLowerCase()}</span>)}</div>
    </>
  );
}
