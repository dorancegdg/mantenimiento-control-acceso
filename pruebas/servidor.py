# -*- coding: utf-8 -*-
"""Servidor local para abrir el prototipo y las pruebas de regresión.

Por qué existe: después de la reingeniería, index.html carga 16 archivos a la vez.
El servidor de `python -m http.server` solo deja 5 conexiones en espera y, cuando
llegan más, rechaza alguna: un archivo no carga y una prueba falla al azar.
Este servidor deja hasta 128 conexiones en espera y atiende cada una en su propio hilo.

Uso, desde la raíz del repositorio:
    python pruebas/servidor.py          (puerto 8000)
    python pruebas/servidor.py 8080     (otro puerto)
Luego abra http://localhost:8000/ (aplicación) o http://localhost:8000/pruebas/regresion.html (pruebas).
"""
import functools
import http.server
import os
import sys


class Servidor(http.server.ThreadingHTTPServer):
    request_queue_size = 128  # antes 5: era la causa de las fallas intermitentes


def main():
    puerto = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    manejador = functools.partial(http.server.SimpleHTTPRequestHandler, directory=raiz)
    with Servidor(("127.0.0.1", puerto), manejador) as s:
        print(f"Aplicación: http://localhost:{puerto}/")
        print(f"Pruebas:    http://localhost:{puerto}/pruebas/regresion.html")
        print("Ctrl + C para detener.")
        try:
            s.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
