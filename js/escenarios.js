/* [reingeniería] Capa: Soporte de documentación. Escenarios para capturas de pantalla (?escenario=...). Origen: app.js, líneas 1137-1168. */
'use strict';
/* ---------- Escenarios para capturas de pantalla (?escenario=...) ---------- */
function prepararEscenario(nombre) {
  const P = n => db.personas.find(p => p.nombre === n).id;
  const entradaCola = (persona, rid, minutos, folio, origen = 'contingencia') => encolar({
    folio, tipo: 'entrada', personaId: P(persona), residenteId: rid, tipoPersona: persona === 'Felipe Duque' ? 'domiciliario' : 'visitante', entra: true,
    horaCaptura: new Date(Date.now() - minutos * 6e4).toISOString(), origen,
    aut: { estado: 'aprobada', quien: residente(rid).nombre, canal: origen === 'papel' ? 'Formato en papel' : 'Citófono', fecha: ahora(), cotejo: true }
  });
  if (nombre === 'sinconexion' || nombre === 'sincronizado') {
    db.enLinea = false;
    entradaCola('Natalia Zuluaga', 'R8', 25, 'C-' + pad(sig('contingencia'), 4));
    entradaCola('Felipe Duque', 'R7', 18, 'C-' + pad(sig('contingencia'), 4));
    entradaCola('Natalia Zuluaga', 'R8', 24, 'F-0001', 'papel');
    if (nombre === 'sincronizado') { db.enLinea = true; sincronizar(); }
  }
  if (nombre === 'alertas') {
    const v = db.visitas.find(x => estadoVisita(x) === 'pendiente');
    v.autorizacion = { ...v.autorizacion, estado: 'excepcion', quien: usuario().nombre, fecha: ahora(), motivo: 'Emergencia médica reportada por el residente' };
    v.entrada = ahora();
    alerta('sin_autorizacion', `${nombreP(v.personaId)} ingresó sin autorización del residente (${v.id}). Motivo: Emergencia médica reportada por el residente`, v.id);
    alerta('repetido', `Mateo López registró un nuevo ingreso con una visita abierta. Motivo: Segundo pedido para otra unidad`, null);
    alerta('frecuencia', 'Felipe Duque ha ingresado 4 veces hoy sin pre-registro (máximo configurado: 3).', null);
  }
  if (nombre === 'correccion') {
    const v = db.visitas.find(x => x.salida && x.tipo === 'contratista');
    v.cambios.push({ fecha: ahora(), usuario: 'Administración (ficticio)', campo: 'Salida', anterior: fmt(v.salida), nuevo: fmt(new Date(new Date(v.salida).getTime() + 15 * 6e4).toISOString()), motivo: 'El guarda registró la salida 15 minutos tarde; se verificó con la minuta.' });
    v.salida = new Date(new Date(v.salida).getTime() + 15 * 6e4).toISOString();
  }
  if (nombre === 'denegado') { /* basta con abrir una pantalla sin permiso */ }
  guardar();
}

