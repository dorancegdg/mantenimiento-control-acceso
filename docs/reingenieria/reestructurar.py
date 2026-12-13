# -*- coding: utf-8 -*-
"""Reestructuración: reparte app.js en archivos por capa sin cambiar ninguna línea de código.
Cada archivo recibe un encabezado con su responsabilidad. Al final verifica que, quitando los
encabezados, la unión de los archivos en el orden de carga es idéntica al app.js original.
Uso (desde la raíz del repositorio): python docs/reingenieria/reestructurar.py
"""
import os

ORIGEN = "app.js"
# (archivo destino, capa, responsabilidad, línea inicial, línea final) — rangos tomados del inventario.
PLAN = [
    ("js/configuracion/constantes.js", "Configuración", "Constantes del dominio (roles, tipos, estados, pantallas) y estado global de la sesión.", 1, 52),
    ("js/utilidades/utilidades.js", "Utilidades", "Funciones auxiliares sin estado: fechas, formato, escape de HTML, identificadores.", 53, 91),
    ("js/datos/almacenamiento.js", "Datos", "Lectura y escritura de la base de datos en el navegador (localStorage).", 92, 107),
    ("js/servicios/auditoria.js", "Servicios (reglas de negocio)", "Registro de auditoría, permisos por rol y generación de alertas.", 108, 142),
    ("js/servicios/visitas.js", "Servicios (reglas de negocio)", "Reglas de las visitas: estado, filtros, búsquedas y sincronización de la contingencia.", 143, 185),
    ("js/datos/semilla.js", "Datos", "Datos de demostración ficticios con los que arranca el prototipo.", 186, 248),
    ("js/vista/interfaz.js", "Vista (presentación)", "Interfaz general: avisos, ventana modal, menú y dibujo de la pantalla activa.", 249, 317),
    ("js/vista/pantallas.js", "Vista (presentación)", "Las 11 pantallas del sistema (HTML de cada vista).", 318, 666),
    ("js/controladores/porteria.js", "Controladores", "Acciones y formularios de la portería: ingreso, autorización, excepción, salida y alertas.", 667, 877),
    ("js/controladores/historial_reportes.js", "Controladores", "Correcciones del historial, filtros y exportación de reportes (Excel y PDF).", 878, 957),
    ("js/controladores/contingencia.js", "Controladores", "Formato en papel y sincronización de la contingencia sin internet.", 958, 970),
    ("js/controladores/administracion.js", "Controladores", "Pre-autorizaciones, configuración, plazo de conservación (HU-04) y restablecimiento.", 971, 1031),
    ("js/controladores/soporte.js", "Controladores", "Prueba de rendimiento, respaldo, restauración y filtro de accesos denegados.", 1032, 1102),
    ("js/controladores/eventos.js", "Controladores", "Conexión de los eventos del navegador (clic, cambio, envío, ruta) con las acciones.", 1103, 1136),
    ("js/escenarios.js", "Soporte de documentación", "Escenarios para capturas de pantalla (?escenario=...).", 1137, 1168),
    ("js/inicio.js", "Arranque", "Punto de entrada: carga los datos, la sesión y dibuja la primera pantalla.", 1169, 1189),
]

lineas = open(ORIGEN, encoding="utf-8").read().split("\n")
if lineas[-1] == "":
    lineas.pop()
assert PLAN[0][3] == 1 and PLAN[-1][4] == len(lineas), "los rangos deben cubrir todo el archivo"
for a, b in zip(PLAN, PLAN[1:]):
    assert a[4] + 1 == b[3], f"hueco o traslape entre {a[0]} y {b[0]}"

MARCA = "/* [reingeniería] "
for destino, capa, resp, ini, fin in PLAN:
    os.makedirs(os.path.dirname(destino) or ".", exist_ok=True)
    cuerpo = lineas[ini - 1:fin]
    if destino != PLAN[0][0] and cuerpo[0] != "'use strict';":
        encabezado = [f"{MARCA}Capa: {capa}. {resp} Origen: app.js, líneas {ini}-{fin}. */", "'use strict';"]
    else:
        encabezado = [f"{MARCA}Capa: {capa}. {resp} Origen: app.js, líneas {ini}-{fin}. */"]
    with open(destino, "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(encabezado + cuerpo) + "\n")

# Verificación: sin los encabezados añadidos, la unión es idéntica al original.
union = []
for destino, *_ in PLAN:
    ls = open(destino, encoding="utf-8").read().split("\n")[:-1]
    ls = [l for i, l in enumerate(ls) if not l.startswith(MARCA) and not (i == 1 and destino != PLAN[0][0] and l == "'use strict';")]
    union += ls
assert union == lineas, "la unión de los archivos no coincide con app.js"
print(f"OK: {len(PLAN)} archivos; la unión reproduce las {len(lineas)} líneas de app.js sin cambios.")
print("\n".join(f'<script src="{d}"></script>' for d, *_ in PLAN))
