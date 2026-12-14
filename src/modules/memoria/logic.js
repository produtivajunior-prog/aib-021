import { CAMPOS, MONEY, DATAS, NUCLEOS, PROJETOS, STATUS, TIPOS, TIPO_PERSONALIZADO } from './constants.js';

// ---------- datas e dinheiro ----------
const pad = (n) => String(n).padStart(2, '0');
export const isoDe = (dt) => `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
export const hojeISO = () => isoDe(new Date());
export const addDays = (iso, n) => { const [y, m, d] = iso.split('-').map(Number); return isoDe(new Date(y, m - 1, d + n)); };
export const monthKey = (iso) => iso.slice(0, 7);
export const addMonths = (key, n) => { const [y, m] = key.split('-').map(Number); const dt = new Date(y, m - 1 + n, 1); return `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}`; };
const MES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
const MESL = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
export const monthLabel = (k) => (k ? `${MES[+k.slice(5, 7) - 1]}/${k.slice(2, 4)}` : '—');
export const monthLong = (k) => (k ? `${MESL[+k.slice(5, 7) - 1]} de ${k.slice(0, 4)}` : '—');
export const fmtData = (iso) => (iso ? iso.slice(0, 10).split('-').reverse().join('/') : '—');
export const fmtDataHora = (q) => (q ? `${fmtData(q)} ${q.slice(11, 16)}` : '—');
export const brl = (n) => (n === null || n === undefined || n === '' || Number.isNaN(Number(n)) ? '—' : Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }));
export const diasEntre = (a, b) => Math.round((new Date(b + 'T00:00') - new Date(a + 'T00:00')) / 86400000);
export const uid = (p) => p + Math.random().toString(36).slice(2, 8);

export const nomeNucleo = (id) => NUCLEOS.find((n) => n.id === id)?.nome || '—';
export const nomeProjeto = (id) => PROJETOS.find((p) => p.id === id)?.nome || '—';
export const tipoDef = (id) => TIPOS[id] || TIPO_PERSONALIZADO;
const num = (v) => (v === '' || v === null || v === undefined ? null : Number(v));

// ---------- apresentação de valores e diferenças ----------
export const LABEL = {
  titulo: 'Título', data: 'Data do acontecimento', nucleoId: 'Núcleo', projetoId: 'Projeto', responsavel: 'Responsável',
  descricao: 'Descrição', status: 'Status', ...Object.fromEntries(Object.entries(CAMPOS).map(([k, v]) => [k, v.label])),
};
export function valorTexto(k, v) {
  if (v === null || v === undefined || v === '') return '—';
  if (MONEY.includes(k)) return brl(v);
  if (DATAS.includes(k)) return fmtData(v);
  if (k === 'mesRef') return monthLabel(v);
  if (k === 'status') return STATUS[v]?.label || v;
  if (k === 'nucleoId') return nomeNucleo(v);
  if (k === 'projetoId') return nomeProjeto(v);
  return String(v);
}
const TOP = ['titulo', 'data', 'nucleoId', 'projetoId', 'responsavel', 'descricao', 'status'];
export function diff(a, b) {
  const out = [];
  TOP.forEach((k) => { if ((a[k] ?? '') !== (b[k] ?? '')) out.push({ campo: LABEL[k], de: valorTexto(k, a[k]), para: valorTexto(k, b[k]) }); });
  const keys = new Set([...Object.keys(a.campos || {}), ...Object.keys(b.campos || {})]);
  keys.forEach((k) => { const x = a.campos?.[k] ?? ''; const y = b.campos?.[k] ?? ''; if (x !== y) out.push({ campo: LABEL[k] || k, de: valorTexto(k, x), para: valorTexto(k, y) }); });
  return out;
}

// ---------- regras de negócio ----------
export function faltandoDe(r) {
  const t = tipoDef(r.tipo); const f = [];
  (t.reqCom || []).forEach((k) => { if (!r[k]) f.push(LABEL[k]); });
  (t.req || []).forEach((k) => { if (r.campos?.[k] === undefined || r.campos?.[k] === '' || r.campos?.[k] === null) f.push(LABEL[k]); });
  if (!r.responsavel) f.push('Responsável');
  return f;
}
export const sentidoDe = (r) => tipoDef(r.tipo).sentido || null; // 'receber' | 'pagar' | null
export function statusRotulo(r) {
  if (r.status === 'concluido') { const s = sentidoDe(r); if (s === 'receber') return 'Recebido'; if (s === 'pagar') return 'Pago'; }
  return STATUS[r.status]?.label || r.status;
}
export const prazoRef = (r) => r.campos?.previsaoData || r.campos?.prazo || null;
export const aberto = (r) => r.status !== 'concluido' && r.status !== 'cancelado';
export const atrasado = (r, hoje) => aberto(r) && !!prazoRef(r) && prazoRef(r) < hoje;
export const semAtualizacao = (r, hoje, dias = 21) => (r.status === 'aguardando' || r.status === 'em_acompanhamento') && diasEntre(r.atualizadoEm.slice(0, 10), hoje) > dias;
export const valorPrincipal = (r) => num(r.campos?.valorEfetivo) ?? num(r.campos?.valorPrevisto) ?? num(r.campos?.valor);
export const gestaoDe = (r) => `Gestão ${r.data.slice(0, 4)}`;
export { num };
