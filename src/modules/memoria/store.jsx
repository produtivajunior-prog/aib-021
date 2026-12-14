import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { NUCLEOS, PROJETOS, STATUS, TIPOS, TIPO_PERSONALIZADO } from './constants.js';
import { diff, faltandoDe, hojeISO, nomeNucleo, uid, valorPrincipal, num } from './logic.js';
import { VP, extratoDemo, seed } from './seed.js';

const Ctx = createContext(null);
export const useMi = () => useContext(Ctx);
const KEY = 'hubvp.memoria.v1'; // dados exclusivos deste módulo

const agora = () => { const d = new Date(); const p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };

export function MiProvider({ children }) {
  const [s, setS] = useState(() => { try { const r = localStorage.getItem(KEY); if (r) return JSON.parse(r); } catch {} return seed(); });
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} }, [s]);

  const [perfil, setPerfil] = useState({ tipo: 'vp', nucleoId: 'proj' });
  const [tab, setTab] = useState('visao');
  const [nav, setNavS] = useState({ registroId: null, analise: 'engajamento', projetoId: null, nucleoId: '' });
  const setNav = (p) => setNavS((o) => ({ ...o, ...p }));
  const [modal, setModal] = useState(null); // { kind: 'form' | 'import' | 'categorias', ... }
  const [toast, setToastS] = useState(null);
  const toastMsg = (m) => { setToastS(m); setTimeout(() => setToastS(null), 3200); };
  const hoje = useMemo(() => hojeISO(), []);

  const isVP = perfil.tipo === 'vp';
  const autorAtual = isVP ? VP : `Diretor(a) de ${nomeNucleo(perfil.nucleoId)} (demo)`;
  const projetoDoNucleo = (pid) => PROJETOS.find((p) => p.id === pid)?.nucleoId;
  const canView = useCallback((r) => isVP || r.nucleoId === perfil.nucleoId || (r.projetoId && projetoDoNucleo(r.projetoId) === perfil.nucleoId) || r.criadoPorNucleo === perfil.nucleoId, [isVP, perfil.nucleoId]);
  const regs = useMemo(() => s.registros.filter(canView), [s.registros, canView]);
  const projetosVisiveis = PROJETOS.filter((p) => isVP || p.nucleoId === perfil.nucleoId);
  const nucleosVisiveis = NUCLEOS.filter((n) => isVP || n.id === perfil.nucleoId);

  const abrirRegistro = (id) => { setTab('historico'); setNav({ registroId: id }); window.scrollTo?.(0, 0); };

  // ---------- criar ----------
  function duplicado(v) {
    return s.registros.find((r) => r.tipo === v.tipo && (r.nucleoId || '') === (v.nucleoId || '') && (r.projetoId || '') === (v.projetoId || '') && r.data === v.data
      && (valorPrincipal({ campos: v.campos }) ?? null) === (valorPrincipal(r) ?? null) && (v.campos.mesRef || '') === (r.campos.mesRef || ''));
  }
  function criarRegistro(v, { pendente = false, ignorarDuplicidade = false } = {}) {
    const dup = !ignorarDuplicidade && duplicado(v);
    if (dup) return { duplicado: dup };
    const id = uid('r'); const t = TIPOS[v.tipo] || TIPO_PERSONALIZADO; const quando = agora();
    const base = { id, tipo: v.tipo, categoriaId: v.categoriaId, titulo: v.titulo, data: v.data, nucleoId: v.nucleoId || null, projetoId: v.projetoId || null, responsavel: v.responsavel, responsavelAtivo: true, descricao: v.descricao || '', campos: v.campos || {}, anexos: v.anexos || [], origem: v.origem || 'manual', fonte: v.fonte || null, refExterna: v.refExterna || null, acompanhar: !!v.acompanhar, criadoPor: autorAtual, criadoPorNucleo: isVP ? v.nucleoId || null : perfil.nucleoId, criadoEm: quando };
    const faltando = faltandoDe(base);
    const status = pendente || faltando.length ? 'pendente_info' : v.status || t.statusIni || 'em_acompanhamento';
    const reg = { ...base, status, faltando, atualizadoEm: quando, historico: [{ id: id + 'h0', quando, autor: autorAtual, tipo: 'criacao', nota: pendente ? 'Registro rápido — pendente de informação' : v.origem === 'importado' ? 'Registro importado do extrato (demonstração)' : 'Registro criado', mudancas: [] }] };
    setS((p) => ({ ...p, registros: [reg, ...p.registros] }));
    return { id, faltando };
  }

  // ---------- atualizar (nunca apaga: cada mudança vira uma linha do histórico) ----------
  function atualizarRegistro(id, v, nota) {
    const antigo = s.registros.find((r) => r.id === id);
    const novo = { ...antigo, titulo: v.titulo, data: v.data, nucleoId: v.nucleoId || null, projetoId: v.projetoId || null, responsavel: v.responsavel, descricao: v.descricao || '', status: v.status, campos: v.campos, anexos: v.anexos ?? antigo.anexos, acompanhar: !!v.acompanhar };
    const mudancas = diff(antigo, novo);
    const novosAnexos = (novo.anexos || []).filter((a) => !(antigo.anexos || []).some((b) => b.nome === a.nome));
    novosAnexos.forEach((a) => mudancas.push({ campo: 'Anexo adicionado', de: '—', para: a.nome }));
    if (!mudancas.length && !nota) return { vazio: true };
    const quando = agora();
    novo.faltando = faltandoDe(novo); novo.atualizadoEm = quando;
    novo.historico = [...antigo.historico, { id: uid('h'), quando, autor: autorAtual, tipo: 'atualizacao', nota: nota || '', mudancas }];
    setS((p) => ({ ...p, registros: p.registros.map((r) => (r.id === id ? novo : r)) }));
    return { ok: true };
  }
  const alternarAcompanhar = (id) => setS((p) => ({ ...p, registros: p.registros.map((r) => (r.id === id ? { ...r, acompanhar: !r.acompanhar } : r)) }));

  // ---------- importação demonstrativa (evita duplicidade) ----------
  const jaImportado = (ref) => s.registros.some((r) => r.refExterna === ref);
  const sugestaoVinculo = (linha) => (linha.vinculoRef ? s.registros.find((r) => (r.campos.referencia || '').startsWith(linha.vinculoRef) && r.status !== 'concluido') : null);
  function importar(linhas) {
    let criados = 0; let vinculados = 0;
    linhas.forEach(({ linha, vincularA }) => {
      if (jaImportado(linha.ref)) return;
      if (vincularA) {
        const antigo = s.registros.find((r) => r.id === vincularA);
        const novo = { ...antigo, status: 'concluido', campos: { ...antigo.campos, valorEfetivo: linha.valor, dataEfetiva: linha.data }, refExterna: linha.ref, origem: antigo.origem };
        const quando = agora();
        novo.historico = [...antigo.historico, { id: uid('h'), quando, autor: autorAtual, tipo: 'atualizacao', nota: `Confirmado pelo extrato (${linha.ref}) — importação demonstrativa`, mudancas: diff(antigo, novo) }];
        novo.atualizadoEm = quando; novo.faltando = faltandoDe(novo);
        setS((p) => ({ ...p, registros: p.registros.map((r) => (r.id === vincularA ? novo : r)) })); vinculados++;
      } else {
        const receber = linha.sentido === 'receber';
        criarRegistro({ tipo: receber ? 'recebimento_confirmado' : 'pagamento_realizado', categoriaId: 'fin', titulo: linha.desc.replace(/^(Crédito|Débito) — /, ''), data: linha.data, responsavel: autorAtual, descricao: `Importado do extrato: ${linha.desc}`, campos: receber ? { referencia: linha.desc, valorEfetivo: linha.valor, dataEfetiva: linha.data } : { beneficiario: linha.desc, valorEfetivo: linha.valor, dataEfetiva: linha.data }, origem: 'importado', fonte: 'Extrato bancário (demonstração)', refExterna: linha.ref }, { ignorarDuplicidade: true }); criados++;
      }
    });
    return { criados, vinculados };
  }

  // ---------- categorias (só a VP; nada é apagado) ----------
  const addCategoria = (nome) => setS((p) => ({ ...p, categorias: [...p.categorias, { id: uid('c'), nome, cor: '#6b7686', desc: 'Categoria personalizada', tipos: [{ id: uid('t'), nome: 'Outro acontecimento' }] }] }));
  const addTipo = (catId, nome) => setS((p) => ({ ...p, categorias: p.categorias.map((c) => (c.id === catId ? { ...c, tipos: [...c.tipos, { id: uid('t'), nome }] } : c)) }));
  const reset = () => { setS(seed()); setNav({ registroId: null }); toastMsg('Dados demonstrativos restaurados'); };

  const value = { s, regs, perfil, setPerfil, isVP, autorAtual, tab, setTab, nav, setNav, modal, setModal, toast, toastMsg, hoje, canView, abrirRegistro,
    criarRegistro, atualizarRegistro, alternarAcompanhar, importar, jaImportado, sugestaoVinculo, extrato: extratoDemo(), addCategoria, addTipo, reset, projetosVisiveis, nucleosVisiveis, STATUS };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export { num };
