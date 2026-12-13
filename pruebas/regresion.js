'use strict';
/*
  Pruebas de regresión del prototipo. Cada prueba abre la aplicación en un marco con datos de demostración nuevos,
  la usa como lo haría una persona (formularios y botones) y revisa el resultado.
  Se ejecutan antes y después de la reingeniería: si el resultado es el mismo, el comportamiento no cambió.
  Abrir pruebas/regresion.html desde un servidor local (por ejemplo: python -m http.server).
*/

const marco = document.getElementById('app');
const espera = ms => new Promise(r => setTimeout(r, ms));
const resultados = [];

/** Abre la aplicación con datos nuevos y devuelve su ventana. */
function abrir(consulta = '') {
  return new Promise(res => {
    marco.onload = async () => { await espera(60); res(marco.contentWindow); };
    marco.src = `../index.html?reiniciar=1&t=${Date.now()}${consulta ? '&' + consulta : ''}`;
  });
}
const db = w => w.eval('db');
/** Espera hasta 2 segundos a que aparezca un elemento (evita depender de esperas fijas). */
async function hasta(w, selector) {
  for (let i = 0; i < 100; i++) { const el = w.document.querySelector(selector); if (el) return el; await espera(20); }
  throw new Error('No apareció ' + selector);
}
const $ = (w, s) => w.document.querySelector(s);

async function usuario(w, id) {
  const s = $(w, '#sel-usuario'); s.value = id; s.dispatchEvent(new w.Event('change', { bubbles: true })); await espera(40);
}
async function ir(w, pantalla) { w.eval(`irA('${pantalla}')`); await espera(50); }
async function modal(w, texto) {
  const m = $(w, '#modal-form'); if (!m) return false;
  const t = m.querySelector('textarea'); if (t && texto !== undefined) t.value = texto;
  m.requestSubmit(); await espera(60); return true;
}

/** Llena y envía el formulario de ingreso de la portería. */
async function ingreso(w, o) {
  await ir(w, 'porteria');
  const f = await hasta(w, 'form[data-form="ingreso"]');
  f.tipo.value = o.tipo || 'visitante'; f.tipo.dispatchEvent(new w.Event('change', { bubbles: true }));
  if (o.buscar) {
    const b = $(w, '#f-buscar'); b.value = o.buscar; b.dispatchEvent(new w.Event('input', { bubbles: true }));
    (await hasta(w, '[data-accion="elegir-persona"]')).click();
  } else {
    f.nombre.value = o.nombre || ''; f.numDoc.value = o.numDoc || ''; f.tipoDoc.value = 'CC';
    const priv = $(w, '#f-privacidad'); if (priv) priv.checked = o.acepta !== false;
  }
  f.residenteId.value = o.anfitrion || 'R3'; f.residenteId.dispatchEvent(new w.Event('change', { bubbles: true }));
  if (o.decision && !$(w, '#bloque-autorizacion').disabled) f.querySelector(`input[name=decision][value=${o.decision}]`).checked = true;
  $(w, '#f-cotejo').checked = o.cotejo !== false;
  if (f.placa) f.placa.value = o.placa || '';
  f.requestSubmit(); await espera(70);
}
const ultimaVisita = w => db(w).visitas.at(-1);
const hayAlerta = (w, tipo) => db(w).alertas.some(a => a.tipo === tipo);
const aviso = w => $(w, '#avisos').innerText;

