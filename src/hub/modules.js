// ============================================================
// REGISTRO DE MÓDULOS DO HUB DA VP
// Para adicionar um módulo novo: crie a pasta src/modules/<nome>/ com um index.jsx
// (componente padrão) e acrescente UMA entrada aqui. O menu, a página inicial e as
// rotas (#/<path>) se atualizam sozinhos. Veja docs/ARQUITETURA.md.
// ============================================================
import { lazy } from 'react';

export const MODULES = [
  {
    id: 'planejamento',
    path: 'planejamento',
    nome: 'Planejamento Estratégico',
    desc: 'Objetivos institucionais, focos e metas dos núcleos, iniciativas conjuntas e acompanhamento visual (Constelação).',
    icon: 'target',
    status: 'ativo',
    component: lazy(() => import('../modules/planejamento/index.jsx')),
  },
  {
    id: 'memoria',
    path: 'memoria',
    nome: 'Memória Institucional',
    desc: 'Módulo em preparação. Suas funcionalidades serão definidas na próxima etapa.',
    icon: 'archive',
    status: 'em-breve',
    component: null, // ainda sem código: o Hub mostra uma página de reserva
  },
];
export const getModule = (path) => MODULES.find((m) => m.path === path);
