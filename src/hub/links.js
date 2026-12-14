// ============================================================
// ÁREA DOS MEMBROS — recursos que aparecem para quem NÃO é da VP.
// Aqui ficam apenas atalhos para ferramentas que já existem fora do Hub.
// Para ativar um card, preencha o "url" (endereço completo, começando com https://).
// Enquanto estiver como null, o card aparece como "Link a configurar".
// ============================================================
export const MEMBROS = [
  { grupo: 'Solicitações financeiras', desc: 'Formulários para pedir pagamentos e acompanhamento financeiro.', itens: [
    { nome: 'Formulário de gestão financeira', desc: 'Formulário da gestão financeira.', icon: 'form', url: null },
    { nome: 'Solicitação de processo de pagamento', desc: 'Formulário para solicitar um processo de pagamento.', icon: 'wallet', url: null },
  ] },
  { grupo: 'Cadastro de projetos', desc: 'Para os closers registrarem novos projetos.', itens: [
    { nome: 'Cadastro de projetos', desc: 'Cadastro de projetos realizado pelos closers.', icon: 'folder', url: null },
  ] },
  { grupo: 'Planilhas e ferramentas', desc: 'Sistema de gasolina.', itens: [
    { nome: 'Sistema de gasolina', desc: 'Sistema de gasolina utilizado atualmente.', icon: 'fuel', url: null },
  ] },
];
