/* [reingeniería] Capa: Servicios (reglas de negocio). Reglas de las visitas: estado, filtros, búsquedas y sincronización de la contingencia. Origen: app.js, líneas 143-185. */
'use strict';
/* ---------- Visitas ---------- */
function nuevaVisita({ personaId, residenteId, tipo, aut, entrada = null, origen = 'en_linea', folio = null, horaCaptura = null, placa = null }) {
  const v = {
    id: 'V-' + pad(sig('visita')), personaId, residenteId: residenteId || null, tipo, autorizacion: aut,
    entrada, salida: null, registradoPor: usuario().nombre, cerradoPor: null, placa: placa || null,
    origen, folio, horaCaptura, creado: ahora(), cambios: []
  };
  db.visitas.push(v);
  return v;
}
function encolar(item) {
  db.cola.push({ ...item, usuario: usuario().nombre });
  auditar('Registro en contingencia', `${item.folio}: ${item.tipo === 'salida' ? 'salida de ' + item.visitaId : nombreP(item.personaId)}`);
}
function sincronizar() {
  const res = { fecha: ahora(), cargados: 0, duplicados: 0, detalle: [] };
  for (const it of db.cola) {
    if (it.tipo === 'salida') {
      const v = db.visitas.find(x => x.id === it.visitaId);
      if (v && !v.salida) {
        v.salida = it.horaCaptura; v.cerradoPor = it.usuario; v.salidaFolio = it.folio; delete v.salidaPendiente;
        res.cargados++; res.detalle.push({ folio: it.folio, resultado: 'Salida cargada', visita: v.id, hora: it.horaCaptura });
      } else {
        res.duplicados++; res.detalle.push({ folio: it.folio, resultado: 'Descartado: la salida ya estaba registrada', visita: it.visitaId, hora: it.horaCaptura });
      }
      continue;
    }
    const dup = it.entra && db.visitas.find(v => v.personaId === it.personaId && v.entrada && Math.abs(new Date(v.entrada) - new Date(it.horaCaptura)) <= 120000);
    if (dup) {
      res.duplicados++; res.detalle.push({ folio: it.folio, resultado: 'Descartado por duplicado', visita: dup.id, hora: it.horaCaptura });
      continue;
    }
    const v = nuevaVisita({ personaId: it.personaId, residenteId: it.residenteId, tipo: it.tipoPersona, aut: it.aut, entrada: it.entra ? it.horaCaptura : null, origen: it.origen, folio: it.folio, horaCaptura: it.horaCaptura, placa: it.placa });
    v.registradoPor = it.usuario; v.sincronizado = ahora();
    res.cargados++; res.detalle.push({ folio: it.folio, resultado: 'Cargado', visita: v.id, hora: it.horaCaptura });
    if (it.entra) revisarFrecuencia(it.personaId);
  }
  db.cola = [];
  db.sincronizaciones.unshift(res);
  auditar('Sincronización', `Cargados: ${res.cargados}. Duplicados descartados: ${res.duplicados}.`);
  return res;
}

