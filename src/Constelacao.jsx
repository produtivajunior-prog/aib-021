import { useMemo, useState } from 'react';
import { useApp, STATUS } from './store.jsx';
import { StatusBadge } from './ui.jsx';

const W = 1000, H = 600, CX = 500, CY = 300;

export default function Constelacao() {
  const { s, perfil, isDir, canSee, setTab, setSel, toastMsg, nucleoNome } = useApp();
  const [hover, setHover] = useState(null);
  const [iniHover, setIniHover] = useState(null);

  const pos = useMemo(() => {
    const nuc = {}, obj = {};
    const n = s.nucleos.length;
    s.nucleos.forEach((x, i) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
      nuc[x.id] = { x: CX + 390 * Math.cos(a), y: CY + 225 * Math.sin(a), a };
    });
    const m = s.objetivos.length;
    s.objetivos.forEach((x, i) => {
      const a = -Math.PI / 2 + Math.PI / m + (i * 2 * Math.PI) / m;
      obj[x.id] = { x: CX + 175 * Math.cos(a), y: CY + 105 * Math.sin(a) };
    });
    return { nuc, obj };
  }, [s.nucleos, s.objetivos]);

  const stars = useMemo(() => Array.from({ length: 90 }, (_, i) => ({ x: (i * 97.3) % W, y: (i * 61.7) % H, r: 0.4 + ((i * 7) % 10) / 14, o: 0.2 + ((i * 13) % 10) / 16 })), []);

  const nucStatus = (nid) => {
    const cs = s.contribs.filter((c) => c.nucleoId === nid);
    const risco = cs.some((c) => c.status === 'em_risco') || s.indicadores.some((i) => i.nucleoId === nid && i.status === 'em_risco');
    return { cs, risco };
  };

  // contagens da barra lateral secundária
  const visCs = s.contribs.filter((c) => canSee(c.nucleoId));
  const count = (st) => visCs.filter((c) => c.status === st).length;

  const clickNucleo = (id) => {
    if (!canSee(id)) { toastMsg('Acesso restrito: você só abre o núcleo ao qual está vinculado'); return; }
    setSel({ nucleoId: id }); setTab('nucleo');
  };
  const clickObjetivo = (id) => { setSel({ objetivoId: id, sub: 'objetivos' }); setTab('planejamento'); };

  const joint = s.iniciativas.filter((i) => i.participacoes.length > 1);
  const info = hover && (hover.t === 'n' ? s.nucleos.find((x) => x.id === hover.id) : s.objetivos.find((x) => x.id === hover.id));

  return (
    <div className="const-wrap">
      <aside className="mini-rail" title="Resumo do andamento">
        <div title="Em risco"><span className="tri">▲</span><b>{count('em_risco')}</b></div>
        <div title="Em andamento"><span className="dot" style={{ color: STATUS.em_andamento.color }}>●</span><b>{count('em_andamento')}</b></div>
        <div title="Não iniciado"><span className="dot" style={{ color: STATUS.nao_iniciado.color }}>○</span><b>{count('nao_iniciado')}</b></div>
        <div title="Concluído"><span className="dot" style={{ color: STATUS.concluido.color }}>✓</span><b>{count('concluido')}</b></div>
        <small>{isDir ? 'objetivos de núcleos' : 'do seu núcleo'}</small>
      </aside>

      <div className="const-main">
        <div className="const-head">
          <div>
            <h2>Constelação</h2>
            <p className="muted">Gestão 2026 · Ciclo estratégico demonstrativo · {isDir ? 'Visão geral da diretoria' : 'Visão resumida do membro'}</p>
          </div>
          <div className="legend-row">
            <span><i className="lg" style={{ background: '#fff' }} /> Objetivo institucional</span>
            <span><i className="lg ring" /> Núcleo</span>
            <span><i className="lg dash" /> Iniciativa conjunta</span>
          </div>
        </div>

        <div className="sky">
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet">
            <defs>
              <radialGradient id="glow"><stop offset="0%" stopColor="#22d3ee" stopOpacity=".55" /><stop offset="100%" stopColor="#22d3ee" stopOpacity="0" /></radialGradient>
            </defs>
            {stars.map((st, i) => <circle key={i} cx={st.x} cy={st.y} r={st.r} fill="#cfe9ff" opacity={st.o} />)}

            {/* ligações objetivo -> núcleos */}
            {s.objetivos.map((o) => o.nucleos.map((nid) => pos.nuc[nid] && (
              <line key={o.id + nid} x1={pos.obj[o.id].x} y1={pos.obj[o.id].y} x2={pos.nuc[nid].x} y2={pos.nuc[nid].y}
                stroke="#5b7bb8" strokeOpacity={hover?.t === 'o' && hover.id === o.id ? 0.9 : hover?.t === 'n' && hover.id === nid ? 0.8 : 0.22} strokeWidth={hover?.id === o.id || hover?.id === nid ? 1.6 : 0.8} />
            )))}
            {s.objetivos.map((o) => <line key={'c' + o.id} x1={CX} y1={CY} x2={pos.obj[o.id].x} y2={pos.obj[o.id].y} stroke="#22d3ee" strokeOpacity=".3" />)}

            {/* iniciativas conjuntas */}
            {joint.map((it) => {
              const ids = it.participacoes.map((p) => p.nucleoId).filter((id) => pos.nuc[id]);
              return ids.slice(1).map((id, k) => {
                const a = pos.nuc[ids[k]], b = pos.nuc[id];
                const mx = (a.x + b.x) / 2 + (CX - (a.x + b.x) / 2) * 0.45, my = (a.y + b.y) / 2 + (CY - (a.y + b.y) / 2) * 0.45;
                return <path key={it.id + id} d={`M${a.x},${a.y} Q${mx},${my} ${b.x},${b.y}`} fill="none" stroke="#f0abfc" strokeDasharray="5 5"
                  strokeWidth={iniHover === it.id ? 2.4 : 1.2} strokeOpacity={iniHover && iniHover !== it.id ? 0.15 : 0.75} />;
              });
            })}

            {/* centro */}
            <circle cx={CX} cy={CY} r="70" fill="url(#glow)" />
            <circle cx={CX} cy={CY} r="9" fill="#22d3ee" />
            <text x={CX} y={CY + 28} textAnchor="middle" className="svg-t strong">Estratégia da Produtiva Jr.</text>

            {/* objetivos */}
            {s.objetivos.map((o) => {
              const p = pos.obj[o.id];
              return (
                <g key={o.id} className="node" onMouseEnter={() => setHover({ t: 'o', id: o.id })} onMouseLeave={() => setHover(null)} onClick={() => clickObjetivo(o.id)}>
                  <circle cx={p.x} cy={p.y} r="22" fill="url(#glow)" />
                  <circle cx={p.x} cy={p.y} r="7" fill="#fff" stroke={STATUS[o.status].color} strokeWidth="3" />
                  <text x={p.x} y={p.y + 22} textAnchor="middle" className="svg-t obj">{o.nome.length > 34 ? o.nome.slice(0, 32) + '…' : o.nome}</text>
                </g>
              );
            })}

            {/* núcleos */}
            {s.nucleos.map((n) => {
              const p = pos.nuc[n.id];
              const own = canSee(n.id);
              const { cs, risco } = nucStatus(n.id);
              return (
                <g key={n.id} className={'node' + (own ? '' : ' dim')} onMouseEnter={() => setHover({ t: 'n', id: n.id })} onMouseLeave={() => setHover(null)} onClick={() => clickNucleo(n.id)}>
                  <circle cx={p.x} cy={p.y} r="30" fill="#0b1630" stroke={own ? '#22d3ee' : '#3a4a72'} strokeWidth={own ? 2 : 1} />
                  {!isDir && own && <circle cx={p.x} cy={p.y} r="36" fill="none" stroke="#22d3ee" strokeOpacity=".4" strokeDasharray="3 4" />}
                  <text x={p.x} y={p.y + 4} textAnchor="middle" className="svg-t sig">{n.sigla}</text>
                  <text x={p.x} y={p.y + 50} textAnchor="middle" className="svg-t nuc">{n.nome}</text>
                  {!own && <text x={p.x} y={p.y - 38} textAnchor="middle" className="svg-t">🔒</text>}
                  {own && cs.map((c, k) => {
                    // satélites no arco superior direito, longe do nome do núcleo
                    const a2 = (-70 + k * 28) * (Math.PI / 180);
                    return <circle key={c.id} cx={p.x + 46 * Math.cos(a2)} cy={p.y + 46 * Math.sin(a2)} r="4" fill={c.status === 'nao_iniciado' ? 'none' : STATUS[c.status].color} stroke={STATUS[c.status].color} strokeWidth="1.5"><title>{c.nome}</title></circle>;
                  })}
                  {own && risco && <text x={p.x - 40} y={p.y - 24} className="svg-t alert">▲</text>}
                </g>
              );
            })}
          </svg>

          <div className="sky-legend">
            {joint.length > 0 && <span className="muted">Iniciativas conjuntas:</span>}
            {joint.map((it) => (
              <button key={it.id} className="ini-chip" onMouseEnter={() => setIniHover(it.id)} onMouseLeave={() => setIniHover(null)}
                onClick={() => { setSel({ sub: 'iniciativas', iniciativaId: it.id }); setTab('planejamento'); }}>
                ✦ {it.nome} <small>· {it.participacoes.map((p) => s.nucleos.find((n) => n.id === p.nucleoId)?.sigla).join(', ')}</small>
              </button>
            ))}
          </div>

          <div className="sky-info">
            {!info && <p className="muted">Passe o mouse sobre um objetivo ou núcleo. Clique para navegar.</p>}
            {info && hover.t === 'o' && (
              <>
                <b>{info.nome}</b><StatusBadge value={info.status} small />
                <p className="muted small">{info.eixo} · Núcleos: {info.nucleos.map(nucleoNome).join(', ') || '—'}</p>
              </>
            )}
            {info && hover.t === 'n' && (
              <>
                <b>{info.nome}</b>
                {canSee(info.id)
                  ? <p className="muted small">{nucStatus(info.id).cs.length} objetivo(s) do núcleo · clique para abrir Meu Núcleo</p>
                  : <p className="muted small">🔒 Detalhes restritos ao próprio núcleo e à diretoria autorizada.</p>}
              </>
            )}
          </div>
        </div>
        <p className="foot-note">{isDir ? 'Diretoria autorizada: sinalizadores de todos os núcleos.' : `Membro de ${nucleoNome(perfil.nucleoId)}: sinalizadores e detalhes apenas do seu núcleo; os demais aparecem apenas na estrutura.`}</p>
      </div>
    </div>
  );
}
