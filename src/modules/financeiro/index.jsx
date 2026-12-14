import { useMemo, useState } from 'react';
import './financeiro.css';

// Prévia demonstrativa: dados FICTÍCIOS, somente leitura. Não é o sistema financeiro real.
const brl = (n) => Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });
const pad = (n) => String(n).padStart(2, '0');
const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const CATS = ['Projetos', 'Eventos', 'Pessoas e treinamentos', 'Marketing', 'Estrutura e ferramentas'];

function gerar() {
  const h = new Date(); const meses = [];
  for (let i = 5; i >= 0; i--) { const d = new Date(h.getFullYear(), h.getMonth() - i, 1); meses.push({ k: `${d.getFullYear()}-${pad(d.getMonth() + 1)}`, nome: `${MES[d.getMonth()]}/${String(d.getFullYear()).slice(2)}` }); }
  const ent = [18200, 21400, 19800, 24600, 22300, 25100]; const sai = [14900, 16200, 18700, 17300, 19900, 18400];
  const lanc = [];
  meses.forEach((m, i) => {
    const fut = i === 5;
    lanc.push({ data: `${m.k}-05`, desc: 'Recebimento de projetos', cat: 'Projetos', tipo: 'entrada', valor: ent[i] * 0.8, real: !fut });
    lanc.push({ data: `${m.k}-18`, desc: 'Recebimento de eventos e patrocínios', cat: 'Eventos', tipo: 'entrada', valor: ent[i] * 0.2, real: !fut });
    lanc.push({ data: `${m.k}-08`, desc: 'Repasses a consultores', cat: 'Projetos', tipo: 'saida', valor: sai[i] * 0.45, real: !fut });
    lanc.push({ data: `${m.k}-12`, desc: 'Treinamentos e capacitações', cat: 'Pessoas e treinamentos', tipo: 'saida', valor: sai[i] * 0.2, real: !fut });
    lanc.push({ data: `${m.k}-20`, desc: 'Ações de marketing', cat: 'Marketing', tipo: 'saida', valor: sai[i] * 0.15, real: !fut });
    lanc.push({ data: `${m.k}-25`, desc: 'Ferramentas e estrutura', cat: 'Estrutura e ferramentas', tipo: 'saida', valor: sai[i] * 0.1, real: !fut });
    lanc.push({ data: `${m.k}-28`, desc: 'Despesas de eventos', cat: 'Eventos', tipo: 'saida', valor: sai[i] * 0.1, real: !fut });
  });
  return { meses, lanc: lanc.map((l) => ({ ...l, valor: Math.round(l.valor) })).sort((a, b) => a.data.localeCompare(b.data)) };
}
const ORC = { Projetos: 9000, Eventos: 3500, 'Pessoas e treinamentos': 3800, Marketing: 2800, 'Estrutura e ferramentas': 1900 };
const EVENTOS = [
  { nome: 'Jantar de finalização de gestão', data: 'em planejamento', linhas: [['Espaço e buffet', 4200, 0], ['Decoração e som', 900, 0], ['Brindes', 600, 0]] },
  { nome: 'Confraternização de membros', data: 'realizado', linhas: [['Espaço', 1500, 1450], ['Alimentação', 2200, 2350], ['Premiações', 500, 480]] },
  { nome: 'Dia de treinamento interno', data: 'realizado', linhas: [['Local', 800, 800], ['Coffee break', 600, 540], ['Material', 300, 280]] },
];

const Barras = ({ dados }) => {
  const max = Math.max(...dados.flatMap((d) => [d.e, d.s]), 1); const W = 560, H = 190, base = 160, bw = 22;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="fin-chart" role="img" aria-label="Entradas e saídas por mês">
      {[0.25, 0.5, 0.75, 1].map((f) => <line key={f} x1="30" x2={W} y1={base - f * 130} y2={base - f * 130} stroke="#e6eaf0" />)}
      {dados.map((d, i) => { const x = 50 + i * 88; return (<g key={d.nome}>
        <rect x={x} y={base - (d.e / max) * 130} width={bw} height={(d.e / max) * 130} rx="4" fill="#2a8fbd" />
        <rect x={x + bw + 4} y={base - (d.s / max) * 130} width={bw} height={(d.s / max) * 130} rx="4" fill="#f59e0b" />
        <text x={x + bw} y={base + 18} textAnchor="middle" fontSize="12" fill="#6b7686">{d.nome}</text></g>); })}
    </svg>);
};

