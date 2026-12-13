/* [reingeniería] Capa: Controladores. Pre-autorizaciones, configuración, plazo de conservación (HU-04) y restablecimiento. Origen: app.js, líneas 971-1031. */
'use strict';
FORMULARIOS.preaut = form => {
  if (!puede(['administracion'])) return denegarAccion('crear pre-autorizaciones');
  const f = Object.fromEntries(new FormData(form));
  if (f.hasta < f.desde) return aviso('La fecha final no puede ser anterior a la inicial.', 'error');
  const p = { id: 'PA-' + pad(sig('preaut'), 3), personaId: f.personaId, residenteId: f.residenteId, desde: f.desde, hasta: f.hasta, creadaPor: usuario().nombre, revocada: false };
  db.preautorizaciones.push(p);
  auditar('Pre-autorización creada', `${p.id}: ${nombreP(p.personaId)} → ${residente(p.residenteId).unidad} (${p.desde} a ${p.hasta})`);
  guardar(); render(); aviso(`Pre-autorización ${p.id} guardada.`, 'ok');
};
ACCIONES.revocar = async d => {
  if (!puede(['administracion'])) return denegarAccion('revocar pre-autorizaciones');
  const p = db.preautorizaciones.find(x => x.id === d.id);
  if (!await confirmar('Revocar pre-autorización', `¿Revocar la pre-autorización de ${nombreP(p.personaId)}? Queda en el historial como revocada.`, 'Revocar')) return;
  p.revocada = true;
  auditar('Pre-autorización revocada', p.id);
  guardar(); render();
};

FORMULARIOS.config = form => {
  if (!puede(['administracion', 'soporte'])) return denegarAccion('cambiar la configuración');
  const f = Object.fromEntries(new FormData(form));
  const cambios = [];
  for (const k of ['umbralPermanenciaMin', 'maxIngresosDia', 'conservacionDias']) {
    const n = parseInt(f[k], 10);
    if (Number.isNaN(n)) return aviso('Revise los valores numéricos.', 'error');
    if (n !== db.config[k]) { cambios.push(`${k}: ${db.config[k]} → ${n}`); db.config[k] = n; }
  }
  if (!cambios.length) return aviso('No cambió ningún parámetro.', 'info');
  auditar('Configuración modificada', cambios.join('; '));
  guardar(); render(); aviso('Parámetros guardados.', 'ok');
};
ACCIONES['aplicar-conservacion'] = async () => {
  if (!puede(['administracion'])) return denegarAccion('aplicar el plazo de conservación');
  const limite = Date.now() - db.config.conservacionDias * 864e5;
  const candidatos = db.personas.filter(p => {
    if (p.tipo === 'residente' || p.nombre === 'Anonimizado') return false;
    const visitas = db.visitas.filter(v => v.personaId === p.id && v.entrada);
    if (!visitas.length || db.visitas.some(v => v.personaId === p.id && estadoVisita(v) === 'dentro')) return false;
    const ultimaVisita = Math.max(...visitas.map(v => new Date(v.entrada).getTime()));
    return ultimaVisita < limite;
  });
  if (!candidatos.length) return aviso('No hay personas que cumplan el plazo de conservación.', 'info');
  if (!await confirmar('Aplicar plazo de conservación', `Se anonimizarán ${candidatos.length} persona(s): el nombre cambiará a «Anonimizado» y se eliminará el documento. Los residentes no se modificarán.`, 'Aplicar')) return;
  candidatos.forEach(p => {
    p.nombre = 'Anonimizado';
    p.tipoDoc = '';
    p.numDoc = '';
  });
  auditar('Plazo de conservación aplicado', `${candidatos.length} persona(s) anonimizadas. Plazo: ${db.config.conservacionDias} días.`);
  guardar();
  render();
  aviso(`${candidatos.length} persona(s) anonimizadas.`, 'ok');
};
ACCIONES.restablecer = async () => {
  if (!puede(['administracion'])) return denegarAccion('restablecer los datos');
  if (!await confirmar('Restablecer datos', 'Se borrarán los cambios hechos en este navegador y se cargarán de nuevo los datos ficticios iniciales.', 'Restablecer')) return;
  db = semilla(); guardar();
  filtroHistorial = filtroReporte = null;
  irA('porteria'); aviso('Datos de demostración restablecidos.', 'ok');
};

