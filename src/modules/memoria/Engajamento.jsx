import { NUCLEOS } from './constants.js';
import { addMonths, brl, monthKey, monthLabel, monthLong, nomeNucleo, num } from './logic.js';
import { useMi } from './store.jsx';
import { BarChart, Btn, Card, Empty, Kpi, Pill, Sec } from './ui.jsx';
import { TabelaRegs } from './comuns.jsx';

const SUBS = [['mensal', 'Visão mensal'], ['evolucao', 'Evolução por núcleo'], ['lista', 'Todas as solicitações']];
const C = { sol: '#9aa3b2', apr: '#2a8fbd', dis: '#10b981', uti: '#7e3ff2' };
// Soma só o que foi informado. Se ninguém informou, devolve null (nunca vira zero por suposição).
const soma = (l, k) => { const v = l.map((r) => num(r.campos[k])).filter((x) => x !== null); return v.length ? v.reduce((a, b) => a + b, 0) : null; };

export default function Engajamento() {
  const { regs, hoje, isVP, perfil, subs, setSub, setModal, abrirRegistro } = useMi();
  const sub = subs.eng; const eng = regs.filter((r) => r.tipo === 'engajamento');
  const mAtual = monthKey(hoje); const meses = Array.from({ length: 6 }, (_, i) => addMonths(mAtual, i - 5));
  const nucs = NUCLEOS.filter((n) => n.id !== 'vp' && (isVP || n.id === perfil.nucleoId));
  const noMes = (n, m) => eng.filter((r) => r.nucleoId === n && r.campos.mesRef === m && r.status !== 'cancelada');
  const sel = subs.engNuc && nucs.some((n) => n.id === subs.engNuc) ? subs.engNuc : nucs[0]?.id;

  const cel = (n, m) => {
    const l = noMes(n, m);
    if (!l.length) return m === mAtual ? { t: 'Sem solicitação ainda', c: 'vazio' } : { t: 'Não solicitou', c: 'nao' };
    const r = l[0]; const dis = soma(l, 'valorDisponibilizado'); const apr = soma(l, 'valorAprovado');
    if (r.status === 'negada') return { t: 'Negada', s: `solicitado ${brl(soma(l, 'valorSolicitado'))}`, c: 'neg', id: r.id };
    if (r.status === 'disponibilizada' && dis !== null) return { t: brl(dis), s: [...new Set(l.map((x) => x.campos.modalidade).filter(Boolean))].join('/') || 'modalidade não informada', c: 'ok', id: r.id };
    if (r.status === 'aprovada') return { t: `Aprovado ${brl(apr)}`, s: 'aguardando disponibilização', c: 'apr', id: r.id };
    return { t: `Solicitado ${brl(soma(l, 'valorSolicitado'))}`, s: 'aguardando aprovação', c: 'sol', id: r.id };
  };
  const solicitaram = nucs.filter((n) => noMes(n.id, mAtual).length); const semSol = nucs.filter((n) => !noMes(n.id, mAtual).length);
  const disMes = soma(eng.filter((r) => r.campos.mesRef === mAtual), 'valorDisponibilizado');
  const total6 = eng.filter((r) => meses.includes(r.campos.mesRef)).reduce((a, r) => a + (num(r.campos.valorDisponibilizado) || 0), 0);
  const porModal = ['Pix', 'Caju', 'Reembolso'].map((mo) => ({ mo, v: eng.filter((r) => meses.includes(r.campos.mesRef) && r.campos.modalidade === mo).reduce((a, r) => a + (num(r.campos.valorDisponibilizado) || 0), 0) }));

  const dados = (n) => meses.map((m) => { const l = noMes(n, m); return { m, l, sol: soma(l, 'valorSolicitado'), apr: soma(l, 'valorAprovado'), dis: soma(l, 'valorDisponibilizado'), uti: soma(l, 'valorUtilizado') }; });
  const d = sel ? dados(sel) : [];
  const comDis = d.filter((x) => x.dis !== null); const totDis = comDis.reduce((a, x) => a + x.dis, 0);
  const utilInf = d.filter((x) => x.uti !== null); const totUti = utilInf.reduce((a, x) => a + x.uti, 0);
  const saldoOk = comDis.length > 0 && comDis.every((x) => x.uti !== null);
  const chart = (k) => d.map((x) => (x[k] === null && !x.l.length ? 0 : x[k]));

  return (
    <>
      <div className="pg-h"><div><h2>Engajamento dos núcleos</h2><p className="muted">Histórico de solicitações. Solicitação, aprovação, disponibilização e utilização são etapas separadas. O processo operacional continua no controle de reembolsos.</p></div>
        <Btn variant="primary" onClick={() => setModal({ kind: 'form', cat: 'eng' })}>+ Novo registro</Btn></div>
      <div className="kpis">
        <Kpi label={`Solicitaram em ${monthLabel(mAtual)}`} value={`${solicitaram.length} de ${nucs.length}`} hint={solicitaram.length ? solicitaram.map((n) => n.nome).join(', ') : 'nenhum núcleo ainda'} tone="#7e3ff2" />
        <Kpi label="Sem solicitação neste mês" value={semSol.length} hint={semSol.length ? semSol.map((n) => n.nome).join(', ') : 'todos solicitaram'} tone="#b45309" />
        <Kpi label="Disponibilizado neste mês" value={disMes === null ? 'Nada ainda' : brl(disMes)} hint="apenas o que já foi disponibilizado" tone="#10b981" />
        <Kpi label="Disponibilizado em 6 meses" value={brl(total6)} hint={porModal.map((p) => `${p.mo} ${brl(p.v)}`).join(' · ')} />
      </div>
      <div className="subtabs">{SUBS.map(([k, n]) => <button key={k} className={sub === k ? 'on' : ''} onClick={() => setSub('eng', k)}>{n}</button>)}</div>

      {sub === 'mensal' && (
        <Sec title="Quem solicitou, mês a mês" sub="Clique em uma célula para abrir o registro e seu histórico.">
          <Card className="tbl-wrap"><table className="mi-tbl mat"><thead><tr><th>Núcleo</th>{meses.map((m) => <th key={m}>{monthLabel(m)}</th>)}</tr></thead>
            <tbody>{nucs.map((n) => <tr key={n.id}><td><b>{n.nome}</b></td>{meses.map((m) => { const c = cel(n.id, m); return <td key={m} className={'cel ' + c.c} onClick={() => c.id && abrirRegistro(c.id)}><span>{c.t}</span>{c.s && <em>{c.s}</em>}</td>; })}</tr>)}</tbody></table></Card>
          <p className="muted small res"><Pill color="#10b981">verde</Pill> disponibilizado · <Pill color="#2a8fbd">azul</Pill> aprovado · <Pill color="#9aa3b2">cinza</Pill> só solicitado · <Pill color="#ef4444">vermelho</Pill> não solicitou / negada. “Não solicitou” = não há solicitação registrada naquele mês.</p>
        </Sec>
      )}
      {sub === 'evolucao' && sel && (
        <>
          <Sec title={`Evolução — ${nomeNucleo(sel)}`} action={isVP && <select className="mi-select" value={sel} onChange={(e) => setSub('engNuc', e.target.value)}>{nucs.map((n) => <option key={n.id} value={n.id}>{n.nome}</option>)}</select>}>
            <div className="kpis">
              <Kpi label="Disponibilizado (6 meses)" value={brl(totDis)} hint={`${comDis.length} mês(es) com recurso`} tone="#10b981" />
              <Kpi label="Utilizado (informado)" value={utilInf.length ? brl(totUti) : 'Não informado'} hint={utilInf.length ? `${utilInf.length} mês(es) com utilização informada` : 'nenhum mês com utilização informada'} tone="#7e3ff2" />
              <Kpi label="Saldo acumulado" value={saldoOk ? brl(totDis - totUti) : 'Não apurável'} hint={saldoOk ? 'disponibilizado − utilizado' : 'falta informar a utilização de algum mês'} />
              <Kpi label="Meses sem solicitação" value={d.filter((x) => !x.l.length && x.m !== mAtual).length} hint="nos últimos 5 meses fechados" tone="#b45309" />
            </div>
            <Card className="pad"><BarChart labels={meses.map(monthLabel)} series={[{ name: 'Solicitado', color: C.sol, values: chart('sol') }, { name: 'Aprovado', color: C.apr, values: chart('apr') }, { name: 'Disponibilizado', color: C.dis, values: chart('dis') }, { name: 'Utilizado', color: C.uti, values: chart('uti') }]} />
              <p className="muted small">“?” = a etapa existe mas o valor não foi informado. Meses sem solicitação ficam sem barras.</p></Card>
          </Sec>
          <Sec title="Histórico mensal"><Card><table className="mi-tbl static"><thead><tr><th>Mês</th><th className="r">Solicitado</th><th className="r">Aprovado</th><th className="r">Disponibilizado</th><th>Modalidade</th><th className="r">Utilizado</th></tr></thead>
            <tbody>{[...d].reverse().map((x) => <tr key={x.m} onClick={() => x.l[0] && abrirRegistro(x.l[0].id)} style={{ cursor: x.l[0] ? 'pointer' : 'default' }}><td>{monthLong(x.m)}</td>
              {x.l.length ? <><td className="r">{brl(x.sol)}</td><td className="r">{x.apr !== null ? brl(x.apr) : '—'}</td><td className="r">{x.dis !== null ? brl(x.dis) : '—'}</td><td className="small">{[...new Set(x.l.map((r) => r.campos.modalidade).filter(Boolean))].join('/') || '—'}</td><td className="r">{x.uti !== null ? brl(x.uti) : <span className="muted">não informado</span>}</td></> : <td colSpan="5" className="muted">{x.m === mAtual ? 'Sem solicitação ainda neste mês' : 'Não solicitou'}</td>}</tr>)}</tbody></table></Card></Sec>
        </>
      )}
      {sub === 'lista' && <Card><TabelaRegs lista={[...eng].sort((a, b) => b.data.localeCompare(a.data))} /></Card>}
    </>
  );
}
