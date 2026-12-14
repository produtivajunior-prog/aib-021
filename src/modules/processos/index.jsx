import './index.css';
import { useState } from 'react';
import { Icon } from '../../hub/icons.jsx';

const KEY = 'hubvp.processos.v1';
const VAZIO = { nome: '', desc: '', como: '', guia: '', docs: '', apoio: '' };
const linhas = (t) => (t || '').split('\n').map((s) => s.trim()).filter(Boolean);
const ehUrl = (s) => /^(https?:\/\/|\/)/.test(s);
const Lk = ({ s }) => { const [nome, url] = s.includes('|') ? s.split('|').map((x) => x.trim()) : [s, s]; return ehUrl(url) ? <a href={url} target={url.startsWith('/') ? undefined : '_blank'} rel="noopener noreferrer">{nome}</a> : <span>{s}</span>; };

export default function Processos() {
  const [itens, setItens] = useState(() => { try { const x = localStorage.getItem(KEY); if (x) return JSON.parse(x); } catch {} return []; });
  const gravar = (n) => { setItens(n); try { localStorage.setItem(KEY, JSON.stringify(n)); } catch {} };
  const [ed, setEd] = useState(null); const [sel, setSel] = useState(null); const [err, setErr] = useState('');
  const salvar = () => {
    if (!ed.nome.trim()) return setErr('Informe o nome do processo.');
    gravar(ed.id ? itens.map((i) => (i.id === ed.id ? ed : i)) : [...itens, { ...ed, id: 'p' + Date.now() }]); setEd(null); setErr('');
  };
  const rem = (p) => { if (window.confirm(`Remover o processo "${p.nome}" da Central? Os arquivos originais não são apagados.`)) { gravar(itens.filter((x) => x.id !== p.id)); setSel(null); } };
  const P = itens.find((i) => i.id === sel);
  const T = (k, l, ph) => <label className="hub-field full"><span>{l}</span><textarea rows={3} value={ed[k]} placeholder={ph} onChange={(e) => setEd({ ...ed, [k]: e.target.value })} /></label>;
  return (
    <div className="pr-root">
      <div className="hub-pg-h"><div><h1>Central de Processos</h1><p className="hub-muted" style={{ margin: '4px 0 0' }}>Documentos, execuções guiadas, explicações e materiais de apoio de cada processo da Produtiva Jr.</p></div>
        <button className="hub-btn primary" onClick={() => { setErr(''); setEd({ ...VAZIO }); }}><Icon name="plus" />Novo processo</button></div>
      {P ? (<>
        <button className="hub-btn ghost sm" onClick={() => setSel(null)}>← Voltar</button>
        <div className="hub-panel pad" style={{ margin: '12px 0' }}><div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}><div><h2 style={{ margin: 0 }}>{P.nome}</h2><p className="hub-muted">{P.desc}</p></div><div style={{ display: 'flex', gap: 8 }}><button className="hub-btn ghost sm" onClick={() => { setErr(''); setEd({ ...P }); }}>Editar</button><button className="hub-btn ghost sm" onClick={() => rem(P)}>Remover</button></div></div>
          {P.como && <><h3>Como funciona</h3><p style={{ whiteSpace: 'pre-wrap' }}>{P.como}</p></>}
          {[['guia', 'Execução guiada (arquivo HTML)'], ['docs', 'Documentos'], ['apoio', 'Materiais de apoio']].map(([k, t]) => linhas(P[k]).length > 0 && <div key={k}><h3>{t}</h3><ul className="pr-ul">{linhas(P[k]).map((s, i) => <li key={i}><Lk s={s} /></li>)}</ul></div>)}</div>
      </>) : itens.length === 0 ? (
        <div className="hub-panel pad pr-vazio"><Icon name="book" /><h3>Nenhum processo cadastrado ainda</h3>
          <p className="hub-muted">Esta central está pronta para receber os processos, mas começa vazia de propósito: nada foi inventado. Quando tiver os documentos, os arquivos de execução guiada e os materiais de apoio, clique em <b>Novo processo</b> e informe o nome, a explicação e os links.</p>
          <p className="hub-muted hub-small">Para arquivos HTML de execução guiada, coloque-os na pasta <code>public/processos/</code> do projeto e informe o caminho, por exemplo <code>/processos/pagamento/index.html</code>. Os dados ficam salvos só neste navegador.</p></div>
      ) : <div className="hub-links">{itens.map((p) => <div key={p.id} className="hub-link" style={{ cursor: 'pointer' }} onClick={() => setSel(p.id)}><span className="hl-ic"><Icon name="book" /></span><div className="hl-tx"><b>{p.nome}</b><span>{p.desc}</span></div><span className="hl-st">Abrir processo</span></div>)}</div>}
      {ed && (
        <div className="hub-overlay" onMouseDown={(e) => e.target === e.currentTarget && setEd(null)}>
          <div className="hub-modal"><div className="hub-modal-h"><h3>{ed.id ? 'Editar processo' : 'Novo processo'}</h3><button onClick={() => setEd(null)} aria-label="Fechar">×</button></div>
            <div className="hub-modal-b">
              <label className="hub-field full"><span>Nome do processo *</span><input value={ed.nome} onChange={(e) => setEd({ ...ed, nome: e.target.value })} /></label>
              <label className="hub-field full"><span>Descrição curta</span><input value={ed.desc} onChange={(e) => setEd({ ...ed, desc: e.target.value })} /></label>
              {T('como', 'Como funciona (explicação)')}
              {T('guia', 'Execução guiada — um link por linha', '/processos/nome/index.html')}
              {T('docs', 'Documentos — um link por linha (use "Nome | https://…")', 'Manual do processo | https://…')}
              {T('apoio', 'Materiais de apoio — um por linha')}
              {err && <div className="hub-err full">{err}</div>}
            </div><div className="hub-modal-f"><button className="hub-btn ghost" onClick={() => setEd(null)}>Cancelar</button><button className="hub-btn primary" onClick={salvar}>Salvar</button></div></div></div>)}
    </div>
  );
}
