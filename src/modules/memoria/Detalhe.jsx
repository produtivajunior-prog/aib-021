import { Fragment, useState } from 'react';
import { CAMPOS, TIPOS } from './constants.js';
import { alertasDe, brl, contextoDe, faltandoDe, fmtData, fmtDataHora, gestaoDe, LABEL, prazoRec, situacaoPrazo, valorTexto, nomeNucleo, nomeProjeto } from './logic.js';
import { useMi } from './store.jsx';
import { Btn, Card, Empty, Pill, StatusBadge } from './ui.jsx';
import { nomeCat } from './comuns.jsx';

export default function Detalhe({ id }) {
  const { s, regs, hoje, abrirRegistro, setModal, alternarAcompanhar, adicionarNota, isVP } = useMi();
  const [nota, setNota] = useState('');
  const r = regs.find((x) => x.id === id);
  if (!r) return <Empty>Registro não encontrado ou sem permissão de acesso.</Empty>;
  const t = TIPOS[r.tipo]; const al = alertasDe(r, hoje); const fl = faltandoDe(r); const sp = situacaoPrazo(r, hoje);
  const visivel = (k) => !CAMPOS[k].se || CAMPOS[k].se(r.campos);
  const campos = t.campos.filter((k) => visivel(k) && r.campos[k] !== undefined && r.campos[k] !== '');
  const curtos = campos.filter((k) => !CAMPOS[k].full && CAMPOS[k].type !== 'textarea'); const longos = campos.filter((k) => CAMPOS[k].full || CAMPOS[k].type === 'textarea');
  return (
    <>
      <button className="back" onClick={() => abrirRegistro(null)}>← Voltar</button>
      <Card className="det-head">
        <div>
          <div className="row gap wrap"><StatusBadge r={r} hoje={hoje} /><Pill color="#2a8fbd">{t.nome}</Pill><Pill color="#6b7686">{nomeCat(r.cat)}</Pill><Pill color="#6b7686">{gestaoDe(r)}</Pill>{r.acompanhar && <Pill color="#f59e0b">★ Acompanhado pela VP</Pill>}</div>
          <h2>{r.titulo}</h2><p className="muted small">{contextoDe(r)} · {t.dataLabel || 'Data'}: {fmtData(r.data)}</p>
        </div>
        <div className="row gap wrap"><Btn variant="primary" onClick={() => setModal({ kind: 'form', registroId: r.id })}>Atualizar registro</Btn>{isVP && <Btn variant="ghost" onClick={() => alternarAcompanhar(r.id)}>{r.acompanhar ? '★ Deixar de acompanhar' : '☆ Acompanhar'}</Btn>}</div>
      </Card>
      {al.map((a, i) => <div key={i} className={a.nivel === 'red' ? 'mi-err' : 'mi-warn'}>{a.txt}</div>)}
      {fl.length > 0 && <div className="mi-warn"><b>Informação pendente de atualização:</b> {fl.join(', ')}. Use “Atualizar registro” para completar sem perder o histórico.</div>}
      {r.responsavelAtivo === false && <div className="mi-warn">O responsável por este registro ({r.responsavel}) já não está na gestão atual. O histórico continua preservado para consulta.</div>}
      <div className="two">
        <Card className="pad">
          <h4>Informações</h4>
          <dl className="kv">
            <dt>Responsável</dt><dd>{r.responsavel || '—'}{r.responsavelAtivo === false && <span className="muted small"> (gestão anterior)</span>}</dd>
            {r.projetoId && <><dt>Projeto</dt><dd>{nomeProjeto(r.projetoId)}</dd></>}{r.nucleoId && <><dt>Núcleo</dt><dd>{nomeNucleo(r.nucleoId)}</dd></>}
            {curtos.map((k) => <Fragment key={k}><dt>{LABEL[k]}</dt><dd>{valorTexto(k, r.campos[k])}</dd></Fragment>)}
            {prazoRec(r) && <><dt>Prazo para solicitar</dt><dd>{fmtData(prazoRec(r))} {sp && <Pill color={{ ok: '#10b981', prox: '#f59e0b', venc: '#ef4444', info: '#6b7686' }[sp.nivel]}>{sp.txt}</Pill>}</dd></>}
          </dl>
          {longos.map((k) => <div key={k} className="bloco"><h4>{LABEL[k]}</h4><p className="desc">{r.campos[k]}</p></div>)}
          {r.descricao && <div className="bloco"><h4>{t.descricao || 'Descrição'}</h4><p className="desc">{r.descricao}</p></div>}
          <div className="bloco"><h4>Documentos anexados</h4>{r.anexos?.length ? <ul className="anx">{r.anexos.map((a) => <li key={a.nome}>📎 {a.nome} <span className="muted small">(arquivo simulado na demonstração)</span></li>)}</ul> : <p className="muted small">Nenhum anexo.</p>}</div>
        </Card>
        <Card className="pad">
          <h4>Histórico de atualizações (nada é apagado)</h4>
          <p className="muted small">Registrado por {r.criadoPor} em {fmtDataHora(r.criadoEm)} · última atualização em {fmtDataHora(r.atualizadoEm)}</p>
          <ol className="tl">{[...r.historico].reverse().map((h, i) => (
            <li key={h.id}><i className={i === 0 ? 'now' : ''} />
              <div className="tl-h"><b>{h.tipo === 'criacao' ? 'Registro criado' : 'Atualização'}</b>{i === 0 && <span className="mi-tag">Estado atual</span>}<span className="muted small">{fmtDataHora(h.quando)} · {h.autor}</span></div>
              {h.nota && <p className="small">{h.nota}</p>}
              {h.mudancas?.length > 0 && <ul className="chg">{h.mudancas.map((m, j) => <li key={j}><span>{m.campo}:</span> <s>{m.de}</s> <b>→ {m.para}</b></li>)}</ul>}
            </li>))}</ol>
          <div className="nota-box"><textarea rows={2} placeholder="Adicionar uma observação ao histórico…" value={nota} onChange={(e) => setNota(e.target.value)} /><Btn variant="ghost" disabled={!nota.trim()} onClick={() => { adicionarNota(r.id, nota.trim()); setNota(''); }}>Adicionar observação</Btn></div>
        </Card>
      </div>
    </>
  );
}
