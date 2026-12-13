/* [reingeniería] Capa: Vista (presentación). Las 11 pantallas del sistema (HTML de cada vista). Origen: app.js, líneas 318-666. */
'use strict';
/* ---------- Vistas ---------- */
const VISTAS = {};

function bannerSinConexion() {
  return db.enLinea ? '' : `<div class="banner error">Sin conexión (simulada). Los registros se guardan en la cola de contingencia con folio numerado y se cargarán al volver la conexión. Si el equipo no funciona, use el formato en papel.</div>`;
}

VISTAS.porteria = () => {
  const activas = db.visitas.filter(v => estadoVisita(v) === 'dentro').sort((a, b) => new Date(a.entrada) - new Date(b.entrada));
  const pendientes = db.visitas.filter(v => estadoVisita(v) === 'pendiente');
  return `${bannerSinConexion()}
  <div class="grid2">
    <section class="tarjeta">
      <h2>Registrar ingreso</h2>
      <form data-form="ingreso" autocomplete="off">
        <label>Tipo de persona <select name="tipo" id="f-tipo">${opciones(TIPOS, 'visitante')}</select></label>
        <div id="bloque-residente" hidden>
          <label>Residente que ingresa <select name="residenteEntra">${residentesOpts()}</select></label>
        </div>
        <div id="bloque-externo">
          <label>Buscar persona registrada (nombre o documento)
            <input id="f-buscar" placeholder="Ej.: Valentina o 1000000200"></label>
          <div id="resultados-busqueda" class="resultados"></div>
          <input type="hidden" name="personaId" id="f-personaId">
          <fieldset id="persona-nueva"><legend>Persona nueva (datos mínimos)</legend>
            <label>Nombre completo <input name="nombre"></label>
            <div class="fila">
              <label>Tipo de documento <select name="tipoDoc"><option>CC</option><option>CE</option><option>TI</option><option>PAS</option></select></label>
              <label>Número <input name="numDoc" inputmode="numeric"></label>
            </div>
            <div class="aviso-privacidad" id="aviso-privacidad">
              <b>Aviso de privacidad (versión ${AVISO_PRIVACIDAD.version})</b>
              <p>${esc(AVISO_PRIVACIDAD.texto)}</p>
            </div>
            <label class="check"><input type="checkbox" name="aceptaPrivacidad" id="f-privacidad"> La persona leyó y aceptó el aviso de privacidad</label>
          </fieldset>
          <label>Residente anfitrión <select name="residenteId" id="f-anfitrion"><option value="">Seleccione…</option>${residentesOpts()}</select></label>
          <div id="info-preaut"></div>
          <fieldset id="bloque-autorizacion"><legend>Autorización del residente</legend>
            <label>Canal <select name="canal"><option>Citófono</option><option>Llamada</option><option>Mensaje</option></select></label>
            <div class="radios">
              <label><input type="radio" name="decision" value="aprobada"> Aprobó</label>
              <label><input type="radio" name="decision" value="rechazada"> Rechazó</label>
              <label><input type="radio" name="decision" value="pendiente"> Sin respuesta</label>
            </div>
          </fieldset>
          <label class="check"><input type="checkbox" name="cotejo" id="f-cotejo"> Cotejé el documento físico con los datos declarados</label>
          <p class="nota">El cotejo es visual: el sistema no certifica la autenticidad del documento ni guarda copia.</p>
        </div>
        <label>Placa del vehículo (opcional) <input name="placa" id="f-placa" maxlength="8" autocapitalize="characters" placeholder="Carro ABC123 · Moto ABC12D"></label>
        <button class="primario" type="submit">Guardar registro</button>
      </form>
    </section>
    <section>
      <div class="tarjeta">
        <h2>Visitas activas (${activas.length})</h2>
        ${activas.length ? `<div class="tabla-scroll"><table><tr><th>ID</th><th>Persona</th><th>Tipo</th><th>Anfitrión</th><th>Placa</th><th>Entrada</th><th>Tiempo dentro</th><th></th></tr>
          ${activas.map(v => `<tr><td>${v.id}</td><td>${esc(nombreP(v.personaId))}</td><td>${TIPOS[v.tipo]}</td><td>${esc(anfitrion(v))}</td><td>${esc(v.placa || '—')}</td>
            <td>${fmt(v.entrada)}</td><td>${duracion(Date.now() - new Date(v.entrada))}</td>
            <td>${v.salidaPendiente ? `<span class="estado e-pendiente">Salida en cola ${esc(v.salidaPendiente)}</span>` : `<button class="mini" data-accion="salida" data-id="${v.id}">Registrar salida</button>`}</td></tr>`).join('')}
          </table></div>` : '<p class="vacio">No hay visitas abiertas.</p>'}
        <form data-form="buscar-salida" class="fila" style="margin-top:12px">
          <label>¿No aparece la visita? Búsquela para registrar la salida <input name="q" placeholder="ID, nombre o documento"></label>
          <button type="submit">Buscar</button>
        </form>
        <div id="res-salida"></div>
      </div>
      <div class="tarjeta">
        <h2>Pendientes de autorización (${pendientes.length})</h2>
        <p class="nota">Una visita pendiente no se marca como autorizada. Registre la decisión cuando el residente responda.</p>
        ${pendientes.length ? `<table><tr><th>ID</th><th>Persona</th><th>Anfitrión</th><th>Desde</th><th>Acciones</th></tr>
          ${pendientes.map(v => `<tr><td>${v.id}</td><td>${esc(nombreP(v.personaId))}<br><small>${esc(documentoP(v.personaId))}</small></td><td>${esc(anfitrion(v))}</td><td>${fmt(v.creado)}</td>
            <td><button class="mini" data-accion="aprobar" data-id="${v.id}">Aprobó</button>
            <button class="mini" data-accion="rechazar" data-id="${v.id}">Rechazó</button>
            <button class="mini peligro" data-accion="excepcion" data-id="${v.id}">Ingreso por excepción</button></td></tr>`).join('')}</table>`
          : '<p class="vacio">No hay visitas pendientes.</p>'}
      </div>
    </section>
  </div>`;
};

