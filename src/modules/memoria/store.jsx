import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { PROJETOS, TIPOS } from './constants.js';
import { autoTitulo, diff, hojeISO, nomeNucleo, uid } from './logic.js';
import { seed, VP } from './seed.js';

const Ctx = createContext(null);
export const useMi = () => useContext(Ctx);
const KEY = 'hubvp.memoria.v6'; // dados exclusivos deste módulo (não se mistura com o Planejamento)
const agora = () => { const d = new Date(); const p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };
const projNucleo = (pid) => PROJETOS.find((p) => p.id === pid)?.nucleoId;

export function MiProvider({ children }) {
  const [s, setS] = useState(() => { try { const r = localStorage.getItem(KEY); if (r) return JSON.parse(r); } catch {} return seed(); });
  const salvar = (fn) => setS((p) => { const n = fn(p); try { localStorage.setItem(KEY, JSON.stringify(n)); } catch {} return n; });
  const [perfil, setPerfil] = useState({ tipo: 'vp', nucleoId: 'proj' }); // perfil de demonstração (sem login real)
  const [pagina, setPaginaS] = useState('visao');
  const [registroId, setRegistroId] = useState(null);
  const [subs, setSubs] = useState({ proj: 'resumo', eng: 'mensal' });
  const [modal, setModal] = useState(null);
  const [toast, setToastS] = useState(null);
  const toastMsg = (m) => { setToastS(m); setTimeout(() => setToastS(null), 3200); };
  const hoje = useMemo(() => hojeISO(), []);

  const isVP = perfil.tipo === 'vp';
  const autorAtual = isVP ? VP : `Diretor(a) de ${nomeNucleo(perfil.nucleoId)} (demo)`;
  // Quem vê o quê: a VP vê tudo. Diretores veem o que é do seu núcleo/projetos, as pendências e decisões que lhes dizem respeito e as decisões institucionais gerais.
  const canView = useCallback((r) => {
    if (isVP) return true; const n = perfil.nucleoId;
    if (r.criadoPorNucleo === n) return true;
    if (r.cat === 'dec') return !r.nucleoId || r.nucleoId === n;
    return r.nucleoId === n || (!!r.projetoId && projNucleo(r.projetoId) === n);
  }, [isVP, perfil.nucleoId]);
  const regs = useMemo(() => s.registros.filter(canView), [s.registros, canView]);
  const projetosVisiveis = PROJETOS.filter((p) => isVP || p.nucleoId === perfil.nucleoId);
  const setPagina = (p) => { setPaginaS(p); setRegistroId(null); window.scrollTo?.(0, 0); };
  const abrirRegistro = (id) => { setRegistroId(id); window.scrollTo?.(0, 0); };
  const setSub = (k, v) => setSubs((o) => ({ ...o, [k]: v }));

  const duplicado = (v) => s.registros.find((r) => {
    if (r.tipo !== v.tipo || r.status === 'cancelado') return false;
    const c = v.campos || {};
    if (v.tipo === 'engajamento') return r.nucleoId === v.nucleoId && r.campos.mesRef === c.mesRef;
    if (v.tipo === 'reconhecimento') return r.projetoId === v.projetoId && r.campos.consultor?.trim().toLowerCase() === (c.consultor || '').trim().toLowerCase() && r.campos.tipoReconhecimento === c.tipoReconhecimento;
    if (v.tipo === 'raf' || v.tipo === 'jantar') return r.projetoId === v.projetoId && TIPOS[r.tipo].aberto.includes(r.status);
    return r.titulo.trim().toLowerCase() === (v.titulo || '').trim().toLowerCase();
  });

  function criarRegistro(v, { ignorarDuplicidade } = {}) {
    if (!ignorarDuplicidade) { const dup = duplicado(v); if (dup) return { duplicado: dup }; }
    const t = TIPOS[v.tipo]; const id = uid('r'); const quando = agora();
    const base = { id, cat: t.cat, tipo: v.tipo, titulo: v.titulo, data: t.dataDe ? t.dataDe(v.campos) : v.data, nucleoId: v.nucleoId || null, projetoId: v.projetoId || null, responsavel: v.responsavel, responsavelAtivo: true, descricao: v.descricao || '', campos: v.campos || {}, anexos: v.anexos || [], status: v.status || t.statusIni, acompanhar: !!v.acompanhar, criadoPor: autorAtual, criadoPorNucleo: isVP ? null : perfil.nucleoId, criadoEm: quando };
    if (!base.titulo?.trim()) base.titulo = autoTitulo(base);
    const reg = { ...base, atualizadoEm: quando, historico: [{ id: id + 'h0', quando, autor: autorAtual, tipo: 'criacao', nota: 'Registro criado', mudancas: [] }] };
    salvar((p) => ({ ...p, registros: [reg, ...p.registros] }));
    return { id };
  }
  function atualizarRegistro(id, v, nota) {
    const antigo = s.registros.find((r) => r.id === id); const t = TIPOS[antigo.tipo];
    const novo = { ...antigo, titulo: v.titulo || antigo.titulo, data: t.dataDe ? t.dataDe(v.campos) : v.data, nucleoId: v.nucleoId || null, projetoId: v.projetoId || null, responsavel: v.responsavel, descricao: v.descricao || '', status: v.status, campos: v.campos, anexos: v.anexos ?? antigo.anexos, acompanhar: !!v.acompanhar };
    const mudancas = diff(antigo, novo);
    const novos = (novo.anexos || []).filter((a) => !(antigo.anexos || []).some((b) => b.nome === a.nome));
    novos.forEach((a) => mudancas.push({ campo: 'Anexo', de: '—', para: a.nome }));
    if (!mudancas.length && !nota?.trim()) return { vazio: true };
    const quando = agora();
    novo.responsavelAtivo = true; novo.atualizadoEm = quando;
    novo.historico = [...antigo.historico, { id: uid('h'), quando, autor: autorAtual, tipo: 'atualizacao', nota: nota?.trim() || '', mudancas }];
    salvar((p) => ({ ...p, registros: p.registros.map((r) => (r.id === id ? novo : r)) }));
    return { ok: true };
  }
  const adicionarNota = (id, nota) => { const quando = agora(); salvar((p) => ({ ...p, registros: p.registros.map((r) => (r.id === id ? { ...r, atualizadoEm: quando, historico: [...r.historico, { id: uid('h'), quando, autor: autorAtual, tipo: 'atualizacao', nota, mudancas: [] }] } : r)) })); };
  const alternarAcompanhar = (id) => salvar((p) => ({ ...p, registros: p.registros.map((r) => (r.id === id ? { ...r, acompanhar: !r.acompanhar } : r)) }));
  const addLista = (chave, valor) => salvar((p) => (p.listas[chave].includes(valor) ? p : { ...p, listas: { ...p.listas, [chave]: [...p.listas[chave], valor] } }));
  const reset = () => { salvar(() => seed()); setRegistroId(null); toastMsg('Dados demonstrativos restaurados'); };

  const value = { s, regs, perfil, setPerfil, isVP, autorAtual, pagina, setPagina, registroId, abrirRegistro, subs, setSub, modal, setModal, toast, toastMsg, hoje, canView,
    criarRegistro, atualizarRegistro, adicionarNota, alternarAcompanhar, addLista, reset, projetosVisiveis };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
