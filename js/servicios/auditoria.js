/* [reingeniería] Capa: Servicios (reglas de negocio). Registro de auditoría, permisos por rol y generación de alertas. Origen: app.js, líneas 108-142. */
'use strict';
/* ---------- Auditoría y alertas ---------- */
function auditar(accion, detalle, resultado = 'ok') {
  const u = usuario();
  db.auditoria.unshift({ id: sig('auditoria'), fecha: ahora(), usuario: u.nombre, rol: ROLES[u.rol], accion, detalle, resultado });
}
function denegarAccion(accion) {
  auditar('Acceso denegado', `Intentó: ${accion}`, 'denegado');
  guardar();
  aviso(`Acceso denegado: el rol ${ROLES[usuario().rol]} no puede ${accion}. Quedó registrado.`, 'error');
}
function alerta(tipo, descripcion, visitaId, clave) {
  if (clave && db.alertas.some(a => a.clave === clave)) return;
  db.alertas.unshift({ id: 'A-' + pad(sig('alerta'), 4), tipo, descripcion, visitaId: visitaId || null, clave: clave || null, fecha: ahora(), revisada: false, revisadaPor: null, observacion: '' });
}
function revisarPermanencia() {
  const limite = db.config.umbralPermanenciaMin * 60000;
  db.visitas.forEach(v => {
    if (estadoVisita(v) === 'dentro' && Date.now() - new Date(v.entrada) > limite) {
      alerta('permanencia', `${nombreP(v.personaId)} lleva ${duracion(Date.now() - new Date(v.entrada))} dentro; el umbral es ${duracion(limite)} (${v.id}).`, v.id, 'perm-' + v.id);
    }
  });
}
function preautorizacionVigente(personaId, residenteId) {
  const t = Date.now();
  return db.preautorizaciones.find(p => p.personaId === personaId && (!residenteId || p.residenteId === residenteId) && !p.revocada &&
    new Date(p.desde + 'T00:00:00') <= t && t <= new Date(p.hasta + 'T23:59:59'));
}
function revisarFrecuencia(personaId) {
  const hoy = new Date().toDateString();
  const n = db.visitas.filter(v => v.personaId === personaId && v.entrada && new Date(v.entrada).toDateString() === hoy).length;
  if (n > db.config.maxIngresosDia && !preautorizacionVigente(personaId, null)) {
    alerta('frecuencia', `${nombreP(personaId)} ha ingresado ${n} veces hoy sin pre-registro (máximo configurado: ${db.config.maxIngresosDia}).`, null, `frec-${personaId}-${hoy}-${n}`);
  }
}

