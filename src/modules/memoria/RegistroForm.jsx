import { useState } from 'react';
import { CAMPOS, NUCLEOS, PROJETOS, STATUS, TIPOS, TIPO_PERSONALIZADO } from './constants.js';
import { faltandoDe, hojeISO, brl, LABEL, tipoDef } from './logic.js';
import { useMi } from './store.jsx';
import { Btn, Modal } from './ui.jsx';

// Formulário único para criar e atualizar. Os campos mudam conforme o tipo escolhido.
export default function RegistroForm({ registro, tipoInicial, rapido: rapidoInicial }) {
  const { s, perfil, isVP, autorAtual, setModal, criarRegistro, atualizarRegistro, toastMsg, abrirRegistro, projetosVisiveis, nucleosVisiveis } = useMi();
  const edit = !!registro;
  const catDoTipo = (tid) => s.categorias.find((c) => c.tipos.some((t) => t.id === tid))?.id || 'out';
  const [tipo, setTipo] = useState(registro?.tipo || tipoInicial || '');
  const [rapido, setRapido] = useState(!!rapidoInicial);
  const [v, setV] = useState(() => registro ? { ...registro, campos: { ...registro.campos } } : {
    titulo: '', data: hojeISO(), nucleoId: isVP ? '' : perfil.nucleoId, projetoId: '', responsavel: isVP ? '' : autorAtual, descricao: '', campos: { ...(TIPOS[tipoInicial]?.defaults || {}) }, acompanhar: false, status: '', anexos: [],
  });
  const [nota, setNota] = useState('');
  const [err, setErr] = useState('');
  const [sugestao, setSugestao] = useState(null);
  const def = tipo ? tipoDef(tipo) : null;
  const camposVisiveis = def ? (edit ? [...new Set([...def.ini, ...def.fim])] : rapido ? [] : [...def.ini, ...(def.fim.length && false ? def.fim : [])]) : [];
  const set = (k, val) => setV((o) => ({ ...o, [k]: val }));
  const setC = (k, val) => setV((o) => ({ ...o, campos: { ...o.campos, [k]: val } }));
  const escolherTipo = (tid) => { setTipo(tid); const t = tipoDef(tid); setV((o) => ({ ...o, campos: { ...(TIPOS[tid]?.defaults || {}) }, status: o.status || t.statusIni || 'em_acompanhamento' })); };
  const mostrarNucleo = def && (def.reqCom?.includes('nucleoId') || ['eng', 'dec', 'out'].includes(catDoTipo(tipo)) || tipo === 'previsao_recebimento' || def.cat === 'fin');
  const mostrarProjeto = def && (def.reqCom?.includes('projetoId') || def.cat === 'fin' || def.cat === 'dec');

  const montar = () => ({ ...v, tipo, categoriaId: edit ? registro.categoriaId : catDoTipo(tipo), campos: Object.fromEntries(Object.entries(v.campos).filter(([, x]) => x !== '' && x !== undefined).map(([k, x]) => [k, CAMPOS[k]?.type === 'money' ? Number(x) : x])) });

  function salvar(pendente = false, ignorarDup = false) {
    setErr('');
    if (!tipo) return setErr('Escolha o tipo de acontecimento.');
    if (!v.titulo.trim()) return setErr('Informe o título do acontecimento.');
    if (!v.data) return setErr('Informe a data do acontecimento.');
    const dados = montar();
    if (!pendente && !rapido) {
      const falta = faltandoDe(dados).filter((f) => f !== 'Responsável');
      if (!dados.responsavel) falta.push('Responsável');
      if (falta.length) return setErr(`Faltam: ${falta.join(', ')}. Preencha ou use “Salvar como pendente de informação”.`);
    }
    if (edit) {
      const r = atualizarRegistro(registro.id, dados, nota.trim());
      if (r.vazio) return setErr('Nada mudou. Altere algum campo ou escreva uma observação para registrar a atualização.');
      setModal(null); toastMsg('Atualização registrada. O histórico anterior foi preservado.'); return;
    }
    const r = criarRegistro(dados, { pendente: pendente || rapido, ignorarDuplicidade: ignorarDup });
    if (r.duplicado) { setSugestao(r.duplicado); return; }
    setModal(null);
    toastMsg(r.faltando?.length || pendente || rapido ? 'Registro salvo como pendente de informação. Complete depois.' : 'Registro criado.');
    abrirRegistro(r.id);
  }

  const catsComTipos = s.categorias;
  return (
    <Modal title={edit ? `Atualizar registro · ${registro.titulo}` : rapido ? 'Registro rápido' : '+ Novo registro'} onClose={() => setModal(null)} wide>
      {edit && <p className="muted small" style={{ marginBottom: 10 }}>Esta atualização cria uma nova linha no histórico: os valores anteriores ficam guardados e consultáveis.</p>}
      {!edit && (
        <div className="seg">
          <button type="button" className={!rapido ? 'on' : ''} onClick={() => setRapido(false)}>Registro completo</button>
          <button type="button" className={rapido ? 'on' : ''} onClick={() => setRapido(true)}>Registro rápido (completar depois)</button>
        </div>
      )}
      <div className="grid2">
        <label className="fld"><span>Tipo de acontecimento *</span>
          <select value={tipo} disabled={edit} onChange={(e) => escolherTipo(e.target.value)}>
            <option value="">Selecione…</option>
            {catsComTipos.map((c) => <optgroup key={c.id} label={c.nome}>{c.tipos.map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}</optgroup>)}
          </select>
        </label>
        <label className="fld"><span>Título *</span><input value={v.titulo} onChange={(e) => set('titulo', e.target.value)} placeholder="Ex.: PPJ 034 lançado — Projeto Beta" /></label>
        <label className="fld half"><span>Data do acontecimento *</span><input type="date" value={v.data} onChange={(e) => set('data', e.target.value)} /></label>
        <label className="fld half"><span>Responsável pelo acompanhamento {rapido ? '' : '*'}</span><input value={v.responsavel} onChange={(e) => set('responsavel', e.target.value)} /></label>
        {!rapido && tipo && mostrarNucleo && (
          <label className="fld half"><span>Núcleo relacionado {def.reqCom?.includes('nucleoId') ? '*' : ''}</span>
            <select value={v.nucleoId || ''} disabled={!isVP} onChange={(e) => set('nucleoId', e.target.value)}><option value="">{def.reqCom?.includes('nucleoId') ? 'Selecione…' : 'Nenhum / institucional'}</option>{(isVP ? NUCLEOS : nucleosVisiveis).map((n) => <option key={n.id} value={n.id}>{n.nome}</option>)}</select></label>
        )}
        {!rapido && tipo && mostrarProjeto && (
          <label className="fld half"><span>Projeto relacionado {def.reqCom?.includes('projetoId') ? '*' : ''}</span>
            <select value={v.projetoId || ''} onChange={(e) => set('projetoId', e.target.value)}><option value="">{def.reqCom?.includes('projetoId') ? 'Selecione…' : 'Nenhum'}</option>{(isVP ? PROJETOS : projetosVisiveis).map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}</select></label>
        )}
        {rapido && tipo && (def.reqCom || []).map((k) => k === 'nucleoId' ? (
          <label key={k} className="fld half"><span>Núcleo *</span><select value={v.nucleoId || ''} disabled={!isVP} onChange={(e) => set('nucleoId', e.target.value)}><option value="">Selecione…</option>{NUCLEOS.map((n) => <option key={n.id} value={n.id}>{n.nome}</option>)}</select></label>
        ) : (
          <label key={k} className="fld half"><span>Projeto *</span><select value={v.projetoId || ''} onChange={(e) => set('projetoId', e.target.value)}><option value="">Selecione…</option>{(isVP ? PROJETOS : projetosVisiveis).map((p) => <option key={p.id} value={p.id}>{p.nome}</option>)}</select></label>
        ))}
        {camposVisiveis.map((k) => {
          const c = CAMPOS[k]; const req = def.req?.includes(k);
          return (
            <label key={k} className={'fld half' + (def.fim.includes(k) ? ' fim' : '')}>
              <span>{c.label}{req ? ' *' : ''}{def.fim.includes(k) ? ' · preencher quando acontecer' : ''}</span>
              {c.type === 'select' ? (
                <select value={v.campos[k] || ''} onChange={(e) => setC(k, e.target.value)}><option value="">Selecione…</option>{c.options.map((o) => <option key={o}>{o}</option>)}</select>
              ) : c.type === 'money' ? (
                <input type="number" step="0.01" min="0" value={v.campos[k] ?? ''} onChange={(e) => setC(k, e.target.value)} placeholder="R$ 0,00" />
              ) : (
                <input type={c.type} value={v.campos[k] ?? ''} onChange={(e) => setC(k, e.target.value)} />
              )}
            </label>
          );
        })}
        {!rapido && (
          <>
            <label className="fld"><span>Descrição e contexto</span><textarea rows={3} value={v.descricao} onChange={(e) => set('descricao', e.target.value)} placeholder="O que aconteceu, por que, quem decidiu…" /></label>
            <label className="fld half"><span>Status</span>
              <select value={v.status || ''} onChange={(e) => set('status', e.target.value)}>{Object.entries(STATUS).map(([k, x]) => <option key={k} value={k}>{x.label}</option>)}</select></label>
            <label className="fld half"><span>Anexos / comprovantes (simulado)</span>
              <input type="file" multiple onChange={(e) => set('anexos', [...(v.anexos || []), ...[...e.target.files].map((f) => ({ nome: f.name, tamanho: f.size }))])} />
              {(v.anexos || []).length > 0 && <small className="muted">{v.anexos.map((a) => a.nome).join(', ')} · na demonstração só o nome do arquivo é guardado</small>}</label>
            <label className="fld check"><input type="checkbox" checked={!!v.acompanhar} onChange={(e) => set('acompanhar', e.target.checked)} /> Marcar para acompanhamento da VP (aparece na Visão geral)</label>
          </>
        )}
        {edit && <label className="fld"><span>Observação da atualização (o que mudou e por quê)</span><textarea rows={2} value={nota} onChange={(e) => setNota(e.target.value)} placeholder="Ex.: Pagamento confirmado no extrato" /></label>}
      </div>
      {sugestao && (
        <div className="mi-warn">⚠ Possível duplicidade: já existe <b>{sugestao.titulo}</b> com os mesmos dados.
          <div className="row"><Btn variant="mini" onClick={() => { setSugestao(null); abrirRegistro(sugestao.id); setModal(null); }}>Abrir o existente</Btn><Btn variant="mini ghost" onClick={() => { setSugestao(null); salvar(false, true); }}>Criar mesmo assim</Btn></div></div>
      )}
      {err && <div className="mi-err">{err}</div>}
      <div className="mi-modal-f">
        <Btn variant="ghost" onClick={() => setModal(null)}>Cancelar</Btn>
        {!edit && !rapido && <Btn variant="ghost" onClick={() => salvar(true)}>Salvar como pendente de informação</Btn>}
        <Btn variant="primary" onClick={() => salvar(false)}>{edit ? 'Registrar atualização' : rapido ? 'Salvar rápido' : 'Salvar registro'}</Btn>
      </div>
    </Modal>
  );
}
