import { Icon } from './icons.jsx';

// Página de reserva para módulos registrados que ainda não têm código.
export default function EmBreve({ modulo }) {
  return (
    <>
      <h1 className="hub-title">{modulo.nome}</h1>
      <p className="hub-sub">Módulo do Hub da VP</p>
      <div className="hub-card" style={{ marginTop: 22, maxWidth: 640, alignItems: 'flex-start' }}>
        <div className="top" style={{ width: '100%' }}><span className="hub-pill soon">Em preparação</span><Icon name={modulo.icon} /></div>
        <h3>Este módulo ainda será construído</h3>
        <p>O espaço já está reservado no Hub: menu, rota e página inicial. As funcionalidades serão definidas na próxima etapa, de forma independente do Planejamento Estratégico.</p>
        <a className="cta" href="#/" style={{ textDecoration: 'none' }}>← Voltar ao Hub da VP</a>
      </div>
    </>
  );
}
