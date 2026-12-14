import { CAMPOS, TIPOS, STATUS, NUCLEOS, PROJETOS, MONEY, DATAS } from './constants.js';

const pad = (n) => String(n).padStart(2, '0');
export const isoDe = (dt) => `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
export const hojeISO = () => isoDe(new Date());
export const addDays = (iso, n) => { const [y, m, d] = iso.split('-').map(Number); return isoDe(new Date(y, m - 1, d + n)); };
export const monthKey = (iso) => iso.slice(0, 7);
export const addMonths = (key, n) => { const [y, m] = key.split('-').map(Number); const dt = new Date(y, m - 1 + n, 1); return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}`; };
const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const MESL = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
export const monthLabel = (k) => (k ? `${MES[+k.slice(5, 7) - 1]}/${k.slice(2, 4)}` : '—');
export const monthLong = (k) => (k ? `${MESL[+k.slice(5, 7) - 1]} de ${k.slice(0, 4)}` : '—');
export const fmtData = (iso) => (iso ? iso.slice(0, 10).split('-').reverse().join('/') : '—');
export const fmtDataHora = (q) => (q ? `${fmtData(q)} ${q.slice(11, 16)}` : '—');
export const brl = (n) => (n === null || n === undefined || n === '' || Number.isNaN(Number(n)) ? '—' : Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }));
export const diasEntre = (a, b) => Math.round((new Date(b + 'T00:00') - new Date(a + 'T00:00')) / 86400000);
export const uid = (p) => p + Math.random().toString(36).slice(2, 8);
export const num = (v) => (v === '' || v === null || v === undefined ? null : Number(v));

export const nomeNucleo = (id) => NUCLEOS.find((n) => n.id === id)?.nome || '—';
export const nomeProjeto = (id) => PROJETOS.find((p) => p.id === id)?.nome || '—';
export const tipoDef = (id) => TIPOS[id];
export const nomeStatus = (s) => STATUS[s]?.label || s;

// ---------- apresentação e diferenças ----------
export const LABEL = {
  titulo: 'Título', data: 'Data', nucleoId: 'Núcleo', projetoId: 'Projeto', responsavel: 'Responsável', descricao: 'Descrição', status: 'Situação',
  ...Object.fromEntries(Object.entries(CAMPOS).map(([k, v]) => [k, v.label])),
};
export function valorTexto(k, v) {
  if (v === null || v === undefined || v === '') return '—';
  if (MONEY.includes(k)) return brl(v);
  if (DATAS.includes(k)) return fmtData(v);
  if (k === 'mesRef') return monthLabel(v);
  if (k === 'status') return nomeStatus(v);
  if (k === 'nucleoId') return nomeNucleo(v);
  if (k === 'projetoId') return nomeProjeto(v);
  if (k === 'prazoDias') return `${v} dias`;
  return String(v);
}
const TOP = ['titulo', 'data', 'nucleoId', 'projetoId', 'responsavel', 'descricao', 'status'];
export function diff(a, b) {
  const out = [];
  TOP.forEach((k) => { if (k === 'data' && TIPOS[a.tipo]?.dataDe) return; if ((a[k] ?? '') !== (b[k] ?? '')) out.push({ campo: LABEL[k], de: valorTexto(k, a[k]), para: valorTexto(k, b[k]) }); });
  const keys = new Set([...Object.keys(a.campos || {}), ...Object.keys(b.campos || {})]);
  keys.forEach((k) => { const x = a.campos?.[k] ?? ''; const y = b.campos?.[k] ?? ''; if (x !== y) out.push({ campo: LABEL[k] || k, de: valorTexto(k, x), para: valorTexto(k, y) }); });
  return out;
}

export function autoTitulo(r) {
  const c = r.campos || {};
  switch (r.tipo) {
    case 'raf': return `RAF — ${nomeProjeto(r.projetoId)}`;
    case 'jantar': return `Jantar de finalização — ${nomeProjeto(r.projetoId)}`;
    case 'reconhecimento': return `${c.consultor || 'Consultor'} — ${c.tipoReconhecimento || 'reconhecimento'}`;
    case 'engajamento': return `Engajamento de ${monthLabel(c.mesRef)} — ${nomeNucleo(r.nucleoId)}`;
    default: return r.titulo || '';
  }
}

// ---------- regras de negócio ----------
export const aberto = (r) => TIPOS[r.tipo].aberto.includes(r.status);
// Reconhecimento: prazo = data do reconhecimento + prazo em dias (só enquanto a bonificação não foi solicitada)
export const prazoRec = (r) => (r.tipo === 'reconhecimento' && r.campos.temBonificacao === 'Sim' && r.campos.prazoDias ? addDays(r.data, Number(r.campos.prazoDias)) : null);
export function situacaoPrazo(r, hoje) {
  if (r.tipo !== 'reconhecimento' || r.campos.temBonificacao !== 'Sim') return null;
  const p = prazoRec(r); if (!p) return { txt: 'Prazo não informado', nivel: 'info' };
  if (r.status === 'solicitada' || r.status === 'paga' || r.campos.solicitou === 'Sim') {
    if (!r.campos.dataSolicitacao) return { txt: 'Solicitou (data não informada)', nivel: 'info' };
    return r.campos.dataSolicitacao <= p ? { txt: 'Solicitou dentro do prazo', nivel: 'ok' } : { txt: 'Solicitou após o prazo', nivel: 'prox' };
  }
  const dias = diasEntre(hoje, p);
  if (dias < 0) return { txt: `Vencido há ${-dias} dia(s)`, nivel: 'venc' };
  if (dias <= 10) return { txt: `Vence em ${dias} dia(s)`, nivel: 'prox' };
  return { txt: `Dentro do prazo (${dias} dias)`, nivel: 'ok' };
}
export const prazoRef = (r) => {
  if (!aberto(r)) return null;
  if (r.tipo === 'raf' || r.tipo === 'jantar') return r.campos.dataPrevista || null;
  if (r.tipo === 'reconhecimento') return r.status === 'aguardando_solicitacao' ? prazoRec(r) : null;
  return r.campos.prazo || null;
};
export const atrasado = (r, hoje) => { const p = prazoRef(r); return !!p && p < hoje; };
export const semAtualizacao = (r, hoje, dias = 30) => aberto(r) && !atrasado(r, hoje) && r.tipo !== 'decisao' && r.status !== 'aguardando_solicitacao' && diasEntre(r.atualizadoEm.slice(0, 10), hoje) > dias;
export const diasPara = (iso, hoje) => diasEntre(hoje, iso);

