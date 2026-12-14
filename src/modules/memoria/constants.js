// Constantes do módulo Memória Institucional (independentes do Planejamento Estratégico).
// Tudo aqui é demonstrativo/editável no futuro.

export const STATUS = {
  pendente_info: { label: 'Pendente de informação', color: '#b45309' },
  previsto: { label: 'Previsto', color: '#6b7686' },
  aguardando: { label: 'Aguardando', color: '#2a8fbd' },
  em_acompanhamento: { label: 'Em acompanhamento', color: '#7e3ff2' },
  concluido: { label: 'Concluído', color: '#10b981' },
  cancelado: { label: 'Cancelado', color: '#9aa3b2' },
};

export const NUCLEOS = [
  { id: 'pres', nome: 'Presidência' },
  { id: 'vp', nome: 'Vice-Presidência' },
  { id: 'gp', nome: 'Gestão de Pessoas' },
  { id: 'com', nome: 'Comercial' },
  { id: 'proj', nome: 'Projetos' },
  { id: 'cs', nome: 'CS' },
];

export const PROJETOS = [
  { id: 'p1', nome: 'Projeto Aurora', cliente: 'Cliente A (fictício)', nucleoId: 'proj', situacao: 'Encerrado' },
  { id: 'p2', nome: 'Projeto Beta', cliente: 'Cliente B (fictício)', nucleoId: 'proj', situacao: 'Em andamento' },
  { id: 'p3', nome: 'Projeto Cedro', cliente: 'Cliente C (fictício)', nucleoId: 'proj', situacao: 'Em andamento' },
  { id: 'p4', nome: 'Projeto Delta', cliente: 'Cliente D (fictício)', nucleoId: 'proj', situacao: 'Encerrado (gestão anterior)' },
];

export const MODALIDADES = ['Pix', 'Caju', 'Reembolso'];

// Campos que podem aparecer nos formulários (variam conforme o tipo de acontecimento)
export const CAMPOS = {
  referencia: { label: 'Referência (nº do PPJ, cliente…)', type: 'text' },
  beneficiario: { label: 'Beneficiário / fornecedor', type: 'text' },
  valorPrevisto: { label: 'Valor previsto', type: 'money' },
  previsaoAprovacao: { label: 'Previsão de aprovação', type: 'date' },
  previsaoData: { label: 'Previsão de pagamento / recebimento', type: 'date' },
  valorEfetivo: { label: 'Valor efetivo', type: 'money' },
  dataEfetiva: { label: 'Data efetiva', type: 'date' },
  mesRef: { label: 'Mês de referência', type: 'month' },
  valorSolicitado: { label: 'Valor solicitado', type: 'money' },
  valorAprovado: { label: 'Valor aprovado', type: 'money' },
  valorDisponibilizado: { label: 'Valor disponibilizado', type: 'money' },
  modalidade: { label: 'Modalidade de disponibilização', type: 'select', options: MODALIDADES },
  valorUtilizado: { label: 'Valor efetivamente utilizado', type: 'money' },
  valor: { label: 'Valor gasto', type: 'money' },
  situacaoPagamento: { label: 'Situação do pagamento', type: 'select', options: ['Não se aplica', 'A pagar', 'Pago'] },
  prazo: { label: 'Prazo / compromisso', type: 'date' },
  decididoEm: { label: 'Onde foi decidido', type: 'select', options: ['RN', 'Reunião geral', 'Reunião da VP', 'Outro'] },
};
export const MONEY = Object.keys(CAMPOS).filter((k) => CAMPOS[k].type === 'money');
export const DATAS = ['data', ...Object.keys(CAMPOS).filter((k) => CAMPOS[k].type === 'date')];

const ENG = ['mesRef', 'valorSolicitado', 'valorAprovado', 'valorDisponibilizado', 'modalidade', 'valorUtilizado'];

