import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { seed, EIXOS, FREQUENCIAS, STATUS, STATUS_ACAO, STATUS_PROPOSTA } from './data.js';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);
// Dados do módulo ficam isolados na chave própria (um futuro módulo terá a sua). Lê a chave antiga uma vez, para não perder nada.
const KEY = 'hubvp.planejamento.v1';
const OLD_KEY = 'hub-estrategia-demo-v2';
export const uid = (p) => p + Math.random().toString(36).slice(2, 8);

export const fmtDate = (d) => (d ? d.split('-').reverse().join('/') : '—');
export const fmtNum = (n) => (typeof n === 'number' ? n.toLocaleString('pt-BR') : n ?? '—');
const opts = (obj) => Object.entries(obj).map(([value, v]) => ({ value, label: v.label }));

// Indicador espelho: lê dados de outro indicador (sem duplicar cadastro)
export function resolveInd(all, i) {
  if (!i.espelho) return i;
  const src = all.find((x) => x.id === i.espelho);
  return src ? { ...i, atual: src.atual, inicial: src.inicial, meta: i.meta ?? src.meta, historico: src.historico, status: src.status } : i;
}
export const semMeta = (i) => i.tipo !== 'qualitativo' && (i.meta === null || i.meta === undefined || i.meta === '');
export const NIVEL = {
  ok: { label: 'No ritmo', color: '#34d399' },
  atencao: { label: 'Atenção', color: '#f59e0b' },
  fora: { label: 'Fora do previsto', color: '#ef4444' },
};
// Sinal do núcleo: contagem simples de indicadores em risco (sem somar nem tirar média entre unidades)
export function saudeNucleo(inds, nid) {
  const mine = inds.filter((i) => i.nucleoId === nid && !i.espelho);
  const c = { concluido: 0, em_andamento: 0, em_risco: 0, nao_iniciado: 0 };
  mine.forEach((i) => { c[i.status] = (c[i.status] || 0) + 1; });
  const level = c.em_risco >= 2 ? 'fora' : c.em_risco === 1 ? 'atencao' : 'ok';
  return { level, counts: c, total: mine.length, risco: mine.filter((i) => i.status === 'em_risco'), semMeta: mine.filter(semMeta).length, noRitmo: c.concluido + c.em_andamento };
}
export function pct(i) {
  if (i.tipo === 'qualitativo' || semMeta(i)) return null;
  const a = Number(i.atual), m = Number(i.meta), ini = Number(i.inicial || 0);
  if (m === ini) return a >= m ? 100 : 0;
  return Math.max(0, Math.min(100, Math.round(((a - ini) / (m - ini)) * 100)));
}

