import { Fragment, useState } from 'react';
import { Icon, Mark } from '../../hub/icons.jsx';
import { Campo, Janela } from '../../hub/ui.jsx';
import { useLocal } from '../../hub/useLocal.js';
import { SEED_PROCESSOS, SEED_SIGLAS } from './seed.js';
import './index.css';

const PAPEIS = { MEMBRO: 'membro', ASSESSOR: 'assessor', TERCEIRIZADA: 'terc', GERENTE: 'gerente', DIRETOR: 'diretor', 'DIRETOR VP': 'diretor', AUTOMAÇÃO: 'sist', SISTEMA: 'sist' };
const linhas = (t) => (t || '').split('\n').map((s) => s.trim()).filter(Boolean);
// **negrito** e `destaque`
const Rico = ({ t }) => t.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((p, i) => p.startsWith('**') ? <b key={i}>{p.slice(2, -2)}</b> : p.startsWith('`') ? <code key={i} className="pr-chip">{p.slice(1, -1)}</code> : <Fragment key={i}>{p}</Fragment>);

function parse(txt) {
  const out = []; let passos = null; let n = 0;
  for (const raw of (txt || '').split('\n')) {
    const l = raw.trim(); if (!l) continue;
    if (l.startsWith('## ')) { out.push({ t: 'sub', x: l.slice(3) }); passos = null; n = 0; }
    else if (l.startsWith('# ')) { out.push({ t: 'fase', x: l.slice(2) }); passos = null; n = 0; }
    else if (l.startsWith('@desvio ')) { const d = { t: 'desvio', x: l.slice(8), passos: [] }; out.push(d); passos = d.passos; n = 0; }
    else if (l.startsWith('!! ')) out.push({ t: 'aviso', tom: 'err', x: l.slice(3) });
    else if (l.startsWith('! ')) out.push({ t: 'aviso', tom: 'warn', x: l.slice(2) });
    else if (l.startsWith('|')) { const cel = l.split('|').slice(1).map((c) => c.trim()); const u = out[out.length - 1]; if (u && u.t === 'tabela') u.l.push(cel); else out.push({ t: 'tabela', l: [cel] }); }
    else {
      const m = l.match(/^([A-ZÁÉÍÓÚÂÊÔÃÕÇ]{3,}(?: [A-Z]{1,4})?):\s+(.*)$/); const p = m ? { papel: m[1], x: m[2] } : { papel: '', x: l.replace(/^- /, '') };
      p.n = ++n; if (passos) passos.push(p); else out.push({ t: 'passo', ...p });
    }
  }
  return out;
}
const Passo = ({ p }) => <div className="pr-passo"><i>{p.n}</i><div>{p.papel && <span className={'pr-papel ' + (PAPEIS[p.papel] || 'outro')}>{p.papel}</span>} <Rico t={p.x} /></div></div>;
const Titulo = ({ children }) => <h2 className="pr-h2"><Icon name="chart" />{children}</h2>;

function Corpo({ txt }) {
  const b = parse(txt); let f = 0; const el = [];
  for (let i = 0; i < b.length; i++) {
    const x = b[i];
    if (x.t === 'fase') el.push(<h3 key={i} className="pr-fase"><i>{++f}</i>{x.x}</h3>);
    else if (x.t === 'sub') el.push(<h3 key={i} className="pr-sub">{x.x}</h3>);
    else if (x.t === 'passo') el.push(<Passo key={i} p={x} />);
    else if (x.t === 'tabela') el.push(<div key={i} className="pr-tab-wrap"><table className="pr-tab"><thead><tr>{x.l[0].map((c, j) => <th key={j}>{c}</th>)}</tr></thead><tbody>{x.l.slice(1).map((r, j) => <tr key={j}>{r.map((c, k) => k === 0 ? <th key={k}>{c}</th> : <td key={k}>{c}</td>)}</tr>)}</tbody></table></div>);
    else if (x.t === 'desvio') {
      const prox = b[i + 1]; const junto = prox && prox.t === 'aviso';
      const card = <div className="pr-desvio"><span className="pr-pilula">{x.x}</span>{x.passos.map((p, j) => <Passo key={j} p={p} />)}</div>;
      if (junto) { el.push(<div key={i} className="pr-par">{card}<Aviso a={prox} /></div>); i++; } else el.push(<Fragment key={i}>{card}</Fragment>);
    } else if (x.t === 'aviso') el.push(<Aviso key={i} a={x} />);
  }
  const m = []; // agrupa avisos seguidos lado a lado
  for (let i = 0; i < el.length; i++) { const e = el[i]; if (e.type === Aviso && el[i + 1]?.type === Aviso) { m.push(<div key={'g' + i} className="pr-par">{e}{el[i + 1]}</div>); i++; } else m.push(e); }
  return <>{m}</>;
}
function Aviso({ a }) {
  const m = a.x.match(/^\*\*([^*]+)\*\*\s*(.*)$/);
  return <div className={'pr-aviso ' + a.tom}><Icon name="info" /><p>{m ? <><b>{m[1]}</b> {m[2]}</> : <Rico t={a.x} />}</p></div>;
}

