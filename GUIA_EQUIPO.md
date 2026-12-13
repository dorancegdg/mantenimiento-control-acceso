# Guía del equipo: cómo aportar al repositorio

Cada integrante hace estos pasos **desde su computador y con su propia cuenta de GitHub**.
Así cada commit queda a su nombre y el docente puede ver el aporte de todos.

> 📸 **Tome pantallazo** de la terminal en los pasos marcados con 📸 y envíelos a Dorance para el informe.

## 1. Aceptar la invitación
Revise su correo o entre a https://github.com/dorancegdg/mantenimiento-control-acceso/invitations y haga clic en **Accept invitation**.

## 2. Instalar y configurar Git
Descargue Git de https://git-scm.com/downloads e instálelo con las opciones por defecto. Abra **Git Bash** y verifique:

```bash
git --version
```

Configure su nombre y **el mismo correo de su cuenta de GitHub** (si no coincide, el commit no aparece en su perfil):

```bash
git config --global user.name "Su Nombre Completo"
git config --global user.email "correo-de-su-cuenta@ejemplo.com"
```

## 3. Clonar el repositorio 📸 (`clone`, `remote`)
```bash
git clone https://github.com/dorancegdg/mantenimiento-control-acceso.git
cd mantenimiento-control-acceso
git remote -v
```

## 4. Crear su rama 📸 (`branch`)
Use el nombre de la rama de su historia (ver tabla del README). Ejemplo para HU-01:

```bash
git branch feature/HU-01-documento-duplicado
git checkout feature/HU-01-documento-duplicado
git branch
```

## 5. Escribir su historia de usuario y hacer el primer commit 📸 (`status`, `add`, `commit`)
Abra `HISTORIAS_DE_USUARIO.md`, reemplace el texto de su historia por la historia completa
(Como… quiero… para…) y sus criterios de aceptación, y cambie su estado a «Redactada».

```bash
git status
git add HISTORIAS_DE_USUARIO.md
git commit -m "HU-01: redacta la historia de usuario y sus criterios"
```

## 6. Implementar la historia en el código
Abra el proyecto en un editor (por ejemplo, Visual Studio Code) y haga el cambio en el archivo de la carpeta `js/` que corresponda (vea la tabla de capas del README)
(y en `estilos.css` si hace falta). Pistas de dónde empezar:

| Historia | Dónde mirar (antes en `app.js`; hoy en `js/`) |
|---|---|
| HU-01 | `FORMULARIOS.ingreso`: donde se busca `existe` por tipo y número de documento. Si el documento existe con otro nombre, avisar antes de guardar. |
| HU-02 | `VISTAS.porteria` (agregar el campo de placa), `nuevaVisita` (guardarla), `tablaReporte` y `FORMULARIOS['buscar-salida']` (mostrarla y buscar por placa). |
| HU-03 | `VISTAS.auditoria`: agregar filtros por usuario y por rango de fechas. |
| HU-04 | `VISTAS.configuracion` y una función nueva que anonimice las visitas más antiguas que `db.config.conservacionDias`. |
| HU-05 | `VISTAS.porteria` (aviso en «Persona nueva») y `FORMULARIOS.ingreso` (exigir y guardar la aceptación). |

Pruebe su cambio abriendo `index.html` en el navegador. Si los datos de prueba se desordenan:
**Administración → Configuración → Restablecer datos de demostración**.

## 7. Hacer commit de la implementación 📸 (`status`, `add`, `commit`, `log`)
Haga commits pequeños, con mensajes que digan qué cambió:

```bash
git status
git add js
git commit -m "HU-01: avisa cuando el documento ya existe con otro nombre"
git log --oneline
```

## 8. Comprobar el `.gitignore` 📸 (`ignore`)
El archivo `.gitignore` evita subir archivos que no deben ir al repositorio (claves, registros, notas personales).
Pruébelo:

```bash
echo "prueba" > prueba.log
mkdir notas_personales
echo "mis notas" > notas_personales/notas.txt
git status
```

`git status` **no** debe mostrar `prueba.log` ni `notas_personales/`. Después puede borrarlos.

## 9. Subir su rama 📸 (`push`)
```bash
git push -u origin feature/HU-01-documento-duplicado
```

## 10. Abrir el *pull request*
En https://github.com/dorancegdg/mantenimiento-control-acceso aparece el botón **Compare & pull request**.
Escriba qué hizo y cómo se prueba, y haga clic en **Create pull request**. Dorance lo revisa y lo une a `main`.

## 11. Actualizar su copia después de la integración 📸
```bash
git checkout main
git pull
git log --oneline --graph --all
```

## Uso responsable de la IA
Si usa un asistente de IA, revise y pruebe lo que proponga antes de hacer commit, y menciónelo en el mensaje
del commit o en el *pull request*. Nunca suba claves, contraseñas ni datos reales de personas.

## Comandos que exige el taller
| Comando | Paso |
|---|---|
| `git clone` | 3 |
| `git remote` | 3 |
| `git branch` | 4 |
| `git status` | 5, 7, 8 |
| `git add` | 5, 7 |
| `git commit` | 5, 7 |
| `git log` | 7, 11 |
| `.gitignore` | 8 |
| `git push` | 9 |
