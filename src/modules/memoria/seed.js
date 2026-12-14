// Dados DEMONSTRATIVOS, gerados em relação a "hoje" para que alertas e previsões façam sentido a qualquer dia.
import { TIPOS, CATEGORIAS_INICIAIS } from './constants.js';
import { addDays, addMonths, diff, faltandoDe, hojeISO, monthKey, monthLabel } from './logic.js';

export const VP = 'Diretoria da VP (demo)';
export const DP = 'Diretor de Projetos (demo)';
const EX = 'Marcos T. (ex-diretor de Projetos)';

// Linhas fictícias de um extrato bancário, usadas na demonstração de importação
export function extratoDemo() {
  const T = hojeISO(); const d = (n) => addDays(T, n);
  return [
    { ref: 'EXT-0101', data: d(-12), desc: 'Crédito — Transferência Cliente C', valor: 6500, sentido: 'receber' },
    { ref: 'EXT-0102', data: d(-8), desc: 'Débito — Mensalidade plataforma de gestão', valor: 890, sentido: 'pagar' },
    { ref: 'EXT-0103', data: d(-4), desc: 'Crédito — Transferência Cliente A', valor: 4200, sentido: 'receber' },
    { ref: 'EXT-0104', data: d(-3), desc: 'Débito — Tarifa bancária', valor: 120, sentido: 'pagar' },
    { ref: 'EXT-0105', data: d(-1), desc: 'Crédito — Pagamento PPJ 033', valor: 9000, sentido: 'receber', vinculoRef: 'PPJ 033' },
  ];
}

