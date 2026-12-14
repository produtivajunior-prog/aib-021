// Conteúdo transcrito da gravação do sistema "Central VP / Processos do Núcleo". Nada foi acrescentado além do que aparece nela.
// Sintaxe do texto das etapas (para novos processos):
//   # Título da fase            → fase numerada          ## Título → subtítulo simples
//   PAPEL: texto                → passo numerado (ex.: ASSESSOR: confere o pedido). **negrito** e `destaque` funcionam
//   @desvio Título              → quadro de desvio (os passos seguintes entram nele)
//   ! texto                     → aviso amarelo           !! texto → aviso vermelho
//   | a | b | c                 → tabela (primeira linha = cabeçalho)
export const SEED_PROCESSOS = [
  {
    id: 'retirada-pipj', nome: 'Retirada de PIPJ', publico: 'Para o membro',
    desc: 'O membro pede para sacar o saldo da Carteira PIPJ. A VP confere, aprova, a terceirizada lança e o diretor paga.',
    intro: 'O membro pede para sacar o saldo da Carteira PIPJ. A VP confere, aprova, a terceirizada lança e o diretor paga.',
    quem: '', quando: '', ferramentas: '', fluxo: '',
    corpo: `## Passo a passo
MEMBRO: abre a \`Área do Membro\`, preenche o formulário de retirada e anexa o comprovante. O sistema só libera o pedido se o membro tiver saldo disponível.
MEMBRO: aguarda a aprovação, que acontece na RN da VP.
ASSESSOR: verifica a solicitação: confere se tudo está coerente e se os comprovantes batem com o valor pedido.
ASSESSOR: decide: **houve alguma inconsistência?** Se sim, o pedido é recusado e o processo desse pedido termina (veja abaixo). Se não, segue para a aprovação.
AUTOMAÇÃO: manda uma mensagem ao membro avisando que o pedido foi aprovado.
SISTEMA: muda o status para \`Aprovado\` no Kanban. O pedido cai automaticamente na aba de aprovados do sistema interno.
TERCEIRIZADA: lança no banco Cora os pagamentos que estão na aba de aprovados, quando o diretor pede o lançamento.
TERCEIRIZADA: atualiza o status para \`Lançado\` no Monday.
DIRETOR VP: visualiza as solicitações aprovadas e decide: **há orçamento disponível?** Vendo se é o momento certo de pagar e se há dinheiro em caixa.
DIRETOR VP: se houver orçamento, aprova os pagamentos no banco e o **membro recebe o valor**.
!! **Se houver inconsistência.** Uma automação envia ao membro a justificativa da recusa por e-mail e o pedido não segue para pagamento.
! **Se não houver orçamento.** O pagamento espera até o próximo ciclo. O pedido continua aprovado e entra na fila seguinte.`,
  },
  {
    id: 'saldo-caju', nome: 'Adição de saldo no Caju', publico: 'Para o membro',
    desc: 'Como o saldo do auxílio-alimentação (e de outros pedidos) chega ao cartão do membro no Caju.',
    intro: 'Mostra como o dinheiro chega ao membro no Caju, o cartão corporativo da PJ. Existem duas versões do mesmo processo: o auxílio-alimentação e as demais solicitações, comparadas na tabela abaixo.',
    quem: '', quando: '', ferramentas: '', fluxo: '',
    corpo: `| | AUXÍLIO-ALIMENTAÇÃO | DEMAIS SOLICITAÇÕES
| Como o membro pede | Escreve a rotina PJ na página do Slack até as 11h | Manda mensagem no privado pedindo o depósito e justificando
| Quem avalia | Assessor responsável do dia (há um por dia da semana), ao meio-dia | Assessor da VP
| O que confere | Se a rotina é coerente com os requisitos do auxílio-alimentação | Se a solicitação é coerente e atende aos requisitos
| Adiantamento usado | Adiantamento padrão do mês, de auxílio-alimentação | Adiantamento respectivo ao motivo do pedido
| Se recusar | Avisa o membro pelo Slack | Avisa o membro por mensagem
## Passo a passo
MEMBRO: faz o pedido do jeito da sua versão (rotina no Slack até as 11h, ou mensagem no privado).
ASSESSOR: avalia se o pedido está coerente com os requisitos. Se não estiver, informa o membro e a solicitação é **recusada**.
ASSESSOR: se estiver coerente, abre a plataforma \`Caju\` e consulta o saldo da carteira.
ASSESSOR: decide: **a carteira tem saldo suficiente?** Se o saldo estiver zerado ou insuficiente, vai para o desvio do Pix (abaixo). Se for suficiente, segue direto para o próximo passo.
ASSESSOR: acessa \`Reembolsos e despesas\` → \`Adiantamento\`.
ASSESSOR: verifica se o **adiantamento padrão do mês** já foi criado. Se já existe, só adiciona o saldo ao membro nele. Se ainda não existe, cria o adiantamento padrão e depois adiciona o saldo.
ASSESSOR: disponibiliza o saldo. A própria plataforma Caju notifica o membro e o **saldo fica disponível para uso**.
@desvio Desvio: saldo zerado ou insuficiente
ASSESSOR: gera um Pix para adicionar saldo na carteira.
ASSESSOR: envia o código ao diretor de VP pedindo a adição de saldo.
DIRETOR VP: efetua o pagamento do Pix.
- Com o saldo na carteira, o processo volta ao passo de acessar \`Reembolsos e despesas\`.
! **Adiantamentos do mês.** Os adiantamentos precisam ser criados todo início de mês, no momento em que o primeiro saldo é adicionado. Eles recebem o nome do motivo e do mês, por exemplo auxílio-alimentação do mês ou mimo de finalização.`,
  },
  {
    id: 'fechamento-mensal', nome: 'Fechamento financeiro mensal', publico: 'Interno do núcleo',
    desc: 'Do pedido de categorização à apresentação dos resultados na Reunião Geral.',
    intro: 'É a rotina que fecha as contas do mês. O assessor pede à terceirizada financeira que categorize todos os lançamentos, depois reúne os dados, confere tudo com o caixa e os extratos, lança no sistema financeiro e prepara o que será apresentado à empresa na Reunião Geral.',
    quem: 'Assessores da VP\nTerceirizada financeira\nGerente\nDiretor',
    quando: 'Todo mês, a partir da demanda de fechamento do mês.\nTermina com o fechamento do mês encerrado.',
    ferramentas: 'Nibo, Uber e Caju (dados de origem)\nPlanilha no Google Sheets\nSistema financeiro (Acompanhamento Financeiro)\nMonday e extrato bancário',
    fluxo: '',
    corpo: `# Categorização pela terceirizada
ASSESSOR: recebe a demanda de fechamento do mês e solicita à terceirizada a categorização completa no \`Nibo\` (o pedido de categorização).
TERCEIRIZADA: lança no Nibo todas as movimentações do mês.
TERCEIRIZADA: categoriza os lançamentos pelo título, descrição e categoria, usando o Monday como referência.
TERCEIRIZADA: concilia os lançamentos com o extrato bancário.
TERCEIRIZADA: informa à VP que tudo está categorizado. Esse é o **aviso de categorização**, que libera a etapa seguinte.
# Organização e conferência pelo assessor
ASSESSOR: exporta os dados do Nibo, do Uber e do Caju.
ASSESSOR: organiza as tabelas na planilha.
ASSESSOR: categoriza e revisa as saídas na planilha, recategorizando o que for preciso.
ASSESSOR: confere a planilha com o caixa e com os extratos e decide: **os dados batem?**
! **Se os dados não baterem.** O assessor identifica a origem da divergência, corrige direto na planilha e informa a correção à terceirizada. Ela corrige a categoria do lançamento no Nibo e a correção fica registrada. Sempre que surgir informação nova, a terceirizada precisa ser avisada.
# Lançamento no sistema financeiro
ASSESSOR: com os dados batendo, importa as planilhas de saídas e entradas no sistema financeiro.
ASSESSOR: categoriza as entradas no sistema de acompanhamento financeiro.
# Análise e apresentação na RG
GERENTE: analisa o resultado do mês no sistema.
GERENTE: leva o resultado e as demandas para a RN.
GERENTE: define na RN o conteúdo que possivelmente será apresentado na RG, para todos os membros.
DIRETOR: analisa criticamente as demandas dos setores e decide: **a demanda faz sentido para a RG?** Se não faz, o processo termina aqui.
ASSESSOR: se faz sentido, elabora a apresentação para a RG.
- Com a apresentação pronta, o **fechamento do mês está encerrado**.`,
  },
];
export const SEED_SIGLAS = `RN: Reunião de Núcleo, em que a VP aprova pagamentos e define o que será levado adiante.
RG: Reunião Geral, em que os resultados são apresentados a todos os membros.
PIPJ: Valor que o membro acumula na Carteira PIPJ e pode retirar.
Caju: Plataforma do cartão corporativo da PJ, onde ficam os saldos dos membros.
Adiantamento: Espaço dentro do Caju onde o saldo é colocado para o membro, separado por motivo e por mês.
Nibo: Sistema de gestão financeira onde a terceirizada lança e categoriza as movimentações.
Monday: Ferramenta de gestão de demandas, usada aqui para status de lançamentos e referência de categorias.
Cora: Banco por onde os pagamentos de retirada são lançados e aprovados.
ALIBPO: Empresa terceirizada que lança os pagamentos no banco.
Terceirizada financeira: Equipe externa que lança e categoriza as movimentações no Nibo.`;
