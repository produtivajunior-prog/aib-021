import { Icon, Mark } from './icons.jsx';

// Tela de entrada (DEMONSTRAÇÃO): escolhe o ambiente. Ainda não há login real.
export default function Entrada({ escolher }) {
  return (
    <div className="entrada">
      <div className="entrada-box">
        <div className="entrada-brand"><Mark /><div><b>PRODUTIVA</b><small>JÚNIOR</small></div></div>
        <h1>Hub da Produtiva Jr.</h1>
        <p>Sistemas, ferramentas, processos e informações institucionais em um só lugar. Escolha como deseja entrar.</p>
        <div className="entrada-cards">
          <button className="ent-card vp" onClick={() => escolher('vp')}>
            <span className="ent-ic"><Icon name="shield" /></span>
            <b>Hub da VP</b><span>Ambiente completo e restrito, para integrantes da Vice-Presidência.</span><em>Entrar →</em>
          </button>
          <button className="ent-card" onClick={() => escolher('membro')}>
            <span className="ent-ic"><Icon name="users" /></span>
            <b>Área dos membros</b><span>Atalhos para solicitações, cadastro de projetos e ferramentas.</span><em>Entrar →</em>
          </button>
        </div>
        <div className="entrada-aviso"><b>Informações fictícias:</b> todos os nomes, valores e registros são exemplos. <b>Demonstração:</b> esta escolha apenas mostra como serão os dois ambientes. Ainda não existe login nem proteção real. Na próxima etapa, o acesso ao Hub da VP passará a exigir identificação.</div>
      </div>
    </div>
  );
}