VISTAS.alertas = () => {
  const lista = db.alertas;
  return `<section class="tarjeta"><h2>Alertas para revisión humana</h2>
    <p class="nota">Las alertas son señales para revisar, no una conclusión automática de mala conducta.</p>
    ${lista.length ? `<div class="tabla-scroll"><table><tr><th>ID</th><th>Fecha</th><th>Tipo</th><th>Descripción</th><th>Estado</th></tr>
    ${lista.map(a => `<tr><td>${a.id}</td><td>${fmt(a.fecha)}</td><td>${TIPO_ALERTA[a.tipo]}</td><td>${esc(a.descripcion)}</td>
      <td>${a.revisada ? `<span class="estado e-cerrada">Revisada</span><br><small>${esc(a.revisadaPor)}${a.observacion ? ': ' + esc(a.observacion) : ''}</small>`
        : `<button class="mini" data-accion="revisar-alerta" data-id="${a.id}">Marcar revisada</button>`}</td></tr>`).join('')}
    </table></div>` : '<p class="vacio">No hay alertas.</p>'}</section>`;
};

VISTAS.contingencia = () => {
  const ult = db.sincronizaciones[0];
  return `${bannerSinConexion()}
  <section class="tarjeta"><h2>Estado de la conexión</h2>
    <p>Conexión: <b class="${db.enLinea ? 'ok-txt' : 'mal-txt'}">${db.enLinea ? 'En línea' : 'Sin conexión (simulada)'}</b>.
    Registros en cola: <b>${db.cola.length}</b>.</p>
    <div class="fila" style="max-width:640px">
      <button data-accion="conexion">${db.enLinea ? 'Simular caída de internet' : 'Restablecer conexión y sincronizar'}</button>
      <button data-accion="imprimir-formato">Imprimir formato de contingencia en papel</button>
    </div>
  </section>
  <section class="tarjeta"><h2>Cola de contingencia (${db.cola.length})</h2>
    ${db.cola.length ? `<table><tr><th>Folio</th><th>Movimiento</th><th>Persona</th><th>Anfitrión</th><th>Hora real de captura</th><th>Origen</th><th>Registró</th></tr>
      ${db.cola.map(c => `<tr><td>${esc(c.folio)}</td><td>${c.tipo === 'salida' ? 'Salida' : (c.entra ? 'Entrada' : 'Visita sin entrada')}</td>
      <td>${esc(c.tipo === 'salida' ? c.visitaId : nombreP(c.personaId))}</td><td>${c.tipo === 'salida' ? '—' : esc(anfitrion(c))}</td><td>${fmt(c.horaCaptura)}</td>
      <td>${c.origen === 'papel' ? 'Formato en papel' : 'Equipo sin conexión'}</td><td>${esc(c.usuario)}</td></tr>`).join('')}</table>`
      : '<p class="vacio">La cola está vacía.</p>'}
  </section>
  <section class="tarjeta"><h2>Transcribir un registro del formato en papel</h2>
    <form data-form="papel" class="filtros">
      <label>Folio del formato <input name="folio" required placeholder="F-0001"></label>
      <label>Persona <select name="personaId" required>${externos().map(p => `<option value="${p.id}">${esc(p.nombre)} (${p.tipoDoc} ${p.numDoc})</option>`).join('')}</select></label>
      <label>Anfitrión <select name="residenteId" required>${residentesOpts()}</select></label>
      <label>Hora de entrada anotada <input type="datetime-local" name="hora" required value="${horaInput(ahora())}"></label>
      <button type="submit">Agregar a la cola</button>
    </form>
    <p class="nota">Al sincronizar, el sistema descarta los registros que coinciden con uno ya cargado (misma persona y diferencia de hasta 2 minutos).</p>
  </section>
  ${ult ? `<section class="tarjeta"><h2>Última sincronización: ${fmt(ult.fecha)}</h2>
    <p>Cargados: <b>${ult.cargados}</b> · Duplicados descartados: <b>${ult.duplicados}</b></p>
    <table><tr><th>Folio</th><th>Hora real de captura</th><th>Resultado</th><th>Visita</th></tr>
    ${ult.detalle.map(d => `<tr><td>${esc(d.folio)}</td><td>${fmt(d.hora)}</td><td>${esc(d.resultado)}</td><td>${esc(d.visita)}</td></tr>`).join('')}</table></section>` : ''}`;
};

