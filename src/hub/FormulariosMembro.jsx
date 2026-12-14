import { useState } from 'react';
import { Icon } from './icons.jsx';
import { Campo, Janela, useAviso } from './ui.jsx';
import { agoraISO, hojeISO, mesAtual, uid, useLocal } from './useLocal.js';
import { PIPJ_KEY, seedPipj } from './pipjData.js';

// Formulários do membro: só ENVIAM informação. O membro não vê dados de outros membros nem da VP.
export default function FormulariosMembro() {
  const [, setD] = useLocal(PIPJ_KEY, seedPipj); const [aberto, setAberto] = useState(null); const [aviso, avisar] = useAviso();
  const nova = (k) => setAberto(k === 'pipj' ? { k, membro: '', mes: mesAtual(), valor: '', motivo: '' } : { k, membro: '', inicio: hojeISO(), fim: hojeISO(), motivo: '' });
  function enviar() {
    const f = aberto; const falta = !f.membro.trim() || !f.motivo.trim() || (f.k === 'pipj' && !(Number(f.valor) > 0)) || (f.k === 'aus' && (!f.inicio || !f.fim));
    if (falta) return setAberto({ ...f, erro: 'Preencha todos os campos.' });
    if (f.k === 'aus' && f.fim < f.inicio) return setAberto({ ...f, erro: 'A data final não pode ser antes da inicial.' });
    setD((p) => f.k === 'pipj' ? { ...p, solicitacoes: [{ id: uid(), membro: f.membro.trim(), mes: f.mes, valor: Number(f.valor), motivo: f.motivo.trim(), status: 'pendente', criadoEm: agoraISO() }, ...p.solicitacoes] }
      : { ...p, ausencias: [{ id: uid(), membro: f.membro.trim(), inicio: f.inicio, fim: f.fim, motivo: f.motivo.trim(), criadoEm: agoraISO() }, ...p.ausencias] });
    setAberto(null); avisar(f.k === 'pipj' ? 'Solicitação de PIPJ enviada para aprovação' : 'Ausência registrada');
  }
  const Card = ({ k, ic, t, d }) => <button className="hub-link" onClick={() => nova(k)} style={{ textAlign: 'left', cursor: 'pointer', font: 'inherit' }}><span className="hl-ic"><Icon name={ic} /></span><div className="hl-tx"><b>{t}</b><span>{d}</span></div><span className="hl-st">Preencher agora</span></button>;
  return (
    <section className="mem-grupo"><h2>Solicitações no Hub</h2><p className="hub-sub">Formulários para enviar direto à Vice-Presidência.</p>
      <div className="hub-links"><Card k="pipj" ic="wallet" t="Solicitar PIPJ" d="Envie um pedido de PIPJ para a VP aprovar." /><Card k="aus" ic="users" t="Registrar ausência" d="Avise a VP sobre um período de ausência." /></div>
      {aberto && <Janela titulo={aberto.k === 'pipj' ? 'Solicitar PIPJ' : 'Registrar ausência'} salvar="Enviar" onFechar={() => setAberto(null)} onSalvar={enviar} erro={aberto.erro}>
        <Campo label="Seu nome *" full><input value={aberto.membro} onChange={(e) => setAberto({ ...aberto, membro: e.target.value })} /></Campo>
        {aberto.k === 'pipj' ? (<><Campo label="Mês de referência"><input type="month" value={aberto.mes} onChange={(e) => setAberto({ ...aberto, mes: e.target.value })} /></Campo><Campo label="Valor (R$) *"><input type="number" min="0" step="0.01" value={aberto.valor} onChange={(e) => setAberto({ ...aberto, valor: e.target.value })} /></Campo></>)
          : (<><Campo label="De *"><input type="date" value={aberto.inicio} onChange={(e) => setAberto({ ...aberto, inicio: e.target.value })} /></Campo><Campo label="Até *"><input type="date" value={aberto.fim} onChange={(e) => setAberto({ ...aberto, fim: e.target.value })} /></Campo></>)}
        <Campo label={aberto.k === 'pipj' ? 'Motivo da solicitação *' : 'Motivo da ausência *'} full><textarea rows={3} value={aberto.motivo} onChange={(e) => setAberto({ ...aberto, motivo: e.target.value })} /></Campo></Janela>}
      {aviso}
    </section>
  );
}
