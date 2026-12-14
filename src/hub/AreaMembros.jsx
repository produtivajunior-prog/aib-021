import { MEMBROS } from './links.js';
import { Icon, Mark } from './icons.jsx';
import LinkCard from './LinkCard.jsx';
import FormulariosMembro from './FormulariosMembro.jsx';

// Ambiente dos membros: página única e objetiva, só com os acessos necessários.
export default function AreaMembros({ sair }) {
  return (
    <div className="membros">
      <header className="mem-top">
        <div className="mem-brand"><Mark /><div><b>Hub da Produtiva Jr.</b><small>Área dos membros</small></div></div>
        <button className="hub-btn ghost" onClick={sair}><Icon name="swap" />Trocar ambiente</button>
      </header>
      <main className="mem-main">
        <div className="hub-note warn" style={{ margin: "16px 0 0" }}><b>Informações fictícias.</b> Tudo o que aparece aqui é exemplo para demonstração.</div>
        <div className="mem-hero"><h1>O que você precisa fazer hoje?</h1><p>Acesse os formulários e ferramentas relacionados à Vice-Presidência. Os formulários abaixo enviam direto à VP; os demais cards abrem a ferramenta correspondente.</p></div>
        <FormulariosMembro />
        {MEMBROS.map((g) => (
          <section key={g.grupo} className="mem-grupo"><h2>{g.grupo}</h2><p className="hub-sub">{g.desc}</p>
            <div className="hub-links">{g.itens.map((it) => <LinkCard key={it.nome} item={it} />)}</div></section>))}
        <p className="mem-foot">Os formulários e sistemas abrem em suas próprias páginas e continuam funcionando como sempre.</p>
      </main>
    </div>
  );
}
