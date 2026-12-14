// Reconhecimento e Bonificações — dados FICTÍCIOS (prévia de como seria após a migração) e regras.
export const PROJETOS = ['Projeto Aurora', 'Projeto Beta', 'Projeto Cedro', 'Projeto Delta', 'Projeto Épsilon', 'Projeto Fênix'];
export const TIPOS_INICIAIS = ['Consultor destaque do projeto', 'Reconhecimento em RAF', 'Entrega acima do esperado', 'Elogio do cliente'];
export const STATUS = {
  sem_bonificacao: { label: 'Sem bonificação', color: '#9aa3b2' },
  aguardando_solicitacao: { label: 'Aguardando solicitação', color: '#f59e0b' },
  solicitada: { label: 'Solicitada', color: '#2a8fbd' },
  paga: { label: 'Paga', color: '#10b981' },
};
export const LABEL = { consultor: 'Consultor', projeto: 'Projeto', tipo: 'Tipo de reconhecimento', data: 'Data do reconhecimento', bonificacao: 'Há bonificação?', valor: 'Valor da bonificação', prazoDias: 'Prazo para solicitar (dias)', solicitou: 'Solicitou o recebimento?', dataSolicitacao: 'Data da solicitação', status: 'Situação', responsavel: 'Responsável', obs: 'Observações' };

