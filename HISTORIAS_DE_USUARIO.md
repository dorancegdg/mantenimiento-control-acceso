# Historias de usuario

Cada integrante escribe aquí sus historias, en su propia rama, y las sube con su commit.
Formato: **Como** [rol], **quiero** [acción], **para** [beneficio], más sus criterios de aceptación.

| ID | Tipo de mantenimiento | Responsable | Estado |
|---|---|---|---|
| HU-01 | Correctivo | Dorance González Duque | Redactada |
| HU-02 | Perfectivo | Dorance González Duque | Redactada |
| HU-03 | Perfectivo | Cesar Augusto Benavides León | Por redactar |
| HU-04 | Preventivo | Ángel David Salgado Otero | Redactada |
| HU-05 | Adaptativo | Dorance González Duque | Redactada |

---

## HU-01 · Aviso de documento ya registrado con otro nombre (correctivo)
*Responsable: Dorance González Duque*

**Como** vigilante de la portería,
**quiero** que el sistema me avise cuando el documento que escribo ya está registrado con otro nombre,
**para** no crear registros duplicados ni dejar en el historial a una persona con un nombre equivocado.

**Por qué es mantenimiento correctivo:** hoy, si el documento ya existe, el sistema usa el registro anterior y descarta en silencio el nombre que escribió el vigilante. Es una falla que se corrige.

**Criterios de aceptación**
1. Si el documento (tipo y número) ya existe con el mismo nombre, sin importar mayúsculas, tildes ni espacios, el sistema usa la persona existente sin preguntar.
2. Si el documento ya existe con otro nombre, el sistema muestra el nombre registrado antes de guardar.
3. Si el vigilante confirma que es la misma persona, se usa el registro existente, no se crea otro y queda en la auditoría.
4. Si el vigilante cancela, no se guarda nada y se le pide verificar el documento.
5. Nunca quedan dos personas con el mismo tipo y número de documento, aunque el número se escriba en minúsculas.

## HU-02 · Placa del vehículo del visitante (perfectivo)
*Responsable: Dorance González Duque*

**Como** vigilante de la portería,
**quiero** registrar la placa del vehículo con el que entra el visitante y buscar la visita por esa placa,
**para** saber qué vehículos están dentro del conjunto y registrar su salida más rápido.

**Por qué es mantenimiento perfectivo:** agrega una función nueva que los usuarios necesitan, sin corregir una falla ni responder a un cambio del entorno.

**Criterios de aceptación**
1. El formulario de ingreso tiene un campo opcional «Placa del vehículo».
2. La placa se guarda en mayúsculas y sin espacios ni guiones, y solo se aceptan placas colombianas: carro (ABC123) o moto (ABC12 o ABC12D). Si el formato no es válido, no se guarda y se muestra un mensaje.
3. La placa aparece en Visitas activas, en el Historial y en el Reporte, también en la descarga a Excel.
4. Se puede buscar una visita por placa para registrar la salida y en el Historial.
5. Si no se escribe placa, el registro funciona igual que antes, incluso sin conexión.

## HU-03 · Filtro de la auditoría por usuario y fechas (perfectivo)
*Responsable: Cesar Augusto Benavides León*

**Como** administración del conjunto,
**quiero** filtrar la bitácora de auditoría por usuario y por rango de fechas,
**para** encontrar rápido qué hizo una persona en un periodo.

**Por qué es mantenimiento perfectivo:** agrega una función nueva que los usuarios necesitan para consultar la auditoría, sin corregir una falla ni responder a un cambio del entorno.

**Criterios de aceptación**
1. La pantalla Auditoría tiene un filtro «Usuario» con la opción «Todos» y la lista de los usuarios que aparecen en la bitácora. Al elegir uno, solo se muestran los eventos de ese usuario.
2. La pantalla tiene los campos «Desde» y «Hasta». Solo se muestran los eventos dentro del rango, incluidos los del día «Hasta» completo. Se puede usar un solo campo, y el filtro funciona igual.
3. Los filtros se pueden combinar entre sí y con «Ver solo accesos denegados». La pantalla indica cuántos eventos cumplen el filtro.
4. Si la fecha «Hasta» es anterior a «Desde», el sistema muestra un mensaje de error y no aplica el filtro.
5. El botón «Limpiar filtros» borra el usuario y las fechas y vuelve a mostrar toda la bitácora. Si ningún evento cumple los filtros, se muestra un mensaje en lugar de una tabla vacía.

## HU-04 · Anonimizar visitas que superan el plazo de conservación (preventivo)
*Responsable: Ángel David Salgado Otero. 
**como** administración del conjunto
**quiero** anonimizar los datos personales de quienes no han vuelto dentro del plazo de conservación
**para** no guardar datos personales más tiempo del necesario

**Criterios de aceptación**
1. El botón «Aplicar plazo de conservación» solo aparece para Administración.
2. Se revisa la última visita según los días configurados.
3. El nombre cambia a «Anonimizado» y se elimina el documento.
4. Los registros de residentes no se modifican.
5. La acción queda registrada en la auditoría.


## HU-05 · Aviso de privacidad antes de registrar a una persona nueva (adaptativo)
*Responsable: Dorance González Duque*

**Como** vigilante de la portería,
**quiero** mostrar el aviso de privacidad y registrar que la persona nueva lo aceptó antes de guardar sus datos,
**para** cumplir la Ley 1581 de 2012, que exige la autorización del titular para tratar sus datos personales.

**Por qué es mantenimiento adaptativo:** el sistema se ajusta a un requisito de su entorno (una norma legal), sin cambiar su función principal.

**Criterios de aceptación**
1. Al registrar una persona nueva aparece el aviso de privacidad con la finalidad del tratamiento de los datos.
2. Si la persona no acepta el aviso, el sistema no guarda sus datos ni registra la entrada, y muestra un mensaje claro.
3. Si acepta, el sistema guarda la fecha y la hora de la aceptación y la versión del aviso junto con la persona.
4. Las personas que ya estaban registradas no tienen que aceptar de nuevo.
5. La aceptación queda registrada en la auditoría.
