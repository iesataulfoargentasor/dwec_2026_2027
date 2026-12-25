# Registro de pruebas del panel de inscripciones

Anota fecha, versión del proyecto, sistema y navegador con su versión. Duplica la tabla por entorno. Selecciona cada archivo y pulsa **Consultar**. Anota el estado HTTP, las filas y el mensaje reales antes de decidir si pasa o falla.

| ID | Entrada | Resultado esperado | Observado | Veredicto |
| --- | --- | --- | --- | --- |
| P01 | talleres.json | 200 · Solo Radio · Plazas libres: 2 | — | Pendiente |
| P02 | varios.json | 200 · Radio y Teatro · Plazas libres: 5 | — | Pendiente |
| P03 | lleno.json | 200 · Sin plazas · Sin filas | — | Pendiente |
| P04 | vacio.json | 200 · Sin talleres · Sin filas | — | Pendiente |
| P05 | incorrecto.json | 200 · Datos inválidos · Sin filas | — | Pendiente |
| P06 | repetido.json | 200 · Datos inválidos · Sin filas | — | Pendiente |
| P07 | ausente.json después de P02 | HTTP 404 · Sin filas · Botón activo | — | Pendiente |
| P08 | talleres.json tras P07 sin recargar | 200 · Solo Radio · Plazas libres: 2 | — | Pendiente |
| P09 | talleres.json sin conexión | Sin respuesta accesible · Fallo de comunicación · Sin filas | — | Pendiente |

Para P09 abre el panel Red con la página ya cargada, desactiva la caché y simula que estás sin conexión. Después restaura la conexión y repite P01. Si no puedes simular el fallo, anótalo como pendiente.

En cada caso comprueba que al terminar puedes volver a consultar. Para cada fallo añade los pasos, una evidencia y el resultado de repetir la prueba tras corregirlo. Conserva la ejecución original.
