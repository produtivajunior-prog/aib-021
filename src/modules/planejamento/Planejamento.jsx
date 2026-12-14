import { useState } from 'react';
import { useApp, STATUS, STATUS_PROPOSTA, STATUS_ACAO, fmtDate, pct, semMeta } from './store.jsx';
import { Btn, Card, Filter, Indicador, OrigemBadge, Progress, PropostaBadge, Restrito, Section, StatusBadge, Empty } from './ui.jsx';

const statusOpts = (m) => Object.entries(m).map(([value, v]) => ({ value, label: v.label }));

// resumo sem somar unidades diferentes: apenas contagem de metas e ações
function Resumo({ inds, acoes }) {
  const quant = inds.filter((i) => i.tipo !== 'qualitativo');
  const atingidos = inds.filter((i) => i.status === 'concluido' || (i.tipo !== 'qualitativo' && pct(i) === 100)).length;
  const concl = acoes.filter((a) => a.status === 'concluida').length;
  return (
    <div className="resumo">
      <div><b>{atingidos}</b><span>de {inds.length} indicadores com meta atingida</span></div>
      <div><b>{concl}</b><span>de {acoes.length} ações concluídas</span></div>
      <div><b>{inds.filter((i) => i.status === 'em_risco').length}</b><span>indicadores em risco</span></div>
      <p className="muted small">Cada indicador é exibido na sua própria unidade; não calculamos médias entre unidades diferentes.{quant.length === 0 && ''}</p>
    </div>
  );
}

// ================= Lista de objetivos =================
function ObjetivosLista() {
  const { s, isDir, A, setSel, canSee, perfil, nucleoNome } = useApp();
  const [fn, setFn] = useState(''), [fs, setFs] = useState('');
  const lista = s.objetivos.filter((o) => (!fn || o.nucleos.includes(fn)) && (!fs || o.status === fs));
  return (
    <>
      <div className="toolbar">
        <Filter label="Núcleo" value={fn} onChange={setFn} options={s.nucleos.map((n) => ({ value: n.id, label: n.nome }))} />
        <Filter label="Status" value={fs} onChange={setFs} options={statusOpts(STATUS)} />
        <div className="grow" />
        {isDir ? <Btn variant="primary" onClick={A.novoObjetivo}>+ Novo objetivo estratégico</Btn> : <span className="muted small">Somente a diretoria cadastra objetivos institucionais.</span>}
      </div>
      <div className="grid-cards">
        {lista.map((o) => {
          const nContrib = s.contribs.filter((c) => c.objetivoId === o.id && canSee(c.nucleoId)).length;
          return (
            <Card key={o.id} className="click obj-card" onClick={() => setSel({ objetivoId: o.id })}>
              <div className="eixo">{o.eixo}</div>
              <h4>{o.nome}</h4>
              <p className="muted small clamp">{o.desc}</p>
              <div className="row-between"><StatusBadge value={o.status} /><span className="muted small">Prazo {fmtDate(o.prazo)}</span></div>
              <div className="nuc-pills">{o.nucleos.map((n) => <span key={n} className={'pill' + (!isDir && n === perfil.nucleoId ? ' me' : '')}>{nucleoNome(n)}</span>)}</div>
              <div className="muted small">Resp.: {o.responsavel} · {isDir ? `${s.contribs.filter((c) => c.objetivoId === o.id).length} contribuição(ões) de núcleos` : `${nContrib} contribuição(ões) do seu núcleo`}</div>
            </Card>
          );
        })}
        {lista.length === 0 && <Empty>Nenhum objetivo com esses filtros.</Empty>}
      </div>
    </>
  );
}

