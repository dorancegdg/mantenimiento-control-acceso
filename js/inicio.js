/* [reingeniería] Capa: Arranque. Punto de entrada: carga los datos, la sesión y dibuja la primera pantalla. Origen: app.js, líneas 1169-1189. */
'use strict';
/* ---------- Inicio ---------- */
(function iniciar() {
  const qs = new URLSearchParams(location.search);
  if (qs.get('reiniciar') === '1') { try { localStorage.removeItem(CLAVE); } catch (e) { /* sin almacenamiento */ } }
  cargar();
  const u = qs.get('u');
  if (u && db.usuarios.some(x => x.id === u)) db.sesion = u;
  if (qs.get('escenario')) prepararEscenario(qs.get('escenario'));
  render();
  if (qs.get('accion') === 'rendimiento') ACCIONES.rendimiento();
  if (qs.get('accion') === 'probar-restauracion') ACCIONES['probar-restauracion']();
  if (qs.get('accion') === 'ver-cambios') { const v = db.visitas.find(x => x.cambios.length); if (v) ACCIONES['ver-cambios']({ id: v.id }); }
  if (qs.get('accion') === 'llenar') {
    const f = $('form[data-form="ingreso"]');
    ACCIONES['elegir-persona']({ id: db.personas.find(p => p.nombre === 'Santiago Pérez').id });
    f.residenteId.value = 'R4';
    mostrarPreautorizacion();
    f.querySelector('input[name=decision][value=aprobada]').checked = true;
    $('#f-cotejo').checked = true;
  }
})();
