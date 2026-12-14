import { useState } from 'react';
import { NUCLEOS, PROJETOS } from './constants.js';
import { addDays, atrasado, brl, diasEntre, fmtData, fmtDataHora, nomeNucleo, nomeProjeto, prazoRef, semAtualizacao, sentidoDe, num } from './logic.js';
import { useMi } from './store.jsx';
import { Btn, Card, Empty, Filtro, Kpi, OrigemBadge, Sec, StatusBadge } from './ui.jsx';

export function LinhaReg({ r, extra }) {
  const { abrirRegistro, hoje } = useMi();
  return (
    <div className="linha" onClick={() => abrirRegistro(r.id)}>
      <div className="linha-main"><b>{r.titulo}</b><span className="muted small">{[r.nucleoId && nomeNucleo(r.nucleoId), r.projetoId && nomeProjeto(r.projetoId)].filter(Boolean).join(' · ') || 'Institucional'}</span></div>
      <div className="linha-side">{extra}<StatusBadge r={r} hoje={hoje} small /></div>
    </div>
  );
}

export default function VisaoGeral() {
  const { regs, s, hoje, isVP, nucleosVisiveis, projetosVisiveis, setModal, setTab, setNav, abrirRegistro } = useMi();
  const [per, setPer] = useState('90'); const [fn, setFn] = useState(''); const [fp, setFp] = useState(''); const [fc, setFc] = useState('');
  const base = regs.filter((r) => (!fn || r.nucleoId === fn) && (!fp || r.projetoId === fp) && (!fc || r.categoriaId === fc));
  const dentro = base.filter((r) => per === 'all' || r.data >= addDays(hoje, -Number(per)));
  const abertos = base.filter((r) => r.status !== 'concluido' && r.status !== 'cancelado');
  const aReceber = abertos.filter((r) => sentidoDe(r) === 'receber'); const aPagar = abertos.filter((r) => sentidoDe(r) === 'pagar');
  const soma = (l) => l.reduce((a, r) => a + (num(r.campos.valorPrevisto) || 0), 0);
  const atras = abertos.filter((r) => atrasado(r, hoje)); const parados = abertos.filter((r) => !atrasado(r, hoje) && semAtualizacao(r, hoje));
  const pend = base.filter((r) => r.status === 'pendente_info');
  const proximos = abertos.filter((r) => prazoRef(r) && prazoRef(r) >= hoje && prazoRef(r) <= addDays(hoje, 45)).sort((a, b) => prazoRef(a).localeCompare(prazoRef(b)));
  const pendInst = base.filter((r) => r.status === 'pendente_info' || (r.categoriaId === 'dec' && r.status !== 'concluido' && r.status !== 'cancelado'));
  const projAtual = base.filter((r) => r.categoriaId === 'proj').sort((a, b) => b.atualizadoEm.localeCompare(a.atualizadoEm)).slice(0, 5);
  const acompanhar = base.filter((r) => r.acompanhar && r.status !== 'cancelado').sort((a, b) => b.atualizadoEm.localeCompare(a.atualizadoEm));
  const feed = base.flatMap((r) => r.historico.map((h) => ({ ...h, r }))).sort((a, b) => b.quando.localeCompare(a.quando)).slice(0, 8);

  return (
    <>
      <div className="mi-filters">
        <Filtro label="Período" value={per} onChange={setPer} all="Tudo" options={[{ value: '30', label: 'Últimos 30 dias' }, { value: '90', label: 'Últimos 90 dias' }, { value: '365', label: 'Últimos 12 meses' }]} />
        {isVP && <Filtro label="Núcleo" value={fn} onChange={setFn} options={NUCLEOS.map((n) => ({ value: n.id, label: n.nome }))} />}
        <Filtro label="Projeto" value={fp} onChange={setFp} options={(isVP ? PROJETOS : projetosVisiveis).map((p) => ({ value: p.id, label: p.nome }))} />
        <Filtro label="Categoria" value={fc} onChange={setFc} options={s.categorias.map((c) => ({ value: c.id, label: c.nome }))} />
      </div>
      <div className="mi-sec-h top"><div><h3>Situação atual</h3></div><span className="muted small">Atualizado em {fmtData(hoje)} · dados demonstrativos</span></div>
      <div className="kpis">
        <Kpi label="Registros no período" value={dentro.length} hint={`${base.length} no total filtrado`} />
        <Kpi label="A receber (em aberto)" value={brl(soma(aReceber))} hint={`${aReceber.length} previsão(ões)`} tone="#10b981" />
        <Kpi label="A pagar (em aberto)" value={brl(soma(aPagar))} hint={`${aPagar.length} compromisso(s)`} tone="#ef4444" />
        <Kpi label="Alertas" value={atras.length + parados.length} hint={`${atras.length} atrasado(s) · ${parados.length} sem atualização`} tone={atras.length ? '#ef4444' : undefined} />
        <Kpi label="Pendentes de informação" value={pend.length} hint="registros a completar" tone="#b45309" />
      </div>

      <div className="two">
        <Sec title="Alertas" sub="Atrasados e sem atualização recente (mais de 21 dias)">
          <Card>
            {atras.length + parados.length === 0 && <Empty>Nenhum alerta no filtro atual.</Empty>}
            {atras.map((r) => <LinhaReg key={r.id} r={r} extra={<span className="late">{diasEntre(prazoRef(r), hoje)} dia(s) de atraso · {fmtData(prazoRef(r))}</span>} />)}
            {parados.map((r) => <LinhaReg key={r.id} r={r} extra={<span className="muted small">sem atualização há {diasEntre(r.atualizadoEm.slice(0, 10), hoje)} dias</span>} />)}
          </Card>
        </Sec>
        <Sec title="Próximos compromissos e previsões" sub="Próximos 45 dias">
          <Card>
            {proximos.length === 0 && <Empty>Nada previsto nos próximos 45 dias.</Empty>}
            {proximos.map((r) => <LinhaReg key={r.id} r={r} extra={<span className="small"><b>{fmtData(prazoRef(r))}</b> {r.campos.valorPrevisto ? `· ${brl(r.campos.valorPrevisto)}` : ''}</span>} />)}
          </Card>
        </Sec>
      </div>

      <div className="two">
        <Sec title="Recebimentos previstos">
          <Card>{aReceber.length === 0 && <Empty>Sem recebimentos em aberto.</Empty>}
            {aReceber.sort((a, b) => (prazoRef(a) || '9').localeCompare(prazoRef(b) || '9')).map((r) => <LinhaReg key={r.id} r={r} extra={<span className="small pos"><b>{r.campos.valorPrevisto ? brl(r.campos.valorPrevisto) : 'valor a informar'}</b>{prazoRef(r) ? ` · ${fmtData(prazoRef(r))}` : ''}</span>} />)}</Card>
        </Sec>
        <Sec title="Pagamentos previstos">
          <Card>{aPagar.length === 0 && <Empty>Sem pagamentos em aberto.</Empty>}
            {aPagar.sort((a, b) => (prazoRef(a) || '9').localeCompare(prazoRef(b) || '9')).map((r) => <LinhaReg key={r.id} r={r} extra={<span className="small neg"><b>{brl(r.campos.valorPrevisto)}</b> · {fmtData(prazoRef(r))}</span>} />)}</Card>
        </Sec>
      </div>

      <div className="two">
        <Sec title="Pendências institucionais" sub="Registros incompletos e decisões/compromissos em aberto">
          <Card>{pendInst.length === 0 && <Empty>Sem pendências.</Empty>}{pendInst.map((r) => <LinhaReg key={r.id} r={r} extra={r.faltando?.length && r.status === 'pendente_info' ? <span className="small pend">falta: {r.faltando.join(', ')}</span> : prazoRef(r) ? <span className="small">prazo {fmtData(prazoRef(r))}</span> : null} />)}</Card>
        </Sec>
        <Sec title="Atualizações recentes de projetos">
          <Card>{projAtual.length === 0 && <Empty>Sem registros de projetos.</Empty>}{projAtual.map((r) => <LinhaReg key={r.id} r={r} extra={<span className="muted small">{fmtData(r.atualizadoEm)}</span>} />)}</Card>
        </Sec>
      </div>

      <div className="two">
        <Sec title="Em acompanhamento pela VP" sub="Registros marcados como importantes">
          <Card>{acompanhar.length === 0 && <Empty>Nenhum registro marcado.</Empty>}{acompanhar.map((r) => <LinhaReg key={r.id} r={r} extra={<OrigemBadge r={r} />} />)}</Card>
        </Sec>
        <Sec title="Atividade recente" sub="Últimos registros e atualizações">
          <Card>{feed.map((h) => (
            <div className="feed" key={h.id} onClick={() => abrirRegistro(h.r.id)}>
              <i className={h.tipo === 'criacao' ? 'dot new' : 'dot'} />
              <div><b>{h.r.titulo}</b><div className="muted small">{h.tipo === 'criacao' ? 'Registro criado' : h.nota || h.mudancas.map((m) => m.campo).join(', ')} · {h.autor} · {fmtDataHora(h.quando)}</div></div>
            </div>))}</Card>
        </Sec>
      </div>
      <div className="mi-cta"><Btn variant="primary" onClick={() => setModal({ kind: 'form' })}>+ Novo registro</Btn><Btn variant="ghost" onClick={() => { setTab('historico'); setNav({ registroId: null }); }}>Ver todo o histórico →</Btn></div>
    </>
  );
}