function visitasFiltradas(f) {
  const desde = new Date(f.desde + 'T00:00:00'), hasta = new Date(f.hasta + 'T23:59:59');
  const q = (f.texto || '').trim().toLowerCase();
  return db.visitas.filter(v => {
    const ref = new Date(v.entrada || v.creado);
    if (ref < desde || ref > hasta) return false;
    if (f.estado && estadoVisita(v) !== f.estado) return false;
    if (f.tipo && v.tipo !== f.tipo) return false;
    if (q) {
      const p = persona(v.personaId) || {};
      if (![v.id, p.nombre, p.numDoc, v.placa].some(x => String(x || '').toLowerCase().includes(q))) return false;
    }
    return true;
  }).sort((a, b) => new Date(b.entrada || b.creado) - new Date(a.entrada || a.creado));
}
function filtroInicial() { return { desde: fechaInput(Date.now() - 7 * 864e5), hasta: fechaInput(Date.now()), texto: '', estado: '', tipo: '' }; }

VISTAS.historial = () => {
  filtroHistorial = filtroHistorial || filtroInicial();
  const f = filtroHistorial;
  const lista = visitasFiltradas(f);
  return `<section class="tarjeta"><h2>Historial de visitas</h2>
    <form data-form="filtro-historial" class="filtros">
      <label>Desde <input type="date" name="desde" value="${f.desde}"></label>
      <label>Hasta <input type="date" name="hasta" value="${f.hasta}"></label>
      <label>Buscar <input name="texto" value="${esc(f.texto)}" placeholder="ID, nombre o documento"></label>
      <label>Estado <select name="estado"><option value="">Todos</option>${opciones(ESTADOS, f.estado)}</select></label>
      <button type="submit">Consultar</button>
    </form>
    <p class="nota">${lista.length} visita(s) encontradas. Las correcciones nunca borran el historial: guardan el valor anterior, el nuevo, el usuario, la fecha y el motivo.</p>
    <div class="tabla-scroll"><table><tr><th>ID</th><th>Persona</th><th>Tipo</th><th>Anfitrión</th><th>Autorización</th><th>Entrada</th><th>Salida</th><th>Estado</th><th>Origen</th><th></th></tr>
    ${lista.slice(0, 300).map(v => `<tr><td>${v.id}</td><td>${esc(nombreP(v.personaId))}<br><small>${esc(documentoP(v.personaId))}${v.placa ? ' · Placa ' + esc(v.placa) : ''}</small></td><td>${TIPOS[v.tipo]}</td>
      <td>${esc(anfitrion(v))}</td><td><small>${esc(textoAut(v.autorizacion))}</small></td><td>${fmt(v.entrada)}</td><td>${fmt(v.salida)}</td><td>${chipEstado(v)}</td>
      <td><small>${v.origen === 'en_linea' ? 'En línea' : (v.origen === 'papel' ? 'Papel ' : 'Contingencia ') + esc(v.folio || '')}</small></td>
      <td><button class="mini" data-accion="corregir" data-id="${v.id}">Corregir</button>
      ${v.cambios.length ? `<button class="mini" data-accion="ver-cambios" data-id="${v.id}">Cambios (${v.cambios.length})</button>` : ''}</td></tr>`).join('')}
    </table></div></section>`;
};

