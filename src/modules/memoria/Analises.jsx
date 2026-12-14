import { useMemo, useState } from 'react';
import { NUCLEOS, PROJETOS } from './constants.js';
import { addMonths, atrasado, brl, diasEntre, fmtData, monthKey, monthLabel, monthLong, nomeNucleo, nomeProjeto, num, prazoRef, sentidoDe, valorPrincipal } from './logic.js';
import { useMi } from './store.jsx';
import { BarChart, Card, Empty, Kpi, Pill, Sec, StatusBadge } from './ui.jsx';

const CORES = { sol: '#9aa3b2', apr: '#2a8fbd', dis: '#10b981', uti: '#7e3ff2', prev: '#94a3b8', efet: '#10b981' };
// Soma só o que foi informado. Se ninguém informou, devolve null (nunca vira zero por suposição).
const somaInf = (l, k) => { const v = l.map((r) => num(r.campos[k])).filter((x) => x !== null); return v.length ? v.reduce((a, b) => a + b, 0) : null; };

function Engajamento() {
  const { regs, hoje, isVP, perfil, nav, setNav, abrirRegistro } = useMi();
  const eng = regs.filter((r) => r.categoriaId === 'eng' && r.status !== 'cancelado');
  const mAtual = monthKey(hoje); const meses = Array.from({ length: 6 }, (_, i) => addMonths(mAtual, i - 5));
  const nucs = NUCLEOS.filter((n) => n.id !== 'vp' && (isVP || n.id === perfil.nucleoId));
  const sel = nav.nucleoId || nucs[0]?.id; const noMes = (n, m) => eng.filter((r) => r.nucleoId === n && r.campos.mesRef === m);
  const cel = (n, m) => {
    const l = noMes(n, m);
    if (!l.length) return m === mAtual ? { t: 'Sem solicitação ainda', c: 'vazio' } : { t: 'Não solicitou', c: 'nao' };
    const d = somaInf(l, 'valorDisponibilizado'); const a = somaInf(l, 'valorAprovado'); const so = somaInf(l, 'valorSolicitado');
    const mod = [...new Set(l.map((r) => r.campos.modalidade).filter(Boolean))].join('/');
    if (d !== null) return { t: brl(d), s: mod || 'modalidade não informada', c: 'ok', id: l[0].id };
    if (a !== null) return { t: 'Aprovado ' + brl(a), s: 'ainda não disponibilizado', c: 'apr', id: l[0].id };
    if (so !== null) return { t: 'Solicitado ' + brl(so), s: l.some((r) => r.status === 'cancelado') ? '' : 'sem aprovação registrada', c: 'sol', id: l[0].id };
    return { t: 'Informação incompleta', c: 'sol', id: l[0].id };
  };
  const dadosNuc = (n) => meses.map((m) => { const l = noMes(n, m); return { m, l, sol: somaInf(l, 'valorSolicitado'), apr: somaInf(l, 'valorAprovado'), dis: somaInf(l, 'valorDisponibilizado'), uti: somaInf(l, 'valorUtilizado') }; });
  const d = dadosNuc(sel); const nomeSel = nomeNucleo(sel);
  const totDis = d.reduce((a, x) => a + (x.dis || 0), 0);
  const utilInf = d.filter((x) => x.uti !== null); const todosUtil = d.filter((x) => x.dis !== null).every((x) => x.uti !== null) && d.some((x) => x.dis !== null);
  const totUti = utilInf.reduce((a, x) => a + x.uti, 0);
  const semSolicitar = nucs.filter((n) => !noMes(n.id, mAtual).length);
  const porModal = ['Pix', 'Caju', 'Reembolso'].map((mo) => ({ mo, v: d.reduce((a, x) => a + x.l.filter((r) => r.campos.modalidade === mo).reduce((b, r) => b + (num(r.campos.valorDisponibilizado) || 0), 0), 0) }));

  return (
    <>
      <Sec title="Visão mensal por núcleo" sub="Cada célula mostra o que foi disponibilizado. Solicitado, aprovado, disponibilizado e utilizado são etapas diferentes e não se misturam.">
        <Card className="tbl-wrap">
          <table className="mi-tbl mat">
            <thead><tr><th>Núcleo</th>{meses.map((m) => <th key={m}>{monthLabel(m)}</th>)}</tr></thead>
            <tbody>{nucs.map((n) => (
              <tr key={n.id}><td><b>{n.nome}</b></td>{meses.map((m) => { const c = cel(n.id, m); return (
                <td key={m} className={'cel ' + c.c} onClick={() => c.id && abrirRegistro(c.id)} title={c.id ? 'Abrir registro' : ''}><span>{c.t}</span>{c.s && <em>{c.s}</em>}</td>); })}</tr>))}</tbody>
          </table>
        </Card>
        <p className="muted small res">Verde: disponibilizado · Azul: aprovado, aguardando disponibilização · Cinza: apenas solicitado · “Não solicitou”: não há solicitação registrada naquele mês.</p>
      </Sec>

      <Sec title={`Evolução — ${nomeSel}`} sub="Escolha o núcleo para ver o histórico mês a mês."
        action={isVP && <select className="mi-select" value={sel} onChange={(e) => setNav({ nucleoId: e.target.value })}>{nucs.map((n) => <option key={n.id} value={n.id}>{n.nome}</option>)}</select>}>
        <div className="kpis">
          <Kpi label="Disponibilizado (6 meses)" value={brl(totDis)} hint="soma dos meses com registro" tone="#10b981" />
          <Kpi label="Utilizado (informado)" value={utilInf.length ? brl(totUti) : 'Não informado'} hint={utilInf.length ? `${utilInf.length} mês(es) com utilização informada` : 'nenhum mês com utilização informada'} tone="#7e3ff2" />
          <Kpi label="Saldo acumulado" value={todosUtil ? brl(totDis - totUti) : 'Não apurável'} hint={todosUtil ? 'disponibilizado − utilizado' : 'falta informar a utilização de algum mês'} />
          <Kpi label="Meses sem solicitação" value={d.filter((x) => !x.l.length && x.m !== mAtual).length} hint="nos últimos 5 meses fechados" tone="#b45309" />
        </div>
        <Card className="pad">
          <BarChart labels={meses.map(monthLabel)} series={[{ name: 'Solicitado', color: CORES.sol, values: d.map((x) => x.sol) }, { name: 'Aprovado', color: CORES.apr, values: d.map((x) => x.apr) }, { name: 'Disponibilizado', color: CORES.dis, values: d.map((x) => x.dis) }, { name: 'Utilizado', color: CORES.uti, values: d.map((x) => x.uti) }].map((s) => ({ ...s, values: s.values.map((v, i) => (v === null && !d[i].l.length ? 0 : v)) }))} />
          <p className="muted small">“?” indica que a etapa existe mas o valor não foi informado. Meses sem nenhum registro aparecem sem barra.</p>
        </Card>
        <div className="two">
          <Card className="pad"><h4>Por modalidade (disponibilizado)</h4>
            <ul className="plain">{porModal.map((p) => <li key={p.mo}><span>{p.mo}</span><b>{brl(p.v)}</b></li>)}</ul></Card>
          <Card className="pad"><h4>Histórico mensal</h4>
            <ul className="plain">{[...d].reverse().map((x) => <li key={x.m}><span>{monthLong(x.m)}</span><b>{x.dis !== null ? brl(x.dis) : x.l.length ? 'em andamento' : 'sem solicitação'}</b></li>)}</ul></Card>
        </div>
      </Sec>
      {isVP && <Sec title={`Núcleos sem solicitação em ${monthLong(mAtual)}`}><Card className="pad">{semSolicitar.length ? <div className="row gap wrap">{semSolicitar.map((n) => <Pill key={n.id} color="#b45309">{n.nome}</Pill>)}</div> : <span className="muted">Todos os núcleos já registraram solicitação neste mês.</span>}</Card></Sec>}
    </>
  );
}