const VAZIO = { nome: '', publico: 'Para o membro', desc: '', intro: '', quem: '', quando: '', ferramentas: '', corpo: '', fluxo: '' };

export default function Processos() {
  const [procs, setProcs] = useLocal('hubvp.processos.v2', () => SEED_PROCESSOS);
  const [siglas, setSiglas] = useLocal('hubvp.processos.siglas.v1', () => SEED_SIGLAS);
  const [aba, setAba] = useState('geral'); const [ed, setEd] = useState(null); const [edS, setEdS] = useState(null);
  const P = procs.find((p) => p.id === aba);
  const salvar = () => {
    if (!ed.nome.trim()) return setEd({ ...ed, erro: 'Informe o nome do processo.' });
    const n = { ...ed }; delete n.erro; const id = n.id || 'p' + Date.now();
    setProcs((p) => (n.id ? p.map((x) => (x.id === n.id ? n : x)) : [...p, { ...n, id }])); setEd(null); setAba(id);
  };
  const remover = (p) => { if (window.confirm(`Remover o processo "${p.nome}" da Central? Os arquivos originais não são apagados.`)) { setProcs((x) => x.filter((y) => y.id !== p.id)); setAba('geral'); } };
  const Lista = ({ t, titulo }) => linhas(t).length > 0 && <div className="pr-info"><span className="pr-pilula">{titulo}</span><ul>{linhas(t).map((l, i) => <li key={i}>{l}</li>)}</ul></div>;

  return (
    <div className="pr-root">
      <div className="pr-hero">
        <div className="pr-eyebrow"><Mark />PRODUTIVA JÚNIOR · NÚCLEO DA VICE-PRESIDÊNCIA</div>
        <h1>Processos do <em>Núcleo</em></h1>
        <p>Aqui estão detalhados, passo a passo, os processos que o núcleo executa. Cada processo tem a explicação em texto, quem participa de cada etapa e, quando houver, o fluxograma completo para abrir em uma nova aba.</p>
        <div className="pr-chips"><span><b>{procs.length}</b> processos</span><span><b>{procs.filter((p) => p.fluxo).length}</b> fluxogramas anexados</span></div>
      </div>
      <nav className="pr-tabs">
        <button className={aba === 'geral' ? 'on' : ''} onClick={() => setAba('geral')}>Visão geral</button>
        {procs.map((p) => <button key={p.id} className={aba === p.id ? 'on' : ''} onClick={() => setAba(p.id)}>{p.nome.replace('Fechamento financeiro mensal', 'Fechamento mensal').replace('Adição de saldo no Caju', 'Saldo no Caju')}</button>)}
        <button className={aba === 'siglas' ? 'on' : ''} onClick={() => setAba('siglas')}>Siglas e ferramentas</button>
        <button className="pr-novo" onClick={() => setEd({ ...VAZIO })}><Icon name="plus" />Novo processo</button>
      </nav>

      <div className="pr-pag">
        {aba === 'geral' && (<>
          <Titulo>Visão geral</Titulo>
          <p className="pr-lead">{procs.length} processos concentram o dia a dia financeiro do núcleo. Escolha um para ir direto à explicação.</p>
          <div className="pr-cards">{procs.map((p) => <button key={p.id} className="pr-card" onClick={() => setAba(p.id)}><span className="pr-pilula">{p.publico}</span><b>{p.nome}</b><span className="pr-d">{p.desc}</span><span className="pr-ver">Ver processo →</span></button>)}</div>
          <h3 className="pr-sub">Como ler um fluxograma</h3>
          <div className="pr-leg">
            <div><i className="c1" />Círculo verde: onde o processo começa</div><div><i className="c2" />Círculo vermelho: onde o processo termina</div>
            <div><i className="c3" />Retângulo: uma tarefa a ser feita</div><div><i className="c4" />Losango com X: uma pergunta. O caminho segue por Sim ou Não</div>
            <div><i className="c5" />Faixas horizontais: cada faixa é uma pessoa ou área responsável</div></div>
        </>)}

        {P && (<>
          <div className="pr-topo"><Titulo>{P.nome}</Titulo><span className="pr-acoes"><button className="hub-btn sm ghost" onClick={() => setEd({ ...VAZIO, ...P })}>Editar</button><button className="hub-btn sm ghost" onClick={() => remover(P)}>Remover</button></span></div>
          {P.intro && <p className="pr-lead">{P.intro}</p>}
          {(linhas(P.quem).length + linhas(P.quando).length + linhas(P.ferramentas).length) > 0 && <div className="pr-infos"><Lista t={P.quem} titulo="Quem participa" /><Lista t={P.quando} titulo="Quando acontece" /><Lista t={P.ferramentas} titulo="Ferramentas" /></div>}
          <Corpo txt={P.corpo} />
          <h3 className="pr-sub">Fluxograma: {P.nome}</h3>
          {P.fluxo ? <p><a className="hub-btn primary" href={P.fluxo} target={P.fluxo.startsWith('/') ? undefined : '_blank'} rel="noopener noreferrer"><Icon name="ext" />Abrir fluxograma em nova aba</a> <span className="hub-muted hub-small">Na nova aba você pode dar zoom e rolar para ver os detalhes.</span></p>
            : <p className="hub-muted">Fluxograma ainda não anexado. Para anexar, clique em Editar e informe o endereço (ou o caminho de um arquivo em <code className="pr-chip">public/processos/</code>).</p>}
        </>)}

        {aba === 'siglas' && (<>
          <div className="pr-topo"><Titulo>Siglas e ferramentas</Titulo><span className="pr-acoes"><button className="hub-btn sm ghost" onClick={() => setEdS(siglas)}>Editar</button></span></div>
          <div className="pr-tab-wrap"><table className="pr-tab"><thead><tr><th>Termo</th><th>O que é</th></tr></thead><tbody>{linhas(siglas).map((l, i) => { const k = l.indexOf(':'); return <tr key={i}><th>{l.slice(0, k)}</th><td>{l.slice(k + 1).trim()}</td></tr>; })}</tbody></table></div>
        </>)}
      </div>

      {ed && <Janela titulo={ed.id ? 'Editar processo' : 'Novo processo'} onFechar={() => setEd(null)} onSalvar={salvar} erro={ed.erro}>
        <Campo label="Nome do processo *"><input value={ed.nome} onChange={(e) => setEd({ ...ed, nome: e.target.value })} /></Campo>
        <Campo label="Para quem"><select value={ed.publico} onChange={(e) => setEd({ ...ed, publico: e.target.value })}><option>Para o membro</option><option>Interno do núcleo</option></select></Campo>
        <Campo label="Resumo (aparece no cartão da visão geral)" full><input value={ed.desc} onChange={(e) => setEd({ ...ed, desc: e.target.value })} /></Campo>
        <Campo label="Explicação do processo" full><textarea rows={3} value={ed.intro} onChange={(e) => setEd({ ...ed, intro: e.target.value })} /></Campo>
        <Campo label="Quem participa (um por linha)"><textarea rows={3} value={ed.quem} onChange={(e) => setEd({ ...ed, quem: e.target.value })} /></Campo>
        <Campo label="Quando acontece (um por linha)"><textarea rows={3} value={ed.quando} onChange={(e) => setEd({ ...ed, quando: e.target.value })} /></Campo>
        <Campo label="Ferramentas (uma por linha)" full><textarea rows={3} value={ed.ferramentas} onChange={(e) => setEd({ ...ed, ferramentas: e.target.value })} /></Campo>
        <Campo label="Etapas e passos" full><textarea rows={10} value={ed.corpo} onChange={(e) => setEd({ ...ed, corpo: e.target.value })} className="pr-mono" /></Campo>
        <p className="hub-muted hub-small full" style={{ margin: 0 }}>Como escrever: <code className="pr-chip"># Título</code> cria uma fase numerada; <code className="pr-chip">ASSESSOR: texto</code> cria um passo com o papel de quem faz; <code className="pr-chip">! texto</code> cria um aviso amarelo (<code className="pr-chip">!!</code> vermelho); <code className="pr-chip">@desvio Título</code> abre um quadro de desvio; <code className="pr-chip">| a | b</code> cria uma tabela. Use **negrito** para destacar.</p>
        <Campo label="Fluxograma (endereço ou caminho, ex.: /processos/nome/fluxo.html)" full><input value={ed.fluxo} onChange={(e) => setEd({ ...ed, fluxo: e.target.value })} /></Campo></Janela>}
      {edS !== null && <Janela titulo="Editar siglas e ferramentas" onFechar={() => setEdS(null)} onSalvar={() => { setSiglas(edS); setEdS(null); }}>
        <Campo label="Uma por linha, no formato TERMO: explicação" full><textarea rows={12} value={edS} onChange={(e) => setEdS(e.target.value)} /></Campo></Janela>}
    </div>
  );
}
