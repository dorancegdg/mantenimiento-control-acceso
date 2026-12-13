/* [reingeniería] Capa: Controladores. Formato en papel y sincronización de la contingencia sin internet. Origen: app.js, líneas 958-970. */
'use strict';
FORMULARIOS.papel = form => {
  const f = Object.fromEntries(new FormData(form));
  const folio = f.folio.trim().toUpperCase();
  if (db.cola.some(c => c.folio === folio) || db.visitas.some(v => v.folio === folio)) return aviso(`El folio ${folio} ya fue transcrito.`, 'error');
  const r = residente(f.residenteId);
  const hora = deInput(f.hora);
  encolar({ folio, tipo: 'entrada', personaId: f.personaId, residenteId: r.id, tipoPersona: persona(f.personaId).tipo, entra: true, horaCaptura: hora, origen: 'papel',
    aut: { estado: 'aprobada', quien: r.nombre + ' (según formato)', canal: 'Formato en papel', fecha: hora, cotejo: true } });
  guardar(); render();
  aviso(`Folio ${folio} agregado a la cola.${db.enLinea ? ' Use «Simular caída» y «Restablecer» o sincronice al volver la conexión.' : ''}`, 'ok');
};
ACCIONES.sincronizar = () => { const r = sincronizar(); guardar(); render(); aviso(`Cargados: ${r.cargados}. Duplicados descartados: ${r.duplicados}.`, 'ok'); };

