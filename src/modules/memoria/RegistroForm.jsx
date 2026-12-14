import { useState } from 'react';
import { CAMPOS, CATS, NUCLEOS, PROJETOS, STATUS, TIPOS, tiposDaCat } from './constants.js';
import { hojeISO, monthKey } from './logic.js';
import { useMi } from './store.jsx';
import { Btn, Modal } from './ui.jsx';

// Formulário único (criar e atualizar). Os campos mudam conforme o tipo de acontecimento.
export default function RegistroForm({ registro, tipoInicial, cat }) {
  const { s, perfil, isVP, autorAtual, setModal, criarRegistro, atualizarRegistro, toastMsg, abrirRegistro, projetosVisiveis } = useMi();
  const edit = !!registro;
  const opcoes = cat ? tiposDaCat(cat) : null;
  const [tipo, setTipo] = useState(registro?.tipo || tipoInicial || (opcoes?.length === 1 ? opcoes[0].id : ''));
  const porTipo = (tid) => { const d = TIPOS[tid]; return { campos: { ...(d.defaults || {}), ...(d.campos.includes('mesRef') ? { mesRef: monthKey(hojeISO()) } : {}) }, status: d.statusIni, nucleoId: !isVP && d.nucleo ? perfil.nucleoId : '', projetoId: !isVP && d.projeto === 'req' && projetosVisiveis[0] ? projetosVisiveis[0].id : '' }; };
  const [v, setV] = useState(() => registro ? { ...registro, campos: { ...registro.campos } } : {
    titulo: '', data: hojeISO(), responsavel: isVP ? '' : autorAtual, descricao: '', anexos: [], acompanhar: false, nucleoId: '', projetoId: '', campos: {}, status: '', ...(tipo ? porTipo(tipo) : {}),
  });
  const [nota, setNota] = useState(''); const [err, setErr] = useState(''); const [dup, setDup] = useState(null);
  const t = tipo ? TIPOS[tipo] : null;
  const set = (k, val) => setV((o) => ({ ...o, [k]: val }));
  const setC = (k, val) => setV((o) => {
    const campos = { ...o.campos, [k]: val }; let status = o.status;
    if (tipo === 'reconhecimento') { // mantém a situação coerente com as respostas
      if (k === 'temBonificacao') status = val === 'Não' ? 'sem_bonificacao' : status === 'sem_bonificacao' || !status ? 'aguardando_solicitacao' : status;
      if (k === 'solicitou' && val === 'Sim' && status === 'aguardando_solicitacao') status = 'solicitada';
    }
    if (tipo === 'engajamento') {
      if (k === 'valorDisponibilizado' && val !== '' && ['solicitada', 'aprovada'].includes(status)) status = 'disponibilizada';
      else if (k === 'valorAprovado' && val !== '' && status === 'solicitada') status = 'aprovada';
    }
    return { ...o, campos, status };
  });
  const escolherTipo = (tid) => { setTipo(tid); if (tid) setV((o) => ({ ...o, ...porTipo(tid) })); };

  const consultores = [...new Set(s.registros.map((r) => r.campos.consultor).filter(Boolean))];
  const visivel = (k) => !CAMPOS[k].se || CAMPOS[k].se(v.campos);
  const campos = t ? t.campos.filter(visivel) : [];

  function salvar(ignorarDup = false) {
    setErr('');
    if (!t) return setErr('Escolha o tipo de acontecimento.');
    if (t.tituloObrig && !v.titulo.trim()) return setErr('Informe o título.');
    if (t.dataLabel && !v.data) return setErr(`Informe: ${t.dataLabel.toLowerCase()}.`);
    if (!v.responsavel.trim()) return setErr('Informe o responsável pelo acompanhamento.');
    if (t.nucleo === 'req' && !v.nucleoId) return setErr('Selecione o núcleo.');
    if (t.projeto === 'req' && !v.projetoId) return setErr('Selecione o projeto.');
    const falta = t.req.filter((k) => visivel(k) && (v.campos[k] === undefined || v.campos[k] === '')).map((k) => CAMPOS[k].label);
    if (falta.length) return setErr(`Preencha: ${falta.join(', ')}.`);
    const campos = Object.fromEntries(Object.entries(v.campos).filter(([k, x]) => x !== '' && x !== undefined && TIPOS[tipo].campos.includes(k) && visivel(k)));
    const dados = { ...v, tipo, campos };
    if (edit) {
      const r = atualizarRegistro(registro.id, dados, nota);
      if (r.vazio) return setErr('Nada foi alterado. Mude algum campo ou escreva uma observação.');
      toastMsg('Atualização registrada no histórico'); setModal(null); return;
    }
    const r = criarRegistro(dados, { ignorarDuplicidade: ignorarDup });
    if (r.duplicado) return setDup(r.duplicado);
    toastMsg('Registro criado'); setModal(null); abrirRegistro(r.id);
  }

  const nucleosOpts = isVP ? NUCLEOS : NUCLEOS.filter((n) => n.id === perfil.nucleoId);
  const projOpts = isVP ? PROJETOS : projetosVisiveis;
  const titulo = edit ? `Atualizar · ${registro.titulo}` : t ? `Novo registro · ${t.nome}` : '+ Novo registro';
  return (
    <Modal title={titulo} onClose={() => setModal(null)} wide>
      {edit && <p className="muted small">Esta atualização cria uma nova linha no histórico: o que existia antes fica guardado, com data e responsável.</p>}
      <div className="grid2">
        {!edit && (!opcoes || opcoes.length > 1) && (
          <label className="fld full"><span>O que aconteceu? *</span>
            <select value={tipo} onChange={(e) => escolherTipo(e.target.value)}>
              <option value="">Selecione o tipo…</option>
              {(cat ? CATS.filter((c) => c.id === cat) : CATS).map((c) => <optgroup key={c.id} label={c.nome}>{tiposDaCat(c.id).map((x) => <option key={x.id} value={x.id}>{x.nome}</option>)}</optgroup>)}
            </select></label>
        )}
        {t && (
          <>
            <label className="fld full"><span>Título {t.tituloObrig ? '*' : '(opcional: se vazio, é gerado automaticamente)'}</span><input value={v.titulo} onChange={(e) => set('titulo', e.target.value)} placeholder={t.tituloObrig ? 'Ex.: Definir responsável pelo Caju' : 'Ex.: deixe vazio para gerar sozinho'} /></label>
            {t.projeto && <label className="fld"><span>Projeto {t.projeto === 'req' ? '*' : '(opcional)'}</span><select value={v.projetoId || ''} onChange={(e) => set('projetoId', e.target.value)}><option value="">{t.projeto === 'req' ? 'Selecione…' : 'Nenhum'}</option>{projOpts.map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}</select></label>}
            {t.nucleo && <label className="fld"><span>Núcleo {t.nucleo === 'req' ? '*' : '(opcional)'}</span><select value={v.nucleoId || ''} disabled={!isVP && t.nucleo === 'req'} onChange={(e) => set('nucleoId', e.target.value)}><option value="">{t.nucleo === 'req' ? 'Selecione…' : 'Nenhum / institucional'}</option>{nucleosOpts.map((n) => <option key={n.id} value={n.id}>{n.nome}</option>)}</select></label>}
            {t.dataLabel && <label className="fld"><span>{t.dataLabel} *</span><input type="date" value={v.data || ''} onChange={(e) => set('data', e.target.value)} /></label>}
            <label className="fld"><span>Responsável pelo acompanhamento *</span><input value={v.responsavel} onChange={(e) => set('responsavel', e.target.value)} placeholder="Nome de quem cuida disso" /></label>
            {campos.map((k) => {
              const c = CAMPOS[k]; const req = t.req.includes(k); const lista = c.lista ? s.listas[c.lista] : c.options;
              return (
                <label key={k} className={'fld' + (c.full || c.type === 'textarea' ? ' full' : '')}>
                  <span>{c.label}{req ? ' *' : ''}</span>
                  {c.type === 'select' ? <select value={v.campos[k] || ''} onChange={(e) => setC(k, e.target.value)}><option value="">Selecione…</option>{lista.map((o) => <option key={o}>{o}</option>)}</select>
                    : c.type === 'money' ? <input type="number" step="0.01" min="0" value={v.campos[k] ?? ''} onChange={(e) => setC(k, e.target.value)} placeholder="R$ 0,00" />
                      : c.type === 'number' ? <input type="number" min="1" value={v.campos[k] ?? ''} onChange={(e) => setC(k, e.target.value)} />
                        : c.type === 'textarea' ? <textarea rows={2} value={v.campos[k] ?? ''} onChange={(e) => setC(k, e.target.value)} />
                          : c.type === 'month' ? <input type="month" value={v.campos[k] ?? monthKey(hojeISO())} onChange={(e) => setC(k, e.target.value)} />
                            : <input type={c.type} list={c.sugestoes ? 'mi-consultores' : undefined} value={v.campos[k] ?? ''} onChange={(e) => setC(k, e.target.value)} />}
                </label>
              );
            })}
            <datalist id="mi-consultores">{consultores.map((c) => <option key={c} value={c} />)}</datalist>
            {t.descricao && <label className="fld full"><span>{t.descricao}</span><textarea rows={3} value={v.descricao} onChange={(e) => set('descricao', e.target.value)} /></label>}
            <label className="fld"><span>Situação</span><select value={v.status || t.statusIni} onChange={(e) => set('status', e.target.value)}>{t.status.map((k) => <option key={k} value={k}>{STATUS[k].label}</option>)}</select></label>
            <label className="fld"><span>Anexos / documentos (simulado)</span>
              <input type="file" multiple onChange={(e) => set('anexos', [...(v.anexos || []), ...[...e.target.files].map((f) => ({ nome: f.name }))])} />
              {(v.anexos || []).length > 0 && <small className="muted">{v.anexos.map((a) => a.nome).join(', ')} · na demonstração só o nome é guardado</small>}</label>
            <label className="fld full check"><input type="checkbox" checked={!!v.acompanhar} onChange={(e) => set('acompanhar', e.target.checked)} /> Marcar para acompanhamento da VP (aparece na Visão geral)</label>
            {edit && <label className="fld full"><span>Observação desta atualização (o que mudou e por quê)</span><textarea rows={2} value={nota} onChange={(e) => setNota(e.target.value)} placeholder="Ex.: RAF adiada a pedido do cliente" /></label>}
          </>
        )}
      </div>
      {dup && <div className="mi-warn">⚠ Parece que já existe um registro igual: <b>{dup.titulo}</b>. Em vez de criar outro, atualize o existente para preservar o histórico.
        <div className="row"><Btn variant="mini" onClick={() => { setModal(null); abrirRegistro(dup.id); }}>Abrir o existente</Btn><Btn variant="mini ghost" onClick={() => { setDup(null); salvar(true); }}>Criar mesmo assim</Btn></div></div>}
      {err && <div className="mi-err">{err}</div>}
      <div className="mi-modal-f"><Btn variant="ghost" onClick={() => setModal(null)}>Cancelar</Btn><Btn variant="primary" onClick={() => salvar(false)}>{edit ? 'Registrar atualização' : 'Salvar registro'}</Btn></div>
    </Modal>
  );
}