const PRUEBAS = [
  ['CA-01 · Registro válido con ID y hora', async () => {
    const w = await abrir(); const n = db(w).visitas.length;
    await ingreso(w, { nombre: 'Prueba Uno', numDoc: '90000001', decision: 'aprobada' });
    const v = ultimaVisita(w); return db(w).visitas.length === n + 1 && /^V-\d{6}$/.test(v.id) && !!v.entrada;
  }],
  ['CA-03 · Sin cotejo no se registra la entrada', async () => {
    const w = await abrir(); const n = db(w).visitas.length;
    await ingreso(w, { nombre: 'Prueba Dos', numDoc: '90000002', decision: 'aprobada', cotejo: false });
    return db(w).visitas.length === n;
  }],
  ['CA-02 · Visita pendiente sin entrada', async () => {
    const w = await abrir(); await ingreso(w, { nombre: 'Prueba Tres', numDoc: '90000003', decision: 'pendiente', cotejo: false });
    const v = ultimaVisita(w); return !v.entrada && v.autorizacion.estado === 'pendiente';
  }],
  ['CA-02 · Visita rechazada sin entrada y con quién decidió', async () => {
    const w = await abrir(); await ingreso(w, { nombre: 'Prueba Cuatro', numDoc: '90000004', decision: 'rechazada', cotejo: false });
    const v = ultimaVisita(w); return !v.entrada && v.autorizacion.estado === 'rechazada' && !!v.autorizacion.quien;
  }],
  ['Pre-autorización: entra sin llamar al residente', async () => {
    const w = await abrir(); await ingreso(w, { buscar: 'Valentina', anfitrion: 'R1' });
    const v = ultimaVisita(w); return v.autorizacion.estado === 'preautorizada' && !!v.entrada;
  }],
  ['CA-05 · Ingreso repetido pide motivo y genera alerta', async () => {
    const w = await abrir(); await ingreso(w, { buscar: 'Mateo', anfitrion: 'R2', decision: 'aprobada' });
    const pidio = await modal(w, 'Segundo pedido para otra unidad'); return pidio && hayAlerta(w, 'repetido');
  }],
  ['CA-05 · Alerta de permanencia mayor al umbral', async () => { const w = await abrir(); return hayAlerta(w, 'permanencia'); }],
  ['CA-04 · La salida cierra la visita', async () => {
    const w = await abrir(); const v = db(w).visitas.find(x => x.entrada && !x.salida);
    w.eval(`ACCIONES.salida({ id: '${v.id}' })`); await espera(40); return !!db(w).visitas.find(x => x.id === v.id).salida;
  }],
  ['CA-05 · Alerta de ingresos frecuentes', async () => {
    const w = await abrir();
    for (let i = 0; i < 4; i++) { await ingreso(w, { buscar: 'Felipe', anfitrion: 'R7', decision: 'aprobada' }); w.eval(`ACCIONES.salida({ id: '${ultimaVisita(w).id}' })`); await espera(30); }
    return hayAlerta(w, 'frecuencia');
  }],
  ['CA-05 · Ingreso por excepción con motivo y alerta', async () => {
    const w = await abrir(); const v = db(w).visitas.find(x => !x.entrada && x.autorizacion.estado === 'pendiente');
    w.eval(`ACCIONES.excepcion({ id: '${v.id}' })`); await espera(40); await modal(w, 'Emergencia médica reportada');
    const x = db(w).visitas.find(y => y.id === v.id); return !!x.entrada && x.autorizacion.estado === 'excepcion' && hayAlerta(w, 'sin_autorizacion');
  }],
  ['CA-09 · Sin conexión el registro va a la cola con folio', async () => {
    const w = await abrir(); const n = db(w).visitas.length; w.eval('ACCIONES.conexion()'); await espera(40);
    await ingreso(w, { buscar: 'Natalia', anfitrion: 'R8', decision: 'aprobada' });
    return db(w).cola.length === 1 && db(w).cola[0].folio.startsWith('C-') && db(w).visitas.length === n;
  }],
  ['CA-09 · Sincronización descarta el duplicado del formato en papel', async () => {
    const w = await abrir(); w.eval('ACCIONES.conexion()'); await espera(40);
    await ingreso(w, { buscar: 'Natalia', anfitrion: 'R8', decision: 'aprobada' });
    await ir(w, 'contingencia'); const p = $(w, 'form[data-form="papel"]');
    p.folio.value = 'F-0001'; p.personaId.value = db(w).personas.find(x => x.nombre === 'Natalia Zuluaga').id; p.residenteId.value = 'R8';
    p.hora.value = w.eval(`horaInput(new Date(Date.now() - 60000).toISOString())`); p.requestSubmit(); await espera(40);
    w.eval('ACCIONES.conexion()'); await espera(40); const s = db(w).sincronizaciones[0];
    return db(w).enLinea && db(w).cola.length === 0 && s.cargados === 1 && s.duplicados === 1;
  }],
  ['CA-07 · Vigilancia no abre el historial y queda auditado', async () => {
    const w = await abrir('u=u1'); const n = db(w).auditoria.filter(a => a.resultado === 'denegado').length;
    await ir(w, 'historial'); return !!$(w, '.denegado') && db(w).auditoria.filter(a => a.resultado === 'denegado').length === n + 1;
  }],
  ['CA-07 · Soporte no descarga copias con datos personales', async () => {
    const w = await abrir('u=u3'); w.eval(`ACCIONES['descargar-respaldo']()`); await espera(30); return db(w).auditoria[0].resultado === 'denegado';
  }],
  ['CA-07 · Corrección con motivo guarda el historial de cambios', async () => {
    const w = await abrir('u=u2'); await ir(w, 'historial'); const v = db(w).visitas.find(x => x.salida);
    w.eval(`ACCIONES.corregir({ id: '${v.id}' })`); await espera(40);
    const m = $(w, '#modal-form'); m.tipo.value = 'contratista'; m.motivo.value = 'Se registró con el tipo equivocado'; m.requestSubmit(); await espera(60);
    const x = db(w).visitas.find(y => y.id === v.id); return x.cambios.length >= 1 && db(w).auditoria[0].accion === 'Corrección de registro';
  }],
  ['CA-06 · El reporte coincide con la base de datos', async () => {
    const w = await abrir('u=u2'); await ir(w, 'reportes');
    return w.eval('listaReporte().length === contarEnBase(filtroReporte)') && $(w, '#contenido').innerText.includes('Coinciden');
  }],
  ['CA-06 · El Excel (CSV) tiene BOM y las mismas filas', async () => {
    const w = await abrir('u=u2'); await ir(w, 'reportes'); let blob = null;
    w.URL.createObjectURL = b => { blob = b; return 'blob:x'; }; w.HTMLAnchorElement.prototype.click = function () { };
    w.eval('ACCIONES.excel()'); await espera(30);
    const bytes = new Uint8Array(await blob.arrayBuffer()); const filas = (await blob.text()).split('\r\n').length - 1;
    return bytes[0] === 0xEF && bytes[1] === 0xBB && bytes[2] === 0xBF && filas === w.eval('listaReporte().length');
  }],
  ['CA-08 · Rendimiento: percentil 95 ≤ 3 segundos', async () => {
    const w = await abrir('u=u3'); w.eval('ACCIONES.rendimiento()'); await espera(80); return db(w).pruebas[0].cumple === true;
  }],
  ['Respaldo: la copia se restaura completa', async () => {
    const w = await abrir('u=u3'); w.eval(`ACCIONES['probar-restauracion']()`); await espera(40); return db(w).restauraciones[0].ok === true;
  }],
  ['HU-01 · Documento ya registrado con otro nombre: avisa y no guarda al cancelar', async () => {
    const w = await abrir(); const n = db(w).visitas.length;
    await ingreso(w, { nombre: 'Pedro Gómez', numDoc: '1000000200', decision: 'aprobada' });
    const avisa = !!$(w, '.modal-caja') && $(w, '.modal-caja').innerText.includes('Valentina Ríos');
    $(w, '#modal-cancelar').click(); await espera(40); return avisa && db(w).visitas.length === n;
  }],
  ['HU-02 · Placa normalizada, placa inválida rechazada y búsqueda por placa', async () => {
    const w = await abrir(); await ingreso(w, { buscar: 'Santiago', anfitrion: 'R4', decision: 'aprobada', placa: 'abc 123' });
    const ok1 = ultimaVisita(w).placa === 'ABC123'; const n = db(w).visitas.length;
    await ingreso(w, { buscar: 'Natalia', anfitrion: 'R8', decision: 'aprobada', placa: '12ABC' });
    const ok2 = db(w).visitas.length === n && aviso(w).includes('placa no es válida');
    const ok3 = w.eval(`visitasFiltradas({ ...filtroInicial(), texto: 'abc123' }).length`) === 1;
    return ok1 && ok2 && ok3;
  }],
  ['HU-03 · Filtro de la auditoría por usuario', async () => {
    const w = await abrir('u=u2'); await ir(w, 'auditoria'); const f = $(w, 'form[data-form="filtro-auditoria"]');
    f.usuario.value = 'Sistema'; f.requestSubmit(); await espera(40);
    return $(w, '.tabla-scroll').querySelectorAll('tr').length - 1 === db(w).auditoria.filter(a => a.usuario === 'Sistema').length;
  }],
  ['HU-04 · Anonimización según el plazo de conservación', async () => {
    const w = await abrir('u=u2'); w.eval('db.config.conservacionDias = 3'); await ir(w, 'configuracion');
    const p = w.eval(`ACCIONES['aplicar-conservacion']()`); await espera(40); await modal(w); await p; await espera(40);
    return db(w).personas.some(x => x.nombre === 'Anonimizado') && db(w).auditoria[0].accion === 'Plazo de conservación aplicado'
      && db(w).personas.filter(x => x.tipo === 'residente').every(x => x.nombre !== 'Anonimizado');
  }],
  ['HU-05 · Sin aceptar el aviso de privacidad no se guardan los datos', async () => {
    const w = await abrir(); const n = db(w).personas.length;
    await ingreso(w, { nombre: 'No Acepta', numDoc: '90000077', decision: 'aprobada', acepta: false }); return db(w).personas.length === n;
  }],
  ['Las 11 pantallas se dibujan para el rol con permiso', async () => {
    const w = await abrir('u=u2'); const pantallas = ['porteria', 'alertas', 'contingencia', 'historial', 'reportes', 'residentes', 'indicadores', 'auditoria', 'configuracion', 'rendimiento', 'respaldo'];
    for (const p of pantallas) { await ir(w, p); if (!$(w, '#contenido .tarjeta') || $(w, '.denegado')) return false; }
    return true;
  }],
  ['Los datos se conservan al volver a abrir la aplicación', async () => {
    const w = await abrir(); await ingreso(w, { nombre: 'Persiste Uno', numDoc: '90000055', decision: 'aprobada' });
    const id = ultimaVisita(w).id;
    const w2 = await new Promise(res => { marco.onload = async () => { await espera(60); res(marco.contentWindow); }; marco.src = `../index.html?t=${Date.now()}`; });
    return db(w2).visitas.some(v => v.id === id);
  }],
];

(async function ejecutar() {
  const errores = [];
  marco.contentWindow?.addEventListener?.('error', e => errores.push(e.message));
  for (const [nombre, prueba] of PRUEBAS) {
    let ok = false, detalle = '';
    try { ok = await prueba(); } catch (e) { detalle = ' — ' + e.message; }
    resultados.push({ nombre, ok, detalle });
  }
  const fallas = resultados.filter(r => !r.ok).length;
  document.getElementById('resultados').textContent = resultados.map(r => `${r.ok ? 'PASA ' : 'FALLA'}  ${r.nombre}${r.detalle}`).join('\n')
    + `\n\nTotal: ${resultados.length} pruebas, ${fallas} fallas.`;
  document.title = `Regresión: ${resultados.length - fallas}/${resultados.length}`;
  document.body.dataset.terminado = 'si';
  marco.remove();
})();
