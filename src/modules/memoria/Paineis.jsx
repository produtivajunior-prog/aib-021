import { CATS, NUCLEOS, STATUS } from './constants.js';
import { addMonths, brl, monthKey, monthLabel, num, aberto, situacaoPrazo, alertasDe } from './logic.js';
import { useMi } from './store.jsx';
import { BarChart, Card, Empty, Kpi, Sec } from './ui.jsx';

const Barras = ({ itens, total }) => {
  const max = Math.max(1, ...itens.map((i) => i.n));
  return <div>{itens.map((i) => <div className="bar-row" key={i.nome}><span>{i.nome}</span><div><i style={{ width: (i.n / max) * 100 + '%', background: i.cor }} /></div><b>{i.n}</b></div>)}</div>;
};
const NUCCOR = { pres: '#0f766e', gp: '#2a8fbd', com: '#f59e0b', proj: '#7e3ff2', cs: '#ef4444' };

export default function Paineis() {
  const { regs, hoje, isVP, perfil } = useMi();
  const por = (t) => regs.filter((r) => r.tipo === t); const cnt = (l, st) => l.filter((r) => r.status === st).length;
  const raf = por('raf'); const jan = por('jantar'); const rec = por('reconhecimento'); const eng = por('engajamento'); const pen = por('pendencia'); const dec = por('decisao');
  const mAtual = monthKey(hoje); const meses = Array.from({ length: 6 }, (_, i) => addMonths(mAtual, i - 5)); const meses12 = Array.from({ length: 12 }, (_, i) => addMonths(mAtual, i - 11));
  const nucs = NUCLEOS.filter((n) => n.id !== 'vp' && (isVP || n.id === perfil.nucleoId));
  const janReal = jan.filter((r) => r.status === 'realizado'); const comValor = janReal.filter((r) => num(r.campos.valorGasto) !== null);
  const consult = [...new Set(rec.map((r) => r.campos.consultor))].map((nome) => ({ nome, l: rec.filter((r) => r.campos.consultor === nome) })).sort((a, b) => b.l.length - a.l.length);
  const bonif = rec.filter((r) => r.campos.temBonificacao === 'Sim');
  const vencidas = bonif.filter((r) => r.status === 'aguardando_solicitacao' && situacaoPrazo(r, hoje)?.nivel === 'venc');
  const mesDis = (n, m) => eng.filter((r) => r.nucleoId === n && r.campos.mesRef === m).reduce((a, r) => a + (num(r.campos.valorDisponibilizado) || 0), 0);
  const nSol = (m) => new Set(eng.filter((r) => r.campos.mesRef === m && r.status !== 'cancelada').map((r) => r.nucleoId)).size;
  return (
    <>
      <div className="pg-h"><div><h2>Painéis e indicadores</h2><p className="muted">Todos os números abaixo vêm dos registros. O que não foi registrado aparece como “não informado”.</p></div></div>

      <Sec title="Projetos: RAF e jantar de finalização" sub="Responde: quais projetos já tiveram, o que está previsto e o que ficou pelo caminho">
        <div className="two">
          <Card className="pad"><h4>RAFs por situação</h4><Barras itens={['previsto', 'adiado', 'realizado', 'cancelado'].map((k) => ({ nome: STATUS[k].label, n: cnt(raf, k), cor: STATUS[k].color }))} /></Card>
          <Card className="pad"><h4>Jantares de finalização por situação</h4><Barras itens={['previsto', 'realizado', 'cancelado'].map((k) => ({ nome: STATUS[k].label, n: cnt(jan, k), cor: STATUS[k].color }))} />
            <p className="small muted top">{janReal.length ? <>Valor gasto informado: <b>{brl(comValor.reduce((a, r) => a + num(r.campos.valorGasto), 0))}</b> em {comValor.length} de {janReal.length} jantar(es) realizado(s){comValor.length < janReal.length ? '. Os demais estão sem valor informado, por isso o total não representa todos os jantares.' : '.'}</> : 'Nenhum jantar realizado.'}</p></Card>
        </div>
      </Sec>

      <Sec title="Reconhecimentos e bonificações" sub="Quem foi reconhecido, quem solicitou e o que está pendente">
        <div className="kpis">
          <Kpi label="Reconhecimentos" value={rec.length} hint={`${consult.length} consultor(es)`} tone="#2a8fbd" />
          <Kpi label="Com bonificação" value={bonif.length} hint={`${bonif.filter((r) => ['solicitada', 'paga'].includes(r.status)).length} solicitada(s) ou paga(s)`} tone="#10b981" />
          <Kpi label="Aguardando solicitação" value={cnt(rec, 'aguardando_solicitacao')} hint={`${vencidas.length} com prazo vencido`} tone={vencidas.length ? '#ef4444' : '#f59e0b'} />
        </div>
        <div className="two">
          <Card className="pad"><h4>Reconhecimentos por consultor</h4>{consult.length ? <Barras itens={consult.map((c) => ({ nome: c.nome, n: c.l.length, cor: '#2a8fbd' }))} /> : <Empty>Sem dados.</Empty>}</Card>
          <Card className="pad"><h4>Bonificações por situação</h4><Barras itens={['aguardando_solicitacao', 'solicitada', 'paga'].map((k) => ({ nome: STATUS[k].label, n: cnt(bonif, k), cor: STATUS[k].color }))} /></Card>
        </div>
      </Sec>

      <Sec title="Engajamento dos núcleos" sub="Valores disponibilizados por mês e quantos núcleos solicitaram">
        <div className="two">
          <Card className="pad"><h4>Disponibilizado por mês e núcleo</h4><BarChart compact labels={meses.map(monthLabel)} series={nucs.map((n) => ({ name: n.nome, color: NUCCOR[n.id], values: meses.map((m) => mesDis(n.id, m)) }))} /></Card>
          <Card className="pad"><h4>Núcleos que solicitaram por mês</h4><BarChart compact money={false} labels={meses.map(monthLabel)} series={[{ name: `Núcleos (de ${nucs.length})`, color: '#7e3ff2', values: meses.map(nSol) }]} />
            <p className="small muted">Valores “utilizados” só entram quando o núcleo informa. Sem isso, o saldo não é calculado.</p></Card>
        </div>
      </Sec>

      <div className="two">
        <Sec title="Pendências institucionais por situação"><Card className="pad"><Barras itens={[['aberta', 'Em aberto'], ['andamento', 'Em andamento'], ['aguardando_terceiros', 'Aguardando terceiros'], ['concluida', 'Concluídas']].map(([k, n]) => ({ nome: n, n: cnt(pen, k), cor: STATUS[k].color })).concat([{ nome: 'Atrasadas', n: pen.filter((r) => aberto(r) && alertasDe(r, hoje).some((a) => a.nivel === 'red')).length, cor: '#ef4444' }])} /></Card></Sec>
        <Sec title="Decisões registradas por mês"><Card className="pad"><BarChart compact money={false} height={190} labels={meses12.map(monthLabel)} series={[{ name: 'Decisões', color: '#2a8fbd', values: meses12.map((m) => dec.filter((r) => r.data.slice(0, 7) === m).length) }]} />
          <p className="small muted">{dec.filter((r) => r.data.slice(0, 7) < meses12[0]).length} decisão(ões) mais antiga(s) (gestões anteriores) não aparecem no gráfico, mas continuam na busca.</p></Card></Sec>
      </div>
    </>
  );
}