export function seed() {
  const T = hojeISO(); const d = (n) => addDays(T, n);
  const M0 = monthKey(T);
  const mo = (off, dia) => { const dt = `${addMonths(M0, off)}-${String(dia).padStart(2, '0')}`; return dt > T ? T : dt; };
  const regs = []; let n = 0;

  const add = (o) => {
    const id = 'r' + String(++n).padStart(3, '0');
    const t = TIPOS[o.tipo];
    const base = {
      id, tipo: o.tipo, categoriaId: t.cat, titulo: o.titulo, data: o.data, nucleoId: o.nucleoId || null, projetoId: o.projetoId || null,
      responsavel: o.resp, responsavelAtivo: o.ativo !== false, descricao: o.desc || '', status: o.status || t.statusIni || 'em_acompanhamento',
      campos: { ...(t.defaults || {}), ...o.campos }, anexos: o.anexos || [], origem: o.origem || 'manual', fonte: o.fonte || null, refExterna: o.ref || null,
      acompanhar: !!o.acompanhar, criadoPor: o.autor || o.resp, criadoPorNucleo: o.nucleoId || (o.projetoId ? 'proj' : null), criadoEm: o.data + 'T09:00',
    };
    let cur = base;
    const hist = [{ id: id + 'h0', quando: base.criadoEm, autor: base.criadoPor, tipo: 'criacao', nota: o.origem === 'importado' ? 'Registro importado do extrato (demonstração)' : 'Registro criado', mudancas: [] }];
    (o.steps || []).forEach((s, i) => {
      const next = { ...cur, campos: { ...cur.campos, ...(s.campos || {}) }, status: s.status || cur.status };
      hist.push({ id: `${id}h${i + 1}`, quando: s.quando + 'T10:00', autor: s.autor || o.autor || o.resp, tipo: 'atualizacao', nota: s.nota || '', mudancas: diff(cur, next) });
      cur = next;
    });
    regs.push({ ...cur, faltando: faltandoDe(cur), historico: hist, atualizadoEm: hist[hist.length - 1].quando });
  };

  // ---------- Engajamento dos núcleos: solicitação → aprovação → disponibilização → utilização (etapas separadas) ----------
  const eng = (nuc, off, nome, { sol, apr, disp, mod, util }, resp = VP) => {
    const mes = addMonths(M0, off);
    const steps = [];
    if (apr !== undefined) steps.push({ quando: mo(off, 8), campos: { valorAprovado: apr }, status: apr === 0 ? 'concluido' : 'aguardando', nota: apr === 0 ? 'Solicitação não aprovada' : 'Aprovado pela VP', autor: VP });
    if (disp !== undefined) steps.push({ quando: mo(off, 10), campos: { valorDisponibilizado: disp, modalidade: mod }, status: disp === 0 ? 'concluido' : 'em_acompanhamento', nota: disp === 0 ? 'Nada disponibilizado' : `Disponibilizado via ${mod}`, autor: VP });
    if (util !== undefined) steps.push({ quando: mo(off, 27), campos: { valorUtilizado: util }, status: 'concluido', nota: 'Utilização informada pelo núcleo', autor: resp });
    add({ tipo: 'solicitacao_engajamento', titulo: `Engajamento de ${monthLabel(mes)} — ${nome}`, data: mo(off, 5), nucleoId: nuc, resp, campos: { mesRef: mes, valorSolicitado: sol }, steps });
  };
  eng('proj', -5, 'Projetos', { sol: 200, apr: 200, disp: 200, mod: 'Pix', util: 200 }, DP);
  eng('proj', -4, 'Projetos', { sol: 200, apr: 200, disp: 200, mod: 'Pix', util: 80 }, DP);
  eng('proj', -3, 'Projetos', { sol: 200, apr: 200, disp: 200, mod: 'Pix' }, DP);
  eng('proj', -2, 'Projetos', { sol: 200, apr: 200, disp: 200, mod: 'Pix' }, DP);
  eng('proj', -1, 'Projetos', { sol: 150, apr: 150, disp: 150, mod: 'Caju' }, DP);
  eng('gp', -5, 'Gestão de Pessoas', { sol: 100, apr: 100, disp: 100, mod: 'Reembolso', util: 100 }, 'Diretor de GP (demo)');
  eng('gp', -3, 'Gestão de Pessoas', { sol: 120, apr: 120, disp: 120, mod: 'Pix', util: 120 }, 'Diretor de GP (demo)');
  eng('gp', -1, 'Gestão de Pessoas', { sol: 100, apr: 100, disp: 100, mod: 'Pix' }, 'Diretor de GP (demo)');
  eng('com', -4, 'Comercial', { sol: 300, apr: 250, disp: 250, mod: 'Caju', util: 250 }, 'Diretor Comercial (demo)');
  eng('com', -2, 'Comercial', { sol: 300, apr: 0, disp: 0, mod: 'Pix' }, 'Diretor Comercial (demo)');
  eng('com', -1, 'Comercial', { sol: 300, apr: 300 }, 'Diretor Comercial (demo)');
  eng('cs', -3, 'CS', { sol: 80, apr: 80, disp: 80, mod: 'Pix', util: 60 }, 'Diretor de CS (demo)');
  eng('cs', -1, 'CS', { sol: 80, apr: 80, disp: 80, mod: 'Caju' }, 'Diretor de CS (demo)');
  eng('pres', -2, 'Presidência', { sol: 150, apr: 150, disp: 150, mod: 'Pix', util: 150 }, 'Presidente (demo)');

  // ---------- Movimentações financeiras e institucionais ----------
  add({ tipo: 'lancamento_ppj', titulo: 'PPJ 031 lançado — Projeto Beta', data: d(-20), projetoId: 'p2', resp: VP, acompanhar: true, campos: { referencia: 'PPJ 031 · Cliente B', valorPrevisto: 15000, previsaoAprovacao: d(-10), previsaoData: d(12) },
    desc: 'PPJ lançado após a assinatura do contrato. Pagamento previsto conforme cronograma do cliente.', steps: [{ quando: d(-9), nota: 'Aprovação confirmada pelo cliente', status: 'aguardando' }] });
  add({ tipo: 'lancamento_ppj', titulo: 'PPJ 033 lançado — Projeto Cedro', data: d(-35), projetoId: 'p3', resp: VP, acompanhar: true, campos: { referencia: 'PPJ 033 · Cliente C', valorPrevisto: 9000, previsaoAprovacao: d(-25), previsaoData: d(-5) },
    desc: 'Pagamento já passou da data prevista; aguardando retorno do financeiro do cliente.' });
  add({ tipo: 'lancamento_ppj', titulo: 'PPJ 028 lançado — Projeto Aurora', data: d(-70), projetoId: 'p1', resp: VP, campos: { referencia: 'PPJ 028 · Cliente A', valorPrevisto: 12000, previsaoAprovacao: d(-60), previsaoData: d(-40) },
    steps: [{ quando: d(-58), nota: 'PPJ aprovado' }, { quando: d(-37), nota: 'Pagamento confirmado no extrato', status: 'concluido', campos: { valorEfetivo: 12000, dataEfetiva: d(-37) } }] });
  add({ tipo: 'lancamento_ppj', titulo: 'PPJ 026 lançado — Projeto Aurora (1ª parcela)', data: d(-110), projetoId: 'p1', resp: VP, campos: { referencia: 'PPJ 026 · Cliente A', valorPrevisto: 18000, previsaoData: d(-85) },
    steps: [{ quando: d(-82), nota: 'Pagamento recebido com desconto de tarifas', status: 'concluido', campos: { valorEfetivo: 17400, dataEfetiva: d(-82) } }] });
  add({ tipo: 'lancamento_ppj', titulo: 'PPJ 021 lançado — Projeto Delta', data: d(-390), projetoId: 'p4', resp: EX, ativo: false, autor: EX, campos: { referencia: 'PPJ 021 · Cliente D', valorPrevisto: 14000, previsaoData: d(-350) },
    steps: [{ quando: d(-345), nota: 'Recebido', status: 'concluido', campos: { valorEfetivo: 14000, dataEfetiva: d(-345) }, autor: EX }] });
  add({ tipo: 'previsao_recebimento', titulo: 'Parcela final — Cliente B', data: d(-6), projetoId: 'p2', resp: VP, campos: { referencia: 'Parcela 2/2 · Cliente B', valorPrevisto: 8000, previsaoData: d(25) } });
  add({ tipo: 'recebimento_confirmado', titulo: 'Crédito no extrato — Cliente C', data: d(-12), projetoId: 'p3', resp: VP, origem: 'importado', fonte: 'Extrato bancário (demonstração)', ref: 'EXT-0101', campos: { referencia: 'Transferência Cliente C', valorEfetivo: 6500, dataEfetiva: d(-12) } });
  add({ tipo: 'recebimento_confirmado', titulo: 'Recebimento — Evento institucional', data: d(-150), resp: VP, campos: { referencia: 'Patrocínio evento', valorEfetivo: 5000, dataEfetiva: d(-150) } });
  add({ tipo: 'recebimento_confirmado', titulo: 'Recebimento — Projeto Aurora (parcela)', data: d(-125), projetoId: 'p1', resp: VP, campos: { referencia: 'Parcela Cliente A', valorEfetivo: 11000, dataEfetiva: d(-125) } });
  add({ tipo: 'pagamento_realizado', titulo: 'Mensalidade da plataforma de gestão', data: d(-8), resp: VP, origem: 'importado', fonte: 'Extrato bancário (demonstração)', ref: 'EXT-0102', campos: { beneficiario: 'Plataforma (fornecedor fictício)', valorEfetivo: 890, dataEfetiva: d(-8) } });
  add({ tipo: 'pagamento_realizado', titulo: 'Contabilidade — mês anterior', data: d(-38), resp: VP, campos: { beneficiario: 'Escritório contábil (fictício)', valorEfetivo: 650, dataEfetiva: d(-38) } });
  add({ tipo: 'compromisso_financeiro', titulo: 'Taxa anual da federação', data: d(-14), resp: VP, acompanhar: true, campos: { beneficiario: 'Federação (fictícia)', valorPrevisto: 2400, previsaoData: d(18) } });
  add({ tipo: 'compromisso_financeiro', titulo: 'Seguro institucional', data: d(-30), resp: VP, campos: { beneficiario: 'Seguradora (fictícia)', valorPrevisto: 1200, previsaoData: d(-3) }, desc: 'Boleto vencido, aguardando confirmação do pagamento.' });
  add({ tipo: 'compromisso_financeiro', titulo: 'Licenças de software — trimestre', data: d(-95), resp: VP, campos: { beneficiario: 'Fornecedor (fictício)', valorPrevisto: 1500, previsaoData: d(-80) },
    steps: [{ quando: d(-79), status: 'concluido', campos: { valorEfetivo: 1500, dataEfetiva: d(-79) }, nota: 'Pago' }] });
  add({ tipo: 'outra_movimentacao', titulo: 'Devolução de caução de espaço', data: d(-9), resp: VP, campos: { valorPrevisto: 500, previsaoData: d(15) }, desc: 'Valor a devolver pelo espaço usado no evento institucional.' });

  // ---------- Acontecimentos de projetos ----------
  add({ tipo: 'raf', titulo: 'RAF — Projeto Aurora', data: d(-60), projetoId: 'p1', resp: DP, campos: { valor: 350, situacaoPagamento: 'Pago' }, desc: 'Reunião de avaliação final com o cliente.' });
  add({ tipo: 'pagamento_despesa_projeto', titulo: 'Material impresso — Projeto Aurora', data: d(-45), projetoId: 'p1', resp: DP, campos: { beneficiario: 'Gráfica (fictícia)', valor: 220, situacaoPagamento: 'Pago' } });
  add({ tipo: 'reuniao_entrega', titulo: 'Entrega final — Projeto Aurora', data: d(-30), projetoId: 'p1', resp: DP, desc: 'Entrega dos resultados e aceite do cliente.' });
  add({ tipo: 'jantar_finalizacao', titulo: 'Jantar de finalização — Projeto Aurora', data: d(-20), projetoId: 'p1', resp: DP, campos: { valor: 780, situacaoPagamento: 'Pago' }, desc: 'Jantar com a equipe do projeto, dentro do critério definido em RN.' });
  add({ tipo: 'encerramento_projeto', titulo: 'Encerramento — Projeto Aurora', data: d(-10), projetoId: 'p1', resp: DP, desc: 'Projeto encerrado com pendências financeiras zeradas.' });
  add({ tipo: 'raf', titulo: 'RAF — Projeto Beta', data: d(-15), projetoId: 'p2', resp: DP, campos: { valor: 300, situacaoPagamento: 'A pagar' }, status: 'aguardando', acompanhar: true,
    steps: [{ quando: d(-4), nota: 'Valor ajustado após conferência da nota', campos: { valor: 320 } }] });
  add({ tipo: 'reuniao_entrega', titulo: 'Reunião de acompanhamento — Projeto Beta', data: d(-5), projetoId: 'p2', resp: DP });
  add({ tipo: 'jantar_finalizacao', titulo: 'Jantar de finalização — Projeto Beta', data: d(-2), projetoId: 'p2', resp: DP, status: 'pendente_info', desc: 'Registro rápido: o valor ainda precisa ser informado.' });
  add({ tipo: 'pagamento_despesa_projeto', titulo: 'Deslocamento — Projeto Cedro', data: d(-18), projetoId: 'p3', resp: DP, campos: { beneficiario: 'Transporte (fictício)', valor: 140, situacaoPagamento: 'Pago' } });
  add({ tipo: 'raf', titulo: 'RAF — Projeto Delta (gestão anterior)', data: d(-420), projetoId: 'p4', resp: EX, ativo: false, autor: EX, campos: { valor: 280, situacaoPagamento: 'Pago' } });
  add({ tipo: 'jantar_finalizacao', titulo: 'Jantar de finalização — Projeto Delta (gestão anterior)', data: d(-385), projetoId: 'p4', resp: EX, ativo: false, autor: EX, campos: { valor: 650, situacaoPagamento: 'Pago' }, desc: 'Registrado para consulta pelas próximas gestões.' });
  add({ tipo: 'encerramento_projeto', titulo: 'Encerramento — Projeto Delta (gestão anterior)', data: d(-360), projetoId: 'p4', resp: EX, ativo: false, autor: EX });

  // ---------- Decisões e acontecimentos institucionais ----------
  add({ tipo: 'decisao', titulo: 'Valor padrão de engajamento mensal por núcleo', data: d(-40), resp: VP, campos: { decididoEm: 'RN' }, desc: 'Definido em RN que o engajamento mensal padrão é de até R$ 150 por núcleo, com exceções aprovadas pela VP.', acompanhar: true });
  add({ tipo: 'decisao', titulo: 'Critério para jantar de finalização', data: d(-90), resp: VP, campos: { decididoEm: 'Reunião geral' }, desc: 'Limite de R$ 80 por pessoa; comprovante obrigatório.' });
  add({ tipo: 'definicao_responsavel', titulo: 'Controle de PPJ passa a ser da VP', data: d(-25), resp: VP, campos: { decididoEm: 'Reunião da VP', prazo: d(10) }, desc: 'A VP passa a acompanhar lançamento e pagamento de todos os PPJs. Falta definir quem faz a conferência mensal.', steps: [{ quando: d(-12), nota: 'Conferência mensal ficará com a Diretoria da VP' }] });
  add({ tipo: 'prazo_compromisso', titulo: 'Entregar relatório de prestação de contas à Assembleia', data: d(-8), resp: VP, campos: { prazo: d(14) } });
  add({ tipo: 'info_proxima_gestao', titulo: 'Como funciona a antecipação do pagamento do PPJ', data: d(-15), resp: VP, desc: 'Processo conhecido só por alguns membros: o cliente precisa aprovar o relatório parcial; só então o financeiro libera a data de pagamento. Registrado para não depender de memória.', acompanhar: true });
  add({ tipo: 'info_proxima_gestao', titulo: 'Critério para aprovar reembolsos de projetos (gestão anterior)', data: d(-400), resp: EX, ativo: false, autor: EX, desc: 'Só são aprovados com nota fiscal em nome da empresa e autorização prévia do diretor de Projetos.' });
  add({ tipo: 'outro', titulo: 'Reunião com o contador sobre fechamento anual', data: d(-6), resp: VP, desc: 'Ficou combinado enviar o extrato consolidado.', campos: {} });
  add({ tipo: 'previsao_recebimento', titulo: 'Previsão de pagamento (valor ainda desconhecido)', data: d(-1), resp: VP, status: 'pendente_info', desc: 'Registro rápido feito durante a reunião: valor e data serão informados depois.' });

  return { registros: regs, categorias: CATEGORIAS_INICIAIS.map((c) => ({ ...c, tipos: Object.entries(TIPOS).filter(([, t]) => t.cat === c.id).map(([id, t]) => ({ id, nome: t.nome })) })), extratoImportado: ['EXT-0101', 'EXT-0102'] };
}
