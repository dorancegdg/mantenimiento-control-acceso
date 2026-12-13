/* [reingeniería] Capa: Controladores. Acciones y formularios de la portería: ingreso, autorización, excepción, salida y alertas. Origen: app.js, líneas 667-877. */
'use strict';
/* ---------- Acciones ---------- */
const ACCIONES = {};
const FORMULARIOS = {};

ACCIONES.conexion = () => {
  if (db.enLinea) {
    db.enLinea = false;
    auditar('Caída de internet simulada', 'Se activa el procedimiento de contingencia');
    guardar(); render();
    aviso('Sin conexión. Los registros irán a la cola de contingencia.', 'info');
  } else {
    db.enLinea = true;
    const res = sincronizar();
    guardar(); render();
    aviso(`Conexión restablecida. Cargados: ${res.cargados}. Duplicados descartados: ${res.duplicados}.`, 'ok');
  }
};

ACCIONES['elegir-persona'] = d => {
  const p = persona(d.id);
  $('#f-personaId').value = p.id;
  $('#f-tipo').value = p.tipo;
  $('#persona-nueva').disabled = true;
  $('#f-buscar').value = '';
  $('#resultados-busqueda').innerHTML = `<div class="seleccion"><span>Seleccionado: <b>${esc(p.nombre)}</b> (${esc(p.tipoDoc)} ${esc(p.numDoc)})</span>
    <button type="button" class="mini" data-accion="quitar-persona">Quitar</button></div>`;
  mostrarPreautorizacion();
};
ACCIONES['quitar-persona'] = () => {
  $('#f-personaId').value = '';
  $('#persona-nueva').disabled = false;
  $('#resultados-busqueda').innerHTML = '';
  mostrarPreautorizacion();
};
function buscarPersonas(q) {
  const caja = $('#resultados-busqueda');
  q = q.trim().toLowerCase();
  if (q.length < 2) { caja.innerHTML = ''; return; }
  const r = externos().filter(p => p.nombre.toLowerCase().includes(q) || p.numDoc.includes(q)).slice(0, 6);
  caja.innerHTML = r.length
    ? r.map(p => `<button type="button" data-accion="elegir-persona" data-id="${p.id}">${esc(p.nombre)} · ${esc(p.tipoDoc)} ${esc(p.numDoc)} · ${TIPOS[p.tipo]}</button>`).join('')
    : '<p class="nota">No está registrada. Complete los datos de persona nueva.</p>';
}
function mostrarPreautorizacion() {
  const caja = $('#info-preaut');
  if (!caja) return;
  const pid = $('#f-personaId').value, rid = $('#f-anfitrion').value;
  const pre = pid && rid ? preautorizacionVigente(pid, rid) : null;
  caja.innerHTML = pre ? `<div class="banner info">✔ Pre-autorizada por ${esc(residente(rid).nombre)} hasta el ${pre.hasta}. No requiere llamar al residente.</div>` : '';
  $('#bloque-autorizacion').disabled = !!pre;
}
function cambiarTipo() {
  const res = $('#f-tipo').value === 'residente';
  $('#bloque-residente').hidden = !res;
  $('#bloque-externo').hidden = res;
}

