// ============================================================
// REGISTRO DE MÓDULOS DO HUB DA VP
// Para adicionar um módulo novo: crie a pasta src/modules/<nome>/ com um index.jsx
// (componente padrão) e acrescente UMA entrada aqui. O menu, a página inicial e as
// rotas (#/<path>) se atualizam sozinhos. Veja docs/ARQUITETURA.md.
//   grupo: em qual bloco aparece (veja GRUPOS)   selo: 'mvp' = prévia demonstrativa
// ============================================================
import { lazy } from 'react';

export const GRUPOS = [
  { id: 'gestao', nome: 'Gestão financeira e de pessoas', desc: 'PIPJ, pagamentos, gasolina, ausências, financeiro e reconhecimento' },
  { id: 'estrategia', nome: 'Estratégia e memória', desc: 'Planejamento da gestão e histórico institucional' },
  { id: 'referencias', nome: 'Acessos e processos', desc: 'Links das ferramentas e documentação dos processos da VP' },
];

export const MODULES = [
  { id: 'pipj', path: 'pipj', grupo: 'gestao', cor: '#10b981', nome: 'Gestão de PIPJ', icon: 'users', selo: 'mvp', status: 'ativo',
    desc: 'Aprovação das solicitações de PIPJ, saldos da equipe e registros de alterações.',
    component: lazy(() => import('../modules/pipj/index.jsx')) },
  { id: 'pagamentos', path: 'pagamentos', grupo: 'gestao', cor: '#e8697d', nome: 'Processos de Pagamento', icon: 'form', selo: 'mvp', status: 'ativo',
    desc: 'Kanban de pagamentos e reembolsos, como no quadro do Monday.',
    component: lazy(() => import('../modules/pagamentos/index.jsx')) },
  { id: 'gasolina', path: 'gasolina', grupo: 'gestao', cor: '#f97316', nome: 'Gestão de Gasolina', icon: 'fuel', selo: 'mvp', status: 'ativo',
    desc: 'Reembolsos de gasolina dos membros e a situação de cada um.',
    component: lazy(() => import('../modules/gasolina/index.jsx')) },
  { id: 'ausencias', path: 'ausencias', grupo: 'gestao', cor: '#6366f1', nome: 'Gestão de Ausências', icon: 'shield', selo: 'mvp', status: 'ativo',
    desc: 'Ausências registradas pelos membros e as registradas pela VP.',
    component: lazy(() => import('../modules/ausencias/index.jsx')) },
  { id: 'financeiro', path: 'financeiro', grupo: 'gestao', cor: '#2a8fbd', nome: 'Acompanhamento Financeiro', icon: 'wallet', selo: 'mvp', status: 'ativo',
    desc: 'Dashboard, fluxo financeiro, planejamento financeiro e orçamento de eventos.',
    component: lazy(() => import('../modules/financeiro/index.jsx')) },
  { id: 'reconhecimento', path: 'reconhecimento', grupo: 'gestao', cor: '#f59e0b', nome: 'Reconhecimento e Bonificações', icon: 'award', selo: 'mvp', status: 'ativo',
    desc: 'Quem foi reconhecido, quem solicitou a bonificação e os prazos para solicitar.',
    component: lazy(() => import('../modules/reconhecimento/index.jsx')) },
  { id: 'planejamento', path: 'planejamento', grupo: 'estrategia', cor: '#7e3ff2', nome: 'Planejamento Estratégico', icon: 'target', status: 'ativo', novo: true,
    desc: 'Objetivos, metas e focos de todos os núcleos, iniciativas conjuntas e o que falta ser decidido.',
    component: lazy(() => import('../modules/planejamento/index.jsx')) },
  { id: 'memoria', path: 'memoria', grupo: 'estrategia', cor: '#10b981', nome: 'Memória Institucional', icon: 'archive', status: 'ativo', novo: true,
    desc: 'Projetos (RAF e jantar), engajamento dos núcleos, pendências e decisões.',
    component: lazy(() => import('../modules/memoria/index.jsx')) },
  { id: 'links', path: 'links', grupo: 'referencias', cor: '#0ea5a4', nome: 'Central de Links da VP', icon: 'link', status: 'ativo',
    desc: 'Os links das ferramentas usadas pela VP, organizados por finalidade.',
    component: lazy(() => import('../modules/links/index.jsx')) },
  { id: 'processos', path: 'processos', grupo: 'referencias', cor: '#64748b', nome: 'Central de Processos', icon: 'book', status: 'ativo',
    desc: 'Documentos, explicações e execução guiada dos processos da VP.',
    component: lazy(() => import('../modules/processos/index.jsx')) },
];
export const getModule = (path) => MODULES.find((m) => m.path === path);
