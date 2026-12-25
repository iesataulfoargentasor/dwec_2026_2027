---
title: 7.1 Comunicación asíncrona
tags:
  - JavaScript
  - DWEC
  - RA7
---

# 7.1 Comunicación asíncrona

**[RA7.a](ra7.md)** · Se han evaluado las ventajas e inconvenientes de utilizar mecanismos de comunicación asíncrona entre cliente y servidor web.

Estás escribiendo una pregunta para la biblioteca y quieres ver si la sala de estudio está libre. ¿Hace falta abandonar la página y volver a escribir la pregunta?

## 7.1.1. Del clic a la respuesta

En la [UT6](../ut6/index.md) ya podías cambiar un párrafo en respuesta a un clic. Ahora el texto está en otro archivo. El **cliente** es el navegador que lo pide y el **servidor** es el programa que atiende la petición. Una **URL** identifica el recurso. HTTP define cómo pedirlo y cómo responder.

| Momento | Navegador | Servidor |
| --- | --- | --- |
| 1 | El manejador muestra «Consultando…» y pide `aviso.txt` con GET. | Recibe la petición. |
| 2 | La página sigue disponible para escribir. | Busca el recurso y prepara la respuesta. |
| 3 | Recibe un estado HTTP y lee el contenido. | Devuelve, por ejemplo, 200 y el texto. |
| 4 | JavaScript decide qué párrafo cambiar. | La petición ya está atendida. |

## 7.1.2. Dos decisiones distintas

En una ejecución **síncrona**, la instrucción siguiente espera a que termine la operación. Si el hilo principal se quedase esperando la red, la interfaz podría dejar de responder. Con una operación **asíncrona** se inicia el trabajo y se continúa cuando hay resultado. Mientras tanto, el navegador puede atender otros eventos.

Otra decisión es **cuánto contenido sustituir**. Un enlace al aviso abre otro documento. Con una petición desde JavaScript puedes actualizar solo una zona. Navegar a otra página también implica operaciones de red asíncronas. Una recarga por sí sola no demuestra que la petición sea síncrona.

| Necesidad | Elección razonada | Coste que debes prever |
| --- | --- | --- |
| Leer el reglamento completo | Enlace a un documento con URL propia. | Se abandona la vista actual si se abre en la misma pestaña. |
| Consultar plazas mientras se rellena una ficha | Actualizar el dato en la misma página. | Indicar espera, fallo y cómo reintentar. |
| Mostrar un horario que nunca cambia durante el curso | Incluirlo en el HTML inicial. | Hay que actualizar el archivo cuando cambie. |

Pedir menos contenido puede ahorrar transferencia. También puede añadir esperas si divides una página en demasiadas peticiones. Dos consultas lanzadas en orden pueden terminar en orden inverso.

## 7.1.3. Cómo seguir el primer ejemplo

Lee `async` como un aviso de que la función puede esperar resultados. `await` suspende esa función hasta que se resuelve la operación o se produce un error. `fetch` solicita el recurso y `text()` lee su contenido. `try` reúne los pasos que pueden fallar, `catch` muestra una salida útil y `finally` vuelve a habilitar el botón tanto si hay éxito como si falla la consulta.

## Caso práctico resuelto: el aviso de la biblioteca

[Probar el ejemplo en el navegador](../assets/ut7/7.1/index.html) · [Descargar las nueve prácticas y el servidor local](../assets/practicas-ut7.zip)

Abre la carpeta `7.1` del paquete. El HTML enlaza la hoja de estilos común a las prácticas. El JavaScript se ejecuta una vez leído el documento.

### aviso.txt

```text
Sala 2 disponible hasta las 18:00.
```

### index.html

```html
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>7.1 Comunicación asíncrona</title>
  <link rel="stylesheet" href="estilos.css">
  <script defer src="app.js"></script>
</head>
<body>
<h1>7.1 Comunicación asíncrona</h1>
<main>
<label>Tu pregunta <input id="borrador"></label>
<a href="aviso.txt">Abrir el aviso completo</a>
<button type="button" id="consultar">Consultar</button>
<p id="estado" role="status">Pulsa el botón para empezar.</p>
</main>
</body>
</html>
```

### app.js

```javascript
const boton = document.getElementById("consultar");
const estado = document.getElementById("estado");

async function consultar() {
  boton.disabled = true;
  estado.textContent = "Consultando…";
  try {
    const respuesta = await fetch("aviso.txt");
    if (!respuesta.ok) throw new Error("Aviso no disponible");
    estado.textContent = await respuesta.text();
  } catch (error) {
    estado.textContent = "No se pudo leer el aviso. Vuelve a intentarlo.";
  } finally {
    boton.disabled = false;
  }
}
boton.addEventListener("click", consultar);
```

### Lectura del resultado

Escribe «¿Puedo reservar?» y pulsa Consultar. Se lee «Sala 2 disponible hasta las 18:00.» y el borrador se conserva. El botón queda disponible para otra consulta.

1. Abre las herramientas de desarrollo y entra en **Red**. Desactiva la caché mientras estén abiertas y elige una conexión lenta.
2. Pulsa Consultar y sigue escribiendo durante la espera. Busca `aviso.txt` y revisa método, estado y respuesta.
3. En una copia local cambia la ruta a `ausente.txt`. Comprueba que se conserva la pregunta y puedes reintentar.
4. Abre el enlace al archivo y compara qué documento ves ahora. Volver atrás puede restaurar el formulario según el navegador.

La ventaja observable es que puedes seguir trabajando. El coste se ve en las líneas dedicadas a impedir clics repetidos y recuperar el botón.

## Ejercicio propuesto: la salida de una excursión

### Contexto

La persona encargada redacta una nota mientras consulta el punto de encuentro.

### Datos de partida

Un campo para la nota, un enlace al archivo y un botón. Crea `salida.txt` con «Andén 3, 08:15».

### Requisitos obligatorios

1. Consulta el aviso sin perder la nota.
2. Muestra espera y error, evita consultas simultáneas y permite reintentar.
3. Compara esta solución con abrir el enlace.
4. Justifica dos ventajas y un inconveniente.

### Pistas de diseño

Prueba a escribir mientras el servidor responde. Anota qué parte del documento se conserva.

### Casos que debes probar

- Red lenta → puedes escribir durante la espera.
- Archivo disponible → aparece el andén y se conserva la nota.
- Ruta incorrecta → aviso de fallo y botón activo.

### Entrega

Entrega la carpeta del ejercicio con HTML, CSS, JavaScript y datos de prueba. Añade un README con los pasos de ejecución, una tabla de resultados esperados y observados y una breve justificación de tus decisiones para el criterio **RA7.a**.

[Volver al índice de la UT7](index.md)