// ini = campos do primeiro registro · fim = campos que costumam ser preenchidos numa atualização · req = obrigatórios
export const TIPOS = {
  // 1. Movimentações financeiras e institucionais
  lancamento_ppj: { cat: 'fin', nome: 'Lançamento de PPJ', ini: ['referencia', 'valorPrevisto', 'previsaoAprovacao', 'previsaoData'], fim: ['valorEfetivo', 'dataEfetiva'], req: ['valorPrevisto'], sentido: 'receber', statusIni: 'aguardando' },
  previsao_recebimento: { cat: 'fin', nome: 'Previsão de recebimento', ini: ['referencia', 'valorPrevisto', 'previsaoData'], fim: ['valorEfetivo', 'dataEfetiva'], req: ['valorPrevisto', 'previsaoData'], sentido: 'receber', statusIni: 'previsto' },
  recebimento_confirmado: { cat: 'fin', nome: 'Recebimento confirmado', ini: ['referencia', 'valorEfetivo', 'dataEfetiva'], fim: [], req: ['valorEfetivo', 'dataEfetiva'], sentido: 'receber', statusIni: 'concluido' },
  pagamento_realizado: { cat: 'fin', nome: 'Pagamento realizado', ini: ['beneficiario', 'valorEfetivo', 'dataEfetiva'], fim: [], req: ['valorEfetivo', 'dataEfetiva'], sentido: 'pagar', statusIni: 'concluido' },
  compromisso_financeiro: { cat: 'fin', nome: 'Compromisso financeiro', ini: ['beneficiario', 'valorPrevisto', 'previsaoData'], fim: ['valorEfetivo', 'dataEfetiva'], req: ['valorPrevisto', 'previsaoData'], sentido: 'pagar', statusIni: 'aguardando' },
  outra_movimentacao: { cat: 'fin', nome: 'Outra movimentação relevante', ini: ['valorPrevisto', 'previsaoData'], fim: ['valorEfetivo', 'dataEfetiva'], req: [], statusIni: 'em_acompanhamento' },
  // 2. Engajamento dos núcleos (solicitação, aprovação, disponibilização e utilização são etapas separadas)
  solicitacao_engajamento: { cat: 'eng', nome: 'Solicitação de engajamento', ini: ENG, fim: [], req: ['mesRef', 'valorSolicitado'], reqCom: ['nucleoId'], statusIni: 'aguardando' },
  disponibilizacao_pix: { cat: 'eng', nome: 'Disponibilização via Pix', ini: ENG, fim: [], req: ['mesRef', 'valorDisponibilizado'], reqCom: ['nucleoId'], defaults: { modalidade: 'Pix' }, statusIni: 'em_acompanhamento' },
  credito_caju: { cat: 'eng', nome: 'Crédito na carteira Caju', ini: ENG, fim: [], req: ['mesRef', 'valorDisponibilizado'], reqCom: ['nucleoId'], defaults: { modalidade: 'Caju' }, statusIni: 'em_acompanhamento' },
  solicitacao_reembolso: { cat: 'eng', nome: 'Solicitação de reembolso', ini: ENG, fim: [], req: ['mesRef', 'valorSolicitado'], reqCom: ['nucleoId'], defaults: { modalidade: 'Reembolso' }, statusIni: 'aguardando' },
  atualizacao_utilizacao: { cat: 'eng', nome: 'Atualização de utilização ou saldo', ini: ENG, fim: [], req: ['mesRef', 'valorUtilizado'], reqCom: ['nucleoId'], statusIni: 'concluido' },
  // 3. Acontecimentos de projetos
  raf: { cat: 'proj', nome: 'Realização de RAF', ini: ['valor', 'situacaoPagamento'], fim: [], req: [], reqCom: ['projetoId'], statusIni: 'concluido' },
  jantar_finalizacao: { cat: 'proj', nome: 'Jantar de finalização', ini: ['valor', 'situacaoPagamento'], fim: [], req: ['valor'], reqCom: ['projetoId'], statusIni: 'concluido' },
  reuniao_entrega: { cat: 'proj', nome: 'Reunião ou entrega importante', ini: [], fim: [], req: [], reqCom: ['projetoId'], statusIni: 'concluido' },
  pagamento_despesa_projeto: { cat: 'proj', nome: 'Pagamento de despesa do projeto', ini: ['beneficiario', 'valor', 'situacaoPagamento'], fim: [], req: ['valor'], reqCom: ['projetoId'], statusIni: 'concluido' },
  encerramento_projeto: { cat: 'proj', nome: 'Encerramento de projeto', ini: [], fim: [], req: [], reqCom: ['projetoId'], statusIni: 'concluido' },
  outra_atividade_projeto: { cat: 'proj', nome: 'Outra atividade relevante do projeto', ini: ['valor'], fim: [], req: [], reqCom: ['projetoId'], statusIni: 'concluido' },
  // 4. Decisões e acontecimentos institucionais
  decisao: { cat: 'dec', nome: 'Decisão tomada', ini: ['decididoEm', 'prazo'], fim: [], req: [], statusIni: 'concluido' },
  acordo: { cat: 'dec', nome: 'Acordo realizado', ini: ['decididoEm', 'prazo'], fim: [], req: [], statusIni: 'em_acompanhamento' },
  mudanca_planejamento: { cat: 'dec', nome: 'Mudança de planejamento', ini: ['decididoEm', 'prazo'], fim: [], req: [], statusIni: 'em_acompanhamento' },
  definicao_responsavel: { cat: 'dec', nome: 'Definição de responsáveis', ini: ['decididoEm', 'prazo'], fim: [], req: [], statusIni: 'em_acompanhamento' },
  prazo_compromisso: { cat: 'dec', nome: 'Prazos e compromissos', ini: ['prazo'], fim: [], req: ['prazo'], statusIni: 'em_acompanhamento' },
  info_proxima_gestao: { cat: 'dec', nome: 'Informação importante para a próxima gestão', ini: [], fim: [], req: [], statusIni: 'concluido' },
  // 5. Outros
  outro: { cat: 'out', nome: 'Outro acontecimento', ini: ['valor'], fim: [], req: [], statusIni: 'em_acompanhamento' },
};

export const CATEGORIAS_INICIAIS = [
  { id: 'fin', nome: 'Movimentações financeiras e institucionais', cor: '#2a8fbd', desc: 'PPJ, recebimentos, pagamentos e compromissos' },
  { id: 'eng', nome: 'Engajamento dos núcleos', cor: '#7e3ff2', desc: 'Solicitações, disponibilizações (Pix, Caju) e reembolsos' },
  { id: 'proj', nome: 'Acontecimentos de projetos', cor: '#10b981', desc: 'RAF, jantar de finalização, entregas e encerramentos' },
  { id: 'dec', nome: 'Decisões e acontecimentos institucionais', cor: '#f59e0b', desc: 'Decisões, acordos, responsáveis, prazos e registros para a próxima gestão' },
  { id: 'out', nome: 'Outros acontecimentos', cor: '#6b7686', desc: 'O que não se encaixa nas demais categorias' },
];
// Campos genéricos para tipos criados pelo usuário
export const TIPO_PERSONALIZADO = { ini: ['valor', 'prazo'], fim: [], req: [], statusIni: 'em_acompanhamento' };
