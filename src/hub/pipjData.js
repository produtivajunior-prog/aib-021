// Dados de PIPJ compartilhados entre a Área dos membros (solicitar PIPJ, registrar ausência) e o Hub da VP (aprovação e gerenciamento).
// Demonstração: ficam no navegador. Quando o sistema atual for importado, esta é a estrutura que ele preencherá.
import { hojeISO, mesAtual } from './useLocal.js';
export const PIPJ_KEY = 'hubvp.pipj.v1';
export const LIMITE_MENSAL = 4000;
export function seedPipj() {
  const h = hojeISO(); const mes = mesAtual();
  const saldos = [['Ana Beatriz Lima', 'Gestão de Pessoas', 4293.64], ['Carlos Eduardo Nunes', 'Projetos', 2070], ['Mariana Duarte', 'Comercial', 1357.87], ['Rafael Souza', 'Customer Success', 980.5], ['Júlia Campos', 'Presidência', 410]].map(([membro, nucleo, saldo], i) => ({ id: 's' + i, membro, nucleo, saldo }));
  return {
    saldos,
    solicitacoes: [
      { id: 'q1', membro: 'Rafael Souza', mes, valor: 185, motivo: 'Entrega de projeto acima do esperado', status: 'pendente', criadoEm: `${h}T09:00` },
      { id: 'q2', membro: 'Mariana Duarte', mes, valor: 70, motivo: 'Participação em evento', status: 'pendente', criadoEm: `${h}T10:30` },
    ],
    ausencias: [{ id: 'a1', membro: 'Carlos Eduardo Nunes', inicio: h, fim: h, motivo: 'Consulta médica', criadoEm: `${h}T08:00` }],
    lancamentos: [{ id: 'l1', membro: 'Júlia Campos', mes, valor: 88, motivo: 'Lançamento manual', criadoEm: `${h}T08:30` }],
    registros: [{ id: 'r1', quando: `${h}T08:30`, autor: 'Diretoria da VP (demo)', texto: 'Lançou R$ 88,00 de PIPJ para Júlia Campos' }],
  };
}
