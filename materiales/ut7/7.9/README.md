# Panel de inscripciones · DWEC 7.9

Consulta talleres y suma las plazas disponibles. Los archivos son estáticos. No se guardan inscripciones.

## Ejecución

1. Descomprime el paquete completo y conserva la carpeta vendor. Necesitas Node.js.
2. En la carpeta que contiene servidor.cjs ejecuta `node servidor.cjs`.
3. Abre http://127.0.0.1:8787/7.9/ y consulta varios.json. Deben aparecer Radio y Teatro con 5 plazas en total.
4. Sigue PRUEBAS.md y detén el servidor con Ctrl+C al terminar.

## Organización y decisiones

index.html contiene la plantilla de Vue y estilos.css define su aspecto. app.js utiliza Axios para pedir el JSON y Vue para actualizar el mensaje, los controles y la lista. Ambas dependencias se cargan desde vendor.

Se espera un array de objetos con id entero único, nombre de texto con contenido y plazas de tipo entero no negativo. Se valida todo antes de sumar para evitar totales parciales. Si no hay registros se muestra «Sin talleres». Si todos tienen cero plazas se muestra «Sin plazas».

Los archivos incorrecto.json y repetido.json contienen errores deliberados. ausente.json debe faltar para comprobar el 404. Si no se abre el panel, comprueba el puerto, la carpeta desde la que arrancaste el servidor y las rutas de vendor.