function Recebimentos() {
  const { regs, hoje, isVP, abrirRegistro } = useMi();
  if (!isVP) return <Card className="pad"><Empty>Esta análise consolidada é restrita à Diretoria da VP.</Empty></Card>;
  const fin = regs.filter((r) => r.categoriaId === 'fin' && r.status !== 'cancelado');
  const rec = fin.filter((r) => sentidoDe(r) === 'receber'); const pag = fin.filter((r) => sentidoDe(r) === 'pagar');
  const conc = (l) => l.filter((r) => r.status === 'concluido'); const ab = (l) => l.filter((r) => r.status !== 'concluido');
  const sum = (l, k) => l.reduce((a, r) => a + (num(r.campos[k]) || 0), 0);
  const comp = conc(rec).filter((r) => r.campos.valorPrevisto !== undefined && r.campos.valorEfetivo !== undefined);
  const mAtual = monthKey(hoje); const meses = Array.from({ length: 6 }, (_, i) => addMonths(mAtual, i - 4));
  const porMes = (l, k, dk) => meses.map((m) => l.filter((r) => (r.campos[dk] || '').slice(0, 7) === m).reduce((a, r) => a + (num(r.campos[k]) || 0), 0));
  const linha = (r) => (
    <tr key={r.id} onClick={() => abrirRegistro(r.id)}>
      <td><b>{r.titulo}</b><div className="muted small">{r.campos.referencia || ''}</div></td>
      <td className="r">{brl(r.campos.valorPrevisto)}</td><td>{fmtData(r.campos.previsaoData)}</td>
      <td className="r">{r.campos.valorEfetivo !== undefined ? brl(r.campos.valorEfetivo) : '—'}</td><td>{fmtData(r.campos.dataEfetiva)}</td>
      <td className="small">{r.campos.dataEfetiva && r.campos.previsaoData ? (() => { const x = diasEntre(r.campos.previsaoData, r.campos.dataEfetiva); return x === 0 ? 'no prazo' : x > 0 ? `${x} dia(s) depois` : `${-x} dia(s) antes`; })() : '—'}</td>
      <td><StatusBadge r={r} hoje={hoje} small /></td>
    </tr>);
  const cab = <thead><tr><th>Registro</th><th className="r">Previsto</th><th>Previsão</th><th className="r">Efetivo</th><th>Data efetiva</th><th>Variação de data</th><th>Status</th></tr></thead>;
  const atras = ab(fin).filter((r) => atrasado(r, hoje));
  return (
    <>
      <div className="kpis">
        <Kpi label="Recebido (confirmado)" value={brl(sum(conc(rec), 'valorEfetivo'))} hint={`${conc(rec).length} recebimento(s)`} tone="#10b981" />
        <Kpi label="A receber (previsto)" value={brl(sum(ab(rec), 'valorPrevisto'))} hint={`${ab(rec).length} pendente(s)`} tone="#2a8fbd" />
        <Kpi label="Pago (confirmado)" value={brl(sum(conc(pag), 'valorEfetivo'))} hint={`${conc(pag).length} pagamento(s)`} tone="#ef4444" />
        <Kpi label="A pagar (previsto)" value={brl(sum(ab(pag), 'valorPrevisto'))} hint={`${ab(pag).length} compromisso(s)`} tone="#b45309" />
        <Kpi label="Atrasados" value={atras.length} hint={atras.length ? brl(sum(atras, 'valorPrevisto')) + ' em atraso' : 'nenhum atraso'} tone={atras.length ? '#ef4444' : undefined} />
      </div>
      <Sec title="Recebimentos × pagamentos por mês" sub="Valores efetivos, pela data em que ocorreram">
        <Card className="pad"><BarChart labels={meses.map(monthLabel)} series={[{ name: 'Recebido', color: CORES.efet, values: porMes(conc(rec), 'valorEfetivo', 'dataEfetiva') }, { name: 'Pago', color: '#ef4444', values: porMes(conc(pag), 'valorEfetivo', 'dataEfetiva') }]} /></Card>
      </Sec>
      <Sec title="Pendentes e atrasados" sub="Recebimentos e pagamentos ainda em aberto">
        <Card className="tbl-wrap">{ab(fin).length ? <table className="mi-tbl">{cab}<tbody>{ab(fin).sort((a, b) => (prazoRef(a) || '9').localeCompare(prazoRef(b) || '9')).map(linha)}</tbody></table> : <Empty>Nada em aberto.</Empty>}</Card>
      </Sec>
      <Sec title="Previsão × efetivo" sub="Recebimentos concluídos: o que estava previsto e o que de fato ocorreu">
        <Card className="tbl-wrap">{comp.length ? <table className="mi-tbl">{cab}<tbody>{comp.map(linha)}</tbody></table> : <Empty>Ainda não há recebimentos concluídos com previsão registrada.</Empty>}</Card>
      </Sec>
    </>
  );
}

