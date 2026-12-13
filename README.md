# Mantenimiento del sistema de control de acceso

Taller de versionamiento colaborativo con Git y GitHub, del módulo **Mantenimiento de Software**
(Corporación Universitaria Iberoamericana). Docente: Rogelio Vásquez.

## Proyecto base
Prototipo funcional del **sistema digital de registro y control de acceso para conjuntos residenciales**,
desarrollado en el módulo Proyecto de Software (Actividad 3). Es una aplicación web en HTML, CSS y JavaScript
que registra entradas y salidas, autoriza visitas, genera alertas y reportes, controla permisos por rol
y sigue operando sin internet. Todos los datos son ficticios.

## Equipo
| Integrante | Usuario de GitHub |
|---|---|
| Ángel David Salgado Otero | [@angeldavid03](https://github.com/angeldavid03) |
| Cesar Augusto Benavides León | [@Cesarbl01](https://github.com/Cesarbl01) |
| Dorance González Duque | [@dorancegdg](https://github.com/dorancegdg) |

## Historias de usuario del taller
Cinco historias, una por cada tipo de mantenimiento de software (correctivo, perfectivo, preventivo y adaptativo).
El detalle y sus criterios de aceptación están en [HISTORIAS_DE_USUARIO.md](HISTORIAS_DE_USUARIO.md).

| ID | Historia | Tipo | Responsable | Rama |
|---|---|---|---|---|
| HU-01 | Aviso de documento ya registrado con otro nombre | Correctivo | Dorance | `feature/HU-01-documento-duplicado` |
| HU-02 | Placa del vehículo del visitante | Perfectivo | Dorance | `feature/HU-02-placa-vehiculo` |
| HU-03 | Filtro de la auditoría por usuario y fechas | Perfectivo | Cesar | `feature/HU-03-filtro-auditoria` |
| HU-04 | Anonimizar visitas que superan el plazo de conservación | Preventivo | Ángel | `feature/HU-04-plazo-conservacion` |
| HU-05 | Aviso de privacidad (Ley 1581) antes de registrar a una persona nueva | Adaptativo | Dorance | `feature/HU-05-aviso-privacidad` |

## Cómo trabajamos
Cada integrante clona el repositorio, crea su rama, implementa su historia, hace sus commits y la sube con `push`.
Después abre un *pull request* hacia `main`. Los pasos y comandos están en [GUIA_EQUIPO.md](GUIA_EQUIPO.md).

## Cómo ejecutar el prototipo
1. Descargue o clone el repositorio.
2. Abra `index.html` con Chrome, Edge o Firefox. No necesita instalar nada.
3. Cambie de rol en el menú **Usuario**: Vigilancia, Administración o Soporte técnico.

## Uso responsable de la inteligencia artificial
El equipo usó un asistente de IA (Claude) como apoyo para preparar el repositorio, la guía y el código base.
Cada integrante implementa, prueba y sube su propia historia, y revisa lo que el asistente proponga antes de usarlo.
Los commits hechos con ayuda del asistente lo indican con la línea `Co-Authored-By`.

## Estructura por capas (reingeniería, Actividad 6)

El antiguo `app.js` (1.189 líneas en un solo archivo) se repartió por capas **sin cambiar ninguna línea de código**.
La copia original quedó en `docs/reingenieria/app_original.js` y el script `docs/reingenieria/reestructurar.py`
comprueba que la unión de los archivos nuevos es idéntica al original.

| Capa | Archivos en `js/` | Responsabilidad |
|---|---|---|
| Configuración | `configuracion/constantes.js` | Constantes del dominio y estado de la sesión |
| Utilidades | `utilidades/utilidades.js` | Fechas, formato, escape de HTML, identificadores |
| Datos | `datos/almacenamiento.js`, `datos/semilla.js` | Guardar y leer en el navegador; datos ficticios |
| Servicios | `servicios/auditoria.js`, `servicios/visitas.js` | Reglas de negocio: auditoría, permisos, alertas, visitas |
| Vista | `vista/interfaz.js`, `vista/pantallas.js` | Interfaz general y las 11 pantallas |
| Controladores | `controladores/*.js` (6 archivos) | Botones y formularios por módulo, y eventos |
| Arranque | `escenarios.js`, `inicio.js` | Escenarios para capturas y punto de entrada |

**Pruebas de regresión:** desde la raíz del repositorio ejecute `python pruebas/servidor.py` y abra
`http://localhost:8000/pruebas/regresion.html`. Deben pasar las 26 pruebas, igual que con la versión original.

> No use `python -m http.server`: solo deja 5 conexiones en espera y, como la página carga 16 archivos a la vez,
> a veces rechaza uno y una prueba falla al azar. `pruebas/servidor.py` deja 128 en espera.