export function AppProvider({ children }) {
  const [s, setS] = useState(() => {
    try { const r = localStorage.getItem(KEY) || localStorage.getItem(OLD_KEY); if (r) return JSON.parse(r); } catch {}
    return seed();
  });
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} }, [s]);

  const [perfil, setPerfil] = useState({ tipo: 'diretoria', nucleoId: 'gp' });
  const [tab, setTab] = useState('constelacao');
  const [sel, setSelState] = useState({ objetivoId: null, iniciativaId: null, nucleoId: 'gp', sub: 'objetivos' });
  const setSel = (p) => setSelState((o) => ({ ...o, ...p }));
  const [modal, setModal] = useState(null);
  const [toast, setToastS] = useState(null);
  const toastMsg = (m) => { setToastS(m); setTimeout(() => setToastS(null), 2800); };

  const isDir = perfil.tipo === 'diretoria';
  const canSee = (nid) => isDir || nid === perfil.nucleoId;
  const nucleoNome = (id) => s.nucleos.find((n) => n.id === id)?.nome || '—';
  const indicadores = s.indicadores.map((i) => resolveInd(s.indicadores, i));

  const add = (k, item) => setS((p) => ({ ...p, [k]: [...p[k], item] }));
  const patch = (k, id, ch) => setS((p) => ({ ...p, [k]: p[k].map((x) => (x.id === id ? { ...x, ...ch } : x)) }));
  const remove = (k, id) => setS((p) => ({ ...p, [k]: p[k].filter((x) => x.id !== id) }));
  const reset = () => { setS(seed()); toastMsg('Dados demonstrativos restaurados'); };

  const openForm = (cfg) => setModal(cfg);
  const close = () => setModal(null);

  const nucOpts = s.nucleos.map((n) => ({ value: n.id, label: n.nome }));
  const objOpts = s.objetivos.map((o) => ({ value: o.id, label: o.nome }));
  const person = { key: 'responsavel', label: 'Responsável', type: 'text', required: true, half: true };
  const prazo = { key: 'prazo', label: 'Prazo', type: 'date', required: true, half: true };

  // ----- ações com formulário -----
  const A = {
    novoObjetivo() {
      openForm({
        title: 'Novo objetivo estratégico', submitLabel: 'Cadastrar objetivo',
        fields: [
          { key: 'nome', label: 'Nome', type: 'text', required: true },
          { key: 'eixo', label: 'Eixo estratégico', type: 'select', options: EIXOS.map((e) => ({ value: e, label: e })), required: true },
          { key: 'desc', label: 'Descrição', type: 'textarea' },
          { key: 'justificativa', label: 'Justificativa', type: 'textarea' },
          { key: 'resultados', label: 'Resultados esperados (um por linha)', type: 'lines' },
          { key: 'nucleos', label: 'Núcleos envolvidos', type: 'multi', options: nucOpts },
          person, prazo,
          { key: 'status', label: 'Status', type: 'select', options: opts(STATUS), half: true },
        ],
        initial: { status: 'nao_iniciado', eixo: EIXOS[0] },
        onSubmit: (v) => { const id = uid('o'); add('objetivos', { ...v, id, nucleos: v.nucleos || [] }); close(); toastMsg('Objetivo cadastrado'); setSel({ objetivoId: id, sub: 'objetivos' }); },
      });
    },
    editarObjetivo(o) {
      openForm({
        title: 'Editar objetivo', submitLabel: 'Salvar',
        fields: [
          { key: 'nome', label: 'Nome', type: 'text', required: true },
          { key: 'desc', label: 'Descrição', type: 'textarea' },
          { key: 'justificativa', label: 'Justificativa', type: 'textarea' },
          { key: 'resultados', label: 'Resultados esperados (um por linha)', type: 'lines' },
          person, prazo,
          { key: 'status', label: 'Status', type: 'select', options: opts(STATUS), half: true },
        ],
        initial: o,
        onSubmit: (v) => { patch('objetivos', o.id, v); close(); toastMsg('Objetivo atualizado'); },
      });
    },
    vincularNucleo(objetivoId, nucleoId) {
      openForm({
        title: 'Vincular núcleo ao objetivo', submitLabel: 'Vincular',
        fields: [
          { key: 'nucleoId', label: 'Núcleo', type: 'select', options: nucOpts, required: true },
          { key: 'nome', label: 'Objetivo específico do núcleo', type: 'text', required: true },
          { key: 'desc', label: 'Descrição', type: 'textarea' },
          person, prazo,
          { key: 'status', label: 'Status', type: 'select', options: opts(STATUS), half: true },
        ],
        initial: { nucleoId: nucleoId || '', status: 'nao_iniciado' },
        onSubmit: (v) => {
          add('contribs', { ...v, id: uid('c'), objetivoId, origem: 'top-down' });
          setS((p) => ({ ...p, objetivos: p.objetivos.map((o) => (o.id === objetivoId && !o.nucleos.includes(v.nucleoId) ? { ...o, nucleos: [...o.nucleos, v.nucleoId] } : o)) }));
          close(); toastMsg('Núcleo vinculado ao objetivo');
        },
      });
    },
    novoIndicador(ctx) {
      // ctx: { contribId?, objetivoId?, iniciativaId?, nucleoId? }
      const needNuc = ctx.iniciativaId;
      openForm({
        title: 'Novo indicador', submitLabel: 'Cadastrar indicador',
        fields: [
          { key: 'nome', label: 'Nome', type: 'text', required: true },
          { key: 'desc', label: 'Descrição', type: 'textarea' },
          { key: 'tipo', label: 'Tipo', type: 'select', options: [{ value: 'quantitativo', label: 'Quantitativo (número)' }, { value: 'qualitativo', label: 'Qualitativo (texto)' }], half: true },
          { key: 'unidade', label: 'Unidade de medida', type: 'text', placeholder: 'ex.: pessoas, %, horas', half: true, showIf: (v) => v.tipo !== 'qualitativo' },
          { key: 'inicial', label: 'Valor de partida', type: 'number', half: true, showIf: (v) => v.tipo !== 'qualitativo' },
          { key: 'meta', label: ctx.focoId ? 'Meta (deixe vazio para definir no planejamento)' : 'Meta (editável depois)', type: 'text', half: true, required: !ctx.focoId },
          { key: 'atual', label: 'Resultado atual', type: 'text', half: true },
          ...(needNuc ? [{ key: 'nucleoId', label: 'Núcleo responsável', type: 'select', options: nucOpts, required: true, half: true }] : []),
          person, prazo,
          { key: 'freq', label: 'Frequência de atualização', type: 'select', options: FREQUENCIAS.map((f) => ({ value: f, label: f })), half: true },
          { key: 'status', label: 'Status', type: 'select', options: opts(STATUS), half: true },
        ],
        initial: { tipo: 'quantitativo', inicial: 0, atual: '0', freq: 'Mensal', status: 'nao_iniciado', nucleoId: ctx.nucleoId || '' },
        onSubmit: (v) => {
          const q = v.tipo !== 'qualitativo';
          add('indicadores', {
            ...v, id: uid('i'), historico: [], contribId: ctx.contribId || null, objetivoId: ctx.objetivoId || null, iniciativaId: ctx.iniciativaId || null, focoId: ctx.focoId || null,
            nucleoId: v.nucleoId || ctx.nucleoId || null, unidade: q ? v.unidade || '' : '—',
            meta: q ? (v.meta === '' || v.meta == null ? null : Number(v.meta)) : v.meta, atual: q ? Number(v.atual || 0) : v.atual || 'Não iniciado', inicial: Number(v.inicial || 0),
          });
          close(); toastMsg('Indicador cadastrado');
        },
      });
    },
    atualizarIndicador(ind) {
      const src = ind.espelho ? s.indicadores.find((x) => x.id === ind.espelho) : ind;
      const q = src.tipo !== 'qualitativo';
      openForm({
        title: `Atualizar resultado — ${src.nome}`, submitLabel: 'Registrar atualização',
        fields: [
          { key: 'valor', label: q ? `Novo resultado (${src.unidade})` : 'Nova avaliação', type: q ? 'number' : 'text', required: true },
          { key: 'obs', label: 'Observação (opcional)', type: 'textarea' },
          { key: 'status', label: 'Status', type: 'select', options: opts(STATUS) },
        ],
        initial: { valor: src.atual, status: src.status },
        onSubmit: (v) => {
          const valor = q ? Number(v.valor) : v.valor;
          let status = v.status;
          if (q && pct({ ...src, atual: valor }) === 100 && status !== 'concluido') status = 'concluido';
          patch('indicadores', src.id, { atual: valor, status, historico: [...(src.historico || []), { data: new Date().toISOString().slice(0, 10), valor, obs: v.obs || '' }] });
          close(); toastMsg('Resultado atualizado — as visões institucionais já refletem o novo valor');
        },
      });
    },
    editarMeta(ind) {
      const src = ind.espelho ? s.indicadores.find((x) => x.id === ind.espelho) : ind;
      const q = src.tipo !== 'qualitativo';
      openForm({
        title: `Editar meta — ${src.nome}`, submitLabel: 'Salvar meta',
        fields: [
          { key: 'meta', label: q ? `Meta (${src.unidade})` : 'Meta (texto)', type: q ? 'number' : 'text', required: true },
          { key: 'prazo', label: 'Prazo', type: 'date', half: true },
          { key: 'freq', label: 'Frequência de atualização', type: 'select', options: FREQUENCIAS.map((f) => ({ value: f, label: f })), half: true },
        ],
        initial: src,
        onSubmit: (v) => { patch('indicadores', src.id, { meta: q ? Number(v.meta) : v.meta, prazo: v.prazo, freq: v.freq }); close(); toastMsg('Meta atualizada'); },
      });
    },
    novaAcao(contribId) {
      openForm({
        title: 'Nova ação do plano', submitLabel: 'Adicionar ação',
        fields: [
          { key: 'nome', label: 'Nome da ação', type: 'text', required: true },
          { key: 'desc', label: 'Descrição', type: 'textarea' },
          person, prazo,
          { key: 'entregavel', label: 'Entregável esperado', type: 'text' },
          { key: 'status', label: 'Status', type: 'select', options: opts(STATUS_ACAO) },
          { key: 'obs', label: 'Observações', type: 'textarea' },
        ],
        initial: { status: 'nao_iniciada' },
        onSubmit: (v) => { add('acoes', { ...v, id: uid('a'), contribId }); close(); toastMsg('Ação adicionada'); },
      });
    },
    novaProposta(nucleoId) {
      openForm({
        title: 'Nova proposta (Bottom-up)', submitLabel: 'Enviar proposta',
        fields: [
          { key: 'nome', label: 'Nome', type: 'text', required: true },
          { key: 'nucleoId', label: 'Núcleo de origem', type: 'select', options: nucOpts, required: true, disabled: !isDir },
          { key: 'desc', label: 'Descrição', type: 'textarea' },
          { key: 'problema', label: 'Problema ou oportunidade identificada', type: 'textarea', required: true },
          { key: 'justificativa', label: 'Justificativa', type: 'textarea' },
          { key: 'resultado', label: 'Resultado esperado', type: 'textarea' },
          { key: 'indicadores', label: 'Indicadores sugeridos', type: 'text' },
          person, prazo,
        ],
        initial: { nucleoId: nucleoId || perfil.nucleoId },
        onSubmit: (v) => { add('propostas', { ...v, id: uid('p'), status: 'enviada' }); close(); toastMsg('Proposta enviada para análise da diretoria'); setSel({ sub: 'propostas' }); },
      });
    },
    vincularProposta(p) {
      openForm({
        title: `Vincular "${p.nome}" a um objetivo`, submitLabel: 'Vincular e incorporar',
        fields: [{ key: 'objetivoId', label: 'Objetivo institucional', type: 'select', options: objOpts, required: true }],
        initial: {},
        onSubmit: (v) => {
          const cid = uid('c');
          add('contribs', { id: cid, objetivoId: v.objetivoId, nucleoId: p.nucleoId, origem: 'bottom-up', propostaId: p.id, nome: p.nome, desc: p.desc, responsavel: p.responsavel, prazo: p.prazo, status: 'nao_iniciado' });
          setS((o) => ({ ...o, objetivos: o.objetivos.map((x) => (x.id === v.objetivoId && !x.nucleos.includes(p.nucleoId) ? { ...x, nucleos: [...x.nucleos, p.nucleoId] } : x)) }));
          patch('propostas', p.id, { status: 'incorporada', origemContribId: cid });
          close(); toastMsg('Proposta incorporada ao planejamento');
        },
      });
    },
    proposta2iniciativa(p) {
      openForm({
        title: `Transformar "${p.nome}" em iniciativa`, submitLabel: 'Criar iniciativa',
        fields: [{ key: 'objetivoId', label: 'Objetivo institucional relacionado', type: 'select', options: objOpts, required: true }],
        initial: {},
        onSubmit: (v) => {
          const cid = uid('c'), iid = uid('it');
          add('contribs', { id: cid, objetivoId: v.objetivoId, nucleoId: p.nucleoId, origem: 'bottom-up', propostaId: p.id, nome: p.nome, desc: p.desc, responsavel: p.responsavel, prazo: p.prazo, status: 'nao_iniciado' });
          add('iniciativas', { id: iid, nome: p.nome, objetivoId: v.objetivoId, desc: p.desc, responsavel: p.responsavel, prazo: p.prazo, status: 'nao_iniciado', participacoes: [{ nucleoId: p.nucleoId, contribId: cid, contribuicao: p.resultado || p.desc, responsavel: p.responsavel, prazo: p.prazo, status: 'nao_iniciado', entregas: [] }] });
          setS((o) => ({ ...o, objetivos: o.objetivos.map((x) => (x.id === v.objetivoId && !x.nucleos.includes(p.nucleoId) ? { ...x, nucleos: [...x.nucleos, p.nucleoId] } : x)) }));
          patch('propostas', p.id, { status: 'incorporada', origemContribId: cid });
          close(); toastMsg('Iniciativa criada a partir da proposta'); setSel({ sub: 'iniciativas', iniciativaId: iid });
        },
      });
    },
    novaIniciativa(objetivoId) {
      openForm({
        title: 'Abrir iniciativa conjunta', submitLabel: 'Abrir iniciativa',
        fields: [
          { key: 'nome', label: 'Nome da iniciativa', type: 'text', required: true },
          { key: 'objetivoId', label: 'Objetivo institucional', type: 'select', options: objOpts, required: true },
          { key: 'desc', label: 'Descrição', type: 'textarea' },
          { key: 'nucleos', label: 'Núcleos participantes', type: 'multi', options: nucOpts },
          person, prazo,
        ],
        initial: { objetivoId: objetivoId || '' },
        onSubmit: (v) => {
          const iid = uid('it');
          const parts = (v.nucleos || []).map((nid) => ({ nucleoId: nid, contribId: null, contribuicao: 'A definir', responsavel: v.responsavel, prazo: v.prazo, status: 'nao_iniciado', entregas: [] }));
          add('iniciativas', { id: iid, nome: v.nome, objetivoId: v.objetivoId, desc: v.desc, responsavel: v.responsavel, prazo: v.prazo, status: 'nao_iniciado', participacoes: parts });
          setS((o) => ({ ...o, objetivos: o.objetivos.map((x) => (x.id === v.objetivoId ? { ...x, nucleos: [...new Set([...x.nucleos, ...(v.nucleos || [])])] } : x)) }));
          close(); toastMsg('Iniciativa conjunta aberta'); setSel({ sub: 'iniciativas', iniciativaId: iid });
        },
      });
    },
    contribuicaoIniciativa(ini, nucleoId) {
      const exist = ini.participacoes.find((p) => p.nucleoId === nucleoId);
      openForm({
        title: exist ? 'Editar contribuição do núcleo' : 'Adicionar núcleo à iniciativa', submitLabel: 'Salvar',
        fields: [
          { key: 'nucleoId', label: 'Núcleo', type: 'select', options: nucOpts, required: true, disabled: !!exist },
          { key: 'contribuicao', label: 'Contribuição específica', type: 'textarea', required: true },
          { key: 'entregasTxt', label: 'Entregas sob responsabilidade (uma por linha)', type: 'lines' },
          person, prazo,
          { key: 'status', label: 'Status', type: 'select', options: opts(STATUS) },
        ],
        initial: exist ? { ...exist, entregasTxt: exist.entregas.map((e) => e.nome) } : { status: 'nao_iniciado', nucleoId: nucleoId || '' },
        onSubmit: (v) => {
          const old = exist?.entregas || [];
          const entregas = (v.entregasTxt || []).map((n) => old.find((e) => e.nome === n) || { nome: n, status: 'nao_iniciada' });
          const part = { nucleoId: v.nucleoId, contribId: exist?.contribId || null, contribuicao: v.contribuicao, responsavel: v.responsavel, prazo: v.prazo, status: v.status, entregas };
          setS((p) => ({
            ...p,
            iniciativas: p.iniciativas.map((x) => x.id !== ini.id ? x : { ...x, participacoes: exist ? x.participacoes.map((q) => (q.nucleoId === v.nucleoId ? part : q)) : [...x.participacoes, part] }),
            objetivos: p.objetivos.map((o) => (o.id === ini.objetivoId && !o.nucleos.includes(v.nucleoId) ? { ...o, nucleos: [...o.nucleos, v.nucleoId] } : o)),
          }));
          close(); toastMsg('Contribuição salva');
        },
      });
    },
    setEntregaStatus(iniId, nucleoId, idx, status) {
      setS((p) => ({ ...p, iniciativas: p.iniciativas.map((x) => x.id !== iniId ? x : { ...x, participacoes: x.participacoes.map((q) => q.nucleoId !== nucleoId ? q : { ...q, entregas: q.entregas.map((e, k) => (k === idx ? { ...e, status } : e)) }) }) }));
    },
    novoFoco(nucleoId) {
      openForm({
        title: 'Novo foco permanente', submitLabel: 'Cadastrar foco',
        fields: [
          { key: 'nucleoId', label: 'Núcleo', type: 'select', options: nucOpts, required: true },
          { key: 'nome', label: 'Nome do foco', type: 'text', required: true },
          { key: 'desc', label: 'Para que serve', type: 'textarea' },
        ],
        initial: { nucleoId: nucleoId || '' },
        onSubmit: (v) => { add('focos', { ...v, id: uid('f') }); close(); toastMsg('Foco cadastrado'); },
      });
    },
    editarFoco(f) {
      openForm({
        title: 'Editar foco', submitLabel: 'Salvar',
        fields: [{ key: 'nome', label: 'Nome do foco', type: 'text', required: true }, { key: 'desc', label: 'Para que serve', type: 'textarea' }],
        initial: f,
        onSubmit: (v) => { patch('focos', f.id, v); close(); toastMsg('Foco atualizado'); },
      });
    },
    editarNucleo(n) {
      openForm({
        title: n ? 'Editar núcleo' : 'Novo núcleo', submitLabel: 'Salvar',
        fields: [
          { key: 'nome', label: 'Nome', type: 'text', required: true },
          { key: 'sigla', label: 'Sigla (até 5 letras)', type: 'text', required: true, half: true },
          { key: 'gerente', label: 'Gerente / responsável', type: 'text', required: true, half: true },
          { key: 'desc', label: 'Descrição', type: 'textarea' },
        ],
        initial: n || {},
        onSubmit: (v) => {
          if (n) patch('nucleos', n.id, v); else { const id = uid('n'); add('nucleos', { ...v, id }); setSel({ nucleoId: id }); }
          close(); toastMsg(n ? 'Núcleo atualizado' : 'Núcleo criado');
        },
      });
    },
    removerNucleo(n) {
      const usado = s.contribs.some((c) => c.nucleoId === n.id) || s.propostas.some((p) => p.nucleoId === n.id);
      if (usado) { toastMsg('Este núcleo já tem objetivos ou propostas e não pode ser removido'); return; }
      if (s.nucleos.length <= 1) return;
      remove('nucleos', n.id);
      setSel({ nucleoId: s.nucleos.find((x) => x.id !== n.id).id });
      toastMsg('Núcleo removido');
    },
  };

  const saude = (nid) => saudeNucleo(indicadores, nid);
  const value = { saude, s, indicadores, setS, perfil, setPerfil, tab, setTab, sel, setSel, isDir, canSee, nucleoNome, add, patch, remove, reset, A, modal, close, toast, toastMsg };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

// Utilitário compartilhado
export function useDerived() {
  const { s, indicadores } = useApp();
  const indsDeContrib = useCallback((cid) => indicadores.filter((i) => i.contribId === cid), [indicadores]);
  const acoesDeContrib = useCallback((cid) => s.acoes.filter((a) => a.contribId === cid), [s.acoes]);
  return { indsDeContrib, acoesDeContrib };
}
export { STATUS, STATUS_ACAO, STATUS_PROPOSTA };