function Projetos() {
  const { regs, hoje, projetosVisiveis, nav, setNav, abrirRegistro } = useMi();
  const pid = nav.projetoId || projetosVisiveis[0]?.id; const p = PROJETOS.find((x) => x.id === pid);
  if (!p) return <Empty>Nenhum projeto disponível para este perfil.</Empty>;
  const rs = regs.filter((r) => r.projetoId === pid && r.status !== 'cancelado').sort((a, b) => a.data.localeCompare(b.data));
  const marcos = [['raf', 'RAF'], ['jantar_finalizacao', 'Jantar de finalização'], ['encerramento_projeto', 'Encerramento']];
  const gasto = rs.filter((r) => r.campos.valor !== undefined);
  const total = gasto.reduce((a, r) => a + (num(r.campos.valor) || 0), 0);
  const pend = rs.filter((r) => r.status === 'pendente_info');
  return (
    <>
      <div className="row gap wrap tabs-p">{projetosVisiveis.map((x) => <button key={x.id} className={'chip' + (x.id === pid ? ' on' : '')} onClick={() => setNav({ projetoId: x.id })}>{x.nome}</button>)}</div>
      <Card className="pad head-p"><div><h3>{p.nome}</h3><p className="muted small">{p.cliente} · {p.situacao} · núcleo {nomeNucleo(p.nucleoId)}</p></div></Card>
      <Sec title="Marcos do projeto" sub="“Sem registro” não significa que não aconteceu: apenas que ninguém registrou.">
        <div className="marcos">{marcos.map(([t, nome]) => { const m = rs.filter((r) => r.tipo === t); return (
          <Card key={t} className={'marco ' + (m.length ? 'ok' : '')} onClick={() => m[0] && abrirRegistro(m[0].id)}>
            <span className="muted small">{nome}</span>
            {m.length ? <><b>{fmtData(m[0].data)}</b><span className="small">{m[0].campos.valor !== undefined ? brl(m[0].campos.valor) : 'valor não informado'}{m[0].campos.situacaoPagamento ? ` · ${m[0].campos.situacaoPagamento}` : ''}</span></> : <b className="muted">Sem registro</b>}
          </Card>); })}</div>
      </Sec>
      <div className="kpis">
        <Kpi label="Gasto registrado" value={gasto.length ? brl(total) : 'Sem valores'} hint={`${gasto.length} registro(s) com valor`} />
        <Kpi label="Acontecimentos" value={rs.length} hint="no histórico do projeto" />
        <Kpi label="Pendentes de informação" value={pend.length} hint={pend.length ? pend.map((r) => r.titulo).join(', ') : 'tudo preenchido'} tone={pend.length ? '#b45309' : undefined} />
      </div>
      <Sec title="Linha do tempo do projeto">
        <Card className="pad">{rs.length ? <ol className="tl">{rs.map((r) => (
          <li key={r.id} onClick={() => abrirRegistro(r.id)} className="click"><i />
            <div className="tl-h"><b>{r.titulo}</b><StatusBadge r={r} hoje={hoje} small /><span className="muted small">{fmtData(r.data)} · {r.responsavel || 'sem responsável'}</span></div>
            <p className="small muted">{r.campos.valor !== undefined ? brl(r.campos.valor) + ' · ' : ''}{r.descricao}</p>
          </li>))}</ol> : <Empty>Sem acontecimentos registrados para este projeto.</Empty>}</Card>
      </Sec>
    </>
  );
}

