import { useState } from 'react';
import { useMi } from './store.jsx';
import { Btn, Modal } from './ui.jsx';

const ROT = { tiposReconhecimento: 'Tipos de reconhecimento de consultor', decCategorias: 'Categorias de decisões' };
// Gerenciar categorias (só a VP). Só acrescenta: nada é apagado, para não perder histórico.
export default function Listas() {
  const { s, addLista, setModal, toastMsg } = useMi(); const [n, setN] = useState({ tiposReconhecimento: '', decCategorias: '' });
  return (
    <Modal title="Gerenciar categorias" onClose={() => setModal(null)}>
      <div className="mi-modal-b">
        <p className="muted small">Acrescente opções que aparecem nos formulários. Nada é apagado, para que registros antigos continuem fazendo sentido.</p>
        {Object.keys(ROT).map((k) => (
          <div key={k} className="lista-bloco"><h4>{ROT[k]}</h4><div className="row gap wrap">{s.listas[k].map((x) => <span className="mi-tag" key={x}>{x}</span>)}</div>
            <div className="row gap mt"><input className="mi-input" placeholder="Nova opção" value={n[k]} onChange={(e) => setN({ ...n, [k]: e.target.value })} /><Btn variant="primary" disabled={!n[k].trim()} onClick={() => { addLista(k, n[k].trim()); setN({ ...n, [k]: '' }); toastMsg('Opção adicionada'); }}>Adicionar</Btn></div></div>))}
      </div>
      <div className="mi-modal-f"><Btn variant="ghost" onClick={() => setModal(null)}>Fechar</Btn></div>
    </Modal>
  );
}