// Informações que deveriam existir mas ainda não foram preenchidas (aviso de "pendente de atualização")
export function faltandoDe(r) {
  const c = r.campos || {}; const f = [];
  if (!r.responsavel) f.push('Responsável');
  if (r.tipo === 'raf' && r.status === 'realizado' && !c.dataEfetiva) f.push('Data efetiva');
  if (r.tipo === 'jantar') { if (r.status === 'realizado' && !c.dataEfetiva) f.push('Data efetiva'); if (r.status === 'realizado' && num(c.valorGasto) === null) f.push('Valor gasto'); }
  if (r.tipo === 'reconhecimento' && c.temBonificacao === 'Sim') {
    if (num(c.valorBonificacao) === null) f.push('Valor da bonificação'); if (!c.prazoDias) f.push('Prazo para solicitar');
    if (!c.solicitou) f.push('Se o consultor solicitou'); if (c.solicitou === 'Sim' && !c.dataSolicitacao) f.push('Data da solicitação');
  }
  if (r.tipo === 'engajamento') {
    if (['aprovada', 'disponibilizada'].includes(r.status) && num(c.valorAprovado) === null) f.push('Valor aprovado');
    if (r.status === 'disponibilizada') { if (num(c.valorDisponibilizado) === null) f.push('Valor disponibilizado'); if (!c.modalidade) f.push('Modalidade'); if (!c.dataDisponibilizacao) f.push('Data de disponibilização'); }
  }
  if (r.tipo === 'pendencia' && aberto(r) && !c.prazo) f.push('Prazo ou previsão');
  return f;
}

export function alertasDe(r, hoje) {
  const out = [];
  if (atrasado(r, hoje)) {
    const p = prazoRef(r); const n = diasEntre(p, hoje);
    out.push({ nivel: 'red', txt: r.tipo === 'reconhecimento' ? `Prazo para solicitar a bonificação venceu em ${fmtData(p)}` : (r.tipo === 'raf' || r.tipo === 'jantar') ? `Data prevista (${fmtData(p)}) passou há ${n} dia(s) e o registro não foi atualizado` : `Prazo vencido em ${fmtData(p)} (${n} dia(s))` });
  } else if (r.tipo === 'reconhecimento' && r.status === 'aguardando_solicitacao') {
    const s = situacaoPrazo(r, hoje); if (s?.nivel === 'prox') out.push({ nivel: 'amber', txt: `Prazo para solicitar a bonificação: ${s.txt.toLowerCase()}` });
  } else if (['pendencia', 'decisao'].includes(r.tipo) && prazoRef(r) && diasEntre(hoje, prazoRef(r)) <= 7) {
    out.push({ nivel: 'amber', txt: `Prazo em ${diasEntre(hoje, prazoRef(r))} dia(s) (${fmtData(prazoRef(r))})` });
  }
  if (semAtualizacao(r, hoje)) out.push({ nivel: 'amber', txt: `Sem atualização há ${diasEntre(r.atualizadoEm.slice(0, 10), hoje)} dias` });
  return out;
}

export function valorResumo(r) {
  const c = r.campos;
  if (r.tipo === 'engajamento') {
    if (num(c.valorDisponibilizado) !== null) return `${brl(c.valorDisponibilizado)} disponibilizado`;
    if (num(c.valorAprovado) !== null) return `${brl(c.valorAprovado)} aprovado`;
    return `${brl(c.valorSolicitado)} solicitado`;
  }
  if (r.tipo === 'jantar') return num(c.valorGasto) !== null ? `${brl(c.valorGasto)} gasto` : '';
  if (r.tipo === 'reconhecimento') return c.temBonificacao === 'Sim' ? `${brl(c.valorBonificacao)} bonificação` : 'sem bonificação';
  return '';
}
export const gestaoDe = (r) => `Gestão ${r.data.slice(0, 4)}`;
export const contextoDe = (r) => [r.tipo === 'reconhecimento' && r.campos.consultor, r.projetoId && nomeProjeto(r.projetoId), r.nucleoId && nomeNucleo(r.nucleoId)].filter(Boolean).join(' · ') || 'Institucional';
export const textoBusca = (r) => [r.titulo, r.descricao, r.responsavel, ...Object.values(r.campos || {}), nomeProjeto(r.projetoId), nomeNucleo(r.nucleoId)].join(' ').toLowerCase();
