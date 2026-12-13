/* [reingeniería] Capa: Configuración. Constantes del dominio (roles, tipos, estados, pantallas) y estado global de la sesión. Origen: app.js, líneas 1-52. */
'use strict';
/*
  Prototipo funcional: Sistema digital de registro y control de acceso.
  Todos los datos son ficticios y se guardan en el navegador (localStorage).
  En la versión final, los datos irán a una base de datos MySQL.
*/

const CLAVE = 'sca_prototipo_v1';

// HU-05: aviso de privacidad que debe aceptar toda persona nueva (Ley 1581 de 2012).
const AVISO_PRIVACIDAD = {
  version: '1.0',
  texto: 'Sus datos (nombre y documento) se usan solo para controlar el acceso al conjunto. ' +
    'Se conservan durante el plazo que define la administración y no se comparten con terceros. ' +
    'Puede conocerlos, actualizarlos, rectificarlos o pedir que se supriman ante la administración (Ley 1581 de 2012).'
};

const ROLES = { vigilancia: 'Vigilancia', administracion: 'Administración', soporte: 'Soporte técnico' };
const TIPOS = { residente: 'Residente', visitante: 'Visitante', domiciliario: 'Domiciliario', contratista: 'Contratista', servicio: 'Personal de servicio' };
const ESTADOS = { pendiente: 'Pendiente', rechazada: 'Rechazada', dentro: 'Dentro', cerrada: 'Cerrada' };
const AUT = {
  aprobada: 'Aprobada', rechazada: 'Rechazada', pendiente: 'Pendiente',
  excepcion: 'Excepción documentada', residente: 'No requiere (residente)', preautorizada: 'Pre-autorización'
};
const TIPO_ALERTA = {
  sin_autorizacion: 'Visita sin autorización',
  repetido: 'Ingreso repetido con visita abierta',
  permanencia: 'Permanencia mayor al umbral',
  frecuencia: 'Ingresos frecuentes sin pre-registro'
};
const PANTALLAS = [
  { id: 'porteria', titulo: 'Portería', roles: ['vigilancia', 'administracion'] },
  { id: 'alertas', titulo: 'Alertas', roles: ['vigilancia', 'administracion'] },
  { id: 'contingencia', titulo: 'Contingencia sin internet', roles: ['vigilancia', 'administracion'] },
  { id: 'historial', titulo: 'Historial y correcciones', roles: ['administracion'] },
  { id: 'reportes', titulo: 'Reportes', roles: ['administracion'] },
  { id: 'residentes', titulo: 'Residentes y pre-autorizaciones', roles: ['administracion'] },
  { id: 'indicadores', titulo: 'Indicadores', roles: ['administracion'] },
  { id: 'auditoria', titulo: 'Auditoría', roles: ['administracion'] },
  { id: 'configuracion', titulo: 'Configuración', roles: ['administracion', 'soporte'] },
  { id: 'rendimiento', titulo: 'Prueba de rendimiento', roles: ['administracion', 'soporte'] },
  { id: 'respaldo', titulo: 'Respaldo y recuperación', roles: ['administracion', 'soporte'] }
];

let db = null;
let soloMemoria = false;
let inicioRegistro = null;
let filtroHistorial = null;
let filtroReporte = null;
let soloDenegados = false;
let filtroAuditoria = { usuario: '', desde: '', hasta: '' };

