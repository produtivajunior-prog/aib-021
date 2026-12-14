// Dados DEMONSTRATIVOS — nada aqui é resultado real nem meta oficial.

export const STATUS = {
  nao_iniciado: { label: 'Não iniciado', color: '#8a94a6' },
  em_andamento: { label: 'Em andamento', color: '#2a8fbd' },
  em_risco: { label: 'Em risco', color: '#ef4444' },
  concluido: { label: 'Concluído', color: '#10b981' },
};
export const STATUS_ACAO = {
  nao_iniciada: { label: 'Não iniciada', color: '#8a94a6' },
  em_andamento: { label: 'Em andamento', color: '#2a8fbd' },
  concluida: { label: 'Concluída', color: '#10b981' },
};
export const STATUS_PROPOSTA = {
  enviada: { label: 'Enviada', color: '#8a94a6' },
  em_analise: { label: 'Em análise', color: '#f59e0b' },
  aprovada: { label: 'Aprovada', color: '#10b981' },
  nao_aprovada: { label: 'Não aprovada', color: '#ef4444' },
  incorporada: { label: 'Incorporada ao planejamento', color: '#2a8fbd' },
};
export const EIXOS = [
  'Cliente e Entrega',
  'Posicionamento e Ecossistema',
  'Pessoas e Capacidade',
  'Gestão e Sustentabilidade',
];
export const FREQUENCIAS = ['Semanal', 'Quinzenal', 'Mensal', 'Trimestral', 'Por edição do evento'];

