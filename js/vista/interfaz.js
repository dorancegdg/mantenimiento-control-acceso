/* [reingeniería] Capa: Vista (presentación). Interfaz general: avisos, ventana modal, menú y dibujo de la pantalla activa. Origen: app.js, líneas 249-317. */
'use strict';
/* ---------- Interfaz general ---------- */
function aviso(texto, tipo = 'ok') {
  const caja = $('#avisos');
  if (!caja) return;
  const d = document.createElement('div');
  d.className = 'aviso ' + tipo;
  d.textContent = texto;
  caja.appendChild(d);
  setTimeout(() => d.remove(), 6000);
}
function abrirModal(titulo, cuerpo, boton = 'Guardar', soloLectura = false) {
  return new Promise(resolver => {
    const m = $('#modal');
    m.innerHTML = `<div class="modal-caja" role="dialog" aria-modal="true" aria-label="${esc(titulo)}"><h3>${esc(titulo)}</h3>
      <form id="modal-form">${cuerpo}<div class="modal-botones">
      ${soloLectura ? '' : `<button class="primario" type="submit">${esc(boton)}</button>`}
      <button type="button" id="modal-cancelar">${soloLectura ? 'Cerrar' : 'Cancelar'}</button></div></form></div>`;
    m.hidden = false;
    const cerrar = valor => { m.hidden = true; m.innerHTML = ''; resolver(valor); };
    $('#modal-cancelar').onclick = () => cerrar(null);
    $('#modal-form').onsubmit = e => { e.preventDefault(); cerrar(Object.fromEntries(new FormData(e.target))); };
    const primero = m.querySelector('textarea, input, select');
    if (primero) primero.focus();
  });
}
async function pedirTexto(titulo, mensaje, boton, etiqueta = 'Motivo') {
  const r = await abrirModal(titulo, `<p>${esc(mensaje)}</p><label>${esc(etiqueta)}<textarea name="texto" required minlength="5" rows="3"></textarea></label>`, boton);
  return r ? r.texto.trim() : null;
}
async function confirmar(titulo, mensaje, boton) {
  return (await abrirModal(titulo, `<p>${esc(mensaje)}</p>`, boton)) !== null;
}

function renderCabecera() {
  const b = $('#btn-conexion');
  b.textContent = db.enLinea ? '● En línea' : '● Sin conexión (simulada)';
  b.className = 'chip ' + (db.enLinea ? 'en-linea' : 'sin-conexion');
  b.title = db.enLinea ? 'Clic para simular una caída de internet' : 'Clic para restablecer la conexión y sincronizar';
  $('#sel-usuario').innerHTML = db.usuarios.map(u => `<option value="${u.id}" ${u.id === db.sesion ? 'selected' : ''}>${esc(u.nombre)} · ${ROLES[u.rol]}</option>`).join('');
}
function renderMenu(actual) {
  const rol = usuario().rol;
  const sinRevisar = db.alertas.filter(a => !a.revisada).length;
  $('#menu').innerHTML = PANTALLAS.map(p => {
    const permitido = p.roles.includes(rol);
    const extra = p.id === 'alertas' && sinRevisar && permitido ?`<span class="insignia">${sinRevisar}</span>` : (permitido ? '' : '<span aria-label="sin permiso">🔒</span>');
    return `<a href="#${p.id}" class="${p.id === actual ? 'activo' : ''} ${permitido ? '' : 'bloqueada'}">${esc(p.titulo)}${extra}</a>`;
  }).join('');
}
function render() {
  const id = (location.hash || '#porteria').slice(1);
  const pant = PANTALLAS.find(p => p.id === id) || PANTALLAS[0];
  revisarPermanencia();
  renderCabecera();
  renderMenu(pant.id);
  if (!pant.roles.includes(usuario().rol)) {
    auditar('Acceso denegado', `Intentó abrir «${pant.titulo}»`, 'denegado');
    guardar();
    $('#contenido').innerHTML = `<section class="tarjeta denegado"><h2>Acceso denegado</h2>
      <p>El rol <b>${ROLES[usuario().rol]}</b> no tiene permiso para abrir «${esc(pant.titulo)}».</p>
      <p>El intento quedó registrado en la auditoría.</p></section>`;
    return;
  }
  guardar();
  $('#contenido').innerHTML = VISTAS[pant.id]();
  document.title = `${pant.titulo} · Control de Acceso`;
}
function irA(id) { if (location.hash === '#' + id) render(); else location.hash = id; }