export default function Financeiro() {
  const [aba, setAba] = useState('dash'); const [ft, setFt] = useState(''); const [fm, setFm] = useState('');
  const { meses, lanc } = useMemo(gerar, []);
  const porMes = meses.map((m) => { const l = lanc.filter((x) => x.data.startsWith(m.k)); return { ...m, e: l.filter((x) => x.tipo === 'entrada').reduce((a, x) => a + x.valor, 0), s: l.filter((x) => x.tipo === 'saida').reduce((a, x) => a + x.valor, 0) }; });
  const atual = porMes[5]; const saldoIni = 12000;
  const saldoAtual = saldoIni + lanc.filter((l) => l.real).reduce((a, l) => a + (l.tipo === 'entrada' ? l.valor : -l.valor), 0);
  const cats = CATS.map((c) => ({ c, v: lanc.filter((l) => l.tipo === 'saida' && l.cat === c && l.data.startsWith(meses[5].k)).reduce((a, l) => a + l.valor, 0) }));
  const maxCat = Math.max(...cats.map((x) => x.v), 1);
  let acc = saldoIni; const fluxo = lanc.map((l) => { acc += l.tipo === 'entrada' ? l.valor : -l.valor; return { ...l, saldo: acc }; });
  const filtr = fluxo.filter((l) => (!ft || l.tipo === ft) && (!fm || l.data.startsWith(fm))).reverse();

  return (
    <div className="fin-root">
      <div className="hub-pg-h"><div><h1>Acompanhamento Financeiro</h1><p className="hub-muted" style={{ margin: '4px 0 0' }}>Dashboard, fluxo, planejamento financeiro e orçamento de eventos.</p></div></div>
      <div className="hub-note"><b>Prévia demonstrativa (MVP):</b> mostra como o acompanhamento financeiro ficará dentro do Hub. Os números são fictícios, a tela é só de consulta e não substitui o sistema financeiro atual.</div>
      <div className="hub-tabs">{[['dash', 'Dashboard'], ['fluxo', 'Fluxo financeiro'], ['plan', 'Planejamento financeiro'], ['eventos', 'Orçamento de eventos']].map(([k, n]) => <button key={k} className={aba === k ? 'on' : ''} onClick={() => setAba(k)}>{n}</button>)}</div>

      {aba === 'dash' && (<>
        <div className="hub-kpis">
          <div className="hub-kpi" style={{ '--t': '#2a8fbd' }}><span>Saldo atual</span><b>{brl(saldoAtual)}</b><em>soma de tudo que já aconteceu</em></div>
          <div className="hub-kpi" style={{ '--t': '#10b981' }}><span>Entradas do mês</span><b>{brl(atual.e)}</b><em>{MES[new Date().getMonth()]}</em></div>
          <div className="hub-kpi" style={{ '--t': '#f59e0b' }}><span>Saídas do mês</span><b>{brl(atual.s)}</b><em>previstas + realizadas</em></div>
          <div className="hub-kpi" style={{ '--t': atual.e - atual.s >= 0 ? '#10b981' : '#ef4444' }}><span>Resultado do mês</span><b>{brl(atual.e - atual.s)}</b><em>entradas − saídas</em></div>
        </div>
        <div className="hub-two">
          <div className="hub-panel pad"><h3>Entradas × saídas (6 meses)</h3><div className="fin-leg"><i style={{ background: '#2a8fbd' }} />Entradas <i style={{ background: '#f59e0b' }} />Saídas</div><Barras dados={porMes} /></div>
          <div className="hub-panel pad"><h3>Despesas do mês por categoria</h3>{cats.map((x) => <div className="hub-bar-row" key={x.c}><span>{x.c}</span><div><i style={{ width: `${(x.v / maxCat) * 100}%` }} /></div><b>{brl(x.v)}</b></div>)}</div>
        </div>
      </>)}

      {aba === 'fluxo' && (<>
        <div className="hub-filters">
          <label><span>Tipo</span><select value={ft} onChange={(e) => setFt(e.target.value)}><option value="">Todos</option><option value="entrada">Entradas</option><option value="saida">Saídas</option></select></label>
          <label><span>Mês</span><select value={fm} onChange={(e) => setFm(e.target.value)}><option value="">Todos</option>{meses.map((m) => <option key={m.k} value={m.k}>{m.nome}</option>)}</select></label>
        </div>
        <div className="hub-panel"><div className="hub-tbl-wrap"><table className="hub-tbl"><thead><tr><th>Data</th><th>Descrição</th><th>Categoria</th><th>Situação</th><th className="r">Valor</th><th className="r">Saldo acumulado</th></tr></thead>
          <tbody>{filtr.map((l, i) => <tr key={i}><td>{l.data.split('-').reverse().join('/')}</td><td>{l.desc}</td><td>{l.cat}</td><td><span className="hub-badge" style={{ '--c': l.real ? '#10b981' : '#9aa3b2' }}><i />{l.real ? 'Realizado' : 'Previsto'}</span></td><td className="r" style={{ color: l.tipo === 'entrada' ? '#0b8f63' : '#b45309' }}>{l.tipo === 'entrada' ? '+' : '−'} {brl(l.valor)}</td><td className="r">{brl(l.saldo)}</td></tr>)}</tbody></table></div></div>
      </>)}

      {aba === 'plan' && (
        <div className="hub-panel pad"><h3>Orçado × realizado no mês, por categoria</h3><p className="hub-muted hub-small">Quanto estava planejado gastar em cada área e quanto já foi usado.</p>
          {CATS.map((c) => { const real = cats.find((x) => x.c === c).v; const orc = ORC[c] + 2000; const p = Math.min(100, (real / orc) * 100); const estourou = real > orc; return (
            <div key={c} className="fin-plan"><div className="fin-plan-h"><b>{c}</b><span className="hub-muted">{brl(real)} de {brl(orc)}</span></div><div className="fin-track"><i style={{ width: `${p}%`, background: estourou ? '#ef4444' : p > 85 ? '#f59e0b' : '#10b981' }} /></div></div>); })}
        </div>)}

      {aba === 'eventos' && EVENTOS.map((ev) => { const o = ev.linhas.reduce((a, l) => a + l[1], 0); const r = ev.linhas.reduce((a, l) => a + l[2], 0); return (
        <div className="hub-panel" key={ev.nome} style={{ marginBottom: 14 }}><div style={{ padding: '16px 20px 0', display: 'flex', justifyContent: 'space-between' }}><h3>{ev.nome}</h3><span className="hub-badge" style={{ '--c': ev.data === 'realizado' ? '#10b981' : '#f59e0b' }}><i />{ev.data === 'realizado' ? 'Realizado' : 'Em planejamento'}</span></div>
          <div className="hub-tbl-wrap"><table className="hub-tbl"><thead><tr><th>Item</th><th className="r">Orçado</th><th className="r">Realizado</th></tr></thead><tbody>{ev.linhas.map((l) => <tr key={l[0]}><td>{l[0]}</td><td className="r">{brl(l[1])}</td><td className="r">{l[2] ? brl(l[2]) : '—'}</td></tr>)}<tr><td><b>Total</b></td><td className="r"><b>{brl(o)}</b></td><td className="r"><b>{r ? brl(r) : '—'}</b></td></tr></tbody></table></div></div>); })}
    </div>
  );
}
