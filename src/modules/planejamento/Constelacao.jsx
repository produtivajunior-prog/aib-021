import { useMemo, useState } from 'react';
import { useApp, STATUS, NIVEL, fmtNum } from './store.jsx';
import { StatusBadge, Sinal, StackBar } from './ui.jsx';

const W = 1000, H = 600, CX = 500, CY = 300;
const ACC = '#2a8fbd'; // cor de destaque do Hub

export default function Constelacao() {
  const { s, perfil, isDir, canSee, setTab, setSel, toastMsg, nucleoNome, saude, indicadores } = useApp();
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

  // contagens da barra lateral secundária: núcleos por sinal
  const vis = s.nucleos.filter((n) => canSee(n.id));
  const nv = (lv) => vis.filter((n) => saude(n.id).level === lv).length;
  const metasPend = indicadores.filter((i) => canSee(i.nucleoId) && i.focoId && (i.meta === null || i.meta === undefined)).length;

  const clickNucleo = (id) => {
    if (!canSee(id)) { toastMsg('Acesso restrito: você só abre o núcleo ao qual está vinculado'); return; }
    setSel({ nucleoId: id }); setTab('nucleo');
  };
  const clickObjetivo = (id) => { setSel({ objetivoId: id, sub: 'objetivos' }); setTab('planejamento'); };

  const joint = s.iniciativas.filter((i) => i.participacoes.length > 1);
  const info = hover && (hover.t === 'n' ? s.nucleos.find((x) => x.id === hover.id) : s.objetivos.find((x) => x.id === hover.id));

  return (
    <div className="const-wrap">
      <aside className="mini-rail" title="Resumo dos núcleos">
        <div title="Núcleos fora do previsto"><span className="tri">▲</span><b>{nv('fora')}</b></div>
        <div title="Núcleos em atenção"><span className="dot" style={{ color: NIVEL.atencao.color }}>●</span><b>{nv('atencao')}</b></div>
        <div title="Núcleos no ritmo"><span className="dot" style={{ color: NIVEL.ok.color }}>✓</span><b>{nv('ok')}</b></div>
        <div title="Metas a definir"><span className="dot" style={{ color: '#8a94a6' }}>○</span><b>{metasPend}</b></div>
        <small>{isDir ? 'núcleos por sinal' : 'seu núcleo'}</small>
      </aside>

      <div className="const-main">
        <div className="const-head">
          <div>
            <h2>Constelação</h2>
            <p className="muted">Gestão 2026 · Ciclo estratégico demonstrativo · {isDir ? 'Visão geral da diretoria' : 'Visão resumida do membro'}</p>
          </div>
          <div className="legend-row">
            <span><i className="lg" style={{ background: '#fff', border: '2px solid #64748b' }} /> Objetivo institucional</span>
            <span><i className="lg ring" /> Núcleo</span>
            <span><i className="lg dash" /> Iniciativa conjunta</span>
            <span><i className="lg" style={{ background: NIVEL.ok.color }} /> No ritmo</span>
            <span><i className="lg" style={{ background: NIVEL.atencao.color }} /> Atenção</span>
            <span><i className="lg" style={{ background: NIVEL.fora.color }} /> Fora do previsto</span>
          </div>
        </div>

        <div className="sky">
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet">
            <defs>
              <radialGradient id="glow"><stop offset="0%" stopColor={ACC} stopOpacity=".35" /><stop offset="100%" stopColor={ACC} stopOpacity="0" /></radialGradient>
            </defs>
            {stars.map((st, i) => <circle key={i} cx={st.x} cy={st.y} r={st.r} fill="#94a3b8" opacity={st.o * 0.45} />)}

            {/* ligações objetivo -> núcleos */}
            {s.objetivos.map((o) => o.nucleos.map((nid) => pos.nuc[nid] && (
              <line key={o.id + nid} x1={pos.obj[o.id].x} y1={pos.obj[o.id].y} x2={pos.nuc[nid].x} y2={pos.nuc[nid].y}
                stroke="#8fa3bf" strokeOpacity={hover?.t === 'o' && hover.id === o.id ? 0.9 : hover?.t === 'n' && hover.id === nid ? 0.8 : 0.22} strokeWidth={hover?.id === o.id || hover?.id === nid ? 1.6 : 0.8} />
            )))}
            {s.objetivos.map((o) => <line key={'c' + o.id} x1={CX} y1={CY} x2={pos.obj[o.id].x} y2={pos.obj[o.id].y} stroke={ACC} strokeOpacity=".35" />)}

            {/* iniciativas conjuntas */}
            {joint.map((it) => {
              const ids = it.participacoes.map((p) => p.nucleoId).filter((id) => pos.nuc[id]);
              return ids.slice(1).map((id, k) => {
                const a = pos.nuc[ids[k]], b = pos.nuc[id];
                const mx = (a.x + b.x) / 2 + (CX - (a.x + b.x) / 2) * 0.45, my = (a.y + b.y) / 2 + (CY - (a.y + b.y) / 2) * 0.45;
                return <path key={it.id + id} d={`M${a.x},${a.y} Q${mx},${my} ${b.x},${b.y}`} fill="none" stroke="#a855f7" strokeDasharray="5 5"
                  strokeWidth={iniHover === it.id ? 2.4 : 1.2} strokeOpacity={iniHover && iniHover !== it.id ? 0.15 : 0.75} />;
              });
            })}

            {/* centro */}
            <circle cx={CX} cy={CY} r="70" fill="url(#glow)" />
            <circle cx={CX} cy={CY} r="9" fill={ACC} />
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
                  {own && (() => {
                    const sd = saude(n.id); const col = NIVEL[sd.level].color; const R = 34; const C = 2 * Math.PI * R;
                    const f = sd.total ? sd.noRitmo / sd.total : 0;
                    return (<>
                      <circle cx={p.x} cy={p.y} r="42" fill={col} opacity=".12" />
                      <circle cx={p.x} cy={p.y} r={R} fill="none" stroke="#e2e8f0" strokeWidth="5" />
                      <circle cx={p.x} cy={p.y} r={R} fill="none" stroke={col} strokeWidth="5" strokeLinecap="round" strokeDasharray={`${C * f} ${C}`} transform={`rotate(-90 ${p.x} ${p.y})`} />
                    </>);
                  })()}
                  <circle cx={p.x} cy={p.y} r="28" fill="#fff" stroke={own ? ACC : '#cbd5e1'} strokeWidth={own ? 1.2 : 1} />
                  {!isDir && own && <circle cx={p.x} cy={p.y} r="48" fill="none" stroke={ACC} strokeOpacity=".5" strokeDasharray="3 4" />}
                  <text x={p.x} y={p.y + 4} textAnchor="middle" className="svg-t sig">{n.sigla}</text>
                  <text x={p.x} y={p.y + 58} textAnchor="middle" className="svg-t nuc">{n.nome}</text>
                  {!own && <text x={p.x} y={p.y - 38} textAnchor="middle" className="svg-t">🔒</text>}
                  {own && cs.map((c, k) => {
                    // satélites no arco superior direito, longe do nome do núcleo
                    const a2 = (-70 + k * 28) * (Math.PI / 180);
                    return <circle key={c.id} cx={p.x + 56 * Math.cos(a2)} cy={p.y + 56 * Math.sin(a2)} r="4" fill={c.status === 'nao_iniciado' ? 'none' : STATUS[c.status].color} stroke={STATUS[c.status].color} strokeWidth="1.5"><title>{c.nome}</title></circle>;
                  })}
                  {own && risco && <text x={p.x - 50} y={p.y - 30} className="svg-t alert">▲</text>}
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

        <section className="vista">
          <div className="vista-h">
            <div>
              <h3>Gestão à vista · como está cada núcleo</h3>
              <p className="muted small">Sinal calculado por contagem de indicadores: <b style={{ color: NIVEL.ok.color }}>No ritmo</b> = nenhum indicador em risco · <b style={{ color: NIVEL.atencao.color }}>Atenção</b> = 1 em risco · <b style={{ color: NIVEL.fora.color }}>Fora do previsto</b> = 2 ou mais em risco. Não há média entre unidades diferentes. Dados demonstrativos.</p>
            </div>
          </div>
          <div className="vista-grid">
            {[...s.nucleos].sort((a, b) => ['fora', 'atencao', 'ok'].indexOf(saude(a.id).level) - ['fora', 'atencao', 'ok'].indexOf(saude(b.id).level)).map((n) => {
              if (!canSee(n.id)) return (
                <div key={n.id} className="vcard lock" onClick={() => clickNucleo(n.id)}>
                  <b>{n.nome}</b><span className="muted small">🔒 Sinais e indicadores restritos ao próprio núcleo e à diretoria autorizada.</span>
                </div>
              );
              const sd = saude(n.id);
              const fs = s.focos.filter((f) => f.nucleoId === n.id);
              return (
                <div key={n.id} className="vcard" style={{ '--c': NIVEL[sd.level].color }} onClick={() => clickNucleo(n.id)}>
                  <div className="row-between"><b>{n.nome}</b><Sinal level={sd.level} /></div>
                  <div><span className="big">{sd.noRitmo}</span><span className="muted"> de {sd.total} indicadores no ritmo</span></div>
                  {sd.total > 0 && <StackBar counts={sd.counts} total={sd.total} />}
                  {sd.risco.length > 0 && (
                    <div className="riscos">
                      {sd.risco.slice(0, 2).map((i) => <div key={i.id}><span>▲ {i.nome}</span><em>{i.tipo === 'qualitativo' ? i.atual : `${fmtNum(i.atual)}${i.meta != null ? ` / ${fmtNum(i.meta)}` : ''} ${i.unidade}`}</em></div>)}
                    </div>
                  )}
                  {sd.semMeta > 0 && <span className="muted small">○ {sd.semMeta} meta(s) a definir no planejamento</span>}
                  {fs.length > 0 ? <div className="foco-tags">{fs.map((f) => <span key={f.id}>{f.nome}</span>)}</div> : <span className="muted small">Foco permanente ainda não definido</span>}
                  <span className="lnk small">Abrir núcleo →</span>
                </div>
              );
            })}
          </div>
        </section>
        <p className="foot-note">{isDir ? 'Diretoria autorizada: sinalizadores de todos os núcleos.' : `Membro de ${nucleoNome(perfil.nucleoId)}: sinalizadores e detalhes apenas do seu núcleo; os demais aparecem apenas na estrutura.`}</p>
      </div>
    </div>
  );
}