// ================= Detalhe do objetivo =================
function ObjetivoDetalhe({ id }) {
  const { s, indicadores, isDir, A, canSee, setSel, nucleoNome } = useApp();
  const o = s.objetivos.find((x) => x.id === id);
  if (!o) return null;
  const contribs = s.contribs.filter((c) => c.objetivoId === id);
  const visiveis = contribs.filter((c) => canSee(c.nucleoId));
  const indsContribs = indicadores.filter((i) => visiveis.some((c) => c.id === i.contribId));
  const indsInst = indicadores.filter((i) => i.objetivoId === id);
  const inis = s.iniciativas.filter((i) => i.objetivoId === id);
  const iniInds = indicadores.filter((i) => inis.some((x) => x.id === i.iniciativaId) && canSee(i.nucleoId));
  const acoes = s.acoes.filter((a) => visiveis.some((c) => c.id === a.contribId));

  return (
    <div>
      <button className="back" onClick={() => setSel({ objetivoId: null })}>← Voltar aos objetivos</button>
      <Card className="detail-head">
        <div className="eixo">{o.eixo}</div>
        <div className="row-between"><h2>{o.nome}</h2>{isDir && <Btn variant="mini ghost" onClick={() => A.editarObjetivo(o)}>Editar objetivo</Btn>}</div>
        <p>{o.desc}</p>
        <div className="kv">
          <div><span>Status</span><StatusBadge value={o.status} /></div>
          <div><span>Responsável pelo acompanhamento geral</span><b>{o.responsavel}</b></div>
          <div><span>Prazo</span><b>{fmtDate(o.prazo)}</b></div>
          <div><span>Núcleos envolvidos</span><b>{o.nucleos.map(nucleoNome).join(' · ') || '—'}</b></div>
        </div>
      </Card>

      <div className="two-col">
        <Card><h4>Justificativa</h4><p className="muted">{o.justificativa || '—'}</p></Card>
        <Card><h4>Resultados esperados</h4><ul className="list">{(o.resultados || []).map((r, k) => <li key={k}>{r}</li>)}{!(o.resultados || []).length && <li className="muted">—</li>}</ul></Card>
      </div>

      <Section title="Progresso" sub={isDir ? 'Consolidação das contribuições dos núcleos vinculados' : 'Consolidação apenas das contribuições do seu núcleo'}>
        <Resumo inds={[...indsContribs, ...iniInds.filter((i) => !indsContribs.includes(i))]} acoes={acoes} />
      </Section>

      {indsInst.length > 0 && (
        <Section title="Indicadores institucionais" sub="Lidos diretamente do cadastro dos núcleos, sem duplicar informação.">
          <div className="grid-cards">{indsInst.map((i) => <Indicador key={i.id} ind={i} canEditMeta={isDir} />)}</div>
        </Section>
      )}
      {isDir && <div className="toolbar"><Btn variant="mini ghost" onClick={() => A.novoIndicador({ objetivoId: id })}>+ Indicador institucional</Btn></div>}

      <Section title="Desdobramento por núcleo" sub="Objetivos específicos, indicadores e metas de cada contribuição"
        action={isDir && <Btn variant="primary" onClick={() => A.vincularNucleo(id)}>+ Vincular núcleo</Btn>}>
        {o.nucleos.map((nid) => {
          const cs = contribs.filter((c) => c.nucleoId === nid);
          return (
            <Card key={nid} className="nuc-block">
              <div className="row-between"><h4>{nucleoNome(nid)}</h4>{!canSee(nid) && <span className="muted small">🔒 detalhes restritos</span>}</div>
              {!canSee(nid) ? <Restrito>Objetivos específicos, metas e indicadores deste núcleo só aparecem para o próprio núcleo e para a diretoria autorizada.</Restrito> : (
                <>
                  {cs.length === 0 && <div className="empty">Contribuição ainda não definida. {isDir && <Btn variant="mini" onClick={() => A.vincularNucleo(id, nid)}>Definir contribuição</Btn>}</div>}
                  {cs.map((c) => {
                    const inds = indicadores.filter((i) => i.contribId === c.id);
                    const ac = s.acoes.filter((a) => a.contribId === c.id);
                    return (
                      <div key={c.id} className="contrib">
                        <div className="row-between"><b>{c.nome}</b><div className="inline"><OrigemBadge origem={c.origem} /><StatusBadge value={c.status} small /></div></div>
                        <p className="muted small">{c.desc}</p>
                        <div className="muted small">Resp.: {c.responsavel} · Prazo: {fmtDate(c.prazo)} · {ac.filter((a) => a.status === 'concluida').length}/{ac.length} ações concluídas</div>
                        <div className="grid-cards tight">{inds.map((i) => <Indicador key={i.id} ind={i} canEditMeta={isDir} />)}</div>
                        {isDir && <Btn variant="mini ghost" onClick={() => A.novoIndicador({ contribId: c.id, nucleoId: nid })}>+ Indicador</Btn>}
                      </div>
                    );
                  })}
                </>
              )}
            </Card>
          );
        })}
        {o.nucleos.length === 0 && <Empty>Nenhum núcleo vinculado ainda.</Empty>}
      </Section>

      <Section title="Iniciativas vinculadas" action={isDir && <Btn variant="mini" onClick={() => A.novaIniciativa(id)}>+ Abrir iniciativa conjunta</Btn>}>
        {inis.map((it) => (
          <Card key={it.id} className="click" onClick={() => setSel({ sub: 'iniciativas', iniciativaId: it.id })}>
            <div className="row-between"><b>{it.nome}</b><StatusBadge value={it.status} small /></div>
            <div className="muted small">Núcleos: {it.participacoes.map((p) => nucleoNome(p.nucleoId)).join(', ')} · Prazo {fmtDate(it.prazo)}</div>
          </Card>
        ))}
        {inis.length === 0 && <Empty>Sem iniciativas vinculadas.</Empty>}
      </Section>
    </div>
  );
}

