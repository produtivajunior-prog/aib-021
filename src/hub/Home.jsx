import { GRUPOS, MODULES } from './modules.js';
import { Icon, Mark } from './icons.jsx';

export default function Home() {
  return (
    <>
      <section className="hub-hero">
        <div className="hh-tx">
          <span className="hh-tag"><Icon name="shield" />Ambiente restrito · Vice-Presidência</span>
          <h1>Hub da VP</h1>
          <p>Os sistemas, a memória, o planejamento e os processos da Vice-Presidência da Produtiva Jr. em um só lugar. Escolha um módulo para começar.</p>
        </div>
        <div className="hh-mark"><Mark /></div>
      </section>
      <div className="hub-note"><b>Novidade:</b> <b>Planejamento Estratégico</b> e <b>Memória Institucional</b> são as abas novas do Hub. Estão marcadas com “Novo” no menu e nos cartões abaixo.</div>
      {GRUPOS.map((g) => {
        const mods = MODULES.filter((m) => m.grupo === g.id); if (!mods.length) return null;
        return (
          <section key={g.id}>
            <div className="hub-sec-h"><div><h2>{g.nome}</h2><span>{g.desc}</span></div></div>
            <div className="hub-cards">
              {mods.map((m) => (
                <a key={m.id} href={`#/${m.path}`} className="hub-card mod" style={{ '--mc': m.cor, textDecoration: 'none', color: 'inherit' }}>
                  <div className="top"><span className="mod-ic"><Icon name={m.icon} /></span>{m.selo === 'mvp' && <span className="hub-pill soon">Prévia (MVP)</span>}{m.novo && <span className="hub-pill ok">Novo</span>}</div>
                  <h3>{m.nome}</h3><p>{m.desc}</p>
                  <span className="cta">Abrir módulo →</span>
                </a>))}
            </div>
          </section>);
      })}
    </>
  );
}
