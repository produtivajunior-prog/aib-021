import { useState } from 'react';
// Guarda dados no navegador (localStorage). Demonstração: ainda não há banco de dados.
export function useLocal(key, seedFn) {
  const [v, setV] = useState(() => { try { const x = localStorage.getItem(key); if (x) return JSON.parse(x); } catch {} return seedFn(); });
  const set = (fn) => setV((p) => { const n = typeof fn === 'function' ? fn(p) : fn; try { localStorage.setItem(key, JSON.stringify(n)); } catch {} return n; });
  return [v, set];
}
export const hojeISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
export const agoraISO = () => { const d = new Date(); return `${hojeISO()}T${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
export const uid = () => Math.random().toString(36).slice(2, 9);
export const brl = (n) => Number(n || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const fmtData = (s) => (s ? s.slice(0, 10).split('-').reverse().join('/') : '—');
export const fmtHora = (q) => (q ? `${fmtData(q)} ${q.slice(11, 16)}` : '—');
export const mesAtual = () => hojeISO().slice(0, 7);
export const fmtMes = (m) => (m ? m.split('-').reverse().join('/') : '—');
