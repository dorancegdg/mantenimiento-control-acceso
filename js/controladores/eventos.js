/* [reingeniería] Capa: Controladores. Conexión de los eventos del navegador (clic, cambio, envío, ruta) con las acciones. Origen: app.js, líneas 1103-1136. */
'use strict';
/* ---------- Eventos ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-accion]');
  if (!b || b.tagName === 'SELECT') return;
  if (b.tagName === 'INPUT' && b.type !== 'checkbox') return;
  const fn = ACCIONES[b.dataset.accion];
  if (fn) { if (b.tagName === 'BUTTON') e.preventDefault(); fn(b.dataset, b); }
});
document.addEventListener('submit', e => {
  const f = e.target.closest('form[data-form]');
  if (!f) return;
  e.preventDefault();
  FORMULARIOS[f.dataset.form](f);
});
document.addEventListener('input', e => {
  if (e.target.closest('form[data-form="ingreso"]') && !inicioRegistro) inicioRegistro = Date.now();
  if (e.target.id === 'f-buscar') buscarPersonas(e.target.value);
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.closest('form[data-form="ingreso"]') && !inicioRegistro) inicioRegistro = Date.now();
  if (t.id === 'f-tipo') cambiarTipo();
  if (t.id === 'f-anfitrion') mostrarPreautorizacion();
  if (t.id === 'f-restaurar') restaurarArchivo(t);
  if (t.id === 'sel-usuario') {
    db.sesion = t.value;
    auditar('Cambio de usuario', `${usuario().nombre} · ${ROLES[usuario().rol]}`);
    guardar();
    const actual = PANTALLAS.find(p => p.id === (location.hash || '#porteria').slice(1)) || PANTALLAS[0];
    irA(actual.roles.includes(usuario().rol) ? actual.id : PANTALLAS.find(p => p.roles.includes(usuario().rol)).id);
  }
});
window.addEventListener('hashchange', render);

