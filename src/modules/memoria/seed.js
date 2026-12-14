// Dados FICTÍCIOS e realistas. Todas as datas são calculadas em relação a "hoje",
// para que alertas, prazos e próximos eventos façam sentido a qualquer momento.
import { TIPOS, LISTAS_INICIAIS } from './constants.js';
import { addDays, addMonths, autoTitulo, diasEntre, diff, hojeISO, monthKey, nomeNucleo } from './logic.js';

export const VP = 'Diretoria da VP (demo)';
export const autorNucleo = (id) => `Diretor(a) de ${nomeNucleo(id)} (demo)`;
const DP = autorNucleo('proj'); const EX = 'Marcos T. (ex-diretor de Projetos)'; const EXVP = 'Helena R. (ex-vice-presidente)';
const T = hojeISO(); const d = (n) => addDays(T, n); const at = (dia) => `${d(dia)}T09:00`;
const rel = (iso) => diasEntre(T, iso); const cap = (iso) => (iso > T ? T : iso);

// reg: cria um registro e reconstrói o histórico passo a passo ([dia, autor, nota, alteração])
function reg(id, base, steps) {
  const t = TIPOS[base.tipo];
  let cur = { id, cat: t.cat, titulo: '', nucleoId: null, projetoId: null, descricao: '', campos: {}, anexos: [], acompanhar: false, responsavelAtivo: true, ...base };
  cur.campos = { ...base.campos };
  if (t.dataDe) cur.data = t.dataDe(cur.campos);
  if (!cur.titulo) cur.titulo = autoTitulo(cur);
  const [d0, a0, n0] = steps[0];
  const historico = [{ id: id + 'h0', quando: at(d0), autor: a0, tipo: 'criacao', nota: n0 || 'Registro criado', mudancas: [] }];
  let atualizadoEm = at(d0);
  steps.slice(1).forEach(([dia, autor, nota, patch], i) => {
    const { campos, ...top } = patch;
    const novo = { ...cur, ...top, campos: { ...cur.campos, ...(campos || {}) } };
    if (t.dataDe) novo.data = t.dataDe(novo.campos);
    historico.push({ id: `${id}h${i + 1}`, quando: at(dia), autor, tipo: 'atualizacao', nota, mudancas: diff(cur, novo) });
    cur = novo; atualizadoEm = at(dia);
  });
  return { ...cur, criadoPor: a0, criadoPorNucleo: base.criadoPorNucleo || null, criadoEm: at(d0), atualizadoEm, historico };
}

