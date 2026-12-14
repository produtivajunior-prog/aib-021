import { useApp, STATUS_ACAO, STATUS_PROPOSTA, fmtDate, fmtNum, pct, semMeta } from './store.jsx';
import { Btn, Card, Empty, Indicador, OrigemBadge, Progress, PropostaBadge, Restrito, Section, StatusBadge, Sinal, StackBar } from './ui.jsx';

export default function MeuNucleo() {
  const { saude, s, indicadores, isDir, perfil, sel, setSel, A, patch, nucleoNome, canSee, setTab } = useApp();
  const nid = isDir ? sel.nucleoId : perfil.nucleoId;
  const n = s.nucleos.find((x) => x.id === nid) || s.nucleos[0];

  if (!canSee(n.id)) return <div className="page"><Restrito /></div>;

  const sd = saude(n.id);
  const focos = s.focos.filter((f) => f.nucleoId === n.id);
  const contribs = s.contribs.filter((c) => c.nucleoId === n.id);
  const inds = indicadores.filter((i) => i.nucleoId === n.id);
  const acoesPorContrib = (cid) => s.acoes.filter((a) => a.contribId === cid);
  const iniciativas = s.iniciativas.filter((i) => i.participacoes.some((p) => p.nucleoId === n.id));
  const propostas = s.propostas.filter((p) => p.nucleoId === n.id);

  return (
    <div className="page">
      {isDir ? (
        <div className="nuc-switch">
          <span className="muted small">Diretoria autorizada · escolha o núcleo:</span>
          {s.nucleos.map((x) => <button key={x.id} className={x.id === n.id ? 'on' : ''} onClick={() => setSel({ nucleoId: x.id })}>{x.nome}</button>)}
          <button className="add" onClick={() => A.editarNucleo(null)}>+ Núcleo</button>
        </div>
      ) : (
        <div className="callout">🔒 Você está vendo apenas o espaço do seu núcleo. Os demais núcleos não são exibidos para o seu perfil.</div>
      )}

      <Card className="nuc-head">
        <div className="row-between">
          <div><div className="eixo">Meu Núcleo</div><h2>{n.nome} <Sinal level={sd.level} /></h2></div>
          {isDir && <div className="inline"><Btn variant="mini ghost" onClick={() => A.editarNucleo(n)}>Editar núcleo</Btn><Btn variant="mini ghost" onClick={() => A.removerNucleo(n)}>Remover</Btn></div>}
        </div>
        <p>{n.desc}</p>
        <div className="kv">
          <div><span>Gerente / responsável</span><b>{n.gerente}</b></div>
          <div><span>Gestão atual</span><b>Gestão 2026</b></div>
          <div><span>Objetivos</span><b>{contribs.length}</b></div>
          <div><span>Indicadores</span><b>{inds.length}</b></div>
        </div>
      </Card>

      <Section title="Focos permanentes" sub="Áreas de atenção fixas do núcleo, definidas pela diretoria. Metas são ajustadas a cada ciclo no Planejamento Estratégico.">
        {sd.total > 0 && <Card><div className="row-between"><b>Situação dos indicadores do núcleo</b><span className="muted small">{sd.noRitmo} de {sd.total} no ritmo{sd.semMeta ? ` · ${sd.semMeta} meta(s) a definir` : ''}</span></div><StackBar counts={sd.counts} total={sd.total} /></Card>}
        <div className="grid-cards wide">
          {focos.map((f) => {
            const fi = indicadores.filter((i) => i.focoId === f.id);
            return (
              <Card key={f.id} className="foco">
                <h4>{f.nome}<span className="fixo">foco fixo</span></h4>
                <p className="muted small">{f.desc}</p>
                <div className="mini-inds">
                  {fi.map((i) => { const p = pct(i); return (
                    <div key={i.id}><div className="row-between small"><span>{i.nome}</span><span className={semMeta(i) ? 'pend' : 'muted'} style={semMeta(i) ? { fontSize: 12 } : {}}>{p === null && !semMeta(i) ? i.atual : semMeta(i) ? `${fmtNum(i.atual)} ${i.unidade} · meta a definir` : `${fmtNum(i.atual)}/${fmtNum(i.meta)} ${i.unidade}`}</span></div>{p !== null && <Progress value={p} color={i.status === 'em_risco' ? '#ef4444' : i.status === 'concluido' ? '#34d399' : undefined} />}</div>
                  ); })}
                </div>
                {isDir && <Btn variant="mini ghost" onClick={() => A.novoIndicador({ focoId: f.id, nucleoId: n.id })}>+ Indicador</Btn>}
              </Card>
            );
          })}
          {focos.length === 0 && <Empty>Este núcleo ainda não tem foco permanente. {isDir && <Btn variant="mini" onClick={() => A.novoFoco(n.id)}>+ Definir foco</Btn>}</Empty>}
        </div>
      </Section>

      <Section title="Objetivos do núcleo" sub="Desdobramentos de objetivos institucionais (Top-down) e propostas do próprio núcleo (Bottom-up)">
        <div className="grid-cards wide">
          {contribs.map((c) => {
            const obj = s.objetivos.find((o) => o.id === c.objetivoId);
            const ci = indicadores.filter((i) => i.contribId === c.id);
            const ac = acoesPorContrib(c.id);
            return (
              <Card key={c.id}>
                <div className="row-between"><OrigemBadge origem={c.origem} /><StatusBadge value={c.status} small /></div>
                <h4>{c.nome}</h4>
                <p className="muted small">{c.desc}</p>
                {c.focoId && <div className="muted small">Foco: <b>{s.focos.find((f) => f.id === c.focoId)?.nome}</b></div>}
                <div className="muted small">
                  {obj ? <>Objetivo institucional: <b className="lnk" onClick={() => { setSel({ objetivoId: obj.id, sub: 'objetivos' }); setTab('planejamento'); }}>{obj.nome}</b></> : 'Objetivo próprio do núcleo (sem objetivo institucional vinculado)'}
                </div>
                <div className="muted small">Resp.: {c.responsavel} · Prazo: {fmtDate(c.prazo)} · Ações: {ac.filter((a) => a.status === 'concluida').length}/{ac.length}</div>
                <div className="mini-inds">
                  {ci.map((i) => {
                    const p = pct(i);
                    return <div key={i.id}><div className="row-between small"><span>{i.nome}</span><span className="muted">{p === null ? i.atual : `${i.atual}/${i.meta} ${i.unidade}`}</span></div>{p !== null && <Progress value={p} />}</div>;
                  })}
                  {ci.length === 0 && <span className="muted small">Sem indicadores cadastrados.</span>}
                </div>
                <div className="inline"><Btn variant="mini ghost" onClick={() => A.novoIndicador({ contribId: c.id, nucleoId: n.id })}>+ Indicador</Btn></div>
              </Card>
            );
          })}
          {contribs.length === 0 && <Empty>Este núcleo ainda não tem objetivos.</Empty>}
        </div>
      </Section>

      <Section title="Indicadores e metas" sub="Atualize os resultados aqui — o Planejamento e a Constelação refletem na hora.">
        <div className="grid-cards">
          {inds.map((i) => <Indicador key={i.id} ind={i} canUpdate canEditMeta={isDir} />)}
          {inds.length === 0 && <Empty>Sem indicadores.</Empty>}
        </div>
        <p className="muted small">Indicadores de iniciativas conjuntas sob responsabilidade deste núcleo também aparecem aqui.</p>
      </Section>

      <Section title="Plano de ação" sub="Ações necessárias para alcançar cada objetivo">
        {contribs.map((c) => {
          const ac = acoesPorContrib(c.id);
          return (
            <Card key={c.id} className="plan">
              <div className="row-between"><b>{c.nome}</b><Btn variant="mini" onClick={() => A.novaAcao(c.id)}>+ Ação</Btn></div>
              {ac.length === 0 ? <p className="muted small">Nenhuma ação cadastrada.</p> : (
                <div className="table">
                  <div className="tr th"><span>Ação</span><span>Responsável</span><span>Prazo</span><span>Entregável</span><span>Status</span></div>
                  {ac.map((a) => (
                    <div className="tr" key={a.id}>
                      <span><b>{a.nome}</b>{a.desc && <em className="muted small"> {a.desc}</em>}{a.obs && <em className="obs">Obs.: {a.obs}</em>}</span>
                      <span>{a.responsavel}</span><span>{fmtDate(a.prazo)}</span><span>{a.entregavel || '—'}</span>
                      <span><select className={'st-sel ' + a.status} value={a.status} onChange={(e) => patch('acoes', a.id, { status: e.target.value })}>
                        {Object.entries(STATUS_ACAO).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                      </select></span>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          );
        })}
      </Section>

      <Section title="Iniciativas conjuntas" sub="Iniciativas em que o núcleo participa">
        {iniciativas.map((it) => {
          const p = it.participacoes.find((x) => x.nucleoId === n.id);
          const obj = s.objetivos.find((o) => o.id === it.objetivoId);
          return (
            <Card key={it.id}>
              <div className="row-between"><h4>{it.nome}</h4><StatusBadge value={p.status} small /></div>
              <div className="muted small">Objetivo institucional: {obj?.nome}</div>
              <div className="muted small">Outros núcleos participantes: {it.participacoes.filter((x) => x.nucleoId !== n.id).map((x) => nucleoNome(x.nucleoId)).join(', ') || '—'}</div>
              <p><span className="lbl">Contribuição específica</span><br />{p.contribuicao}</p>
              <ul className="entregas">
                {p.entregas.map((e, k) => <li key={k}><span>{e.nome}</span><select value={e.status} onChange={(ev) => A.setEntregaStatus(it.id, n.id, k, ev.target.value)}>{Object.entries(STATUS_ACAO).map(([kk, v]) => <option key={kk} value={kk}>{v.label}</option>)}</select></li>)}
              </ul>
              <div className="muted small">Resp.: {p.responsavel} · Prazo: {fmtDate(p.prazo)} · <b className="lnk" onClick={() => { setSel({ sub: 'iniciativas', iniciativaId: it.id }); setTab('planejamento'); }}>Abrir iniciativa →</b></div>
            </Card>
          );
        })}
        {iniciativas.length === 0 && <Empty>O núcleo ainda não participa de iniciativas conjuntas.</Empty>}
      </Section>

      <Section title="Propostas do núcleo (Bottom-up)" action={<Btn variant="mini" onClick={() => A.novaProposta(n.id)}>+ Nova proposta</Btn>}>
        {propostas.map((p) => <Card key={p.id}><div className="row-between"><b>{p.nome}</b><PropostaBadge value={p.status} /></div><p className="muted small">{p.problema}</p></Card>)}
        {propostas.length === 0 && <Empty>Nenhuma proposta enviada.</Empty>}
      </Section>
    </div>
  );
}