export function seed() {
  const nucleos = [
    { id: 'pres', sigla: 'PRES', nome: 'Presidência', desc: 'Representa a empresa e conduz a articulação institucional. (Descrição demonstrativa — editável)', gerente: 'Ana S. (demo)' },
    { id: 'vice', sigla: 'VP', nome: 'Vice-Presidência', desc: 'Apoia a gestão geral e o acompanhamento da saúde da empresa. (Descrição demonstrativa — editável)', gerente: 'Bruno M. (demo)' },
    { id: 'gp', sigla: 'GP', nome: 'Gestão de Pessoas', desc: 'Cuida da composição, do desenvolvimento e da seleção de membros. (Descrição demonstrativa — editável)', gerente: 'Carla T. (demo)' },
    { id: 'com', sigla: 'COM', nome: 'Comercial', desc: 'Relacionamento com clientes e com o ecossistema. (Descrição demonstrativa — editável)', gerente: 'Diego R. (demo)' },
    { id: 'ciep', sigla: 'CIEP', nome: 'CIEP', desc: 'Núcleo de Projetos. (Descrição demonstrativa — editável)', gerente: 'Elisa P. (demo)' },
    { id: 'cit', sigla: 'CIT', nome: 'CIT', desc: 'Núcleo de Projetos. (Descrição demonstrativa — editável)', gerente: 'Felipe A. (demo)' },
    { id: 'cs', sigla: 'CS', nome: 'CS', desc: 'Núcleo de Projetos. (Descrição demonstrativa — editável)', gerente: 'Gabriela L. (demo)' },
  ];

  const objetivos = [
    {
      id: 'o1', eixo: 'Pessoas e Capacidade',
      nome: 'Fortalecer a presença e a diversidade na Produtiva Jr.',
      desc: 'Ampliar a presença da empresa entre estudantes de diferentes cursos e refletir essa pluralidade na composição dos membros.',
      justificativa: 'Equipes com formações variadas ampliam a capacidade de resolver problemas dos clientes e tornam a empresa mais conhecida em toda a universidade.',
      resultados: ['Mais cursos representados entre os membros', 'Metas de diversidade definidas nos processos seletivos', 'Articulações institucionais que ampliem a presença da empresa'],
      nucleos: ['gp', 'pres', 'com'], responsavel: 'Ana S. (demo)', prazo: '2027-06-30', status: 'em_andamento',
    },
    {
      id: 'o2', eixo: 'Posicionamento e Ecossistema',
      nome: 'Fortalecer a conexão da Produtiva Jr. com estudantes de diferentes cursos',
      desc: 'Criar pontos de contato concretos com estudantes de outros cursos, por meio de iniciativas como o Turbinar Carreiras.',
      justificativa: 'Aproximar a empresa de públicos diversos alimenta tanto a presença institucional quanto os próximos processos seletivos.',
      resultados: ['Evento realizado com participação de outros cursos', 'Palestrantes confirmados e relacionamento ativo com o ecossistema'],
      nucleos: ['pres', 'gp', 'com', 'ciep'], responsavel: 'Ana S. (demo)', prazo: '2027-04-15', status: 'em_andamento',
    },
    {
      id: 'o3', eixo: 'Cliente e Entrega',
      nome: 'Elevar a qualidade e a pontualidade das entregas aos clientes',
      desc: 'Reduzir o tempo de resposta e aumentar a entrega de projetos dentro do prazo combinado.',
      justificativa: 'Entregas confiáveis são a base da reputação da empresa e da recompra pelos clientes.',
      resultados: ['Projetos entregues no prazo', 'Respostas mais rápidas aos clientes'],
      nucleos: ['cs', 'ciep', 'cit'], responsavel: 'Bruno M. (demo)', prazo: '2027-03-31', status: 'em_risco',
    },
    {
      id: 'o4', eixo: 'Gestão e Sustentabilidade',
      nome: 'Garantir a sustentabilidade financeira da gestão',
      desc: 'Acompanhar a saúde financeira e manter um fluxo constante de novos contratos.',
      justificativa: 'A empresa precisa de previsibilidade para investir em pessoas e em projetos.',
      resultados: ['Relatórios financeiros em dia', 'Novos contratos suficientes para o ciclo'],
      nucleos: ['vice', 'com'], responsavel: 'Bruno M. (demo)', prazo: '2027-06-30', status: 'nao_iniciado',
    },
  ];

  const contribs = [
    { id: 'c1', objetivoId: 'o1', nucleoId: 'gp', origem: 'top-down', nome: 'Aumentar a diversidade de cursos entre os membros', desc: 'Ampliar o número de cursos representados e reduzir a concentração em poucos cursos.', responsavel: 'Carla T. (demo)', prazo: '2027-06-30', status: 'em_andamento' },
    { id: 'c2', objetivoId: 'o1', nucleoId: 'gp', origem: 'top-down', nome: 'Estabelecer metas de diversidade para os processos seletivos', desc: 'Definir, junto à diretoria, metas de diversidade para os próximos processos seletivos.', responsavel: 'Carla T. (demo)', prazo: '2027-02-28', status: 'em_andamento' },
    { id: 'c3', objetivoId: 'o1', nucleoId: 'gp', origem: 'top-down', nome: 'Monitorar a composição dos membros da empresa', desc: 'Acompanhar a representatividade dos cursos com atualização periódica.', responsavel: 'Hugo B. (demo)', prazo: '2027-06-30', status: 'nao_iniciado' },
    { id: 'c4', objetivoId: 'o1', nucleoId: 'pres', origem: 'top-down', nome: 'Desenvolver articulações institucionais que ampliem a presença da empresa', desc: 'Aproximar a empresa de centros acadêmicos, coordenações e entidades da universidade.', responsavel: 'Ana S. (demo)', prazo: '2027-05-31', status: 'em_andamento' },
    { id: 'c5', objetivoId: 'o1', nucleoId: 'com', origem: 'top-down', nome: 'Aproximar a empresa de estudantes de diferentes cursos', desc: 'Atividade vinculada às responsabilidades do Comercial, quando aplicável.', responsavel: 'Diego R. (demo)', prazo: '2027-05-31', status: 'em_andamento' },
    { id: 'c6', objetivoId: 'o2', nucleoId: 'pres', origem: 'top-down', nome: 'Articular palestrantes e apoios institucionais para o Turbinar Carreiras', desc: 'Contatos institucionais e convites a palestrantes.', responsavel: 'Ana S. (demo)', prazo: '2027-03-15', status: 'em_andamento' },
    { id: 'c7', objetivoId: 'o2', nucleoId: 'gp', origem: 'top-down', nome: 'Mobilizar estudantes de outros cursos para o Turbinar Carreiras', desc: 'Divulgação e inscrições do evento entre cursos diversos.', responsavel: 'Carla T. (demo)', prazo: '2027-03-31', status: 'em_andamento' },
    { id: 'c8', objetivoId: 'o2', nucleoId: 'com', origem: 'top-down', nome: 'Viabilizar participantes pagantes no Turbinar Carreiras', desc: 'Estruturar a oferta paga do evento.', responsavel: 'Diego R. (demo)', prazo: '2027-03-31', status: 'em_andamento' },
    { id: 'c9', objetivoId: 'o2', nucleoId: 'ciep', origem: 'top-down', nome: 'Montar a programação e confirmar palestrantes do Turbinar Carreiras', desc: 'Curadoria da programação e confirmação dos palestrantes.', responsavel: 'Elisa P. (demo)', prazo: '2027-03-15', status: 'em_risco' },
    { id: 'c10', objetivoId: 'o3', nucleoId: 'cs', origem: 'top-down', nome: 'Reduzir o tempo de resposta aos clientes', desc: 'Padronizar fluxos de atendimento.', responsavel: 'Gabriela L. (demo)', prazo: '2027-03-31', status: 'em_andamento' },
    { id: 'c11', objetivoId: 'o3', nucleoId: 'ciep', origem: 'top-down', nome: 'Entregar projetos dentro do prazo', desc: 'Acompanhar cronogramas dos projetos em curso.', responsavel: 'Elisa P. (demo)', prazo: '2027-03-31', status: 'em_risco' },
    { id: 'c12', objetivoId: 'o3', nucleoId: 'cit', origem: 'top-down', nome: 'Padronizar a lista de verificação de entrega', desc: 'Criar e aplicar uma lista única de verificação antes de cada entrega.', responsavel: 'Felipe A. (demo)', prazo: '2027-02-15', status: 'em_andamento' },
    { id: 'c13', objetivoId: 'o4', nucleoId: 'vice', origem: 'top-down', nome: 'Acompanhar a saúde financeira mensalmente', desc: 'Relatórios financeiros periódicos para a diretoria.', responsavel: 'Bruno M. (demo)', prazo: '2027-06-30', status: 'nao_iniciado' },
    { id: 'c14', objetivoId: 'o4', nucleoId: 'com', origem: 'top-down', nome: 'Fechar novos contratos no semestre', desc: 'Prospecção e fechamento de contratos.', responsavel: 'Diego R. (demo)', prazo: '2027-06-30', status: 'nao_iniciado' },
    // Bottom-up já incorporada
    { id: 'c15', objetivoId: 'o3', nucleoId: 'cit', origem: 'bottom-up', propostaId: 'p5', nome: 'Trilha de integração técnica para novos membros', desc: 'Originada pelo próprio núcleo a partir da dificuldade de integração de novos membros.', responsavel: 'Felipe A. (demo)', prazo: '2027-04-30', status: 'em_andamento' },
    // Bottom-up sem objetivo institucional (próprio do núcleo)
    { id: 'c16', objetivoId: null, nucleoId: 'cs', origem: 'bottom-up', nome: 'Criar uma pesquisa de satisfação pós-projeto', desc: 'Ouvir os clientes ao final de cada projeto.', responsavel: 'Gabriela L. (demo)', prazo: '2027-05-15', status: 'nao_iniciado' },
  ];

  const ind = (id, o) => ({ tipo: 'quantitativo', inicial: 0, historico: [], contribId: null, iniciativaId: null, objetivoId: null, focoId: null, nucleoId: null, ...o, id });
  const indicadores = [
    ind('i1', { contribId: 'c1', nucleoId: 'gp', nome: 'Cursos diferentes representados entre os membros', desc: 'Quantidade de cursos distintos com ao menos um membro ativo.', meta: 12, inicial: 7, atual: 9, unidade: 'cursos', responsavel: 'Carla T. (demo)', prazo: '2027-06-30', freq: 'Mensal', status: 'em_andamento', historico: [{ data: '2026-10-15', valor: 7, obs: 'Medição inicial' }, { data: '2026-11-15', valor: 8, obs: '' }, { data: '2026-12-10', valor: 9, obs: 'Novos membros do último processo' }] }),
    ind('i2', { contribId: 'c1', nucleoId: 'gp', nome: 'Participação do curso mais numeroso', desc: 'Percentual de membros que vêm do curso com mais representantes. Quanto menor, melhor.', meta: 35, inicial: 52, atual: 48, unidade: '%', responsavel: 'Carla T. (demo)', prazo: '2027-06-30', freq: 'Mensal', status: 'em_andamento', historico: [{ data: '2026-10-15', valor: 52, obs: 'Medição inicial' }, { data: '2026-12-10', valor: 48, obs: '' }] }),
    ind('i3', { contribId: 'c2', nucleoId: 'gp', tipo: 'qualitativo', nome: 'Metas de diversidade definidas para o processo seletivo', desc: 'Avaliação qualitativa do estágio de definição das metas.', meta: 'Metas aprovadas pela diretoria', atual: 'Em elaboração', unidade: '—', responsavel: 'Carla T. (demo)', prazo: '2027-02-28', freq: 'Quinzenal', status: 'em_andamento', historico: [{ data: '2026-12-01', valor: 'Em elaboração', obs: 'Rascunho inicial' }] }),
    ind('i4', { contribId: 'c2', nucleoId: 'gp', nome: 'Inscritos de cursos fora dos três mais numerosos', desc: 'Percentual de inscritos no processo seletivo vindos de cursos menos representados.', meta: 40, inicial: 20, atual: 28, unidade: '%', responsavel: 'Hugo B. (demo)', prazo: '2027-03-31', freq: 'Por edição do evento', status: 'em_andamento', historico: [{ data: '2026-11-20', valor: 28, obs: 'Último processo seletivo' }] }),
    ind('i5', { contribId: 'c3', nucleoId: 'gp', nome: 'Atualizações do painel de composição de membros', desc: 'Quantas vezes o painel foi atualizado e apresentado.', meta: 4, atual: 0, unidade: 'atualizações', responsavel: 'Hugo B. (demo)', prazo: '2027-06-30', freq: 'Trimestral', status: 'nao_iniciado' }),
    ind('i6', { contribId: 'c4', nucleoId: 'pres', nome: 'Articulações institucionais realizadas', desc: 'Reuniões ou parcerias firmadas com entidades da universidade.', meta: 6, atual: 2, unidade: 'articulações', responsavel: 'Ana S. (demo)', prazo: '2027-05-31', freq: 'Mensal', status: 'em_andamento', historico: [{ data: '2026-11-30', valor: 1, obs: '' }, { data: '2026-12-12', valor: 2, obs: 'Reunião com coordenação' }] }),
    ind('i7', { contribId: 'c4', nucleoId: 'pres', tipo: 'qualitativo', nome: 'Acompanhamento do objetivo registrado pela Presidência', desc: 'Registro qualitativo de como o objetivo está avançando.', meta: 'Registro mensal feito', atual: 'Registro de novembro feito', unidade: '—', responsavel: 'Ana S. (demo)', prazo: '2027-06-30', freq: 'Mensal', status: 'em_andamento', historico: [] }),
    ind('i8', { contribId: 'c5', nucleoId: 'com', nome: 'Contatos com centros acadêmicos', desc: 'Contatos realizados com centros acadêmicos de cursos diversos.', meta: 10, atual: 4, unidade: 'contatos', responsavel: 'Diego R. (demo)', prazo: '2027-05-31', freq: 'Quinzenal', status: 'em_andamento', historico: [{ data: '2026-12-05', valor: 4, obs: '' }] }),
    // Indicadores institucionais
    ind('i9', { objetivoId: 'o1', nome: 'Cursos representados na empresa (visão institucional)', desc: 'Mesmo dado acompanhado pela Gestão de Pessoas, exibido sem duplicar o cadastro.', meta: 12, atual: 9, unidade: 'cursos', responsavel: 'Ana S. (demo)', prazo: '2027-06-30', freq: 'Mensal', status: 'em_andamento', espelho: 'i1' }),
    // Iniciativa Turbinar Carreiras (it1)
    ind('i10', { iniciativaId: 'it1', nucleoId: 'gp', nome: 'Total de participantes', desc: 'Pessoas presentes no evento.', meta: 150, atual: 0, unidade: 'pessoas', responsavel: 'Carla T. (demo)', prazo: '2027-03-31', freq: 'Por edição do evento', status: 'nao_iniciado' }),
    ind('i11', { iniciativaId: 'it1', nucleoId: 'gp', nome: 'Participantes de outros cursos', desc: 'Participantes que não são dos cursos mais numerosos entre os membros.', meta: 60, atual: 0, unidade: 'pessoas', responsavel: 'Carla T. (demo)', prazo: '2027-03-31', freq: 'Por edição do evento', status: 'nao_iniciado' }),
    ind('i12', { iniciativaId: 'it1', nucleoId: 'gp', nome: 'Inscrições realizadas', desc: 'Total de inscrições até agora.', meta: 250, atual: 96, unidade: 'inscrições', responsavel: 'Carla T. (demo)', prazo: '2027-03-25', freq: 'Semanal', status: 'em_andamento', historico: [{ data: '2026-12-01', valor: 40, obs: 'Abertura' }, { data: '2026-12-08', valor: 71, obs: '' }, { data: '2026-12-13', valor: 96, obs: '' }] }),
    ind('i13', { iniciativaId: 'it1', nucleoId: 'ciep', nome: 'Palestrantes confirmados', desc: 'Palestrantes com confirmação formal.', meta: 6, atual: 2, unidade: 'palestrantes', responsavel: 'Elisa P. (demo)', prazo: '2027-03-01', freq: 'Semanal', status: 'em_risco', historico: [{ data: '2026-12-10', valor: 2, obs: 'Dois confirmados; demais aguardando retorno' }] }),
    ind('i14', { iniciativaId: 'it1', nucleoId: 'com', nome: 'Participantes pagantes', desc: 'Inscrições na modalidade paga.', meta: 40, atual: 11, unidade: 'pessoas', responsavel: 'Diego R. (demo)', prazo: '2027-03-25', freq: 'Semanal', status: 'em_andamento', historico: [{ data: '2026-12-13', valor: 11, obs: '' }] }),
    ind('i15', { iniciativaId: 'it1', nucleoId: 'gp', nome: 'Inscrições convertidas em presença', desc: 'Percentual de inscritos que compareceram. Só medido após o evento.', meta: 70, atual: 0, unidade: '%', responsavel: 'Carla T. (demo)', prazo: '2027-04-05', freq: 'Por edição do evento', status: 'nao_iniciado' }),
    ind('i16', { iniciativaId: 'it1', nucleoId: 'pres', nome: 'Convites institucionais enviados', desc: 'Convites a entidades e coordenações.', meta: 8, atual: 5, unidade: 'convites', responsavel: 'Ana S. (demo)', prazo: '2027-02-15', freq: 'Semanal', status: 'em_andamento', historico: [{ data: '2026-12-12', valor: 5, obs: '' }] }),
    // Objetivo 3
    ind('i17', { contribId: 'c10', nucleoId: 'cs', nome: 'Tempo médio de resposta ao cliente', desc: 'Horas até a primeira resposta. Quanto menor, melhor.', meta: 24, inicial: 48, atual: 36, unidade: 'horas', responsavel: 'Gabriela L. (demo)', prazo: '2027-03-31', freq: 'Quinzenal', status: 'em_andamento', historico: [{ data: '2026-11-15', valor: 44, obs: '' }, { data: '2026-12-10', valor: 36, obs: '' }] }),
    ind('i18', { contribId: 'c11', nucleoId: 'ciep', nome: 'Projetos entregues no prazo', desc: 'Percentual de projetos concluídos dentro do prazo combinado.', meta: 90, inicial: 60, atual: 68, unidade: '%', responsavel: 'Elisa P. (demo)', prazo: '2027-03-31', freq: 'Mensal', status: 'em_risco', historico: [{ data: '2026-11-30', valor: 68, obs: 'Dois projetos atrasados' }] }),
    ind('i19', { contribId: 'c12', nucleoId: 'cit', tipo: 'qualitativo', nome: 'Lista de verificação de entrega padronizada', desc: 'Avaliação do estágio da lista única.', meta: 'Lista aplicada em todos os projetos', atual: 'Aplicada em projetos-piloto', unidade: '—', responsavel: 'Felipe A. (demo)', prazo: '2027-02-15', freq: 'Mensal', status: 'em_andamento', historico: [] }),
    ind('i20', { contribId: 'c15', nucleoId: 'cit', nome: 'Novos membros que concluíram a trilha', desc: 'Membros que finalizaram a trilha de integração técnica.', meta: 10, atual: 3, unidade: 'membros', responsavel: 'Felipe A. (demo)', prazo: '2027-04-30', freq: 'Mensal', status: 'em_andamento', historico: [{ data: '2026-12-09', valor: 3, obs: '' }] }),
    // Objetivo 4
    ind('i21', { contribId: 'c13', nucleoId: 'vice', nome: 'Relatórios financeiros entregues à diretoria', desc: 'Relatórios mensais entregues.', meta: 6, atual: 0, unidade: 'relatórios', responsavel: 'Bruno M. (demo)', prazo: '2027-06-30', freq: 'Mensal', status: 'nao_iniciado' }),
    ind('i22', { contribId: 'c14', nucleoId: 'com', nome: 'Contratos fechados no semestre', desc: 'Novos contratos assinados.', meta: 20, atual: 0, unidade: 'contratos', responsavel: 'Diego R. (demo)', prazo: '2027-06-30', freq: 'Mensal', status: 'nao_iniciado' }),
  ];


  // ---------- Focos permanentes (macro, fixos em cada núcleo) ----------
  const focos = [
    { id: 'f1', nucleoId: 'pres', nome: 'Fortalecimento institucional', desc: 'Manter a Produtiva Jr. forte e conhecida dentro e fora da universidade.' },
    { id: 'f2', nucleoId: 'pres', nome: 'Construção de eventos', desc: 'Planejar e realizar os eventos da empresa a cada ciclo.' },
    { id: 'f3', nucleoId: 'vice', nome: 'Saúde financeira e equilíbrio de caixa', desc: 'Garantir que o caixa da empresa esteja equilibrado ao longo da gestão.' },
    { id: 'f4', nucleoId: 'vice', nome: 'Efetividade estratégica', desc: 'Fazer com que o planejamento estratégico seja acompanhado e realmente executado.' },
    { id: 'f5', nucleoId: 'cs', nome: 'Atenção ao cliente', desc: 'Cuidar da experiência do cliente durante e depois dos projetos.' },
    { id: 'f6', nucleoId: 'gp', nome: 'Integração', desc: 'Receber bem e integrar rapidamente os novos membros.' },
    { id: 'f7', nucleoId: 'gp', nome: 'Engajamento', desc: 'Manter os membros motivados e participativos.' },
    { id: 'f8', nucleoId: 'gp', nome: 'Desenvolvimento', desc: 'Capacitar e desenvolver os membros.' },
    { id: 'f9', nucleoId: 'gp', nome: 'Diversificação', desc: 'Ampliar a variedade de cursos e perfis entre os membros.' },
  ];
  // Fixos não definidos por você: Comercial, CIEP e CIT ficam sem foco até a diretoria cadastrar.
  const fmap = { c1: 'f9', c2: 'f9', c3: 'f9', c4: 'f1', c6: 'f2', c10: 'f5', c13: 'f3' };
  contribs.forEach((c) => { if (fmap[c.id]) c.focoId = fmap[c.id]; });

  const F = (id, focoId, nucleoId, nome, desc, o) => ind(id, { focoId, nucleoId, nome, desc, responsavel: 'Resp. do núcleo (demo)', prazo: '2027-06-30', freq: 'Mensal', ...o });
  indicadores.push(
    F('i30', 'f1', 'pres', 'Parcerias institucionais formalizadas', 'Parcerias assinadas com entidades da universidade.', { unidade: 'parcerias', meta: null, atual: 1, status: 'em_andamento', freq: 'Trimestral', historico: [{ data: '2026-11-30', valor: 1, obs: '' }] }),
    F('i31', 'f1', 'pres', 'Presença em eventos externos da universidade', 'Eventos externos em que a empresa esteve representada.', { unidade: 'eventos', meta: 8, atual: 5, status: 'em_andamento' }),
    F('i32', 'f2', 'pres', 'Eventos realizados no ciclo', 'Eventos concluídos neste ciclo.', { unidade: 'eventos', meta: 4, atual: 1, status: 'em_andamento', freq: 'Por edição do evento' }),
    F('i33', 'f2', 'pres', 'Eventos com planejamento aprovado', 'Eventos com escopo, data e responsáveis definidos.', { unidade: 'eventos', meta: 4, atual: 2, status: 'em_andamento' }),
    F('i34', 'f3', 'vice', 'Cobertura do caixa planejado', 'Equilíbrio de caixa: quanto do caixa planejado está realmente disponível.', { unidade: '%', inicial: 70, meta: 100, atual: 92, status: 'em_risco', historico: [{ data: '2026-11-30', valor: 95, obs: '' }, { data: '2026-12-10', valor: 92, obs: 'Atraso em recebimentos' }] }),
    F('i35', 'f3', 'vice', 'Meses com caixa positivo', 'Meses do ciclo fechados com caixa positivo.', { unidade: 'meses', meta: 6, atual: 5, status: 'em_andamento' }),
    F('i36', 'f4', 'vice', 'Objetivos estratégicos com acompanhamento em dia', 'Percentual de objetivos com resultados atualizados dentro da frequência combinada.', { unidade: '%', meta: null, atual: 58, status: 'em_andamento' }),
    F('i37', 'f4', 'vice', 'Rituais de acompanhamento estratégico realizados', 'Reuniões de acompanhamento realizadas.', { unidade: 'rituais', meta: 12, atual: 9, status: 'em_andamento', freq: 'Quinzenal' }),
    F('i38', 'f5', 'cs', 'Projetos pausados', 'Projetos parados no momento. Quanto menor, melhor.', { unidade: 'projetos', inicial: 6, meta: 1, atual: 4, status: 'em_risco', freq: 'Quinzenal', historico: [{ data: '2026-11-15', valor: 6, obs: 'Medição inicial' }, { data: '2026-12-10', valor: 4, obs: 'Dois retomados' }] }),
    F('i39', 'f5', 'cs', 'Nota de satisfação do cliente', 'Nota média dada pelos clientes ao final do projeto (0 a 10).', { unidade: 'pontos', meta: null, atual: 8.1, status: 'em_andamento' }),
    F('i40', 'f6', 'gp', 'Novos membros integrados em até 30 dias', 'Percentual de novos membros que concluíram a integração no prazo.', { unidade: '%', inicial: 50, meta: 90, atual: 76, status: 'em_andamento' }),
    F('i41', 'f7', 'gp', 'Índice de engajamento dos membros', 'Pontuação média da pesquisa de engajamento (0 a 10).', { unidade: 'pontos', meta: null, atual: 7.2, status: 'em_andamento', freq: 'Trimestral' }),
    F('i42', 'f8', 'gp', 'Horas de capacitação por membro', 'Média de horas de treinamento por membro no ciclo.', { unidade: 'horas', meta: 20, atual: 11, status: 'em_andamento' }),
    F('i43', 'f9', 'gp', 'Novos membros de cursos ainda sem representantes', 'Quantos membros novos vieram de cursos que ainda não estavam representados.', { unidade: 'membros', meta: 5, atual: 2, status: 'em_andamento' }),
  );
  // Sinais demonstrativos: quem está bem, em atenção ou fora do previsto
  const setSt = (id, st) => { indicadores.find((i) => i.id === id).status = st; };
  setSt('i17', 'em_risco'); // CS
  setSt('i22', 'em_risco'); // Comercial

  const iniciativas = [
    {
      id: 'it1', nome: 'Turbinar Carreiras', objetivoId: 'o2',
      desc: 'Evento voltado a estudantes de diferentes cursos, com palestras e atividades de desenvolvimento de carreira.',
      responsavel: 'Ana S. (demo)', prazo: '2027-03-31', status: 'em_andamento',
      participacoes: [
        { nucleoId: 'pres', contribId: 'c6', contribuicao: 'Articular palestrantes e apoios institucionais.', responsavel: 'Ana S. (demo)', prazo: '2027-03-15', status: 'em_andamento', entregas: [{ nome: 'Lista de entidades convidadas', status: 'concluida' }, { nome: 'Carta-convite institucional', status: 'em_andamento' }] },
        { nucleoId: 'gp', contribId: 'c7', contribuicao: 'Mobilizar estudantes de outros cursos e acompanhar inscrições.', responsavel: 'Carla T. (demo)', prazo: '2027-03-31', status: 'em_andamento', entregas: [{ nome: 'Plano de divulgação entre cursos', status: 'concluida' }, { nome: 'Formulário de inscrição', status: 'concluida' }, { nome: 'Relatório de presença', status: 'nao_iniciada' }] },
        { nucleoId: 'com', contribId: 'c8', contribuicao: 'Estruturar a oferta paga do evento.', responsavel: 'Diego R. (demo)', prazo: '2027-03-31', status: 'em_andamento', entregas: [{ nome: 'Modelo de ingresso pago', status: 'concluida' }, { nome: 'Rotina de acompanhamento de pagamentos', status: 'em_andamento' }] },
        { nucleoId: 'ciep', contribId: 'c9', contribuicao: 'Curadoria da programação e confirmação de palestrantes.', responsavel: 'Elisa P. (demo)', prazo: '2027-03-15', status: 'em_risco', entregas: [{ nome: 'Grade da programação', status: 'em_andamento' }, { nome: 'Confirmação de seis palestrantes', status: 'em_andamento' }] },
      ],
    },
  ];

  const acoes = [
    { id: 'a1', contribId: 'c1', nome: 'Mapear cursos atuais dos membros', desc: 'Levantar o curso de cada membro ativo.', responsavel: 'Hugo B. (demo)', prazo: '2026-10-31', entregavel: 'Planilha de composição', status: 'concluida', obs: 'Feito na medição inicial.' },
    { id: 'a2', contribId: 'c1', nome: 'Divulgar o processo seletivo em cursos pouco representados', desc: 'Ações de divulgação em cursos com baixa presença.', responsavel: 'Carla T. (demo)', prazo: '2027-02-10', entregavel: 'Plano de divulgação aplicado', status: 'em_andamento', obs: '' },
    { id: 'a3', contribId: 'c2', nome: 'Redigir proposta de metas de diversidade', desc: 'Rascunho das metas para validação.', responsavel: 'Carla T. (demo)', prazo: '2027-01-20', entregavel: 'Documento de proposta', status: 'em_andamento', obs: 'Aguardando referências de outras empresas juniores.' },
    { id: 'a4', contribId: 'c2', nome: 'Validar metas com a diretoria', desc: 'Reunião de validação.', responsavel: 'Carla T. (demo)', prazo: '2027-02-15', entregavel: 'Metas aprovadas', status: 'nao_iniciada', obs: '' },
    { id: 'a5', contribId: 'c3', nome: 'Montar painel de composição', desc: 'Painel simples com cursos e quantidades.', responsavel: 'Hugo B. (demo)', prazo: '2027-01-31', entregavel: 'Painel publicado', status: 'nao_iniciada', obs: '' },
    { id: 'a6', contribId: 'c4', nome: 'Agendar reuniões com coordenações de curso', desc: '', responsavel: 'Ana S. (demo)', prazo: '2027-02-28', entregavel: 'Reuniões realizadas', status: 'em_andamento', obs: '' },
    { id: 'a7', contribId: 'c9', nome: 'Convidar palestrantes da lista priorizada', desc: '', responsavel: 'Elisa P. (demo)', prazo: '2027-01-31', entregavel: 'Seis confirmações', status: 'em_andamento', obs: 'Apenas dois retornos até agora.' },
    { id: 'a8', contribId: 'c11', nome: 'Revisar cronogramas dos projetos atrasados', desc: '', responsavel: 'Elisa P. (demo)', prazo: '2026-12-20', entregavel: 'Cronogramas revisados', status: 'em_andamento', obs: '' },
    { id: 'a9', contribId: 'c12', nome: 'Redigir primeira versão da lista de verificação', desc: '', responsavel: 'Felipe A. (demo)', prazo: '2026-12-15', entregavel: 'Lista v1', status: 'concluida', obs: '' },
    { id: 'a10', contribId: 'c10', nome: 'Definir fluxo de primeira resposta', desc: '', responsavel: 'Gabriela L. (demo)', prazo: '2027-01-15', entregavel: 'Fluxo documentado', status: 'em_andamento', obs: '' },
  ];

  const propostas = [
    { id: 'p1', nome: 'Programa de mentoria entre cursos', nucleoId: 'gp', desc: 'Membros veteranos de cursos diferentes acompanham calouros de outros cursos.', problema: 'Membros de cursos pouco representados relatam dificuldade de integração.', justificativa: 'Integração reduz a saída de membros de cursos minoritários.', resultado: 'Menor saída de membros de cursos pouco representados.', indicadores: 'Retenção de membros por curso (%)', responsavel: 'Carla T. (demo)', prazo: '2027-05-31', status: 'em_analise' },
    { id: 'p2', nome: 'Pesquisa de satisfação pós-projeto', nucleoId: 'cs', desc: 'Questionário curto aplicado ao final de cada projeto.', problema: 'Hoje não existe registro sistemático da opinião do cliente.', justificativa: 'Permite corrigir falhas e identificar clientes dispostos a recomendar.', resultado: 'Percepção de qualidade acompanhada a cada projeto.', indicadores: 'Nota média de satisfação; % de respostas', responsavel: 'Gabriela L. (demo)', prazo: '2027-05-15', status: 'incorporada', origemContribId: 'c16' },
    { id: 'p3', nome: 'Biblioteca de aprendizados de projetos', nucleoId: 'ciep', desc: 'Repositório com lições aprendidas ao final de cada projeto.', problema: 'Erros se repetem entre equipes de projetos diferentes.', justificativa: 'Reduz retrabalho e atrasos.', resultado: 'Menos retrabalho.', indicadores: 'Quantidade de lições registradas', responsavel: 'Elisa P. (demo)', prazo: '2027-04-30', status: 'aprovada' },
    { id: 'p4', nome: 'Parcerias com atléticas e centros acadêmicos', nucleoId: 'com', desc: 'Parcerias de divulgação com entidades estudantis.', problema: 'Pouca presença da empresa em entidades de alguns cursos.', justificativa: 'Amplia o alcance sem custo.', resultado: 'Mais estudantes alcançados.', indicadores: 'Parcerias firmadas', responsavel: 'Diego R. (demo)', prazo: '2027-04-30', status: 'nao_aprovada' },
    { id: 'p5', nome: 'Trilha de integração técnica para novos membros', nucleoId: 'cit', desc: 'Trilha com conteúdos e exercícios para novos membros.', problema: 'Novos membros demoram a ficar produtivos.', justificativa: 'Melhora a qualidade das entregas.', resultado: 'Integração mais rápida.', indicadores: 'Membros que concluíram a trilha', responsavel: 'Felipe A. (demo)', prazo: '2027-04-30', status: 'incorporada', origemContribId: 'c15' },
    { id: 'p6', nome: 'Calendário compartilhado de eventos dos núcleos', nucleoId: 'pres', desc: 'Calendário único para evitar conflitos de agenda.', problema: 'Eventos de núcleos diferentes se sobrepõem.', justificativa: 'Melhora a participação.', resultado: 'Menos conflitos de agenda.', indicadores: 'Conflitos de agenda registrados', responsavel: 'Ana S. (demo)', prazo: '2027-03-31', status: 'enviada' },
  ];

  return { nucleos, objetivos, contribs, indicadores, iniciativas, acoes, propostas, focos };
}
