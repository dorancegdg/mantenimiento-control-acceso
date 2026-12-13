# -*- coding: utf-8 -*-
"""Ingeniería inversa de app.js: inventario de elementos, responsabilidades y dependencias.
Uso: python ingenieria_inversa.py ruta/app.js carpeta_salida
Produce inventario.csv, secciones.csv, dependencias.json y un resumen en pantalla.
"""
import csv
import json
import os
import re
import sys
from collections import Counter, defaultdict

ruta, salida = sys.argv[1], sys.argv[2]
os.makedirs(salida, exist_ok=True)
lineas = open(ruta, encoding="utf-8").read().split("\n")

# 1. Elementos de primer nivel: funciones, constantes y entradas de VISTAS / ACCIONES / FORMULARIOS.
patrones = [
    (r"^(?:async\s+)?function\s+(\w+)\s*\(", "función"),
    (r"^const\s+(\w+)\s*=\s*(?:\([^)]*\)|\w+)\s*=>", "función flecha"),
    (r"^const\s+([A-Z_][A-Z0-9_]*)\s*=", "constante"),
    (r"^let\s+(\w+)", "variable global"),
    (r"^const\s+(\w+)\s*=", "constante"),
    (r"^VISTAS\.(\w+)\s*=", "vista (pantalla)"),
    (r"^ACCIONES(?:\.(\w+)|\['([\w-]+)'\])\s*=", "acción (botón)"),
    (r"^FORMULARIOS(?:\.(\w+)|\['([\w-]+)'\])\s*=", "formulario"),
]
seccion = "Encabezado"
elementos = []
cortes = set()  # líneas donde empieza una sección: ningún bloque las cruza
for n, l in enumerate(lineas, 1):
    m = re.match(r"^/\* -+ (.+?) -+ \*/", l)
    if m:
        seccion = m.group(1)
        cortes.add(n)
        continue
    if l.startswith("document.addEventListener") or l.startswith("window.addEventListener"):
        elementos.append({"nombre": "evento " + re.search(r"'(\w+)'", l).group(1), "tipo": "manejador de eventos", "seccion": seccion, "inicio": n})
        continue
    if l.startswith("(function iniciar"):
        elementos.append({"nombre": "iniciar", "tipo": "función", "seccion": seccion, "inicio": n})
        continue
    for pat, tipo in patrones:
        m = re.match(pat, l)
        if m:
            nombre = next(g for g in m.groups() if g)
            if tipo.startswith("acción"):
                nombre = "ACCIONES." + nombre
            elif tipo == "formulario":
                nombre = "FORMULARIOS." + nombre
            elif tipo.startswith("vista"):
                nombre = "VISTAS." + nombre
            elementos.append({"nombre": nombre, "tipo": tipo, "seccion": seccion, "inicio": n})
            break
for i, e in enumerate(elementos):
    fin = (elementos[i + 1]["inicio"] - 1) if i + 1 < len(elementos) else len(lineas)
    fin = min([fin] + [c - 1 for c in cortes if c > e["inicio"]])
    while fin > e["inicio"] and (not lineas[fin - 1].strip() or lineas[fin - 1].startswith("/*")):
        fin -= 1
    e["fin"] = fin
    e["lineas"] = fin - e["inicio"] + 1
    cuerpo = "\n".join(lineas[e["inicio"] - 1:fin])
    e["usa_dom"] = bool(re.search(r"\$\(|document\.|innerHTML|window\.print", cuerpo)) or bool(re.search(r"`[^`]*<\w", cuerpo))
    e["modifica"] = bool(re.search(r"guardar\(\)|auditar\(|\bdb\.[\w.]+(?:\[[^\]]+\])?\s*=[^=]|\bdb\.\w+\.(?:push|unshift)\(", cuerpo))
    e["usa_datos"] = bool(re.search(r"\bdb\.", cuerpo))
    e["guarda"] = "guardar()" in cuerpo or "localStorage" in cuerpo
    e["_cuerpo"] = cuerpo

