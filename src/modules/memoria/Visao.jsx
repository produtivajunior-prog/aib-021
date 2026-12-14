import { CATS } from './constants.js';
import { addDays, alertasDe, aberto, brl, diasEntre, fmtData, monthKey, monthLabel, num, prazoRec, situacaoPrazo, faltandoDe, fmtDataHora } from './logic.js';
import { useMi } from './store.jsx';
import { Btn, Card, Empty, Kpi, Pill, Sec } from './ui.jsx';
import { LinhaReg, corCat } from './comuns.jsx';

export default function Visao() {
  const { regs, hoje, setPagina, setModal, abrirRegistro, isVP } = useMi();
  const por = (tipo) => regs.filter((r) => r.tipo === tipo);
  const mAtual = monthKey(hoje);
  const rafs = por('raf').filter((r) => aberto(r) && r.campos.dataPrevista >= hoje).sort((a, b) => a.campos.dataPrevista.localeCompare(b.campos.dataPrevista));
  const jantares = por('jantar').filter((r) => aberto(r) && r.campos.dataPrevista >= hoje).sort((a, b) => a.campos.dataPrevista.localeCompare(b.campos.dataPrevista));
  const recPend = por('reconhecimento').filter((r) => r.status === 'aguardando_solicitacao' || r.status === 'solicitada').sort((a, b) => (prazoRec(a) || '9').localeCompare(prazoRec(b) || '9'));
  const eng = por('engajamento').sort((a, b) => b.data.localeCompare(a.data)).slice(0, 5);
  const engMes = por('engajamento').filter((r) => r.campos.mesRef === mAtual);
  const pend = por('pendencia').filter((r) => aberto(r));
  const alertas = regs.filter((r) => aberto(r) && alertasDe(r, hoje).length).flatMap((r) => alertasDe(r, hoje).map((a) => ({ r, a }))).sort((x, y) => (x.a.nivel === 'red' ? 0 : 1) - (y.a.nivel === 'red' ? 0 : 1));
  const prazos = regs.filter((r) => aberto(r)).map((r) => ({ r, p: r.tipo === 'raf' || r.tipo === 'jantar' ? r.campos.dataPrevista : r.tipo === 'reconhecimento' ? (r.status === 'aguardando_solicitacao' ? prazoRec(r) : null) : r.campos.prazo })).filter((x) => x.p && x.p >= hoje && x.p <= addDays(hoje, 21)).sort((a, b) => a.p.localeCompare(b.p));
  const decs = por('decisao').sort((a, b) => b.data.localeCompare(a.data)).slice(0, 4);
  const incompletos = regs.filter((r) => faltandoDe(r).length);
  const feed = regs.flatMap((r) => r.historico.map((h) => ({ ...h, r }))).sort((a, b) => b.quando.localeCompare(a.quando)).slice(0, 7);
  const cont = (c) => regs.filter((r) => r.cat === c).length;

  return (
    <>
      <div className="cats">
        {CATS.map((c) => (
          <Card key={c.id} className="cat click" style={{ '--cc': c.cor }} onClick={() => setPagina(c.id)}>
            <h4>{c.nome}</h4><p className="muted small">{c.desc}</p>
            <div className="cat-n"><b>{cont(c.id)}</b> registro(s) <span>Abrir →</span></div>
          </Card>))}
      </div>
      <div className="kpis">
        <Kpi label="Próximas RAFs" value={rafs.length} hint={rafs[0] ? `a próxima em ${fmtData(rafs[0].campos.dataPrevista)}` : 'nenhuma prevista'} tone="#10b981" onClick={() => setPagina('proj')} />
        <Kpi label="Jantares previstos" value={jantares.length} hint={jantares[0] ? `o próximo em ${fmtData(jantares[0].campos.dataPrevista)}` : 'nenhum previsto'} tone="#10b981" onClick={() => setPagina('proj')} />
        <Kpi label="Bonificações a solicitar" value={recPend.filter((r) => r.status === 'aguardando_solicitacao').length} hint={`${recPend.filter((r) => situacaoPrazo(r, hoje)?.nivel === 'venc').length} com prazo vencido`} tone="#f59e0b" onClick={() => setPagina('proj')} />
        <Kpi label={`Engajamento em ${monthLabel(mAtual)}`} value={`${engMes.length} solicitação(ões)`} hint="neste mês" tone="#7e3ff2" onClick={() => setPagina('eng')} />
        <Kpi label="Pendências em aberto" value={pend.length} hint={`${pend.filter((r) => alertasDe(r, hoje).some((a) => a.nivel === 'red')).length} atrasada(s)`} tone={pend.some((r) => alertasDe(r, hoje).some((a) => a.nivel === 'red')) ? '#ef4444' : '#f59e0b'} onClick={() => setPagina('pend')} />
      </div>

      <div className="two">
        <Sec title="Precisa de atenção" sub="Atrasos, prazos próximos do vencimento e registros parados">
          <Card>{alertas.length === 0 ? <Empty>Nada exigindo atenção agora.</Empty> : alertas.slice(0, 8).map(({ r, a }, i) => <LinhaReg key={r.id + i} r={r} extra={<span className={a.nivel === 'red' ? 'late' : 'pend'}>{a.txt}</span>} />)}</Card>
        </Sec>
        <Sec title="Prazos nos próximos 21 dias">
          <Card>{prazos.length === 0 ? <Empty>Nenhum prazo próximo.</Empty> : prazos.map(({ r, p }) => <LinhaReg key={r.id} r={r} extra={<span className="small"><b>{fmtData(p)}</b> · em {diasEntre(hoje, p)} dia(s)</span>} />)}</Card>
        </Sec>
      </div>

      <div className="two">
        <Sec title="Próximas RAFs" action={<Btn variant="ghost" onClick={() => setPagina('proj')}>Ver projetos →</Btn>}>
          <Card>{rafs.length === 0 ? <Empty>Nenhuma RAF prevista.</Empty> : rafs.map((r) => <LinhaReg key={r.id} r={r} extra={<span className="small"><b>{fmtData(r.campos.dataPrevista)}</b></span>} />)}</Card>
        </Sec>
        <Sec title="Próximos jantares de finalização">
          <Card>{jantares.length === 0 ? <Empty>Nenhum jantar previsto.</Empty> : jantares.map((r) => <LinhaReg key={r.id} r={r} extra={<span className="small"><b>{fmtData(r.campos.dataPrevista)}</b></span>} />)}</Card>
        </Sec>
      </div>

      <div className="two">
        <Sec title="Reconhecimentos e bonificações pendentes">
          <Card>{recPend.length === 0 ? <Empty>Nenhuma bonificação pendente.</Empty> : recPend.map((r) => { const s = situacaoPrazo(r, hoje); return <LinhaReg key={r.id} r={r} extra={r.status === 'aguardando_solicitacao' && s ? <span className={s.nivel === 'venc' ? 'late' : s.nivel === 'prox' ? 'pend' : 'small muted'}>{s.txt}</span> : <span className="small muted">solicitada em {fmtData(r.campos.dataSolicitacao)}</span>} />; })}</Card>
        </Sec>
        <Sec title="Solicitações de engajamento recentes" action={<Btn variant="ghost" onClick={() => setPagina('eng')}>Ver engajamento →</Btn>}>
          <Card>{eng.length === 0 ? <Empty>Sem solicitações.</Empty> : eng.map((r) => <LinhaReg key={r.id} r={r} extra={<span className="small muted">{fmtData(r.data)}</span>} />)}</Card>
        </Sec>
      </div>

      <div className="two">
        <Sec title="Pendências institucionais em aberto" action={<Btn variant="ghost" onClick={() => setPagina('pend')}>Ver pendências →</Btn>}>
          <Card>{pend.length === 0 ? <Empty>Sem pendências.</Empty> : pend.map((r) => <LinhaReg key={r.id} r={r} extra={<span className="small muted">{r.responsavel?.replace(' (demo)', '')} · {r.campos.prazo ? fmtData(r.campos.prazo) : 'sem prazo'}</span>} />)}</Card>
        </Sec>
        <Sec title="Decisões e atualizações recentes" action={<Btn variant="ghost" onClick={() => setPagina('dec')}>Ver decisões →</Btn>}>
          <Card>{decs.map((r) => <LinhaReg key={r.id} r={r} extra={<span className="small muted">{fmtData(r.data)}</span>} />)}</Card>
        </Sec>
      </div>

      <div className="two">
        <Sec title="Informações pendentes de atualização" sub="Dados que deveriam existir mas ainda não foram preenchidos">
          <Card>{incompletos.length === 0 ? <Empty>Tudo preenchido.</Empty> : incompletos.map((r) => <LinhaReg key={r.id} r={r} extra={<span className="pend">falta: {faltandoDe(r).join(', ')}</span>} />)}</Card>
        </Sec>
        <Sec title="Atividade recente">
          <Card>{feed.map((h) => (
            <div className="feed" key={h.id} onClick={() => abrirRegistro(h.r.id)}>
              <i className={h.tipo === 'criacao' ? 'dot new' : 'dot'} style={{ background: corCat(h.r.cat) }} />
              <div><b>{h.r.titulo}</b><div className="muted small">{h.tipo === 'criacao' ? 'Registro criado' : h.nota || h.mudancas.map((m) => m.campo).join(', ')} · {h.autor.replace(' (demo)', '')} · {fmtDataHora(h.quando)}</div></div>
            </div>))}</Card>
        </Sec>
      </div>
      <div className="mi-cta"><Btn variant="primary" onClick={() => setModal({ kind: 'form' })}>+ Novo registro</Btn><Btn variant="ghost" onClick={() => setPagina('busca')}>Buscar no histórico →</Btn></div>
    </>
  );
}