function resumenReporte(lista) {
  const porTipo = {}, porEstado = {};
  lista.forEach(v => { porTipo[v.tipo] = (porTipo[v.tipo] || 0) + 1; const e = estadoVisita(v); porEstado[e] = (porEstado[e] || 0) + 1; });
  return { porTipo, porEstado };
}
function contarEnBase(f) {
  // Conteo independiente, recorriendo la base, para conciliar con el reporte.
  let n = 0;
  const desde = new Date(f.desde + 'T00:00:00').getTime(), hasta = new Date(f.hasta + 'T23:59:59').getTime();
  for (const v of db.visitas) {
    const t = new Date(v.entrada || v.creado).getTime();
    if (t >= desde && t <= hasta && (!f.tipo || v.tipo === f.tipo)) n++;
  }
  return n;
}

VISTAS.reportes = () => {
  filtroReporte = filtroReporte || filtroInicial();
  const f = filtroReporte;
  const lista = visitasFiltradas({ ...f, texto: '', estado: '' });
  const { porTipo, porEstado } = resumenReporte(lista);
  const enBase = contarEnBase(f);
  return `<section class="tarjeta"><h2>Reporte de accesos</h2>
    <form data-form="filtro-reporte" class="filtros">
      <label>Desde <input type="date" name="desde" value="${f.desde}"></label>
      <label>Hasta <input type="date" name="hasta" value="${f.hasta}"></label>
      <label>Tipo de persona <select name="tipo"><option value="">Todos</option>${opciones(TIPOS, f.tipo)}</select></label>
      <button type="submit">Generar</button>
      <button type="button" data-accion="excel">Descargar Excel (CSV)</button>
      <button type="button" data-accion="pdf">Descargar PDF</button>
    </form>
    <p>Conciliación: el reporte tiene <b>${lista.length}</b> registro(s) y la base de datos tiene <b>${enBase}</b> para el mismo rango.
      ${lista.length === enBase ? '<span class="ok-txt">✔ Coinciden</span>' : '<span class="mal-txt">✖ No coinciden</span>'}</p>
    <div class="grid-ind" style="margin-bottom:14px">
      <div class="ind"><div class="meta">Por tipo de persona</div>${Object.entries(porTipo).map(([k, n]) => `<div>${TIPOS[k]}: <b>${n}</b></div>`).join('') || '—'}</div>
      <div class="ind"><div class="meta">Por estado</div>${Object.entries(porEstado).map(([k, n]) => `<div>${ESTADOS[k]}: <b>${n}</b></div>`).join('') || '—'}</div>
    </div>
    <div class="tabla-scroll">${tablaReporte(lista)}</div></section>`;
};
function filasReporte(lista) {
  return lista.map(v => [v.id, fmt(v.entrada), fmt(v.salida), nombreP(v.personaId), documentoP(v.personaId), TIPOS[v.tipo], anfitrion(v),
    v.placa || '—', AUT[v.autorizacion.estado], v.autorizacion.quien || '—', v.autorizacion.canal || '—', ESTADOS[estadoVisita(v)],
    v.origen === 'en_linea' ? 'En línea' : 'Contingencia ' + (v.folio || '')]);
}
const COLS_REPORTE = ['ID', 'Entrada', 'Salida', 'Persona', 'Documento', 'Tipo', 'Anfitrión', 'Placa', 'Autorización', 'Autorizó', 'Canal', 'Estado', 'Origen'];
function tablaReporte(lista) {
  return `<table><tr>${COLS_REPORTE.map(c => `<th>${c}</th>`).join('')}</tr>
    ${filasReporte(lista).map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>`;
}

