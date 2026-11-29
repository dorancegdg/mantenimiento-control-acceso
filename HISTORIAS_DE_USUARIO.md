# Historias de usuario

Cada integrante escribe aquí sus historias, en su propia rama, y las sube con su commit.
Formato: **Como** [rol], **quiero** [acción], **para** [beneficio], más sus criterios de aceptación.

| ID | Tipo de mantenimiento | Responsable | Estado |
|---|---|---|---|
| HU-01 | Correctivo | Cesar Augusto Benavides León | Por redactar |
| HU-02 | Perfectivo | Ángel David Salgado Otero | Por redactar |
| HU-03 | Perfectivo | Cesar Augusto Benavides León | Por redactar |
| HU-04 | Preventivo | Ángel David Salgado Otero | Por redactar |
| HU-05 | Adaptativo | Dorance González Duque | Redactada |

---

## HU-01 · Aviso de documento ya registrado con otro nombre (correctivo)
*Responsable: Cesar. Reemplace este texto por la historia completa y sus criterios.*

## HU-02 · Placa del vehículo del visitante (perfectivo)
*Responsable: Ángel. Reemplace este texto por la historia completa y sus criterios.*

## HU-03 · Filtro de la auditoría por usuario y fechas (perfectivo)
*Responsable: Cesar. Reemplace este texto por la historia completa y sus criterios.*

## HU-04 · Anonimizar visitas que superan el plazo de conservación (preventivo)
*Responsable: Ángel. Reemplace este texto por la historia completa y sus criterios.*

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