FORMULARIOS.ingreso = async form => {
  const f = Object.fromEntries(new FormData(form));
  const cotejo = $('#f-cotejo').checked;
  const ts = ahora();
  // HU-02: placa opcional, en mayúsculas y sin espacios ni guiones; carro ABC123 o moto ABC12 / ABC12D.
  const placa = (f.placa || '').toUpperCase().replace(/[\s-]/g, '');
  if (placa && !/^[A-Z]{3}(\d{3}|\d{2}[A-Z]?)$/.test(placa)) return aviso('La placa no es válida. Use el formato de carro (ABC123) o de moto (ABC12 o ABC12D).', 'error');
  let personaId, residenteId, aut;
  if (f.tipo === 'residente') {
    const r = residente(f.residenteEntra);
    personaId = db.personas.find(p => p.residenteId === r.id).id;
    residenteId = r.id;
    aut = { estado: 'residente', quien: r.nombre, canal: '—', fecha: ts, cotejo: true };
  } else {
    personaId = f.personaId;
    if (!personaId) {
      const nombre = (f.nombre || '').trim(), numDoc = (f.numDoc || '').trim();
      if (!nombre || !numDoc) return aviso('Busque a la persona o escriba su nombre y número de documento.', 'error');
      if (!/^[A-Za-z0-9]{4,15}$/.test(numDoc)) return aviso('El número de documento debe tener entre 4 y 15 letras o números, sin espacios.', 'error');
      // HU-01: el número se compara sin distinguir mayúsculas para no crear duplicados.
      const existe = db.personas.find(p => p.tipoDoc === f.tipoDoc && p.numDoc.toUpperCase() === numDoc.toUpperCase());
      if (existe) {
        // HU-01: si el documento ya existe con otro nombre, se avisa antes de usar el registro.
        if (normalizarNombre(existe.nombre) !== normalizarNombre(nombre)) {
          const misma = await confirmar('Documento ya registrado',
            `El documento ${f.tipoDoc} ${numDoc} ya está registrado a nombre de ${existe.nombre}, no de ${nombre}. ` +
            'Si es la misma persona, se usará el registro existente. Si no lo es, cancele y verifique el documento.', 'Es la misma persona');
          if (!misma) return aviso('Registro cancelado: verifique el documento. No se guardó nada.', 'info');
          auditar('Documento con nombre distinto', `${f.tipoDoc} ${numDoc}: registrado como «${existe.nombre}», digitado como «${nombre}». Se usó el registro existente.`);
        }
        personaId = existe.id;
      } else {
        // HU-05: sin aceptación del aviso no se guardan los datos ni se registra la entrada.
        if (!f.aceptaPrivacidad) return aviso('La persona no aceptó el aviso de privacidad: no se guardan sus datos ni se registra la entrada.', 'error');
        const privacidad = { aceptada: true, fecha: ahora(), version: AVISO_PRIVACIDAD.version };
        const p = { id: 'P' + sig('persona'), nombre, tipoDoc: f.tipoDoc, numDoc, tipo: f.tipo, privacidad };
        db.personas.push(p); personaId = p.id;
        auditar('Persona registrada', `${p.nombre} (${p.tipoDoc} ${p.numDoc}) · ${TIPOS[p.tipo]}`);
        auditar('Aviso de privacidad aceptado', `${p.nombre} · versión ${privacidad.version} · ${fmt(privacidad.fecha)}`);
      }
    }
    if (!f.residenteId) return aviso('Seleccione al residente anfitrión.', 'error');
    residenteId = f.residenteId;
    const pre = preautorizacionVigente(personaId, residenteId);
    if (pre) aut = { estado: 'preautorizada', quien: residente(residenteId).nombre + ' (pre-autorización)', canal: 'Pre-registro', fecha: ts, cotejo };
    else {
      if (!f.decision) return aviso('Registre la decisión del residente: aprobó, rechazó o sin respuesta.', 'error');
      aut = { estado: f.decision, quien: f.decision === 'pendiente' ? null : residente(residenteId).nombre, canal: f.canal, fecha: f.decision === 'pendiente' ? null : ts, cotejo };
    }
    if (['aprobada', 'preautorizada'].includes(aut.estado) && !cotejo) return aviso('Antes de registrar la entrada, coteje el documento y marque la casilla.', 'error');
  }
  const entra = ['aprobada', 'preautorizada', 'residente'].includes(aut.estado);
  if (entra) {
    const abierta = db.visitas.find(v => v.personaId === personaId && estadoVisita(v) === 'dentro');
    if (abierta) {
      const motivo = await pedirTexto('Ingreso repetido', `${nombreP(personaId)} ya tiene una visita abierta (${abierta.id}, entrada ${fmt(abierta.entrada)}). Revise antes de continuar. Si de todas formas debe registrar el ingreso (por ejemplo, una emergencia), escriba el motivo.`, 'Registrar de todas formas');
      if (motivo === null) return aviso('Registro cancelado. Revise la visita abierta antes de continuar.', 'info');
      alerta('repetido', `${nombreP(personaId)} registró un nuevo ingreso con la visita ${abierta.id} abierta. Motivo: ${motivo}`, abierta.id);
      auditar('Ingreso repetido aceptado', `Visita abierta ${abierta.id}. Motivo: ${motivo}`);
    }
  }
  if (inicioRegistro) { db.tiemposRegistro.push(Math.max(1, Math.round((Date.now() - inicioRegistro) / 1000))); inicioRegistro = null; }
  if (!db.enLinea) {
    const folio = 'C-' + pad(sig('contingencia'), 4);
    encolar({ folio, tipo: 'entrada', personaId, residenteId, tipoPersona: f.tipo, aut, entra, horaCaptura: ts, origen: 'contingencia', placa });
    guardar(); render();
    return aviso(`Sin conexión: registro guardado con el folio ${folio}. Se cargará al volver la conexión.`, 'info');
  }
  const v = nuevaVisita({ personaId, residenteId, tipo: f.tipo, aut, entrada: entra ? ts : null, placa });
  auditar(entra ? 'Entrada registrada' : 'Visita registrada sin entrada', `${v.id} · ${nombreP(personaId)} · ${AUT[aut.estado]}${placa ? ' · placa ' + placa : ''}`);
  if (entra) revisarFrecuencia(personaId);
  guardar(); render();
  if (entra) aviso(`Entrada registrada. Visita ${v.id}.`, 'ok');
  else if (aut.estado === 'rechazada') aviso(`Visita ${v.id} rechazada: no se registra el ingreso. Siga el protocolo del conjunto.`, 'info');
  else aviso(`Visita ${v.id} pendiente: no se marca como autorizada.`, 'info');
};