VISTAS.residentes = () => {
  const hoy = Date.now();
  const estadoPA = p => p.revocada ? 'Revocada' : (new Date(p.hasta + 'T23:59:59') < hoy ? 'Vencida' : (new Date(p.desde + 'T00:00:00') > hoy ? 'Programada' : 'Vigente'));
  return `<section class="tarjeta"><h2>Residentes autorizados</h2>
    <table><tr><th>Unidad</th><th>Residente</th><th>Canal de autorización</th></tr>
    ${db.residentes.map(r => `<tr><td>${esc(r.unidad)}</td><td>${esc(r.nombre)}</td><td>${esc(r.canal)}</td></tr>`).join('')}</table></section>
  <section class="tarjeta"><h2>Pre-autorizaciones de visitantes frecuentes</h2>
    <table><tr><th>ID</th><th>Persona</th><th>Anfitrión</th><th>Desde</th><th>Hasta</th><th>Estado</th><th></th></tr>
    ${db.preautorizaciones.map(p => `<tr><td>${p.id}</td><td>${esc(nombreP(p.personaId))}</td><td>${esc(anfitrion(p))}</td><td>${p.desde}</td><td>${p.hasta}</td>
      <td>${estadoPA(p)}</td><td>${p.revocada ? '' : `<button class="mini peligro" data-accion="revocar" data-id="${p.id}">Revocar</button>`}</td></tr>`).join('')}</table>
    <h3 style="margin-top:16px">Nueva pre-autorización</h3>
    <form data-form="preaut" class="filtros">
      <label>Persona <select name="personaId">${externos().map(p => `<option value="${p.id}">${esc(p.nombre)}</option>`).join('')}</select></label>
      <label>Anfitrión <select name="residenteId">${residentesOpts()}</select></label>
      <label>Desde <input type="date" name="desde" required value="${fechaInput(Date.now())}"></label>
      <label>Hasta <input type="date" name="hasta" required value="${fechaInput(Date.now() + 30 * 864e5)}"></label>
      <button type="submit">Guardar</button>
    </form></section>`;
};

function completo(v) {
  const p = persona(v.personaId);
  if (!p || !p.nombre || !v.tipo || !v.autorizacion || !v.autorizacion.estado) return false;
  if (v.tipo !== 'residente' && (!p.numDoc || !v.residenteId)) return false;
  if (v.entrada && v.tipo !== 'residente' && v.autorizacion.estado !== 'excepcion' && !v.autorizacion.cotejo) return false;
  return true;
}
function mediana(a) { if (!a.length) return null; const s = [...a].sort((x, y) => x - y); const m = Math.floor(s.length / 2); return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }

VISTAS.indicadores = () => {
  const total = db.visitas.length;
  const pct = (n, d) => d ? Math.round(n / d * 1000) / 10 : 0;
  const comp = pct(db.visitas.filter(completo).length, total);
  const conEntrada = db.visitas.filter(v => v.entrada);
  const decision = pct(conEntrada.filter(v => ['aprobada', 'preautorizada', 'residente', 'excepcion'].includes(v.autorizacion.estado)).length, conEntrada.length);
  const localizables = pct(db.visitas.filter(v => v.id && v.personaId && (v.entrada || v.creado)).length, total);
  const med = mediana(db.tiemposRegistro);
  const alertasRev = db.alertas.filter(a => a.revisada).length;
  const tarjeta = (titulo, valor, meta, cumple) => `<div class="ind"><div class="meta">${titulo}</div><div class="valor">${valor}</div>
    <div class="meta">${meta}${cumple === undefined ? '' : ` · <span class="${cumple ? 'ok-txt' : 'mal-txt'}">${cumple ? 'Cumple' : 'No cumple'}</span>`}</div></div>`;
  return `<section class="tarjeta"><h2>Indicadores del piloto</h2>
    <p class="nota">Calculados con los datos del prototipo (ficticios). En el piloto se comparan con la línea base medida en el conjunto.</p>
    <div class="grid-ind">
      ${tarjeta('Registros totales', total, 'Visitas en la base de datos')}
      ${tarjeta('Completitud de campos obligatorios', comp + ' %', 'Meta ≥ 98 %', comp >= 98)}
      ${tarjeta('Ingresos con decisión registrada o excepción', decision + ' %', 'Meta 100 %', decision === 100)}
      ${tarjeta('Visitas localizables', localizables + ' %', 'Por ID, persona y fecha · Meta 100 %', localizables === 100)}
      ${tarjeta('Tiempo de registro (mediana)', med === null ? '—' : med + ' s', `${db.tiemposRegistro.length} medición(es) · se compara con la línea base`)}
      ${tarjeta('Alertas revisadas', `${alertasRev} / ${db.alertas.length}`, 'Revisión humana de las alertas')}
      ${tarjeta('Visitas abiertas ahora', db.visitas.filter(v => estadoVisita(v) === 'dentro').length, 'Para conciliar al cambiar de turno')}
      ${tarjeta('Incidencias registradas', db.incidencias.length, 'Salidas no localizadas y otros casos')}
    </div></section>`;
};

VISTAS.auditoria = () => {
  // HU-03: filtros por usuario y por rango de fechas (desde / hasta).
  const f = filtroAuditoria;
  const usuarios = [...new Set(db.auditoria.map(a => a.usuario))].sort((a, b) => a.localeCompare(b, 'es'));
  const desde = f.desde ? new Date(f.desde + 'T00:00:00') : null;
  const hasta = f.hasta ? new Date(f.hasta + 'T23:59:59') : null;
  const lista = db.auditoria.filter(a => {
    if (soloDenegados && a.resultado !== 'denegado') return false;
    if (f.usuario && a.usuario !== f.usuario) return false;
    const t = new Date(a.fecha);
    if (desde && t < desde) return false;
    if (hasta && t > hasta) return false;
    return true;
  });
  return `<section class="tarjeta"><h2>Auditoría</h2>
    <form data-form="filtro-auditoria" class="filtros">
      <label>Usuario <select name="usuario"><option value="">Todos</option>
        ${usuarios.map(u => `<option value="${esc(u)}" ${u === f.usuario ? 'selected' : ''}>${esc(u)}</option>`).join('')}</select></label>
      <label>Desde <input type="date" name="desde" value="${f.desde}"></label>
      <label>Hasta <input type="date" name="hasta" value="${f.hasta}"></label>
      <button type="submit">Consultar</button>
      <button type="button" data-accion="limpiar-auditoria">Limpiar filtros</button>
    </form>
    <label class="check"><input type="checkbox" data-accion="filtro-denegados" ${soloDenegados ? 'checked' : ''}> Ver solo accesos denegados</label>
    <p class="nota">${lista.length} evento(s). Esta bitácora no se puede editar desde la aplicación.</p>
    ${lista.length ? `<div class="tabla-scroll"><table><tr><th>#</th><th>Fecha</th><th>Usuario</th><th>Rol</th><th>Acción</th><th>Detalle</th><th>Resultado</th></tr>
    ${lista.slice(0, 400).map(a => `<tr><td>${a.id}</td><td>${fmt(a.fecha)}</td><td>${esc(a.usuario)}</td><td>${esc(a.rol)}</td><td>${esc(a.accion)}</td><td>${esc(a.detalle)}</td>
      <td>${a.resultado === 'denegado' ? '<span class="estado e-rechazada">Denegado</span>' : '<span class="estado e-cerrada">OK</span>'}</td></tr>`).join('')}
    </table></div>` : '<p class="vacio">No hay eventos que coincidan con los filtros.</p>'}</section>`;
};