const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const hojeISO = () => iso(new Date());
export const addDays = (s, n) => { const [y, m, d] = s.split('-').map(Number); return iso(new Date(y, m - 1, d + n)); };
export const diasEntre = (a, b) => Math.round((new Date(b + 'T00:00') - new Date(a + 'T00:00')) / 86400000);
export const fmtData = (s) => (s ? s.slice(0, 10).split('-').reverse().join('/') : '—');
export const fmtDataHora = (q) => (q ? `${fmtData(q)} ${q.slice(11, 16)}` : '—');
export const brl = (n) => (n === '' || n === null || n === undefined || Number.isNaN(Number(n)) ? '—' : Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }));
export const uid = () => 'r' + Math.random().toString(36).slice(2, 8);
export const agora = () => { const d = new Date(); return `${iso(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };

const fmtCampo = (k, v) => (v === '' || v === undefined || v === null ? '—' : k === 'valor' ? brl(v) : k === 'data' || k === 'dataSolicitacao' ? fmtData(v) : k === 'status' ? STATUS[v]?.label : k === 'prazoDias' ? `${v} dias` : String(v));
export function diff(a, b) {
  return Object.keys(LABEL).filter((k) => (a[k] ?? '') !== (b[k] ?? '')).map((k) => ({ campo: LABEL[k], de: fmtCampo(k, a[k]), para: fmtCampo(k, b[k]) }));
}

// Prazo para o consultor solicitar a bonificação = data do reconhecimento + prazo em dias
export const prazoDe = (r) => (r.bonificacao === 'Sim' && r.prazoDias ? addDays(r.data, Number(r.prazoDias)) : null);
export function situacaoPrazo(r, hoje) {
  if (r.bonificacao !== 'Sim') return null;
  const p = prazoDe(r); if (!p) return { txt: 'Prazo não informado', nivel: 'info' };
  if (r.solicitou === 'Sim' || r.status === 'solicitada' || r.status === 'paga') {
    if (!r.dataSolicitacao) return { txt: 'Solicitou (data não informada)', nivel: 'info' };
    return r.dataSolicitacao <= p ? { txt: 'Solicitou dentro do prazo', nivel: 'ok' } : { txt: 'Solicitou após o prazo', nivel: 'prox' };
  }
  const d = diasEntre(hoje, p);
  if (d < 0) return { txt: `Vencido há ${-d} dia(s)`, nivel: 'venc' };
  if (d <= 10) return { txt: `Vence em ${d} dia(s)`, nivel: 'prox' };
  return { txt: `Dentro do prazo (${d} dias)`, nivel: 'ok' };
}
export const COR_NIVEL = { ok: '#10b981', prox: '#f59e0b', venc: '#ef4444', info: '#6b7686' };
export function faltando(r) {
  const f = [];
  if (r.bonificacao === 'Sim') { if (r.valor === '' || r.valor === undefined) f.push('Valor da bonificação'); if (!r.prazoDias) f.push('Prazo para solicitar'); if (!r.solicitou) f.push('Se o consultor solicitou'); if (r.solicitou === 'Sim' && !r.dataSolicitacao) f.push('Data da solicitação'); }
  if (!r.responsavel) f.push('Responsável');
  return f;
}

const VP = 'Diretoria da VP (demo)'; const DP = 'Diretor(a) de Projetos (demo)'; const EX = 'Marcos T. (ex-diretor de Projetos)'; const EXVP = 'Helena R. (ex-vice-presidente)';
export function seed() {
  const T = hojeISO(); const d = (n) => addDays(T, n); const at = (n) => `${d(n)}T09:00`;
  const mk = (id, base, steps) => {
    let cur = { id, projeto: '', tipo: '', obs: '', solicitou: '', dataSolicitacao: '', valor: '', prazoDias: '', ...base };
    const hist = [{ id: id + 'h0', quando: at(steps[0][0]), autor: steps[0][1], tipo: 'criacao', nota: steps[0][2], mudancas: [] }]; let up = at(steps[0][0]);
    steps.slice(1).forEach(([dia, autor, nota, patch], i) => { const n = { ...cur, ...patch }; hist.push({ id: `${id}h${i + 1}`, quando: at(dia), autor, tipo: 'atualizacao', nota, mudancas: diff(cur, n) }); cur = n; up = at(dia); });
    return { ...cur, criadoPor: steps[0][1], criadoEm: at(steps[0][0]), atualizadoEm: up, historico: hist, ativo: base.ativo !== false };
  };
  const B = (v, p = 45) => ({ bonificacao: 'Sim', valor: v, prazoDias: p, solicitou: 'Não' });
  const SOL = (dia) => ({ status: 'solicitada', solicitou: 'Sim', dataSolicitacao: d(dia) });
  const R = [
    mk('rc1', { consultor: 'Ana Beatriz Lima', projeto: 'Projeto Aurora', tipo: 'Consultor destaque do projeto', data: d(-60), ...B(200), status: 'aguardando_solicitacao', responsavel: DP }, [[-60, DP, 'Reconhecimento registrado'], [-52, DP, 'Consultora solicitou a bonificação', SOL(-52)], [-45, VP, 'Bonificação paga', { status: 'paga' }]]),
    mk('rc2', { consultor: 'Carlos Eduardo Nunes', projeto: 'Projeto Aurora', tipo: 'Consultor destaque do projeto', data: d(-60), ...B(200), status: 'aguardando_solicitacao', responsavel: DP }, [[-60, DP, 'Reconhecimento registrado'], [-30, DP, 'Consultor ainda não solicitou; lembrete enviado', {}]]),
    mk('rc3', { consultor: 'Mariana Duarte', projeto: 'Projeto Beta', tipo: 'Entrega acima do esperado', data: d(-30), ...B(150), status: 'aguardando_solicitacao', responsavel: DP }, [[-30, DP, 'Reconhecimento registrado']]),
    mk('rc4', { consultor: 'Rafael Souza', projeto: 'Projeto Cedro', tipo: 'Elogio do cliente', data: d(-40), ...B(150), status: 'aguardando_solicitacao', responsavel: DP }, [[-40, DP, 'Reconhecimento registrado']]),
    mk('rc5', { consultor: 'Júlia Campos', projeto: 'Projeto Beta', tipo: 'Reconhecimento em RAF', data: d(-20), bonificacao: 'Não', status: 'sem_bonificacao', responsavel: DP }, [[-20, DP, 'Reconhecimento registrado (sem bonificação)']]),
    mk('rc6', { consultor: 'Ana Beatriz Lima', projeto: 'Projeto Cedro', tipo: 'Entrega acima do esperado', data: d(-10), ...B(200), status: 'aguardando_solicitacao', responsavel: DP }, [[-10, DP, 'Reconhecimento registrado'], [-4, DP, 'Consultora solicitou a bonificação', SOL(-4)]]),
    mk('rc7', { consultor: 'Pedro Almeida', projeto: 'Projeto Delta', tipo: 'Consultor destaque do projeto', data: d(-410), ...B(180, 30), status: 'aguardando_solicitacao', responsavel: EX, ativo: false }, [[-410, EX, 'Reconhecimento registrado'], [-400, EX, 'Bonificação solicitada', SOL(-400)], [-385, EXVP, 'Bonificação paga', { status: 'paga' }]]),
    mk('rc8', { consultor: 'Mariana Duarte', projeto: 'Projeto Aurora', tipo: 'Reconhecimento em RAF', data: d(-116), bonificacao: 'Não', status: 'sem_bonificacao', responsavel: DP }, [[-116, DP, 'Reconhecido durante a RAF do projeto']]),
  ];
  return { registros: R, tipos: [...TIPOS_INICIAIS] };
}
