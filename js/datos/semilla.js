/* [reingeniería] Capa: Datos. Datos de demostración ficticios con los que arranca el prototipo. Origen: app.js, líneas 186-248. */
'use strict';
/* ---------- Datos de demostración (ficticios) ---------- */
function semilla() {
  db = {
    seq: {}, config: { umbralPermanenciaMin: 360, maxIngresosDia: 3, conservacionDias: 365 }, enLinea: true, sesion: 'u1',
    usuarios: [
      { id: 'u1', nombre: 'Guarda turno día (ficticio)', rol: 'vigilancia' },
      { id: 'u2', nombre: 'Administración (ficticio)', rol: 'administracion' },
      { id: 'u3', nombre: 'Soporte técnico (ficticio)', rol: 'soporte' }
    ],
    residentes: [], personas: [], preautorizaciones: [], visitas: [], incidencias: [], alertas: [],
    auditoria: [], cola: [], tiemposRegistro: [], sincronizaciones: [], pruebas: [], restauraciones: []
  };
  const res = [['Ana Restrepo', 'Torre 1 – Apto 101'], ['Luis Cardona', 'Torre 1 – Apto 202'], ['Sofía Marín', 'Torre 1 – Apto 303'],
    ['Jorge Ospina', 'Torre 2 – Apto 104'], ['Paula Henao', 'Torre 2 – Apto 205'], ['Andrés Giraldo', 'Torre 2 – Apto 306'],
    ['Diana Valencia', 'Casa 7'], ['Camilo Arango', 'Casa 12']];
  res.forEach(([nombre, unidad], i) => {
    const rid = 'R' + (i + 1);
    db.residentes.push({ id: rid, nombre, unidad, canal: 'Citófono' });
    db.personas.push({ id: 'P' + sig('persona'), nombre, tipoDoc: 'CC', numDoc: String(1000000100 + i), tipo: 'residente', residenteId: rid });
  });
  [['Valentina Ríos', 'visitante'], ['Mateo López', 'domiciliario'], ['Julián Mora', 'contratista'], ['Gloria Patiño', 'servicio'],
    ['Santiago Pérez', 'visitante'], ['Laura Castaño', 'visitante'], ['Felipe Duque', 'domiciliario'], ['Natalia Zuluaga', 'visitante']]
    .forEach(([nombre, tipo], i) => db.personas.push({ id: 'P' + sig('persona'), nombre, tipoDoc: 'CC', numDoc: String(1000000200 + i), tipo }));

  const P = n => db.personas.find(p => p.nombre === n).id;
  const H = (dias, h, m) => { const d = new Date(); d.setDate(d.getDate() - dias); d.setHours(h, m, 0, 0); return d.toISOString(); };
  const hoy = new Date();
  db.preautorizaciones.push({ id: 'PA-' + pad(sig('preaut'), 3), personaId: P('Gloria Patiño'), residenteId: 'R2', desde: fechaInput(new Date(hoy - 30 * 864e5)), hasta: fechaInput(new Date(+hoy + 60 * 864e5)), creadaPor: 'Administración (ficticio)', revocada: false });
  db.preautorizaciones.push({ id: 'PA-' + pad(sig('preaut'), 3), personaId: P('Valentina Ríos'), residenteId: 'R1', desde: fechaInput(new Date(hoy - 10 * 864e5)), hasta: fechaInput(new Date(+hoy + 20 * 864e5)), creadaPor: 'Administración (ficticio)', revocada: false });

  const plan = [
    [6, 'Valentina Ríos', 'R1', 9, 10, 11, 40], [6, 'Mateo López', 'R3', 12, 5, 12, 15], [5, 'Gloria Patiño', 'R2', 7, 0, 15, 0],
    [5, 'Julián Mora', 'R5', 8, 30, 12, 0], [5, 'Santiago Pérez', 'R4', 18, 20, 21, 10], [4, 'Laura Castaño', 'R6', 10, 0, 13, 30],
    [4, 'Felipe Duque', 'R7', 19, 45, 19, 55], [3, 'Gloria Patiño', 'R2', 7, 5, 15, 10], [3, 'Natalia Zuluaga', 'R8', 16, 0, 18, 30],
    [2, 'Mateo López', 'R1', 13, 0, 13, 10], [2, 'Valentina Ríos', 'R1', 17, 0, 20, 15], [1, 'Gloria Patiño', 'R2', 7, 0, 15, 5],
    [1, 'Julián Mora', 'R5', 8, 0, 11, 45], [1, 'Ana Restrepo', 'R1', 6, 30, 18, 0]
  ];
  plan.forEach(([d, nombre, rid, h1, m1, h2, m2]) => {
    const p = persona(P(nombre));
    const e = H(d, h1, m1);
    const aut = p.tipo === 'residente'
      ? { estado: 'residente', quien: p.nombre, canal: '—', fecha: e, cotejo: true }
      : p.nombre === 'Gloria Patiño'
        ? { estado: 'preautorizada', quien: residente(rid).nombre + ' (pre-autorización)', canal: 'Pre-registro', fecha: e, cotejo: true }
        : { estado: 'aprobada', quien: residente(rid).nombre, canal: 'Citófono', fecha: e, cotejo: true };
    const v = nuevaVisita({ personaId: p.id, residenteId: rid, tipo: p.tipo, aut, entrada: e });
    v.salida = H(d, h2, m2); v.cerradoPor = v.registradoPor; v.creado = e;
  });
  const rech = nuevaVisita({ personaId: P('Santiago Pérez'), residenteId: 'R3', tipo: 'visitante', aut: { estado: 'rechazada', quien: 'Sofía Marín', canal: 'Llamada', fecha: H(3, 20, 0), cotejo: false } });
  rech.creado = H(3, 20, 0);
  const ahoraMs = Date.now();
  const abierta = nuevaVisita({ personaId: P('Julián Mora'), residenteId: 'R5', tipo: 'contratista', aut: { estado: 'aprobada', quien: 'Paula Henao', canal: 'Citófono', fecha: new Date(ahoraMs - 7 * 36e5).toISOString(), cotejo: true }, entrada: new Date(ahoraMs - 7 * 36e5).toISOString() });
  abierta.creado = abierta.entrada;
  const dom = nuevaVisita({ personaId: P('Mateo López'), residenteId: 'R4', tipo: 'domiciliario', aut: { estado: 'aprobada', quien: 'Jorge Ospina', canal: 'Mensaje', fecha: new Date(ahoraMs - 12 * 6e4).toISOString(), cotejo: true }, entrada: new Date(ahoraMs - 12 * 6e4).toISOString() });
  dom.creado = dom.entrada;
  const pend = nuevaVisita({ personaId: P('Laura Castaño'), residenteId: 'R6', tipo: 'visitante', aut: { estado: 'pendiente', quien: null, canal: 'Citófono', fecha: null, cotejo: false } });
  pend.creado = new Date(ahoraMs - 3 * 6e4).toISOString();
  db.tiemposRegistro = [52, 47, 61, 44, 39, 58, 50];
  db.auditoria.unshift({ id: sig('auditoria'), fecha: ahora(), usuario: 'Sistema', rol: '—', accion: 'Datos de demostración cargados', detalle: 'Residentes, visitantes y visitas ficticios', resultado: 'ok' });
  revisarPermanencia();
  return db;
}

