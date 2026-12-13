/* [reingeniería] Capa: Datos. Lectura y escritura de la base de datos en el navegador (localStorage). Origen: app.js, líneas 92-107. */
'use strict';
/* ---------- Almacenamiento ---------- */
function cargar() {
  try {
    const t = localStorage.getItem(CLAVE);
    if (t) { db = JSON.parse(t); return; }
  } catch (e) { /* el navegador no permite leer: se usa la semilla */ }
  db = semilla();
  guardar();
}
function guardar() {
  try { localStorage.setItem(CLAVE, JSON.stringify(db)); }
  catch (e) {
    if (!soloMemoria) { soloMemoria = true; aviso('El navegador no permitió guardar. Los datos quedan solo mientras la página esté abierta.', 'error'); }
  }
}

