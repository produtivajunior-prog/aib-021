import { CATS, STATUS } from './constants.js';
import { alertasDe, brl, contextoDe, faltandoDe, fmtData, prazoRef, valorResumo } from './logic.js';
import { useMi } from './store.jsx';
import { Card, Empty, StatusBadge } from './ui.jsx';

export const corCat = (id) => CATS.find((c) => c.id === id)?.cor;
export const nomeCat = (id) => CATS.find((c) => c.id === id)?.curto;

// Linha de lista compacta (usada em listas da Visão geral e das categorias)
export function LinhaReg({ r, extra }) {
  const { abrirRegistro, hoje } = useMi();
  return (
    <div className="linha" onClick={() => abrirRegistro(r.id)}>
      <div className="linha-main"><b><i className="cdot" style={{ background: corCat(r.cat) }} />{r.titulo}</b><span className="muted small">{contextoDe(r)}</span></div>
      <div className="linha-side">{extra}<StatusBadge r={r} hoje={hoje} small /></div>
    </div>
  );
}

// Tabela padrão de registros
export function TabelaRegs({ lista, vazio = 'Nenhum registro encontrado.', mostrarCat }) {
  const { abrirRegistro, hoje } = useMi();
  if (!lista.length) return <Empty>{vazio}</Empty>;
  return (
    <div className="tbl-wrap">
      <table className="mi-tbl">
        <thead><tr><th>Data</th><th>Registro</th><th>Contexto</th><th>Detalhe</th><th>Prazo</th><th>Situação</th><th>Última atualização</th></tr></thead>
        <tbody>{lista.map((r) => {
          const al = alertasDe(r, hoje); const fl = faltandoDe(r);
          return (
            <tr key={r.id} onClick={() => abrirRegistro(r.id)}>
              <td>{fmtData(r.data)}</td>
              <td><b>{mostrarCat && <i className="cdot" style={{ background: corCat(r.cat) }} title={nomeCat(r.cat)} />}{r.titulo}</b>{r.acompanhar && <span className="star" title="Acompanhado pela VP"> ★</span>}
                {fl.length > 0 && <div className="pend small">Informação pendente: {fl.join(', ')}</div>}</td>
              <td className="small">{contextoDe(r)}</td>
              <td className="small">{valorResumo(r) || '—'}</td>
              <td className="small">{prazoRef(r) ? <span className={al.some((a) => a.nivel === 'red') ? 'late' : ''}>{fmtData(prazoRef(r))}</span> : '—'}</td>
              <td><StatusBadge r={r} hoje={hoje} small /></td>
              <td className="small muted">{fmtData(r.atualizadoEm)}{r.historico.length > 1 && ` · ${r.historico.length - 1} atualiz.`}</td>
            </tr>);
        })}</tbody>
      </table>
    </div>
  );
}

export const CardTabela = ({ children }) => <Card className="tbl-wrap-card">{children}</Card>;
export const statusOpcoes = Object.entries(STATUS).map(([k, v]) => ({ value: k, label: v.label }));
export const moeda = brl;
