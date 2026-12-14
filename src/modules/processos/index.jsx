import './index.css';
import { useState } from 'react';
import { Icon } from '../../hub/icons.jsx';

const KEY = 'hubvp.processos.v1';
const VAZIO = { nome: '', desc: '', como: '', guia: '', docs: '', apoio: '' };

// Processo transcrito da gravação enviada (site "Processos do Núcleo"). Nada foi acrescentado além do que aparece nela.
const FECHAMENTO = `É a rotina que fecha as contas do mês. O assessor pede à terceirizada financeira que categorize todos os lançamentos, depois reúne os dados, confere tudo com o caixa e os extratos, lança no sistema financeiro e prepara o que será apresentado à empresa na Reunião Geral.

QUEM PARTICIPA: Assessores da VP · Terceirizada financeira · Gerente · Diretor
QUANDO ACONTECE: todo mês, a partir da demanda de fechamento do mês. Termina com o fechamento do mês encerrado.
FERRAMENTAS: Nibo, Uber e Caju (dados de origem) · Planilha no Google Sheets · Sistema financeiro (Acompanhamento Financeiro) · Monday e extrato bancário

1. CATEGORIZAÇÃO PELA TERCEIRIZADA
1.1 ASSESSOR recebe a demanda de fechamento do mês e solicita à terceirizada a categorização completa no Nibo (o pedido de categorização).
1.2 TERCEIRIZADA lança no Nibo todas as movimentações do mês.
1.3 TERCEIRIZADA categoriza os lançamentos pelo título, descrição e categoria, usando o Monday como referência.
1.4 TERCEIRIZADA concilia os lançamentos com o extrato bancário.
1.5 TERCEIRIZADA informa à VP que tudo está categorizado. Esse é o aviso de categorização, que libera a etapa seguinte.

2. ORGANIZAÇÃO E CONFERÊNCIA PELO ASSESSOR
2.1 ASSESSOR exporta os dados do Nibo, do Uber e do Caju.
2.2 ASSESSOR organiza as tabelas na planilha.
2.3 ASSESSOR categoriza e revisa as saídas na planilha, recategorizando o que for preciso.
2.4 ASSESSOR confere a planilha com o caixa e com os extratos e decide: os dados batem?
   Se os dados não baterem: o assessor identifica a origem da divergência, corrige direto na planilha e informa a correção à terceirizada. Ela corrige a categoria do lançamento no Nibo e a correção fica registrada. Sempre que surgir informação nova, a terceirizada precisa ser avisada.

3. LANÇAMENTO NO SISTEMA FINANCEIRO
3.1 ASSESSOR, com os dados batendo, importa as planilhas de saídas e entradas no sistema financeiro.
3.2 ASSESSOR categoriza as entradas no sistema de acompanhamento financeiro.

4. ANÁLISE E APRESENTAÇÃO NA RG
4.1 GERENTE analisa o resultado do mês no sistema.
4.2 GERENTE leva o resultado e as demandas para a RN.
4.3 GERENTE define na RN o conteúdo que possivelmente será apresentado na RG, para todos os membros.
4.4 DIRETOR analisa criticamente as demandas dos setores e decide: a demanda faz sentido para a RG? Se não faz, o processo termina aqui.
4.5 ASSESSOR, se faz sentido, elabora a apresentação para a RG.
4.6 Com a apresentação pronta, o fechamento do mês está encerrado.

SIGLAS E FERRAMENTAS
RN: Reunião de Núcleo, em que a VP aprova pagamentos e define o que será levado adiante.
RG: Reunião Geral, em que os resultados são apresentados a todos os membros.
Nibo: sistema de gestão financeira onde a terceirizada lança e categoriza as movimentações.
Monday: ferramenta de gestão de demandas, usada aqui para status de lançamentos e referência de categorias.`;
const SEED = [{ id: 'fechamento-mensal', nome: 'Fechamento financeiro mensal', desc: 'Rotina que fecha as contas do mês e prepara o resultado para a Reunião Geral.', como: FECHAMENTO, guia: '', docs: '', apoio: '' }];
const linhas = (t) => (t || '').split('\n').map((s) => s.trim()).filter(Boolean);
const ehUrl = (s) => /^(https?:\/\/|\/)/.test(s);
const Lk = ({ s }) => { const [nome, url] = s.includes('|') ? s.split('|').map((x) => x.trim()) : [s, s]; return ehUrl(url) ? <a href={url} target={url.startsWith('/') ? undefined : '_blank'} rel="noopener noreferrer">{nome}</a> : <span>{s}</span>; };

export default function Processos() {
  const [itens, setItens] = useState(() => { try { const x = localStorage.getItem(KEY); if (x) return JSON.parse(x); } catch {} return SEED; });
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
        <div className="hub-panel pad" style={{ margin: '12px 0' }}><div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}><div><h2 style={{ margin: 0 }}>{P.nome}</h2><p className="hub-muted">{P.desc}</p></div><div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}><button className="hub-btn ghost sm" onClick={() => { setErr(''); setEd({ ...P }); }}>Editar</button><button className="hub-btn ghost sm" onClick={() => rem(P)}>Remover</button></div></div>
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
