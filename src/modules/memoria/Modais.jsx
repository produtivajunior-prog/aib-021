import { useState } from 'react';
import { brl, fmtData } from './logic.js';
import { useMi } from './store.jsx';
import { Btn, Modal, Pill } from './ui.jsx';

// Importação DEMONSTRATIVA de extrato: lê linhas de exemplo, evita duplicidade e sugere vínculo com registros existentes.
export function ImportModal() {
  const { extrato, jaImportado, sugestaoVinculo, importar, setModal, toastMsg } = useMi();
  const [sel, setSel] = useState(() => Object.fromEntries(extrato.map((l) => [l.ref, !jaImportado(l.ref)])));
  const [vinc, setVinc] = useState(() => Object.fromEntries(extrato.map((l) => [l.ref, !!sugestaoVinculo(l)])));
  const itens = extrato.filter((l) => sel[l.ref] && !jaImportado(l.ref));
  const ir = () => {
    const r = importar(itens.map((linha) => ({ linha, vincularA: vinc[linha.ref] ? sugestaoVinculo(linha)?.id : null })));
    setModal(null); toastMsg(`Importação concluída: ${r.criados} novo(s) registro(s), ${r.vinculados} atualização(ões) de registro existente`);
  };
  return (
    <Modal title="Importar extrato (demonstração)" onClose={() => setModal(null)} wide>
      <div className="mi-modal-b">
        <p className="muted small">Estas linhas são um exemplo fixo de extrato. Na versão real, viriam do controle financeiro já existente. Nada é duplicado: linhas já importadas ficam bloqueadas, e quando a linha corresponde a um registro existente, o sistema sugere <b>atualizar o registro</b> em vez de criar outro.</p>
        <table className="mi-tbl"><thead><tr><th></th><th>Ref.</th><th>Data</th><th>Descrição</th><th className="r">Valor</th><th>Situação</th></tr></thead>
          <tbody>{extrato.map((l) => { const ja = jaImportado(l.ref); const sug = !ja && sugestaoVinculo(l); return (
            <tr key={l.ref} className={ja ? 'dis' : ''}>
              <td><input type="checkbox" disabled={ja} checked={!!sel[l.ref] && !ja} onChange={(e) => setSel({ ...sel, [l.ref]: e.target.checked })} /></td>
              <td>{l.ref}</td><td>{fmtData(l.data)}</td><td>{l.desc}</td><td className="r">{brl(l.valor)}</td>
              <td className="small">{ja ? <Pill color="#6b7686">Já importado</Pill> : sug ? <label className="check"><input type="checkbox" checked={!!vinc[l.ref]} onChange={(e) => setVinc({ ...vinc, [l.ref]: e.target.checked })} /> Sugestão: atualizar “{sug.titulo}”</label> : <Pill color="#10b981">Novo</Pill>}</td>
            </tr>); })}</tbody></table>
      </div>
      <div className="mi-modal-f"><Btn variant="ghost" onClick={() => setModal(null)}>Cancelar</Btn><Btn variant="primary" disabled={!itens.length} onClick={ir}>Importar {itens.length} linha(s)</Btn></div>
    </Modal>
  );
}

// Gerenciar categorias (somente Diretoria da VP). Nada é apagado.
export function CategoriasModal() {
  const { s, addCategoria, addTipo, setModal, toastMsg } = useMi();
  const [nc, setNc] = useState(''); const [nt, setNt] = useState({ cat: s.categorias[0]?.id, nome: '' });
  return (
    <Modal title="Gerenciar categorias" onClose={() => setModal(null)}>
      <div className="mi-modal-b">
        <p className="muted small">Crie novas categorias e tipos de acontecimento. Nada é apagado: registros antigos continuam consultáveis.</p>
        {s.categorias.map((c) => <div key={c.id} className="cat-li"><b>{c.nome}</b><span className="muted small"> — {c.tipos.map((t) => t.nome).join(', ')}</span></div>)}
        <h4 className="mt">Nova categoria</h4>
        <div className="row gap"><input className="mi-input" placeholder="Nome da categoria" value={nc} onChange={(e) => setNc(e.target.value)} /><Btn variant="primary" disabled={!nc.trim()} onClick={() => { addCategoria(nc.trim()); setNc(''); toastMsg('Categoria criada'); }}>Criar</Btn></div>
        <h4 className="mt">Novo tipo em uma categoria</h4>
        <div className="row gap"><select className="mi-select" value={nt.cat} onChange={(e) => setNt({ ...nt, cat: e.target.value })}>{s.categorias.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}</select>
          <input className="mi-input" placeholder="Nome do tipo" value={nt.nome} onChange={(e) => setNt({ ...nt, nome: e.target.value })} /><Btn variant="primary" disabled={!nt.nome.trim()} onClick={() => { addTipo(nt.cat, nt.nome.trim()); setNt({ ...nt, nome: '' }); toastMsg('Tipo criado'); }}>Adicionar</Btn></div>
      </div>
      <div className="mi-modal-f"><Btn variant="ghost" onClick={() => setModal(null)}>Fechar</Btn></div>
    </Modal>
  );
}
