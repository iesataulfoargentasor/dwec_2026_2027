---
title: 7.6 Envío y recepción de datos
tags:
  - JavaScript
  - DWEC
  - RA7
---

# 7.6 Envío y recepción de datos

**[RA7.f](ra7.md)** · Se han utilizado distintos formatos en el envío y recepción de información.

## 7.6.1. Elegir un formato

Un objeto JavaScript vive en memoria. Para transmitirlo hay que acordar una representación con el servidor. **Serializar** es convertir los datos en una representación transmisible. **Interpretar** es recuperar sus valores.

| Formato | Ejemplo | Uso |
| --- | --- | --- |
| Texto | `Radio` | Un aviso que se lee con `text()`. |
| JSON | `{"taller":"Radio","plazas":2}` | Datos estructurados. Conserva el número 2. |
| Formulario codificado | `taller=Radio&plazas=2` | Pares de nombres y valores de texto. |
| XML | `<taller>Radio</taller>` | Documentos con etiquetas. Se pueden leer como texto y analizar con `DOMParser`. |

## 7.6.2. Qué viaja en cada dirección

Con GET solicitamos un recurso. Con POST enviamos un cuerpo para que el servidor lo procese. `Content-Type` identifica el formato enviado y `Accept` expresa qué formato se desea recibir. Si se usa `FormData` para enviar archivos, deja que el navegador genere el tipo multipart con su separador.

`JSON.stringify` produce texto JSON y `URLSearchParams` codifica los campos de formulario. La misma solicitud se construye de dos maneras. El servidor de práctica devuelve los datos recibidos y no guarda reservas.

## 7.6.3. Cómo hacer un envío real

En Pages puedes inspeccionar los cuerpos preparados y leer dos archivos. Para probar POST descarga el paquete de la unidad, descomprímelo, abre una terminal en la carpeta que contiene `servidor.cjs` y ejecuta `node servidor.cjs` con Node.js 22. Abre [el laboratorio local](http://127.0.0.1:8787/7.6/). Detén el servidor con Ctrl+C. No necesitas instalar paquetes. Usa datos ficticios.

## Caso práctico resuelto: la solicitud de plazas para un taller

[Probar el ejemplo en el navegador](../assets/ut7/7.6/index.html) · [Descargar las nueve prácticas y el servidor local](../assets/practicas-ut7.zip)

Abre la carpeta `7.6` del paquete. El HTML enlaza la hoja de estilos común a las prácticas. El JavaScript se ejecuta una vez leído el documento.

### talleres.json

```json
[
  {"id":1,"nombre":"Radio","plazas":2},
  {"id":2,"nombre":"Cine","plazas":0}
]
```

### aviso.txt

```text
Solicitud de material
```

### index.html

```html
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>7.6 Envío y recepción de datos</title>
  <link rel="stylesheet" href="estilos.css">
  <script defer src="app.js"></script>
</head>
<body>
<h1>7.6 Envío y recepción de datos</h1>
<main>
<label>Formato <select id="formato"><option>JSON</option><option>Formulario</option></select></label>
<pre id="cuerpo"></pre>
<button type="button" id="consultar">Preparar y probar</button>
<p id="estado" role="status">Pulsa el botón para empezar.</p>
</main>
</body>
</html>
```

### app.js

```javascript
const boton = document.getElementById("consultar");
const estado = document.getElementById("estado");

boton.addEventListener("click", async function () {
  const datos = { taller: "Radio y vídeo", plazas: 2 };
  const json = document.getElementById("formato").value === "JSON";
  const tipo = json ? "application/json" : "application/x-www-form-urlencoded";
  const cuerpo = json ? JSON.stringify(datos) : new URLSearchParams(datos).toString();
  document.getElementById("cuerpo").textContent = tipo + "\n" + cuerpo;
  boton.disabled = true;
  estado.textContent = "Preparando…";
  try {
    if (location.origin === "http://127.0.0.1:8787") {
      const r = await fetch("/eco", {
        method: "POST",
        headers: { "Content-Type": tipo, "Accept": "application/json" },
        body: cuerpo
      });
      if (!r.ok) throw new Error("HTTP " + r.status);
      const eco = await r.json();
      estado.textContent = eco.taller + " · Tipo de plazas: " + typeof eco.plazas;
    } else {
      const r = await fetch(json ? "talleres.json" : "aviso.txt");
      if (!r.ok) throw new Error("HTTP " + r.status);
      const muestra = json ? (await r.json())[0].nombre : await r.text();
      estado.textContent = "Vista previa sin POST. Ejemplo GET: " + muestra;
    }
  } catch (error) {
    estado.textContent = "No se pudo completar la operación.";
  } finally {
    boton.disabled = false;
  }
});
```

### Lectura del resultado

En Pages ves el cuerpo preparado y un ejemplo independiente de lectura. En local busca `eco` en Red y abre la carga útil. Como JSON, plazas llega como `number`. Como formulario llega como `string`. Los espacios se codifican con + y la í se codifica como %C3%AD. La respuesta recupera «Radio y vídeo» en ambos casos.

## Ejercicio propuesto: la reserva de entradas

### Contexto

El teatro necesita comparar la recepción de una misma reserva en dos formatos.

### Datos de partida

Servidor local incluido y objeto `{ obra: "Mar & Sol", entradas: 3 }`.

### Requisitos obligatorios

1. Envía ambos formatos a `/eco`.
2. Muestra la obra, el tipo de entradas y el total a 4 € por entrada tras convertir a número.
3. Explica cómo se transmite el signo &.

### Pistas de diseño

En Red compara la carga útil con la respuesta. ¿Qué ocurre si sumas 1 al valor recibido sin convertirlo?

### Casos que debes probar

- JSON → número.
- Formulario → cadena y %26 dentro del título.
- Ambos → 12 €.
- Servidor detenido tras abrir la página → error recuperable.

### Entrega

Entrega la carpeta del ejercicio con HTML, CSS, JavaScript y datos de prueba. Añade un README con los pasos de ejecución, una tabla de resultados esperados y observados y una breve justificación de tus decisiones para el criterio **RA7.f**.

[Volver al índice de la UT7](index.md)