// ================= Iniciativas =================
function IniciativasView() {
  const { s, indicadores, isDir, A, canSee, sel, setSel, nucleoNome, perfil } = useApp();
  const [fn, setFn] = useState(''), [fs, setFs] = useState('');
  const it = s.iniciativas.find((x) => x.id === sel.iniciativaId);

  if (it) {
    const obj = s.objetivos.find((o) => o.id === it.objetivoId);
    const inds = indicadores.filter((i) => i.iniciativaId === it.id);
    const visiveis = inds.filter((i) => canSee(i.nucleoId));
    return (
      <div>
        <button className="back" onClick={() => setSel({ iniciativaId: null })}>← Voltar às iniciativas</button>
        <Card className="detail-head">
          <div className="eixo">Iniciativa conjunta</div>
          <h2>{it.nome}</h2>
          <p>{it.desc}</p>
          <div className="kv">
            <div><span>Objetivo institucional</span><b className="lnk" onClick={() => { setSel({ sub: 'objetivos', objetivoId: obj?.id }); }}>{obj?.nome}</b></div>
            <div><span>Status</span><StatusBadge value={it.status} /></div>
            <div><span>Responsável</span><b>{it.responsavel}</b></div>
            <div><span>Prazo</span><b>{fmtDate(it.prazo)}</b></div>
          </div>
        </Card>

        <Section title="Indicadores da iniciativa" sub="Cada indicador tem um núcleo responsável; nada é somado entre unidades diferentes."
          action={isDir && <Btn variant="mini" onClick={() => A.novoIndicador({ iniciativaId: it.id })}>+ Indicador</Btn>}>
          <div className="grid-cards">{visiveis.map((i) => <Indicador key={i.id} ind={i} canEditMeta={isDir} />)}</div>
          {inds.length > visiveis.length && <Restrito>{inds.length - visiveis.length} indicador(es) sob responsabilidade de outros núcleos (restrito).</Restrito>}
        </Section>

        <Section title="Contribuição de cada núcleo" action={isDir && <Btn variant="mini" onClick={() => A.contribuicaoIniciativa(it)}>+ Adicionar núcleo</Btn>}>
          {it.participacoes.map((p) => (
            <Card key={p.nucleoId} className="nuc-block">
              <div className="row-between"><h4>{nucleoNome(p.nucleoId)}</h4>{canSee(p.nucleoId) && <div className="inline"><StatusBadge value={p.status} small /><Btn variant="mini ghost" onClick={() => A.contribuicaoIniciativa(it, p.nucleoId)}>Editar</Btn></div>}</div>
              {!canSee(p.nucleoId) ? <Restrito /> : (
                <>
                  <p>{p.contribuicao}</p>
                  <div className="muted small">Resp.: {p.responsavel} · Prazo: {fmtDate(p.prazo)}</div>
                  <ul className="entregas">
                    {p.entregas.map((e, k) => (
                      <li key={k}><span>{e.nome}</span>
                        <select value={e.status} onChange={(ev) => A.setEntregaStatus(it.id, p.nucleoId, k, ev.target.value)}>
                          {statusOpts(STATUS_ACAO).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                        </select>
                      </li>
                    ))}
                    {p.entregas.length === 0 && <li className="muted">Sem entregas cadastradas.</li>}
                  </ul>
                </>
              )}
            </Card>
          ))}
        </Section>
      </div>
    );
  }

  const lista = s.iniciativas.filter((i) => (!fn || i.participacoes.some((p) => p.nucleoId === fn)) && (!fs || i.status === fs));
  return (
    <>
      <div className="toolbar">
        <Filter label="Núcleo" value={fn} onChange={setFn} options={s.nucleos.map((n) => ({ value: n.id, label: n.nome }))} />
        <Filter label="Status" value={fs} onChange={setFs} options={statusOpts(STATUS)} />
        <div className="grow" />
        {isDir ? <Btn variant="primary" onClick={() => A.novaIniciativa()}>+ Abrir iniciativa conjunta</Btn> : <span className="muted small">A diretoria abre iniciativas conjuntas; você pode propor pela aba Propostas.</span>}
      </div>
      <div className="grid-cards">
        {lista.map((i) => (
          <Card key={i.id} className="click" onClick={() => setSel({ iniciativaId: i.id })}>
            <div className="eixo">Iniciativa conjunta</div>
            <h4>{i.nome}</h4>
            <p className="muted small clamp">{i.desc}</p>
            <div className="row-between"><StatusBadge value={i.status} /><span className="muted small">Prazo {fmtDate(i.prazo)}</span></div>
            <div className="nuc-pills">{i.participacoes.map((p) => <span key={p.nucleoId} className={'pill' + (!isDir && p.nucleoId === perfil.nucleoId ? ' me' : '')}>{nucleoNome(p.nucleoId)}</span>)}</div>
            <div className="muted small">Objetivo: {s.objetivos.find((o) => o.id === i.objetivoId)?.nome}</div>
          </Card>
        ))}
        {lista.length === 0 && <Empty>Nenhuma iniciativa.</Empty>}
      </div>
    </>
  );
}

// ================= Propostas Bottom-up =================
function PropostasView() {
  const { s, isDir, perfil, A, patch, nucleoNome, setSel } = useApp();
  const [fn, setFn] = useState(''), [fs, setFs] = useState('');
  const base = isDir ? s.propostas : s.propostas.filter((p) => p.nucleoId === perfil.nucleoId);
  const lista = base.filter((p) => (!fn || p.nucleoId === fn) && (!fs || p.status === fs));
  return (
    <>
      <div className="callout">↑ <b>Bottom-up:</b> os núcleos propõem melhorias e iniciativas a partir do que enxergam no dia a dia. {isDir ? 'A diretoria analisa e pode vincular a um objetivo existente ou transformar em iniciativa.' : 'Você vê e envia propostas do seu núcleo; a diretoria analisa.'}</div>
      <div className="toolbar">
        {isDir && <Filter label="Núcleo" value={fn} onChange={setFn} options={s.nucleos.map((n) => ({ value: n.id, label: n.nome }))} />}
        <Filter label="Status" value={fs} onChange={setFs} options={statusOpts(STATUS_PROPOSTA)} />
        <div className="grow" />
        <Btn variant="primary" onClick={() => A.novaProposta(perfil.nucleoId)}>+ Nova proposta</Btn>
      </div>
      <div className="stack">
        {lista.map((p) => (
          <Card key={p.id} className="prop">
            <div className="row-between"><div><span className="eixo">Origem: {nucleoNome(p.nucleoId)}</span><h4>{p.nome}</h4></div><PropostaBadge value={p.status} /></div>
            <p>{p.desc}</p>
            <div className="two-col tight">
              <div><span className="lbl">Problema / oportunidade</span><p className="muted small">{p.problema}</p></div>
              <div><span className="lbl">Justificativa</span><p className="muted small">{p.justificativa || '—'}</p></div>
              <div><span className="lbl">Resultado esperado</span><p className="muted small">{p.resultado || '—'}</p></div>
              <div><span className="lbl">Indicadores sugeridos</span><p className="muted small">{p.indicadores || '—'}</p></div>
            </div>
            <div className="muted small">Resp.: {p.responsavel} · Prazo estimado: {fmtDate(p.prazo)}</div>
            <div className="prop-actions">
              {isDir && (
                <label className="inline-sel">Status:
                  <select value={p.status} disabled={p.status === 'incorporada'} onChange={(e) => patch('propostas', p.id, { status: e.target.value })}>
                    {statusOpts(STATUS_PROPOSTA).filter((o) => o.value !== 'incorporada' || p.status === 'incorporada').map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </label>
              )}
              {isDir && p.status === 'aprovada' && (<><Btn variant="mini" onClick={() => A.vincularProposta(p)}>Vincular a objetivo existente</Btn><Btn variant="mini" onClick={() => A.proposta2iniciativa(p)}>Transformar em iniciativa</Btn></>)}
              {p.status === 'incorporada' && p.origemContribId && <span className="muted small">✔ Incorporada ao planejamento — aparece como objetivo Bottom-up em {nucleoNome(p.nucleoId)}.</span>}
              {!isDir && p.status === 'aprovada' && <span className="muted small">Aprovada — aguardando a diretoria vincular ao planejamento.</span>}
            </div>
          </Card>
        ))}
        {lista.length === 0 && <Empty>Nenhuma proposta.</Empty>}
      </div>
    </>
  );
}


// ================= Focos permanentes dos núcleos =================
function FocosView() {
  const { s, indicadores, isDir, A, canSee } = useApp();
  const [fn, setFn] = useState('');
  const nucs = s.nucleos.filter((n) => !fn || n.id === fn);
  const pend = indicadores.filter((i) => i.focoId && semMeta(i) && canSee(i.nucleoId));
  return (
    <>
      <Card className="howto">
        <h3>Como funciona: do foco fixo até o acompanhamento da meta</h3>
        <p className="muted small">Os <b>focos</b> são permanentes: acompanham o núcleo em toda gestão. O que muda a cada ciclo é a <b>meta</b>, e ela é definida aqui, no planejamento.</p>
        <div className="steps">
          <div className="step"><div className="n">1</div><b>Foco permanente</b><p>Área de atenção fixa do núcleo. Já vem cadastrada. Ex.: CS → Atenção ao cliente.</p></div>
          <div className="step"><div className="n">2</div><b>Indicador</b><p>O que será medido para saber se o foco vai bem. Ex.: Projetos pausados.</p></div>
          <div className="step hl"><div className="n">3</div><b>Meta do ciclo (a definir)</b><p>Valor que a gestão quer alcançar. Enquanto vazia, aparece “meta a definir”. Ex.: baixar de 6 para 1.</p></div>
          <div className="step"><div className="n">4</div><b>Acompanhamento e sinal</b><p>O núcleo atualiza o resultado. A barra e o sinal (verde, amarelo, vermelho) aparecem junto do indicador.</p></div>
        </div>
        <div className="example">Exemplo: <b>CS</b> › foco <b>Atenção ao cliente</b> › indicador <b>Projetos pausados</b> › meta <b>1</b> (partindo de 6) › resultado atual <b>4</b> › <span style={{ color: '#fca5a5' }}>sinal: em risco</span></div>
      </Card>

      {pend.length > 0 && (
        <div className="callout warn">
          ○ <b>{pend.length} meta(s) aguardando definição no planejamento.</b> {isDir ? 'Clique para definir:' : 'A diretoria define as metas do ciclo:'}
          <div className="pend-list">{pend.map((i) => <button key={i.id} className="chip" onClick={() => isDir && A.editarMeta(i)}>{i.nome}</button>)}</div>
        </div>
      )}

      <div className="toolbar">
        {isDir && <Filter label="Núcleo" value={fn} onChange={setFn} options={s.nucleos.map((n) => ({ value: n.id, label: n.nome }))} />}
        <div className="grow" />
        {isDir && <Btn variant="primary" onClick={() => A.novoFoco(fn)}>+ Novo foco permanente</Btn>}
      </div>

      {nucs.map((n) => {
        const fs = s.focos.filter((f) => f.nucleoId === n.id);
        if (!canSee(n.id)) return <Card key={n.id}><div className="row-between"><h4>{n.nome}</h4><span className="muted small">🔒 restrito</span></div></Card>;
        return (
          <Section key={n.id} title={n.nome} sub={fs.length ? `${fs.length} foco(s) permanente(s)` : 'Foco permanente ainda não definido'}>
            {fs.length === 0 && <Empty>Sem foco permanente. {isDir && <Btn variant="mini" onClick={() => A.novoFoco(n.id)}>+ Definir foco</Btn>}</Empty>}
            {fs.map((f) => {
              const inds = indicadores.filter((i) => i.focoId === f.id);
              return (
                <Card key={f.id} className="foco">
                  <div className="row-between">
                    <div><h4>{f.nome}<span className="fixo">foco fixo</span></h4><p className="muted small">{f.desc}</p></div>
                    {isDir && <div className="inline"><Btn variant="mini ghost" onClick={() => A.editarFoco(f)}>Editar foco</Btn><Btn variant="mini" onClick={() => A.novoIndicador({ focoId: f.id, nucleoId: n.id })}>+ Indicador</Btn></div>}
                  </div>
                  <div className="grid-cards tight">{inds.map((i) => <Indicador key={i.id} ind={i} canUpdate canEditMeta={isDir} />)}</div>
                  {inds.length === 0 && <Empty>Nenhum indicador ainda. {isDir && 'Cadastre o que será medido; a meta pode ficar para depois.'}</Empty>}
                </Card>
              );
            })}
          </Section>
        );
      })}
    </>
  );
}

// Quadro simples do que ainda precisa ser decidido (lê os mesmos dados do planejamento, sem duplicar nada)
function FaltaDecidir() {
  const { s, indicadores, A, setSel, nucleoNome } = useApp();
  const metas = indicadores.filter((i) => semMeta(i));
  const props = s.propostas.filter((p) => p.status === 'enviada' || p.status === 'em_analise');
  const semContrib = s.objetivos.flatMap((o) => o.nucleos.filter((n) => !s.contribs.some((c) => c.objetivoId === o.id && c.nucleoId === n)).map((n) => ({ o, n })));
  if (!metas.length && !props.length && !semContrib.length) return null;
  return (
    <Card className="falta">
      <h4>O que falta ser decidido</h4>
      <div className="grid-cards tight">
        <div><b>{metas.length}</b> meta(s) a definir
          <div className="pend-list">{metas.slice(0, 8).map((i) => <button key={i.id} className="chip" onClick={() => A.editarMeta(i)}>{nucleoNome(i.nucleoId)} · {i.nome}</button>)}{metas.length > 8 && <span className="muted small">e mais {metas.length - 8}…</span>}</div></div>
        <div><b>{props.length}</b> proposta(s) aguardando análise
          <div className="pend-list">{props.map((p) => <button key={p.id} className="chip" onClick={() => setSel({ sub: 'propostas' })}>{p.nome}</button>)}</div></div>
        <div><b>{semContrib.length}</b> núcleo(s) sem contribuição definida
          <div className="pend-list">{semContrib.slice(0, 6).map(({ o, n }) => <button key={o.id + n} className="chip" onClick={() => setSel({ sub: 'objetivos', objetivoId: o.id })}>{nucleoNome(n)} · {o.nome}</button>)}</div></div>
      </div>
    </Card>
  );
}

export default function Planejamento() {
  const { sel, setSel, isDir } = useApp();
  const subs = [['objetivos', 'Objetivos institucionais'], ['focos', 'Focos dos núcleos'], ['iniciativas', 'Iniciativas conjuntas'], ['propostas', 'Propostas Bottom-up']];
  return (
    <div className="page">
      <FaltaDecidir />
      <div className="subtabs">
        {subs.map(([k, l]) => <button key={k} className={sel.sub === k ? 'on' : ''} onClick={() => setSel({ sub: k, objetivoId: null, iniciativaId: null })}>{l}</button>)}
      </div>
      {sel.sub === 'objetivos' && (sel.objetivoId ? <ObjetivoDetalhe id={sel.objetivoId} /> : <ObjetivosLista />)}
      {sel.sub === 'focos' && <FocosView />}
      {sel.sub === 'iniciativas' && <IniciativasView />}
      {sel.sub === 'propostas' && <PropostasView />}
    </div>
  );
}
