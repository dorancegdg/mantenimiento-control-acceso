/* [reingeniería] Capa: Controladores. Prueba de rendimiento, respaldo, restauración y filtro de accesos denegados. Origen: app.js, líneas 1032-1102. */
'use strict';
ACCIONES.rendimiento = () => {
  const N = 10000, CONSULTAS = 100;
  const nombres = ['Ana', 'Luis', 'Sofía', 'Jorge', 'Paula', 'Andrés', 'Diana', 'Camilo', 'Laura', 'Mateo'];
  const t0 = performance.now();
  const regs = [];
  const base = Date.now();
  for (let i = 0; i < N; i++) {
    regs.push({ id: 'T-' + pad(i + 1), nombre: `${nombres[i % 10]} Prueba ${i}`, numDoc: String(2000000000 + i), entrada: base - ((i * 7919) % (90 * 864e5)), estado: i % 10 ? 'cerrada' : 'dentro' });
  }
  const generacion = performance.now() - t0;
  const tiempos = [];
  for (let q = 0; q < CONSULTAS; q++) {
    const s = performance.now();
    const doc = String(2000000000 + (q * 97) % N);
    const desde = base - ((q % 30) + 1) * 864e5;
    const r = q % 2
      ? regs.filter(x => x.numDoc === doc)
      : regs.filter(x => x.entrada >= desde && x.entrada <= base);
    r.sort((a, b) => b.entrada - a.entrada);
    tiempos.push(performance.now() - s);
  }
  tiempos.sort((a, b) => a - b);
  const red = x => Math.round(x * 100) / 100;
  const res = {
    fecha: ahora(), registros: N, consultas: CONSULTAS, generacionMs: red(generacion),
    promedioMs: red(tiempos.reduce((a, b) => a + b, 0) / CONSULTAS), p95Ms: red(tiempos[Math.ceil(CONSULTAS * 0.95) - 1]), maxMs: red(tiempos[CONSULTAS - 1])
  };
  res.cumple = res.p95Ms <= 3000;
  db.pruebas.unshift(res);
  auditar('Prueba de rendimiento', `${N} registros, ${CONSULTAS} consultas, p95 ${res.p95Ms} ms`);
  guardar(); render(); aviso(`Prueba terminada: percentil 95 = ${res.p95Ms} ms.`, res.cumple ? 'ok' : 'error');
};

const COLECCIONES = ['residentes', 'personas', 'preautorizaciones', 'visitas', 'alertas', 'incidencias', 'auditoria'];
ACCIONES['probar-restauracion'] = () => {
  const copia = JSON.stringify(db);
  const restaurada = JSON.parse(copia);
  const detalle = COLECCIONES.map(c => ({ coleccion: c, original: db[c].length, restaurada: restaurada[c].length }));
  const ok = detalle.every(d => d.original === d.restaurada) && JSON.stringify(restaurada) === copia;
  db.restauraciones.unshift({ fecha: ahora(), ok, detalle });
  auditar('Prueba de restauración', ok ? 'Copia restaurada completa' : 'La copia no coincide');
  guardar(); render(); aviso(ok ? 'Prueba de restauración correcta.' : 'La prueba de restauración falló.', ok ? 'ok' : 'error');
};
ACCIONES['descargar-respaldo'] = () => {
  if (!puede(['administracion'])) return denegarAccion('descargar copias con datos personales');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(db, null, 1)], { type: 'application/json' }));
  a.download = `respaldo_control_acceso_${fechaInput(Date.now())}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  auditar('Copia de seguridad descargada', `${db.visitas.length} visitas`);
  guardar(); aviso('Copia de seguridad descargada.', 'ok');
};
async function restaurarArchivo(input) {
  if (!puede(['administracion'])) return denegarAccion('restaurar copias');
  const archivo = input.files[0];
  if (!archivo) return;
  try {
    const datos = JSON.parse(await archivo.text());
    if (!COLECCIONES.every(c => Array.isArray(datos[c])) || !datos.config || !datos.seq) throw new Error('estructura');
    if (!await confirmar('Restaurar copia', `La copia tiene ${datos.visitas.length} visitas. Reemplazará los datos actuales de este navegador.`, 'Restaurar')) { input.value = ''; return; }
    const sesion = db.sesion;
    db = datos; db.sesion = sesion;
    auditar('Copia restaurada', `${archivo.name} · ${datos.visitas.length} visitas`);
    guardar(); render(); aviso('Copia restaurada.', 'ok');
  } catch (e) {
    input.value = '';
    aviso('El archivo no es una copia válida de este sistema.', 'error');
  }
}
ACCIONES['filtro-denegados'] = (d, el) => { soloDenegados = el.checked; render(); };