function exigirEnLinea() {
  if (db.enLinea) return true;
  aviso('Sin conexión: registre el movimiento como nuevo registro (va a la cola) o use el formato en papel.', 'error');
  return false;
}
ACCIONES.aprobar = async d => {
  if (!exigirEnLinea()) return;
  const v = db.visitas.find(x => x.id === d.id);
  if (!await confirmar('Registrar aprobación', `¿El residente aprobó la visita de ${nombreP(v.personaId)} y usted cotejó el documento físico con los datos declarados?`, 'Sí, registrar entrada')) return;
  const ts = ahora();
  v.autorizacion = { ...v.autorizacion, estado: 'aprobada', quien: residente(v.residenteId).nombre, fecha: ts, cotejo: true };
  v.entrada = ts;
  auditar('Entrada registrada', `${v.id} · ${nombreP(v.personaId)} · aprobada después de estar pendiente`);
  revisarFrecuencia(v.personaId);
  guardar(); render(); aviso(`Entrada registrada. Visita ${v.id}.`, 'ok');
};
ACCIONES.rechazar = d => {
  if (!exigirEnLinea()) return;
  const v = db.visitas.find(x => x.id === d.id);
  v.autorizacion = { ...v.autorizacion, estado: 'rechazada', quien: residente(v.residenteId).nombre, fecha: ahora() };
  auditar('Visita rechazada', `${v.id} · ${nombreP(v.personaId)}`);
  guardar(); render(); aviso(`Visita ${v.id} rechazada: no se registra el ingreso.`, 'info');
};
ACCIONES.excepcion = async d => {
  if (!exigirEnLinea()) return;
  const v = db.visitas.find(x => x.id === d.id);
  const motivo = await pedirTexto('Ingreso por excepción', `La visita de ${nombreP(v.personaId)} no tiene autorización del residente. Solo registre el ingreso si el protocolo del conjunto lo permite (por ejemplo, una emergencia) y escriba el motivo.`, 'Registrar excepción');
  if (motivo === null) return;
  const ts = ahora();
  v.autorizacion = { ...v.autorizacion, estado: 'excepcion', quien: usuario().nombre, fecha: ts, motivo };
  v.entrada = ts;
  alerta('sin_autorizacion', `${nombreP(v.personaId)} ingresó sin autorización del residente (${v.id}). Motivo: ${motivo}`, v.id);
  auditar('Ingreso por excepción', `${v.id} · Motivo: ${motivo}`);
  guardar(); render(); aviso('Ingreso por excepción registrado y alerta generada para revisión.', 'info');
};
ACCIONES.salida = d => {
  const v = db.visitas.find(x => x.id === d.id);
  if (!db.enLinea) {
    const folio = 'C-' + pad(sig('contingencia'), 4);
    encolar({ folio, tipo: 'salida', visitaId: v.id, horaCaptura: ahora(), origen: 'contingencia' });
    v.salidaPendiente = folio;
    guardar(); render();
    return aviso(`Sin conexión: salida guardada con el folio ${folio}.`, 'info');
  }
  v.salida = ahora(); v.cerradoPor = usuario().nombre;
  auditar('Salida registrada', `${v.id} · ${nombreP(v.personaId)}`);
  guardar(); render(); aviso(`Salida registrada. Visita ${v.id} cerrada.`, 'ok');
};
FORMULARIOS['buscar-salida'] = form => {
  const q = form.q.value.trim().toLowerCase();
  const caja = $('#res-salida');
  if (q.length < 2) return aviso('Escriba al menos 2 letras o números.', 'error');
  const r = db.visitas.filter(v => estadoVisita(v) === 'dentro').filter(v => {
    const p = persona(v.personaId) || {};
    return [v.id, p.nombre, p.numDoc, v.placa].some(x => String(x || '').toLowerCase().includes(q));
  });
  caja.innerHTML = r.length
    ? r.map(v => `<div class="seleccion"><span>${v.id} · ${esc(nombreP(v.personaId))} · entrada ${fmt(v.entrada)}</span><button class="mini" data-accion="salida" data-id="${v.id}">Registrar salida</button></div>`).join('')
    : `<div class="banner info">No hay una visita abierta que coincida con «${esc(q)}». <button class="mini" data-accion="incidencia" data-q="${esc(q)}">Crear incidencia para revisión</button></div>`;
};
ACCIONES.incidencia = async d => {
  const texto = await pedirTexto('Salida sin visita abierta', `No se encontró una visita abierta para «${d.q}». Describa el caso para que la administración lo revise.`, 'Crear incidencia', 'Descripción');
  if (texto === null) return;
  const inc = { id: 'I-' + pad(sig('incidencia'), 4), fecha: ahora(), usuario: usuario().nombre, busqueda: d.q, descripcion: texto, estado: 'Abierta' };
  db.incidencias.unshift(inc);
  auditar('Incidencia creada', `${inc.id}: ${texto}`);
  guardar(); render(); aviso(`Incidencia ${inc.id} creada para revisión administrativa.`, 'ok');
};
ACCIONES['revisar-alerta'] = async d => {
  const a = db.alertas.find(x => x.id === d.id);
  const r = await abrirModal('Revisar alerta', `<p><b>${TIPO_ALERTA[a.tipo]}</b>: ${esc(a.descripcion)}</p><label>Observación (opcional)<textarea name="obs" rows="2"></textarea></label>`, 'Marcar revisada');
  if (r === null) return;
  a.revisada = true; a.revisadaPor = usuario().nombre; a.observacion = (r.obs || '').trim();
  auditar('Alerta revisada', `${a.id}${a.observacion ? ': ' + a.observacion : ''}`);
  guardar(); render();
};