function Relatorios() {
  const { s, regs, hoje, isVP } = useMi();
  const porCat = s.categorias.map((c) => ({ c, n: regs.filter((r) => r.categoriaId === c.id).length }));
  const mAtual = monthKey(hoje); const meses = Array.from({ length: 6 }, (_, i) => addMonths(mAtual, i - 5));
  const porMes = meses.map((m) => regs.filter((r) => r.data.slice(0, 7) === m).length);
  const aberto = regs.filter((r) => r.status !== 'concluido' && r.status !== 'cancelado');
  const solic = NUCLEOS.filter((n) => n.id !== 'vp').map((n) => ({ n, q: regs.filter((r) => r.nucleoId === n.id && r.tipo.startsWith('solicitacao')).length })).filter((x) => isVP || regs.some((r) => r.nucleoId === x.n.id));
  const prev = regs.filter((r) => r.campos.valorPrevisto !== undefined && r.campos.valorEfetivo !== undefined);
  const max = Math.max(1, ...porCat.map((x) => x.n));
  return (
    <>
      <div className="kpis">
        <Kpi label="Registros" value={regs.length} hint="no seu perfil" />
        <Kpi label="Em aberto" value={aberto.length} hint="aguardando conclusão" tone="#2a8fbd" />
        <Kpi label="Atrasados" value={aberto.filter((r) => atrasado(r, hoje)).length} hint="prazo vencido" tone="#ef4444" />
        <Kpi label="Pendentes de informação" value={regs.filter((r) => r.status === 'pendente_info').length} hint="a completar" tone="#b45309" />
        <Kpi label="Previsto realizado" value={prev.length} hint="registros com previsto e efetivo" />
      </div>
      <div className="two">
        <Sec title="Registros por categoria"><Card className="pad">{porCat.map(({ c, n }) => <div className="bar-row" key={c.id}><span>{c.nome}</span><div><i style={{ width: (n / max) * 100 + '%', background: c.cor }} /></div><b>{n}</b></div>)}</Card></Sec>
        <Sec title="Registros por mês"><Card className="pad"><BarChart money={false} height={190} labels={meses.map(monthLabel)} series={[{ name: 'Registros', color: '#2a8fbd', values: porMes }]} /></Card></Sec>
      </div>
      <div className="two">
        <Sec title="Solicitações por núcleo"><Card className="pad"><ul className="plain">{solic.map((x) => <li key={x.n.id}><span>{x.n.nome}</span><b>{x.q} solicitação(ões)</b></li>)}</ul></Card></Sec>
        <Sec title="Previsto × realizado" sub="Registros que já têm os dois valores"><Card className="pad">{prev.length ? <ul className="plain">{prev.map((r) => <li key={r.id}><span>{r.titulo}</span><b>{brl(r.campos.valorPrevisto)} → {brl(r.campos.valorEfetivo)}</b></li>)}</ul> : <Empty>Sem dados.</Empty>}</Card></Sec>
      </div>
      <Card className="pad note"><b>Como ler:</b> os números mostram apenas o que foi registrado. Quando falta informação (por exemplo, quanto um núcleo utilizou), o painel mostra “não informado” em vez de supor um valor.</Card>
    </>
  );
}

const SUB = [['engajamento', 'Engajamento dos núcleos'], ['recebimentos', 'Recebimentos e compromissos'], ['projetos', 'Histórico financeiro de projetos'], ['relatorios', 'Indicadores e relatórios']];
export default function Analises() {
  const { nav, setNav } = useMi();
  const a = nav.analise || 'engajamento';
  return (
    <>
      <div className="subtabs">{SUB.map(([k, n]) => <button key={k} className={a === k ? 'on' : ''} onClick={() => setNav({ analise: k })}>{n}</button>)}</div>
      {a === 'engajamento' && <Engajamento />}{a === 'recebimentos' && <Recebimentos />}{a === 'projetos' && <Projetos />}{a === 'relatorios' && <Relatorios />}
    </>
  );
}
