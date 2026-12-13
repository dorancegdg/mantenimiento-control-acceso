/* [reingeniería] Capa: Utilidades. Funciones auxiliares sin estado: fechas, formato, escape de HTML, identificadores. Origen: app.js, líneas 53-91. */
'use strict';
/* ---------- Utilidades ---------- */
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n, l = 6) => String(n).padStart(l, '0');
const ahora = () => new Date().toISOString();
const fmt = iso => iso ? new Date(iso).toLocaleString('es-CO', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';
const fechaInput = d => { const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 10); };
const horaInput = iso => { if (!iso) return ''; const x = new Date(iso); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 16); };
const deInput = v => v ? new Date(v).toISOString() : null;
// HU-01: compara nombres sin tener en cuenta mayúsculas, tildes ni espacios repetidos.
const normalizarNombre = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
function duracion(ms) { const m = Math.max(0, Math.round(ms / 60000)); const h = Math.floor(m / 60); return h ? `${h} h ${m % 60} min` : `${m} min`; }
function sig(nombre) { db.seq[nombre] = (db.seq[nombre] || 0) + 1; return db.seq[nombre]; }
function usuario() { return db.usuarios.find(u => u.id === db.sesion) || db.usuarios[0]; }
function persona(id) { return db.personas.find(p => p.id === id); }
function residente(id) { return db.residentes.find(r => r.id === id); }
function nombreP(id) { return persona(id)?.nombre ?? '—'; }
function documentoP(id) { const p = persona(id); return p && p.numDoc ? `${p.tipoDoc} ${p.numDoc}` : '—'; }
function anfitrion(v) { const r = residente(v.residenteId); return r ? `${r.unidad} – ${r.nombre}` : '—'; }
function opciones(obj, sel) { return Object.entries(obj).map(([k, t]) => `<option value="${k}" ${k === sel ? 'selected' : ''}>${esc(t)}</option>`).join(''); }
function residentesOpts(sel) { return db.residentes.map(r => `<option value="${r.id}" ${r.id === sel ? 'selected' : ''}>${esc(r.unidad)} – ${esc(r.nombre)}</option>`).join(''); }
function externos() { return db.personas.filter(p => p.tipo !== 'residente'); }
function puede(roles) { return roles.includes(usuario().rol); }

function estadoVisita(v) {
  if (v.autorizacion.estado === 'rechazada') return 'rechazada';
  if (!v.entrada) return 'pendiente';
  if (!v.salida) return 'dentro';
  return 'cerrada';
}
function chipEstado(v) { const e = estadoVisita(v); return `<span class="estado e-${e}">${ESTADOS[e]}</span>`; }
function textoAut(a) {
  const partes = [AUT[a.estado] || a.estado];
  if (a.quien) partes.push(a.quien);
  if (a.canal && a.canal !== '—') partes.push(a.canal);
  if (a.motivo) partes.push('Motivo: ' + a.motivo);
  return partes.join(' · ');
}

