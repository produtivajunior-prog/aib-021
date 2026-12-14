import './index.css';
import { useState } from 'react';
import { Icon } from '../../hub/icons.jsx';
import LinkCard from '../../hub/LinkCard.jsx';

const KEY = 'hubvp.links.v1';
const FINALIDADES = ['Financeiro', 'Processos e operação', 'Pessoas', 'Gasolina', 'Outros'];
const ICONES = ['link', 'wallet', 'form', 'folder', 'users', 'fuel', 'book'];
// Atalhos iniciais: apenas os NOMES já citados. Os endereços ficam vazios até serem informados.
const SEED = [
  ['Financeiro', 'Plataforma de Gestão Financeira', 'Sistema onde ficam os projetos e a gestão financeira.', 'wallet'],
  ['Financeiro', 'Formulário de gestão financeira', 'Formulário da gestão financeira.', 'form'],
  ['Financeiro', 'Solicitação de processo de pagamento', 'Formulário para solicitar um processo de pagamento.', 'form'],
  ['Processos e operação', 'Monday — Processos de pagamento', 'Quadro onde os processos de pagamento são acompanhados.', 'folder'],
  ['Processos e operação', 'Monday — Gestão financeira', 'Quadro da gestão financeira no Monday.', 'folder'],
  ['Processos e operação', 'Cadastro de projetos dos closers', 'Cadastro de projetos realizado pelos closers.', 'folder'],
  ['Pessoas', 'Portal do Membro', 'Carteira PIPJ, pagamentos e reembolsos.', 'users'],
  ['Gasolina', 'Planilha de controle de gasolina', 'Planilha usada no controle de gasolina.', 'form'],
  ['Gasolina', 'Sistema de gasolina', 'Sistema de gasolina utilizado atualmente.', 'fuel'],
].map(([finalidade, nome, desc, icon], i) => ({ id: 's' + i, finalidade, nome, desc, icon, url: null }));

export default function Links() {
  const [itens, setItens] = useState(() => { try { const x = localStorage.getItem(KEY); if (x) return JSON.parse(x); } catch {} return SEED; });
  const gravar = (n) => { setItens(n); try { localStorage.setItem(KEY, JSON.stringify(n)); } catch {} };
  const [q, setQ] = useState(''); const [ed, setEd] = useState(null); const [err, setErr] = useState('');
  const vis = itens.filter((i) => !q || `${i.nome} ${i.desc}`.toLowerCase().includes(q.toLowerCase()));
  const grupos = FINALIDADES.map((f) => ({ f, l: vis.filter((i) => i.finalidade === f) })).filter((g) => g.l.length);
  const salvar = () => {
    if (!ed.nome.trim()) return setErr('Informe o nome do link.');
    if (ed.url && !/^(https?:\/\/|\/)/.test(ed.url.trim())) return setErr('O endereço deve começar com https://');
    const it = { ...ed, nome: ed.nome.trim(), url: ed.url?.trim() || null };
    gravar(ed.id ? itens.map((i) => (i.id === ed.id ? it : i)) : [...itens, { ...it, id: 'l' + Date.now() }]); setEd(null); setErr('');
  };
  const remover = (i) => { if (window.confirm(`Remover "${i.nome}" da Central de Links? Isso não afeta a ferramenta original.`)) gravar(itens.filter((x) => x.id !== i.id)); };
  return (
    <div className="lk-root">
      <div className="hub-pg-h"><div><h1>Central de Links da VP</h1><p className="hub-muted" style={{ margin: '4px 0 0' }}>Atalhos para os sistemas e ferramentas usados pela VP, organizados por finalidade.</p></div>
        <button className="hub-btn primary" onClick={() => { setErr(''); setEd({ nome: '', desc: '', url: '', finalidade: FINALIDADES[0], icon: 'link' }); }}><Icon name="plus" />Novo link</button></div>
      <div className="hub-note"><b>Importante:</b> aqui são apenas atalhos. O Hub não se conecta às ferramentas nem altera nada nelas. Os links ficam salvos só neste navegador. Cards em "Link a configurar" esperam o endereço real: clique em Editar para preencher.</div>
      <div className="hub-filters"><label style={{ flex: 1 }}><span>Buscar</span><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Digite o nome da ferramenta" /></label></div>
      {grupos.length === 0 && <div className="hub-empty">Nenhum link encontrado.</div>}
      {grupos.map((g) => (
        <section key={g.f} style={{ marginBottom: 22 }}><h3 style={{ margin: '0 0 10px' }}>{g.f}</h3>
          <div className="hub-links">{g.l.map((i) => <LinkCard key={i.id} item={i} acao={<span className="lk-act" onClick={(e) => e.preventDefault()}><button className="hub-btn sm ghost" onClick={(e) => { e.preventDefault(); setErr(''); setEd({ ...i, url: i.url || '' }); }}>Editar</button><button className="hub-btn sm ghost" onClick={(e) => { e.preventDefault(); remover(i); }}>Remover</button></span>} />)}</div></section>))}
      {ed && (
        <div className="hub-overlay" onMouseDown={(e) => e.target === e.currentTarget && setEd(null)}>
          <div className="hub-modal"><div className="hub-modal-h"><h3>{ed.id ? 'Editar link' : 'Novo link'}</h3><button onClick={() => setEd(null)} aria-label="Fechar">×</button></div>
            <div className="hub-modal-b">
              <label className="hub-field full"><span>Nome *</span><input value={ed.nome} onChange={(e) => setEd({ ...ed, nome: e.target.value })} /></label>
              <label className="hub-field full"><span>Descrição curta</span><input value={ed.desc} onChange={(e) => setEd({ ...ed, desc: e.target.value })} /></label>
              <label className="hub-field full"><span>Endereço (começa com https://) — deixe vazio se ainda não tiver</span><input value={ed.url} onChange={(e) => setEd({ ...ed, url: e.target.value })} placeholder="https://" /></label>
              <label className="hub-field"><span>Finalidade</span><select value={ed.finalidade} onChange={(e) => setEd({ ...ed, finalidade: e.target.value })}>{FINALIDADES.map((f) => <option key={f}>{f}</option>)}</select></label>
              <label className="hub-field"><span>Ícone</span><select value={ed.icon} onChange={(e) => setEd({ ...ed, icon: e.target.value })}>{ICONES.map((f) => <option key={f}>{f}</option>)}</select></label>
              {err && <div className="hub-err full">{err}</div>}
            </div><div className="hub-modal-f"><button className="hub-btn ghost" onClick={() => setEd(null)}>Cancelar</button><button className="hub-btn primary" onClick={salvar}>Salvar</button></div></div></div>)}
    </div>
  );
}
