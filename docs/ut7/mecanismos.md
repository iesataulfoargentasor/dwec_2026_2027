---
title: 7.2 Mecanismos de comunicación
tags:
  - JavaScript
  - DWEC
  - RA7
---

# 7.2 Mecanismos de comunicación

**[RA7.b](ra7.md)** · Se han analizado los mecanismos disponibles para el establecimiento de la comunicación asíncrona.

¿Se envían datos distintos si cambiamos la herramienta que hace la petición? Para averiguarlo vamos a mantener constantes el archivo, el servidor y el texto de salida.

## 7.2.1. Qué significa AJAX

AJAX agrupa técnicas que permiten intercambiar datos y actualizar parte de la página. Aunque la X procede de XML, se puede recibir texto o JSON. **HTTP** establece las reglas del intercambio. **Fetch** y **XMLHttpRequest** son dos interfaces del navegador que permiten realizar peticiones HTTP.

| Herramienta | Cómo recibes el resultado | Cuándo interesa |
| --- | --- | --- |
| XMLHttpRequest (XHR) | El objeto emite eventos como `load` y `error`. | Mantener código existente o seguir el progreso de una subida. |
| Fetch | Devuelve una promesa que podemos esperar con `await`. | Consultas y envíos HTTP en aplicaciones actuales. |

## 7.2.2. Elegir cómo llegan las novedades

Si el usuario decide cuándo consultar, basta una petición por clic. Si compruebas el menú cada minuto, haces **sondeo** y consumes peticiones aunque nada cambie. Para avisos continuos desde un servidor preparado existe **EventSource**. Si ambos extremos necesitan enviar mensajes por una conexión persistente, como en un chat, puede interesar **WebSocket**. En estas prácticas basta HTTP.

En XHR, `open` prepara el método y la ruta. El tercer argumento `true` indica funcionamiento asíncrono. Registra los manejadores antes de `send()`, que inicia el envío. El evento `load` también puede llegar con un 404. Comprueba el estado antes de usar `responseText`.

## Caso práctico resuelto: dos formas de pedir el menú

[Probar el ejemplo en el navegador](../assets/ut7/7.2/index.html) · [Descargar las nueve prácticas y el servidor local](../assets/practicas-ut7.zip)

Abre la carpeta `7.2` del paquete. El HTML enlaza la hoja de estilos común a las prácticas. El JavaScript se ejecuta una vez leído el documento.

### menu.txt

```text
Lentejas y fruta
```

### index.html

```html
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>7.2 Mecanismos de comunicación</title>
  <link rel="stylesheet" href="estilos.css">
  <script defer src="app.js"></script>
</head>
<body>
<h1>7.2 Mecanismos de comunicación</h1>
<main>
<label>Herramienta <select id="modo"><option>XHR</option><option>Fetch</option></select></label>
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

function terminar(texto) {
  estado.textContent = texto;
  boton.disabled = false;
}

function conXHR() {
  const peticion = new XMLHttpRequest();
  peticion.open("GET", "menu.txt", true);
  peticion.addEventListener("load", function () {
    if (peticion.status >= 200 && peticion.status < 300) {
      terminar(peticion.responseText);
    } else {
      terminar("HTTP " + peticion.status);
    }
  });
  peticion.addEventListener("error", function () {
    terminar("Fallo de red");
  });
  peticion.send();
}

async function conFetch() {
  try {
    const r = await fetch("menu.txt");
    if (r.ok) terminar(await r.text());
    else terminar("HTTP " + r.status);
  } catch (error) {
    terminar("Fallo de comunicación o lectura");
  }
}

boton.addEventListener("click", function () {
  boton.disabled = true;
  estado.textContent = "Consultando…";
  if (document.getElementById("modo").value === "XHR") conXHR();
  else conFetch();
});
```

### Lectura del resultado

Selecciona XHR y después Fetch. En ambas consultas aparece «Lentejas y fruta». En Red compara las dos solicitudes. Coinciden el método GET y el recurso. Cambia la forma de entregar el resultado al código. Prueba también una ruta inexistente en ambos caminos. Un 404 se identifica en `load` o mediante `r.ok`.

## Ejercicio propuesto: el aviso de secretaría

### Contexto

El centro está migrando una consulta antigua de XHR a Fetch.

### Datos de partida

`secretaria.txt` con «Atención de 9 a 13 h» y dos botones identificados por herramienta.

### Requisitos obligatorios

1. Programa ambas consultas.
2. Comparte la salida y distingue el estado HTTP del fallo de red.
3. Justifica si para un aviso diario elegirías una consulta manual o un sondeo cada segundo.

### Pistas de diseño

Mantén la misma URL y cambia solo el mecanismo. Separa el inicio de la petición de la función que pinta la respuesta.

### Casos que debes probar

- Ambos botones → mismo texto.
- Nombre de archivo equivocado → HTTP 404.
- Sin red y sin caché → mensaje de comunicación.

### Entrega

Entrega la carpeta del ejercicio con HTML, CSS, JavaScript y datos de prueba. Añade un README con los pasos de ejecución, una tabla de resultados esperados y observados y una breve justificación de tus decisiones para el criterio **RA7.b**.

[Volver al índice de la UT7](index.md)
