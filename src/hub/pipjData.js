// Dados de PIPJ compartilhados entre a Área dos membros (solicitar PIPJ, registrar ausência) e o Hub da VP (aprovação e gerenciamento).
// Demonstração: ficam no navegador. Quando o sistema atual for importado, esta é a estrutura que ele preencherá.
import { hojeISO, mesAtual } from './useLocal.js';
export const PIPJ_KEY = 'hubvp.pipj.v2';
export const LIMITE_MENSAL = 4000;
export function seedPipj() {
  const h = hojeISO(); const dia = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }; const mes = mesAtual();
  const saldos = [['Ana Exemplo', 'Gestão de Pessoas', 1000], ['Carlos Exemplo', 'Projetos', 500], ['Maria Exemplo', 'Comercial', 300], ['Rafael Exemplo', 'Customer Success', 200], ['Julia Exemplo', 'Presidência', 100]].map(([membro, nucleo, saldo], i) => ({ id: 's' + i, membro, nucleo, saldo }));
  return {
    saldos,
    solicitacoes: [
      { id: 'q1', membro: 'Rafael Exemplo', mes, valor: 100, motivo: 'Entrega de projeto acima do esperado', status: 'pendente', criadoEm: `${h}T09:00` },
      { id: 'q2', membro: 'Maria Exemplo', mes, valor: 50, motivo: 'Participação em evento', status: 'pendente', criadoEm: `${h}T10:30` },
    ],
    ausencias: [
      { id: 'a1', membro: 'Carlos Exemplo', inicio: h, fim: dia(2), motivo: 'Consulta médica', criadoEm: `${dia(-1)}T08:00` },
      { id: 'a2', membro: 'Maria Exemplo', inicio: dia(7), fim: dia(14), motivo: 'Viagem de férias', criadoEm: `${dia(-3)}T10:00` },
      { id: 'a3', membro: 'Ana Exemplo', inicio: dia(-12), fim: dia(-10), motivo: 'Prova na faculdade', criadoEm: `${dia(-15)}T09:00` },
    ],
    lancamentos: [{ id: 'l1', membro: 'Julia Exemplo', mes, valor: 50, motivo: 'Lançamento manual', criadoEm: `${h}T08:30` }],
    registros: [{ id: 'r1', quando: `${h}T08:30`, autor: 'Diretoria da VP (demo)', texto: 'Lançou R$ 50,00 de PIPJ para Julia Exemplo' }],
  };
}
