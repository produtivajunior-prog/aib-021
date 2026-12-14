// Constantes do módulo Memória Institucional (independentes do Planejamento Estratégico).
// Este módulo guarda ACONTECIMENTOS e histórico. Não duplica controles financeiros existentes.

export const NUCLEOS = [
  { id: 'pres', nome: 'Presidência' },
  { id: 'vp', nome: 'Vice-Presidência' },
  { id: 'gp', nome: 'Gestão de Pessoas' },
  { id: 'com', nome: 'Comercial' },
  { id: 'proj', nome: 'Projetos' },
  { id: 'cs', nome: 'CS' },
];

export const PROJETOS = [
  { id: 'p1', nome: 'Projeto Aurora', cliente: 'Cliente A (fictício)', situacao: 'Encerrado', nucleoId: 'proj' },
  { id: 'p2', nome: 'Projeto Beta', cliente: 'Cliente B (fictício)', situacao: 'Em andamento', nucleoId: 'proj' },
  { id: 'p3', nome: 'Projeto Cedro', cliente: 'Cliente C (fictício)', situacao: 'Em andamento', nucleoId: 'proj' },
  { id: 'p4', nome: 'Projeto Delta', cliente: 'Cliente D (fictício)', situacao: 'Encerrado (gestão anterior)', nucleoId: 'proj' },
  { id: 'p5', nome: 'Projeto Épsilon', cliente: 'Cliente E (fictício)', situacao: 'Em andamento', nucleoId: 'proj' },
  { id: 'p6', nome: 'Projeto Fênix', cliente: 'Cliente F (fictício)', situacao: 'Em andamento', nucleoId: 'proj' },
];

export const MODALIDADES = ['Pix', 'Caju', 'Reembolso'];

export const CATS = [
  { id: 'proj', nome: 'Projetos e acontecimentos', curto: 'Projetos', cor: '#10b981', desc: 'RAF, jantar de finalização e reconhecimento de consultores' },
  { id: 'eng', nome: 'Engajamento dos núcleos', curto: 'Engajamento', cor: '#7e3ff2', desc: 'Histórico de solicitações por núcleo e por mês' },
  { id: 'pend', nome: 'Pendências institucionais', curto: 'Pendências', cor: '#f59e0b', desc: 'Assuntos que precisam de atenção, responsável e próxima ação' },
  { id: 'dec', nome: 'Decisões e acontecimentos', curto: 'Decisões', cor: '#2a8fbd', desc: 'Decisões, acordos e informações que não podem se perder' },
];

export const STATUS = {
  previsto: { label: 'Previsto', color: '#6b7686' },
  realizado: { label: 'Realizado', color: '#10b981' },
  adiado: { label: 'Adiado', color: '#f59e0b' },
  cancelado: { label: 'Cancelado', color: '#9aa3b2' },
  sem_bonificacao: { label: 'Sem bonificação', color: '#9aa3b2' },
  aguardando_solicitacao: { label: 'Aguardando solicitação', color: '#f59e0b' },
  solicitada: { label: 'Solicitada', color: '#2a8fbd' },
  paga: { label: 'Paga', color: '#10b981' },
  aprovada: { label: 'Aprovada', color: '#7e3ff2' },
  disponibilizada: { label: 'Disponibilizada', color: '#10b981' },
  negada: { label: 'Negada', color: '#ef4444' },
  cancelada: { label: 'Cancelada', color: '#9aa3b2' },
  aberta: { label: 'Em aberto', color: '#b45309' },
  andamento: { label: 'Em andamento', color: '#2a8fbd' },
  aguardando_terceiros: { label: 'Aguardando terceiros', color: '#7e3ff2' },
  concluida: { label: 'Concluída', color: '#10b981' },
  vigente: { label: 'Vigente', color: '#2a8fbd' },
  em_acompanhamento: { label: 'Em acompanhamento', color: '#7e3ff2' },
  revogada: { label: 'Revogada', color: '#9aa3b2' },
};