VISTAS.configuracion = () => `<section class="tarjeta"><h2>Parámetros de las alertas y los datos</h2>
  <form data-form="config" style="max-width:520px">
    <label>Umbral de permanencia (minutos) <input type="number" name="umbralPermanenciaMin" min="10" max="1440" required value="${db.config.umbralPermanenciaMin}"></label>
    <label>Máximo de ingresos por persona en un día sin pre-registro <input type="number" name="maxIngresosDia" min="1" max="20" required value="${db.config.maxIngresosDia}"></label>
    <label>Plazo de conservación de los datos (días) <input type="number" name="conservacionDias" min="30" max="3650" required value="${db.config.conservacionDias}"></label>
    <p class="nota">El plazo de conservación lo define el responsable del tratamiento de datos del conjunto.</p>
    <button class="primario" type="submit">Guardar parámetros</button>
  </form></section>
  ${usuario().rol === 'administracion' ? `<section class="tarjeta"><h2>Conservación de datos</h2>
    <p>Anonimiza a las personas externas cuya última visita supera el plazo de ${db.config.conservacionDias} días.</p>
    <button class="primario" data-accion="aplicar-conservacion">Aplicar plazo de conservación</button></section>
    <section class="tarjeta"><h2>Datos de demostración</h2>
    <p>Vuelve a cargar los datos ficticios iniciales. Se pierden los cambios hechos en este navegador.</p>
    <button class="peligro" data-accion="restablecer">Restablecer datos de demostración</button></section>` : ''}`;

VISTAS.rendimiento = () => {
  const r = db.pruebas[0];
  return `<section class="tarjeta"><h2>Prueba de rendimiento (CA-08)</h2>
    <p>Genera 10.000 registros sintéticos en memoria y ejecuta 100 consultas por documento y por rango de fechas. No modifica los datos guardados.</p>
    <button class="primario" data-accion="rendimiento">Ejecutar prueba</button>
    ${r ? `<h3 style="margin-top:16px">Resultado del ${fmt(r.fecha)}</h3>
    <table style="max-width:560px"><tr><th>Medida</th><th>Valor</th></tr>
      <tr><td>Registros generados</td><td>${r.registros.toLocaleString('es-CO')}</td></tr>
      <tr><td>Consultas ejecutadas</td><td>${r.consultas}</td></tr>
      <tr><td>Tiempo de generación</td><td>${r.generacionMs} ms</td></tr>
      <tr><td>Tiempo promedio por consulta</td><td>${r.promedioMs} ms</td></tr>
      <tr><td>Percentil 95 por consulta</td><td>${r.p95Ms} ms</td></tr>
      <tr><td>Consulta más lenta</td><td>${r.maxMs} ms</td></tr>
      <tr><td>Criterio: 95 % de las consultas en ≤ 3 segundos</td><td class="${r.cumple ? 'ok-txt' : 'mal-txt'}">${r.cumple ? 'Cumple' : 'No cumple'}</td></tr>
    </table>
    <p class="nota">Prueba hecha en el navegador del equipo. La prueba con 50 usuarios simultáneos se hará sobre el servidor con MySQL.</p>` : ''}</section>`;
};

VISTAS.respaldo = () => {
  const r = db.restauraciones[0];
  const admin = usuario().rol === 'administracion';
  return `<section class="tarjeta"><h2>Respaldo y recuperación</h2>
    <p>En la versión final, la copia se hace cada día, cifrada, y la restauración se prueba cada mes. En el prototipo se puede hacer a mano.</p>
    <div class="fila" style="max-width:760px">
      <button data-accion="probar-restauracion">Probar restauración</button>
      <button data-accion="descargar-respaldo">Descargar copia de seguridad</button>
    </div>
    ${admin ? `<label style="max-width:520px">Restaurar desde una copia (.json) <input type="file" id="f-restaurar" accept=".json,application/json"></label>` : '<p class="nota">El rol de soporte puede probar la restauración, pero no descargar copias con datos personales.</p>'}
    ${r ? `<h3>Última prueba de restauración: ${fmt(r.fecha)}</h3>
    <table style="max-width:560px"><tr><th>Colección</th><th>Original</th><th>Restaurada</th></tr>
    ${r.detalle.map(d => `<tr><td>${esc(d.coleccion)}</td><td>${d.original}</td><td>${d.restaurada}</td></tr>`).join('')}</table>
    <p class="${r.ok ? 'ok-txt' : 'mal-txt'}">${r.ok ? '✔ La copia se restauró completa' : '✖ La copia no coincide con el original'}</p>` : ''}</section>`;
};

