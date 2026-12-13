/* [reingeniería] Capa: Controladores. Correcciones del historial, filtros y exportación de reportes (Excel y PDF). Origen: app.js, líneas 878-957. */
'use strict';
ACCIONES.corregir = async d => {
  if (!puede(['administracion'])) return denegarAccion('corregir registros');
  const v = db.visitas.find(x => x.id === d.id);
  const r = await abrirModal(`Corregir ${v.id} · ${nombreP(v.personaId)}`, `
    <label>Residente anfitrión <select name="residenteId"><option value="">— Sin anfitrión —</option>${residentesOpts(v.residenteId)}</select></label>
    <label>Tipo de persona <select name="tipo">${opciones(TIPOS, v.tipo)}</select></label>
    <div class="fila"><label>Entrada <input type="datetime-local" name="entrada" value="${horaInput(v.entrada)}"></label>
    <label>Salida <input type="datetime-local" name="salida" value="${horaInput(v.salida)}"></label></div>
    <label>Motivo de la corrección (obligatorio) <textarea name="motivo" required minlength="5" rows="2"></textarea></label>
    <p class="nota">Se guardan el valor anterior, el nuevo, el usuario, la fecha y el motivo. El historial no se borra.</p>`, 'Guardar corrección');
  if (r === null) return;
  const nuevos = { residenteId: r.residenteId || null, tipo: r.tipo, entrada: deInput(r.entrada), salida: deInput(r.salida) };
  if (nuevos.entrada && nuevos.salida && new Date(nuevos.salida) < new Date(nuevos.entrada)) return aviso('La salida no puede ser anterior a la entrada.', 'error');
  if (nuevos.salida && !nuevos.entrada) return aviso('No puede haber salida sin entrada.', 'error');
  const etiquetas = { residenteId: 'Anfitrión', tipo: 'Tipo de persona', entrada: 'Entrada', salida: 'Salida' };
  const mostrar = (k, val) => k === 'residenteId' ? (residente(val) ? residente(val).unidad : '—') : k === 'tipo' ? TIPOS[val] : fmt(val);
  let n = 0;
  for (const k of Object.keys(nuevos)) {
    const antes = v[k] ?? null;
    const misma = (k === 'entrada' || k === 'salida') ? horaInput(antes) === horaInput(nuevos[k]) : antes === nuevos[k];
    if (misma) continue;
    v.cambios.push({ fecha: ahora(), usuario: usuario().nombre, campo: etiquetas[k], anterior: mostrar(k, antes), nuevo: mostrar(k, nuevos[k]), motivo: r.motivo.trim() });
    auditar('Corrección de registro', `${v.id} · ${etiquetas[k]}: «${mostrar(k, antes)}» → «${mostrar(k, nuevos[k])}». Motivo: ${r.motivo.trim()}`);
    v[k] = nuevos[k]; n++;
  }
  if (!n) return aviso('No cambió ningún dato.', 'info');
  guardar(); render(); aviso(`Corrección guardada (${n} campo(s)).`, 'ok');
};
ACCIONES['ver-cambios'] = d => {
  const v = db.visitas.find(x => x.id === d.id);
  abrirModal(`Historial de cambios de ${v.id}`, `<table><tr><th>Fecha</th><th>Usuario</th><th>Campo</th><th>Anterior</th><th>Nuevo</th><th>Motivo</th></tr>
    ${v.cambios.map(c => `<tr><td>${fmt(c.fecha)}</td><td>${esc(c.usuario)}</td><td>${esc(c.campo)}</td><td>${esc(c.anterior)}</td><td>${esc(c.nuevo)}</td><td>${esc(c.motivo)}</td></tr>`).join('')}</table>`, '', true);
};

FORMULARIOS['filtro-historial'] = form => { filtroHistorial = Object.fromEntries(new FormData(form)); render(); };
FORMULARIOS['filtro-reporte'] = form => {
  const f = Object.fromEntries(new FormData(form));
  if (f.hasta < f.desde) return aviso('La fecha final no puede ser anterior a la inicial.', 'error');
  filtroReporte = f; render();
};
FORMULARIOS['filtro-auditoria'] = form => {
  const f = Object.fromEntries(new FormData(form));
  if (f.desde && f.hasta && f.hasta < f.desde) return aviso('La fecha «hasta» no puede ser anterior a «desde».', 'error');
  filtroAuditoria = { usuario: f.usuario, desde: f.desde, hasta: f.hasta };
  render();
};
ACCIONES['limpiar-auditoria'] = () => { filtroAuditoria = { usuario: '', desde: '', hasta: '' }; render(); };
function listaReporte() { filtroReporte = filtroReporte || filtroInicial(); return visitasFiltradas({ ...filtroReporte, texto: '', estado: '' }); }
ACCIONES.excel = () => {
  const lista = listaReporte();
  const celda = c => `"${String(c).replace(/"/g, '""')}"`;
  const csv = '﻿' + [COLS_REPORTE, ...filasReporte(lista)].map(r => r.map(celda).join(';')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  a.download = `reporte_accesos_${filtroReporte.desde}_a_${filtroReporte.hasta}.csv`;
  document.body.appendChild(a); a.click(); a.remove();
  auditar('Reporte exportado', `Excel (CSV) · ${lista.length} registros · ${filtroReporte.desde} a ${filtroReporte.hasta}`);
  guardar(); aviso(`Reporte descargado con ${lista.length} registros.`, 'ok');
};
ACCIONES.pdf = () => {
  const lista = listaReporte();
  const { porTipo } = resumenReporte(lista);
  $('#impresion').innerHTML = `<h2>Reporte de accesos · ${filtroReporte.desde} a ${filtroReporte.hasta}</h2>
    <p>Generado el ${fmt(ahora())} por ${esc(usuario().nombre)}. Total: ${lista.length} registros.
    ${Object.entries(porTipo).map(([k, n]) => `${TIPOS[k]}: ${n}`).join(' · ')}</p>${tablaReporte(lista)}
    <p>Prototipo con datos ficticios.</p>`;
  auditar('Reporte exportado', `PDF · ${lista.length} registros · ${filtroReporte.desde} a ${filtroReporte.hasta}`);
  guardar();
  window.print();
};
ACCIONES['imprimir-formato'] = () => {
  const filas = Array.from({ length: 20 }, (_, i) => `<tr><td>F-${pad(i + 1, 4)}</td><td></td><td></td><td></td><td></td><td></td><td></td><td></td></tr>`).join('');
  $('#impresion').innerHTML = `<h2>Formato de contingencia · Registro de accesos sin internet</h2>
    <p>Fecha: ____________ Portería: ____________ Vigilante: ______________________</p>
    <table><tr><th>Folio</th><th>Hora</th><th>Nombre</th><th>Documento</th><th>Tipo de persona</th><th>Anfitrión (unidad)</th><th>¿Autorizó? Sí/No</th><th>Hora de salida</th></tr>${filas}</table>
    <p>Al volver la conexión, transcriba cada folio en «Contingencia sin internet» y guarde este formato como soporte.</p>`;
  auditar('Formato de contingencia impreso', 'Folios F-0001 a F-0020');
  guardar();
  window.print();
};