const tem = (c) => c.temBonificacao === 'Sim';
// Campos que podem aparecer nos formulários. "se" = só aparece quando a condição é verdadeira.
export const CAMPOS = {
  dataPrevista: { label: 'Data prevista', type: 'date' },
  dataEfetiva: { label: 'Data efetiva de realização', type: 'date' },
  valorGasto: { label: 'Valor gasto (quando disponível)', type: 'money' },
  observacoes: { label: 'Observações', type: 'textarea', full: true },
  consultor: { label: 'Consultor reconhecido', type: 'text', sugestoes: 'consultores' },
  tipoReconhecimento: { label: 'Tipo de reconhecimento', type: 'select', lista: 'tiposReconhecimento' },
  temBonificacao: { label: 'Há bonificação associada?', type: 'select', options: ['Sim', 'Não'] },
  valorBonificacao: { label: 'Valor da bonificação', type: 'money', se: tem },
  prazoDias: { label: 'Prazo para solicitar (dias após o reconhecimento)', type: 'number', se: tem },
  solicitou: { label: 'O consultor solicitou o recebimento?', type: 'select', options: ['Sim', 'Não'], se: tem },
  dataSolicitacao: { label: 'Data da solicitação', type: 'date', se: (c) => tem(c) && c.solicitou === 'Sim' },
  mesRef: { label: 'Mês de referência', type: 'month' },
  valorSolicitado: { label: 'Valor solicitado', type: 'money' },
  valorAprovado: { label: 'Valor aprovado', type: 'money' },
  valorDisponibilizado: { label: 'Valor efetivamente disponibilizado', type: 'money' },
  modalidade: { label: 'Modalidade', type: 'select', options: MODALIDADES },
  dataDisponibilizacao: { label: 'Data de disponibilização / pagamento', type: 'date' },
  valorUtilizado: { label: 'Valor utilizado (se o núcleo informou)', type: 'money' },
  prazo: { label: 'Prazo ou previsão', type: 'date' },
  proximaAcao: { label: 'Próxima ação necessária', type: 'text', full: true },
  categoriaDec: { label: 'Categoria', type: 'select', lista: 'decCategorias' },
  contexto: { label: 'Contexto', type: 'textarea', full: true },
  decisao: { label: 'Decisão ou acontecimento', type: 'textarea', full: true },
  motivo: { label: 'Motivo ou justificativa', type: 'textarea', full: true },
  envolvidos: { label: 'Responsáveis envolvidos', type: 'text', full: true },
  proximosPassos: { label: 'Próximos passos', type: 'textarea', full: true },
};
export const MONEY = Object.keys(CAMPOS).filter((k) => CAMPOS[k].type === 'money');
export const DATAS = ['data', ...Object.keys(CAMPOS).filter((k) => CAMPOS[k].type === 'date')];

// nucleo/projeto: 'req' = obrigatório, 'opt' = opcional, ausente = não aparece
export const TIPOS = {
  raf: { cat: 'proj', nome: 'RAF', campos: ['dataPrevista', 'dataEfetiva', 'observacoes'], req: ['dataPrevista'], projeto: 'req', status: ['previsto', 'realizado', 'adiado', 'cancelado'], statusIni: 'previsto', aberto: ['previsto', 'adiado'], dataDe: (c) => c.dataEfetiva || c.dataPrevista },
  jantar: { cat: 'proj', nome: 'Jantar de finalização', campos: ['dataPrevista', 'dataEfetiva', 'valorGasto', 'observacoes'], req: ['dataPrevista'], projeto: 'req', status: ['previsto', 'realizado', 'cancelado'], statusIni: 'previsto', aberto: ['previsto'], dataDe: (c) => c.dataEfetiva || c.dataPrevista },
  reconhecimento: { cat: 'proj', nome: 'Reconhecimento de consultor', campos: ['consultor', 'tipoReconhecimento', 'temBonificacao', 'valorBonificacao', 'prazoDias', 'solicitou', 'dataSolicitacao', 'observacoes'], req: ['consultor', 'tipoReconhecimento', 'temBonificacao'], projeto: 'req', dataLabel: 'Data do reconhecimento', status: ['sem_bonificacao', 'aguardando_solicitacao', 'solicitada', 'paga'], statusIni: 'aguardando_solicitacao', aberto: ['aguardando_solicitacao', 'solicitada'], defaults: { prazoDias: 45 } },
  engajamento: { cat: 'eng', nome: 'Solicitação de engajamento', campos: ['mesRef', 'valorSolicitado', 'valorAprovado', 'modalidade', 'valorDisponibilizado', 'dataDisponibilizacao', 'valorUtilizado', 'observacoes'], req: ['mesRef', 'valorSolicitado'], nucleo: 'req', dataLabel: 'Data da solicitação', status: ['solicitada', 'aprovada', 'disponibilizada', 'negada', 'cancelada'], statusIni: 'solicitada', aberto: ['solicitada', 'aprovada'] },
  pendencia: { cat: 'pend', nome: 'Pendência institucional', campos: ['prazo', 'proximaAcao'], req: ['proximaAcao'], nucleo: 'opt', projeto: 'opt', descricao: 'Descrição', dataLabel: 'Data de abertura', status: ['aberta', 'andamento', 'aguardando_terceiros', 'concluida'], statusIni: 'aberta', aberto: ['aberta', 'andamento', 'aguardando_terceiros'], tituloObrig: true },
  decisao: { cat: 'dec', nome: 'Decisão ou acontecimento', campos: ['categoriaDec', 'contexto', 'decisao', 'motivo', 'envolvidos', 'proximosPassos', 'prazo'], req: ['decisao'], nucleo: 'opt', projeto: 'opt', dataLabel: 'Data', status: ['vigente', 'em_acompanhamento', 'concluida', 'revogada'], statusIni: 'vigente', aberto: ['vigente', 'em_acompanhamento'], tituloObrig: true },
};
export const tiposDaCat = (cat) => Object.entries(TIPOS).filter(([, t]) => t.cat === cat).map(([id, t]) => ({ id, ...t }));

// Listas que a Diretoria da VP pode ampliar (nada é apagado)
export const LISTAS_INICIAIS = {
  tiposReconhecimento: ['Consultor destaque do projeto', 'Reconhecimento em RAF', 'Entrega acima do esperado', 'Elogio do cliente'],
  decCategorias: ['Procedimento', 'Engajamento', 'Projetos', 'Gestão e transição', 'Acordo institucional', 'Compromisso'],
};
