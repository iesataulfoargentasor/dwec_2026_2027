---
title: 7.7 Compatibilidad entre navegadores
tags:
  - JavaScript
  - DWEC
  - RA7
---

# 7.7 Compatibilidad entre navegadores

**[RA7.g](ra7.md)** · Se han programado aplicaciones web asíncronas de forma que funcionen en diferentes navegadores.

## 7.7.1. Comprobar capacidades

Un alumno recibe el parte y otro ve un error. Antes de culpar al navegador, compara URL, estado HTTP, respuesta y consola con la misma versión de los archivos. Como en la [UT6](../ut6/compatibilidad.md), comprueba si existe la función que necesitas mediante `typeof window.fetch === "function"`.

El ejemplo usa XHR como alternativa y un enlace directo como último recurso. La casilla permite probar esa rama incluso en un navegador con Fetch. **Forzar una rama comprueba tu código**, pero hace falta ejecutarlo en navegadores distintos para comprobar compatibilidad real. El programa supone que ambos entienden la sintaxis moderna de JavaScript.

## 7.7.2. Qué revisar antes de cambiar de herramienta

Un **origen** combina protocolo, host y puerto. Si cambias de `localhost` a `127.0.0.1`, cambia el origen. Para que el navegador permita leer ciertas respuestas de otro origen, el servidor debe autorizar el acceso mediante CORS. Cambiar Fetch por XHR no elimina esa exigencia. Con `no-cors` una respuesta opaca no permite leer el texto.

Sirve todos los archivos desde el mismo servidor. Comprueba también las mayúsculas de los nombres y evita abrir los HTML mediante `file://`.

## Caso práctico resuelto: el parte del patio

[Probar el ejemplo en el navegador](../assets/ut7/7.7/index.html) · [Descargar las nueve prácticas y el servidor local](../assets/practicas-ut7.zip)

Abre la carpeta `7.7` del paquete. El HTML enlaza la hoja de estilos común a las prácticas. El JavaScript se ejecuta una vez leído el documento.

### patio.txt

```text
Patio cubierto
```

### index.html

```html
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>7.7 Compatibilidad entre navegadores</title>
  <link rel="stylesheet" href="estilos.css">
  <script defer src="app.js"></script>
</head>
<body>
<h1>7.7 Compatibilidad entre navegadores</h1>
<main>
<label><input id="alternativa" type="checkbox"> Forzar XHR</label>
<a href="patio.txt">Leer el parte directamente</a>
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

function finalizar(mensaje) {
  estado.textContent = mensaje;
  boton.disabled = false;
}

boton.addEventListener("click", async function () {
  boton.disabled = true;
  estado.textContent = "Consultando…";
  const forzar = document.getElementById("alternativa").checked;
  if (!forzar && typeof window.fetch === "function") {
    try {
      const r = await fetch("patio.txt");
      finalizar(r.ok ? await r.text() : "HTTP " + r.status);
    } catch (error) {
      finalizar("No se pudo leer el parte");
    }
  } else if (typeof window.XMLHttpRequest === "function") {
    const x = new XMLHttpRequest();
    x.open("GET", "patio.txt", true);
    x.onload = function () {
      finalizar(x.status >= 200 && x.status < 300 ? x.responseText : "HTTP " + x.status);
    };
    x.onerror = function () { finalizar("No se pudo leer el parte"); };
    x.send();
  } else {
    finalizar("Usa el enlace directo.");
  }
});
```

### Lectura del resultado

Obtendrás «Patio cubierto» por los dos caminos. En Red identifica qué herramienta hizo la petición. Un 404 con Fetch conserva ese diagnóstico. Repetir automáticamente la misma URL con XHR no arreglaría un archivo ausente.

## Ejercicio propuesto: el aviso de transporte

### Contexto

La parada de vuelta debe poder consultarse desde el aula y desde el móvil.

### Datos de partida

`parada.txt` con «Puerta norte», una casilla de prueba y un enlace directo.

### Requisitos obligatorios

1. Detecta Fetch y ofrece XHR como alternativa.
2. Ejecuta las pruebas en dos navegadores y anota nombre, versión, mecanismo, estado y texto.
3. Explica la diferencia entre fallo HTTP y falta de soporte.

### Pistas de diseño

Mantén el enlace en HTML y prueba primero con JavaScript desactivado.

### Casos que debes probar

- Modo habitual y forzado → mismo texto.
- Ruta incorrecta → mismo código HTTP.
- JavaScript desactivado → enlace utilizable.

### Entrega

Entrega la carpeta del ejercicio con HTML, CSS, JavaScript y datos de prueba. Añade un README con los pasos de ejecución, una tabla de resultados esperados y observados y una breve justificación de tus decisiones para el criterio **RA7.g**.

[Volver al índice de la UT7](index.md)