# 2. Dependencias: qué elementos menciona cada uno.
nombres_simples = {e["nombre"].split(".")[-1]: e for e in elementos if "." not in e["nombre"]}
for e in elementos:
    usados = set()
    for nombre in nombres_simples:
        if nombre != e["nombre"] and re.search(r"\b" + re.escape(nombre) + r"\b", e["_cuerpo"]):
            usados.add(nombre)
    if re.search(r"\bVISTAS\b", e["_cuerpo"]) and not e["nombre"].startswith("VISTAS"):
        usados.add("VISTAS")
    e["depende_de"] = sorted(usados)

with open(os.path.join(salida, "inventario.csv"), "w", encoding="utf-8-sig", newline="") as f:
    w = csv.writer(f, delimiter=";")
    w.writerow(["Elemento", "Tipo", "Sección", "Línea inicial", "Línea final", "Líneas", "Presenta (pantalla o HTML)",
                "Usa datos", "Modifica datos", "Depende de"])
    for e in elementos:
        w.writerow([e["nombre"], e["tipo"], e["seccion"], e["inicio"], e["fin"], e["lineas"], "sí" if e["usa_dom"] else "no",
                    "sí" if e["usa_datos"] else "no", "sí" if e["modifica"] else "no", ", ".join(e["depende_de"])])

# 3. Resumen por sección y mezcla de responsabilidades.
por_seccion = defaultdict(list)
for e in elementos:
    por_seccion[e["seccion"]].append(e)
filas = []
for s, es in por_seccion.items():
    filas.append({"seccion": s, "elementos": len(es), "lineas": sum(e["lineas"] for e in es),
                  "dom": sum(e["usa_dom"] for e in es), "datos": sum(e["usa_datos"] for e in es),
                  "mezcla": sum(e["usa_dom"] and e["modifica"] for e in es)})
with open(os.path.join(salida, "secciones.csv"), "w", encoding="utf-8-sig", newline="") as f:
    w = csv.writer(f, delimiter=";")
    w.writerow(["Sección", "Elementos", "Líneas", "Presentan", "Usan datos", "Presentan y modifican datos"])
    for r in filas:
        w.writerow([r["seccion"], r["elementos"], r["lineas"], r["dom"], r["datos"], r["mezcla"]])

# 4. Dependencias entre secciones (para el diagrama).
aristas = Counter()
for e in elementos:
    for d in e["depende_de"]:
        destino = "Vistas" if d == "VISTAS" else nombres_simples[d]["seccion"] if d in nombres_simples else None
        if destino and destino != e["seccion"]:
            aristas[(e["seccion"], destino)] += 1
json.dump({"secciones": filas, "aristas": [{"de": a, "a": b, "veces": n} for (a, b), n in aristas.most_common()]},
          open(os.path.join(salida, "dependencias.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)

# 5. Modelo de datos guardado en el navegador (claves del objeto db en la semilla).
inicio_semilla = next(i for i, l in enumerate(lineas) if l.startswith("function semilla()"))
bloque = "\n".join(lineas[inicio_semilla:inicio_semilla + 12])
claves = re.findall(r"(\w+):\s*(?:\[\]|\{|true|'u1'|\[)", bloque)

print(f"Elementos de primer nivel: {len(elementos)} | tipos: {dict(Counter(e['tipo'] for e in elementos))}")
print(f"Presentan: {sum(e['usa_dom'] for e in elementos)} | usan datos: {sum(e['usa_datos'] for e in elementos)} | modifican datos: {sum(e['modifica'] for e in elementos)} | presentan y modifican: {sum(e['usa_dom'] and e['modifica'] for e in elementos)}")
print("Más largos:", ", ".join(f"{e['nombre']} ({e['lineas']})" for e in sorted(elementos, key=lambda x: -x['lineas'])[:6]))
print("Variables globales:", ", ".join(e['nombre'] for e in elementos if e['tipo'] == 'variable global'))
print("Claves del modelo de datos (db):", ", ".join(k for k in dict.fromkeys(claves) if k != "id"))
for r in filas:
    print(f"  {r['seccion']:<62} {r['elementos']:>3} elem · {r['lineas']:>4} líneas · DOM {r['dom']:>2} · datos {r['datos']:>2} · mezcla {r['mezcla']:>2}")
print("Dependencias entre secciones:", len(aristas))