export function seed() {
  const R = [];
  const P = (id, projetoId, camp, status, steps, extra = {}) => R.push(reg(id, { tipo: id.startsWith('raf') ? 'raf' : 'jantar', projetoId, responsavel: DP, status, campos: camp, criadoPorNucleo: 'proj', ...extra }, steps));

  // ---------- RAF (o estado inicial é o do 1º passo; as atualizações geram o histórico "de → para") ----------
  P('raf1', 'p1', { dataPrevista: d(-125) }, 'previsto', [[-150, DP, 'RAF prevista no cronograma'], [-128, DP, 'RAF adiada a pedido do cliente', { status: 'adiado', campos: { dataPrevista: d(-118), observacoes: 'Cliente pediu uma semana a mais.' } }], [-116, DP, 'RAF realizada', { status: 'realizado', campos: { dataEfetiva: d(-116) } }]]);
  P('raf2', 'p2', { dataPrevista: d(12) }, 'previsto', [[-20, DP, 'RAF prevista após a entrega parcial']]);
  P('raf3', 'p3', { dataPrevista: d(-3) }, 'previsto', [[-30, DP, 'RAF prevista'], [-3, DP, 'Adiada: cliente em viagem', { status: 'adiado', campos: { dataPrevista: d(9), observacoes: 'Reagendada: cliente em viagem.' } }]]);
  P('raf4', 'p4', { dataPrevista: d(-420) }, 'previsto', [[-450, EX, 'RAF prevista'], [-418, EX, 'RAF realizada', { status: 'realizado', campos: { dataEfetiva: d(-418) } }]], { responsavel: EX, responsavelAtivo: false });
  P('raf5', 'p5', { dataPrevista: d(25) }, 'previsto', [[-5, DP, 'RAF prevista']]);
  P('raf6', 'p6', { dataPrevista: d(-5) }, 'previsto', [[-35, DP, 'RAF prevista']]); // a data passou e ninguém atualizou → alerta

  // ---------- Jantares de finalização ----------
  P('jan1', 'p1', { dataPrevista: d(-100) }, 'previsto', [[-130, DP, 'Jantar previsto'], [-98, DP, 'Jantar realizado (valor ainda não informado)', { status: 'realizado', campos: { dataEfetiva: d(-98) } }]]); // sem valor gasto → "informação pendente"
  P('jan2', 'p4', { dataPrevista: d(-395) }, 'previsto', [[-420, EX, 'Jantar previsto'], [-393, EX, 'Jantar realizado', { status: 'realizado', campos: { dataEfetiva: d(-393), valorGasto: 650 } }]], { responsavel: EX, responsavelAtivo: false });
  P('jan3', 'p2', { dataPrevista: d(30) }, 'previsto', [[-10, DP, 'Jantar previsto para depois da entrega final']]);
  P('jan4', 'p3', { dataPrevista: d(18) }, 'previsto', [[-15, DP, 'Jantar previsto']]);
  P('jan5', 'p6', { dataPrevista: d(-20) }, 'previsto', [[-60, DP, 'Jantar previsto'], [-20, DP, 'Cancelado: cliente indisponível', { status: 'cancelado', campos: { observacoes: 'Cliente sem disponibilidade; encerramento por e-mail.' } }]]);

  // ---------- Reconhecimentos de consultores ----------
  const REC = (id, pid, consultor, tipoR, dias, camp, status, steps, extra = {}) => R.push(reg(id, { tipo: 'reconhecimento', projetoId: pid, data: d(dias), responsavel: DP, status, campos: { consultor, tipoReconhecimento: tipoR, ...camp }, criadoPorNucleo: 'proj', ...extra }, steps));
  const B = (v, p = 45) => ({ temBonificacao: 'Sim', valorBonificacao: v, prazoDias: p, solicitou: 'Não' });
  const SOL = (dia) => ({ status: 'solicitada', campos: { solicitou: 'Sim', dataSolicitacao: d(dia) } });
  REC('rec1', 'p1', 'Ana Beatriz Lima', 'Consultor destaque do projeto', -60, B(200), 'aguardando_solicitacao', [[-60, DP, 'Reconhecimento registrado'], [-52, DP, 'Consultora solicitou a bonificação', SOL(-52)], [-45, VP, 'Bonificação paga', { status: 'paga' }]]);
  REC('rec2', 'p1', 'Carlos Eduardo Nunes', 'Consultor destaque do projeto', -60, B(200), 'aguardando_solicitacao', [[-60, DP, 'Reconhecimento registrado'], [-30, DP, 'Consultor ainda não solicitou; lembrete enviado', {}]]);
  REC('rec3', 'p2', 'Mariana Duarte', 'Entrega acima do esperado', -30, B(150), 'aguardando_solicitacao', [[-30, DP, 'Reconhecimento registrado']]);
  REC('rec4', 'p3', 'Rafael Souza', 'Elogio do cliente', -40, B(150), 'aguardando_solicitacao', [[-40, DP, 'Reconhecimento registrado']]);
  REC('rec5', 'p2', 'Júlia Campos', 'Reconhecimento em RAF', -20, { temBonificacao: 'Não' }, 'sem_bonificacao', [[-20, DP, 'Reconhecimento registrado (sem bonificação)']]);
  REC('rec6', 'p3', 'Ana Beatriz Lima', 'Entrega acima do esperado', -10, B(200), 'aguardando_solicitacao', [[-10, DP, 'Reconhecimento registrado'], [-4, DP, 'Consultora solicitou a bonificação', SOL(-4)]]);
  REC('rec7', 'p4', 'Pedro Almeida', 'Consultor destaque do projeto', -410, B(180, 30), 'aguardando_solicitacao', [[-410, EX, 'Reconhecimento registrado'], [-400, EX, 'Bonificação solicitada', SOL(-400)], [-385, EXVP, 'Bonificação paga', { status: 'paga' }]], { responsavel: EX, responsavelAtivo: false });
  REC('rec8', 'p1', 'Mariana Duarte', 'Reconhecimento em RAF', -116, { temBonificacao: 'Não' }, 'sem_bonificacao', [[-116, DP, 'Reconhecido durante a RAF do projeto']]);

  // ---------- Engajamento dos núcleos ----------
  const mAtual = monthKey(T);
  const ENG = (nuc, off, o) => {
    const mes = addMonths(mAtual, off); const req = cap(`${mes}-05`); const apr = cap(addDays(`${mes}-05`, 3)); const dis = cap(addDays(`${mes}-05`, o.atraso ?? 7));
    const dn = autorNucleo(nuc); const steps = [[rel(req), dn, 'Solicitação registrada']];
    let status = 'solicitada'; const campos = { mesRef: mes, valorSolicitado: o.sol };
    if (o.neg) steps.push([rel(apr), VP, 'Solicitação negada: fora do critério acordado', { status: 'negada' }]);
    else {
      if (o.apr !== undefined) steps.push([rel(apr), VP, o.apr < o.sol ? 'Aprovado parcialmente' : 'Solicitação aprovada', { status: 'aprovada', campos: { valorAprovado: o.apr } }]);
      if (o.dis !== undefined) steps.push([rel(dis), VP, `Valor disponibilizado via ${o.mod}`, { status: 'disponibilizada', campos: { valorDisponibilizado: o.dis, modalidade: o.mod, dataDisponibilizacao: dis } }]);
      if (o.uti !== undefined) steps.push([Math.min(0, rel(dis) + 14), dn, 'Núcleo informou a utilização', { campos: { valorUtilizado: o.uti } }]);
    }
    R.push(reg(`eng_${nuc}_${off}`, { tipo: 'engajamento', nucleoId: nuc, data: req, responsavel: dn, status, campos, criadoPorNucleo: nuc }, steps));
  };
  [[-5, 200, 200, 200, 'Pix', 200], [-4, 200, 200, 200, 'Pix', 180], [-3, 200, 200, 200, 'Pix', 200], [-2, 200, 200, 200, 'Pix'], [-1, 150, 150, 150, 'Caju']].forEach(([o, s, a, dv, m, u]) => ENG('proj', o, { sol: s, apr: a, dis: dv, mod: m, uti: u })); // Projetos: Out R$200, Nov R$150, Dez sem solicitação
  ENG('gp', -5, { sol: 100, apr: 100, dis: 100, mod: 'Reembolso' }); ENG('gp', -3, { sol: 150, apr: 120, dis: 120, mod: 'Pix' }); ENG('gp', -1, { sol: 100, apr: 100, dis: 100, mod: 'Pix' }); ENG('gp', 0, { sol: 100 });
  ENG('com', -4, { sol: 250, apr: 250, dis: 250, mod: 'Caju' }); ENG('com', -2, { sol: 200, neg: true }); ENG('com', -1, { sol: 300, apr: 300 });
  ENG('cs', -3, { sol: 80, apr: 80, dis: 80, mod: 'Pix', uti: 80 }); ENG('cs', -1, { sol: 80, apr: 80, dis: 80, mod: 'Caju' });
  ENG('pres', -2, { sol: 150, apr: 150, dis: 150, mod: 'Pix', uti: 150 });

  // ---------- Pendências institucionais ----------
  const PEN = (id, titulo, desc, nuc, resp, abertura, camp, steps, extra = {}) => R.push(reg(id, { tipo: 'pendencia', titulo, descricao: desc, nucleoId: nuc, responsavel: resp, data: d(abertura), status: 'aberta', campos: camp, criadoPorNucleo: nuc, ...extra }, steps));
  PEN('pen1', 'Antecipação do pagamento do PPJ', 'Definir regra e responsável pelo pedido de antecipação do PPJ junto à federação.', 'vp', VP, -35, { prazo: d(25), proximaAcao: 'Agendar reunião com a federação' }, [[-35, VP, 'Pendência aberta'], [-20, VP, 'Reunião com a federação realizada', { status: 'andamento', campos: { proximaAcao: 'Enviar proposta de regra à federação' } }], [-9, VP, 'Proposta enviada; aguardando resposta', { status: 'aguardando_terceiros', campos: { prazo: d(10), proximaAcao: 'Aguardar resposta da federação sobre a regra de antecipação' } }]], { acompanhar: true });
  PEN('pen2', 'Retorno do cliente sobre o PPJ 033 (Projeto Cedro)', 'Cliente ainda não retornou sobre a emissão do PPJ. Aqui fica só o acompanhamento do contato; a conferência financeira fica no controle próprio.', 'vp', VP, -30, { prazo: d(-5), proximaAcao: 'Ligar para o contato do cliente e registrar o retorno' }, [[-30, VP, 'Pendência aberta']], { projetoId: 'p3', acompanhar: true });
  PEN('pen3', 'Renovar o seguro institucional', 'Apólice vence no próximo mês; levantar duas cotações.', 'vp', VP, -18, { prazo: d(20), proximaAcao: 'Receber cotações das seguradoras' }, [[-18, VP, 'Pendência aberta'], [-8, VP, 'Uma cotação recebida', { status: 'andamento', campos: { proximaAcao: 'Receber a segunda cotação' } }]]);
  PEN('pen4', 'Entregar relatório de prestação de contas à Assembleia', 'Relatório semestral com decisões e resultados.', 'pres', autorNucleo('pres'), -12, { prazo: d(14), proximaAcao: 'Consolidar as informações dos núcleos' }, [[-12, autorNucleo('pres'), 'Pendência aberta']]);
  PEN('pen5', 'Definir responsável pelo acompanhamento do Caju', 'Hoje ninguém é responsável por conferir os créditos mensais na carteira Caju.', 'gp', autorNucleo('gp'), -25, { prazo: d(-2), proximaAcao: 'Propor nome em reunião da VP' }, [[-25, autorNucleo('gp'), 'Pendência aberta']]);
  PEN('pen6', 'Atualizar contrato do espaço de reuniões', 'Contrato venceu; renovação com novo valor.', 'vp', VP, -70, { prazo: d(-40), proximaAcao: 'Negociar renovação com o proprietário' }, [[-70, VP, 'Pendência aberta'], [-45, VP, 'Contrato renovado e assinado', { status: 'concluida', campos: { proximaAcao: 'Nenhuma: concluída' } }]]);
  PEN('pen7', 'Padronizar a apresentação de resultados dos projetos', 'Modelo único de slides para apresentação aos clientes.', 'proj', DP, -15, { prazo: d(21), proximaAcao: 'Elaborar o modelo inicial' }, [[-15, DP, 'Pendência aberta'], [-6, DP, 'Modelo inicial elaborado', { status: 'andamento', campos: { proximaAcao: 'Validar o modelo com a VP' } }]]);

  // ---------- Decisões e acontecimentos ----------
  const DEC = (id, titulo, cat, dias, camp, status, steps, extra = {}) => R.push(reg(id, { tipo: 'decisao', titulo, data: d(dias), responsavel: VP, status, campos: { categoriaDec: cat, ...camp }, criadoPorNucleo: null, ...extra }, steps));
  DEC('dec1', 'Valor padrão de engajamento mensal por núcleo', 'Engajamento', -40, { contexto: 'Os núcleos solicitavam valores muito diferentes a cada mês.', decisao: 'O valor de referência passa a ser R$ 200 por núcleo/mês; valores acima precisam de justificativa à VP.', motivo: 'Dar previsibilidade e igualdade entre os núcleos.', envolvidos: 'VP, Presidência, diretores de núcleo', proximosPassos: 'Revisar o valor no fim do semestre.', prazo: d(60) }, 'em_acompanhamento', [[-40, VP, 'Decisão registrada em reunião geral']], { acompanhar: true });
  DEC('dec2', 'Prazo de 45 dias para solicitar bonificação de reconhecimento', 'Projetos', -120, { contexto: 'Consultores reconhecidos deixavam passar meses sem solicitar.', decisao: 'A solicitação deve ser feita em até 45 dias após o reconhecimento; depois disso a bonificação expira.', motivo: 'Evitar passivos antigos e facilitar o controle.', envolvidos: 'VP, Diretor de Projetos' }, 'vigente', [[-120, VP, 'Decisão registrada']]);
  DEC('dec3', 'Controle de PPJ passa a ser acompanhado pela VP', 'Procedimento', -25, { contexto: 'O acompanhamento dos PPJs estava disperso entre núcleos.', decisao: 'A VP acompanha o ciclo de cada PPJ; o controle financeiro continua na plataforma de fluxo de caixa.', motivo: 'Centralizar o acompanhamento sem duplicar controles.', envolvidos: 'VP, Presidência', proximosPassos: 'Registrar pendências relacionadas ao PPJ nesta Memória.' }, 'vigente', [[-25, VP, 'Decisão registrada']]);
  DEC('dec4', 'Critério para jantar de finalização', 'Projetos', -90, { contexto: 'Dúvida sobre quais projetos têm direito ao jantar.', decisao: 'Todo projeto encerrado com RAF realizada pode ter jantar de finalização, com orçamento aprovado pela VP.', motivo: 'Padronizar e reconhecer as equipes.', envolvidos: 'VP, Diretor de Projetos' }, 'vigente', [[-90, VP, 'Decisão registrada']]);
  DEC('dec5', 'Critério para aprovar reembolsos de projetos', 'Procedimento', -390, { contexto: 'Reembolsos de projetos eram aprovados sem critério claro.', decisao: 'Reembolsos de projetos exigem comprovante e aprovação do Diretor de Projetos.', motivo: 'Reduzir divergências na prestação de contas.', envolvidos: 'VP, Diretor de Projetos' }, 'vigente', [[-390, EXVP, 'Decisão registrada']], { responsavel: EXVP, responsavelAtivo: false });
  DEC('dec6', 'RAF passa a ser feita após a entrega final', 'Projetos', -430, { contexto: 'RAFs feitas antes da entrega geravam feedback incompleto.', decisao: 'A RAF deve ocorrer após a entrega final ao cliente.', motivo: 'Avaliar o projeto completo.', envolvidos: 'Diretor de Projetos' }, 'revogada', [[-430, EX, 'Decisão registrada'], [-100, VP, 'Revogada: RAF pode ocorrer também na entrega parcial, conforme o projeto', { status: 'revogada' }]], { responsavel: EX, responsavelAtivo: false });
  DEC('dec7', 'Passagem de gestão: contatos e rotinas com a federação', 'Gestão e transição', -370, { contexto: 'Informações da relação com a federação estavam só com a VP anterior.', decisao: 'Registrar na Memória: rotina de envio de relatórios, contatos e prazos recorrentes.', motivo: 'Evitar perda de conhecimento na troca de gestão.', envolvidos: 'VP anterior e nova VP', proximosPassos: 'A nova VP deve revisar os contatos todo início de gestão.' }, 'em_acompanhamento', [[-370, EXVP, 'Informação registrada para a próxima gestão']], { responsavel: EXVP, responsavelAtivo: false, acompanhar: true });

  return { registros: R, listas: JSON.parse(JSON.stringify(LISTAS_INICIAIS)) };
}
