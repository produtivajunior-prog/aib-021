import { useState } from 'react';
import { Icon } from '../../hub/icons.jsx';
import { Campo, Janela, useAviso } from '../../hub/ui.jsx';
import { useLocal, brl, fmtData, hojeISO, uid } from '../../hub/useLocal.js';
import './index.css';

// Colunas como no quadro "Processos de Pagamento" do Monday. A coluna à esquerda de "Pago urgente" não aparecia por inteiro na imagem enviada.
const COLUNAS = [['urgente', 'PAGO URGENTE', '#ff5ac4'], ['aprovado', 'APROVADO', '#33d391'], ['lancado', 'LANÇADO', '#79a8ff'], ['pago', 'PAGO', '#b0de52'], ['recusado', 'RECUSADO', '#e8697d']];
const TIPOS = ['PAGAMENTO', 'REEMBOLSO'];
const seed = () => {
  const h = hojeISO(); const c = (titulo, tipo, desc, valor, quem, col) => ({ id: uid(), titulo, tipo, desc, valor, quem, col, data: h });
  return [
    c('Incoming form answer', 'PAGAMENTO', 'Fornecedor de buffet (1/2)', 1125, 'Carolina Abreu', 'pago'),
    c('Incoming form answer', 'PAGAMENTO', 'Fornecedor de buffet (2/2)', 1125, 'Carolina Abreu', 'pago'),
    c('Incoming form answer', 'REEMBOLSO', 'Auxílio-alimentação', 30, 'Rafael Souza', 'recusado'),
    c('Reembolso Gasolina (Área do Membro)', 'REEMBOLSO', 'Reembolso Gasolina, visita ao cliente', 7.06, 'Thiago Ribeiro', 'lancado'),
    c('Reembolso Gasolina (Área do Membro)', 'REEMBOLSO', 'Reembolso Gasolina, reunião de prospecção', 9.64, 'Thiago Ribeiro', 'lancado'),
    c('Incoming form answer', 'PAGAMENTO', 'Material para evento', 210, 'Mariana Duarte', 'aprovado'),
  ];
};
export default function Pagamentos() {
  const [cards, setCards] = useLocal('hubvp.pagamentos.v1', seed);
  const [q, setQ] = useState(''); const [ft, setFt] = useState(''); const [ed, setEd] = useState(null); const [arr, setArr] = useState(null); const [aviso, avisar] = useAviso();
  const mover = (id, col) => setCards((p) => p.map((x) => (x.id === id ? { ...x, col } : x)));
  const vis = cards.filter((x) => (!ft || x.tipo === ft) && (!q || `${x.titulo} ${x.desc} ${x.quem}`.toLowerCase().includes(q.toLowerCase())));
  const salvar = () => {
    if (!ed.desc.trim() || !ed.quem.trim() || !(Number(ed.valor) > 0)) return setEd({ ...ed, erro: 'Preencha descrição, responsável e um valor maior que zero.' });
    const n = { ...ed, valor: Number(ed.valor) }; delete n.erro;
    setCards((p) => (ed.id ? p.map((x) => (x.id === ed.id ? n : x)) : [{ ...n, id: uid(), data: hojeISO() }, ...p])); setEd(null); avisar('Salvo');
  };
  const total = (col) => vis.filter((x) => x.col === col).reduce((a, x) => a + x.valor, 0);
  return (
    <div className="pg-root">
      <div className="hub-pg-h"><div><h1>Processos de Pagamento</h1><p className="hub-muted" style={{ margin: '4px 0 0' }}>Kanban dos pagamentos e reembolsos, como no quadro do Monday. Arraste o cartão para mudar de coluna.</p></div>
        <button className="hub-btn primary" onClick={() => setEd({ titulo: 'Incoming form answer', tipo: 'PAGAMENTO', desc: '', valor: '', quem: '', col: 'lancado' })}><Icon name="plus" />Novo cartão</button></div>
      <div className="hub-note"><b>Prévia:</b> mostra como o quadro ficará quando for migrado para o Hub. O quadro real continua no Monday e não é alterado por aqui. Os dados são fictícios e ficam salvos só neste navegador.</div>
      <div className="hub-filters"><label style={{ flex: 1 }}><span>Buscar</span><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Descrição ou pessoa" /></label>
        <label><span>Tipo</span><select value={ft} onChange={(e) => setFt(e.target.value)}><option value="">Todos</option>{TIPOS.map((t) => <option key={t}>{t}</option>)}</select></label></div>
      <div className="pg-board">
        {COLUNAS.map(([k, nome, cor]) => (
          <div key={k} className="pg-col" onDragOver={(e) => e.preventDefault()} onDrop={() => { if (arr) mover(arr, k); setArr(null); }}>
            <div className="pg-col-h" style={{ background: cor }}><b>{nome}</b><span>{vis.filter((x) => x.col === k).length}</span></div>
            <div className="pg-col-sum">{brl(total(k))}</div>
            <div className="pg-col-b">
              {vis.filter((x) => x.col === k).map((x) => (
                <div key={x.id} className="pg-card" draggable onDragStart={() => setArr(x.id)} onDragEnd={() => setArr(null)}>
                  <div className="pg-t">{x.titulo}</div>
                  <span className={'pg-tag ' + x.tipo.toLowerCase()}>{x.tipo}</span>
                  <div className="pg-d">{x.desc}</div>
                  <div className="pg-v">{brl(x.valor)}</div>
                  <div className="pg-f"><span className="pg-p">{x.quem}</span><span className="hub-muted hub-small">{fmtData(x.data)}</span></div>
                  <div className="pg-act"><select value={x.col} onChange={(e) => mover(x.id, e.target.value)} aria-label="Mover para">{COLUNAS.map(([kk, nn]) => <option key={kk} value={kk}>{nn}</option>)}</select><button className="hub-btn sm ghost" onClick={() => setEd({ ...x })}>Editar</button></div>
                </div>))}
              {vis.filter((x) => x.col === k).length === 0 && <div className="pg-vazio">Sem cartões</div>}
            </div>
          </div>))}
      </div>
      {ed && <Janela titulo={ed.id ? 'Editar cartão' : 'Novo cartão'} onFechar={() => setEd(null)} onSalvar={salvar} erro={ed.erro}>
        <Campo label="Tipo"><select value={ed.tipo} onChange={(e) => setEd({ ...ed, tipo: e.target.value })}>{TIPOS.map((t) => <option key={t}>{t}</option>)}</select></Campo>
        <Campo label="Coluna"><select value={ed.col} onChange={(e) => setEd({ ...ed, col: e.target.value })}>{COLUNAS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></Campo>
        <Campo label="Descrição *" full><input value={ed.desc} onChange={(e) => setEd({ ...ed, desc: e.target.value })} /></Campo>
        <Campo label="Valor (R$) *"><input type="number" min="0" step="0.01" value={ed.valor} onChange={(e) => setEd({ ...ed, valor: e.target.value })} /></Campo>
        <Campo label="Responsável *"><input value={ed.quem} onChange={(e) => setEd({ ...ed, quem: e.target.value })} /></Campo></Janela>}
      {aviso}
    </div>
  );
}
