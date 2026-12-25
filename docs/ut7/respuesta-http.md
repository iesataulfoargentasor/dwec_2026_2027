---
title: 7.4 Propiedades y métodos HTTP
tags:
  - JavaScript
  - DWEC
  - RA7
---

# 7.4 Propiedades y métodos HTTP

**[RA7.d](ra7.md)** · Se han identificado sus propiedades y sus métodos.

## 7.4.1. Leer una respuesta

¿Basta con que `fetch` termine para afirmar que existe el aviso? Un servidor puede contestar que no lo encuentra. Esa respuesta también llega al programa.

| Propiedad o método | Pregunta que contesta |
| --- | --- |
| `peticion.method` y `peticion.url` | ¿Qué operación se solicita y a qué dirección? |
| `r.status` | ¿Qué código numérico ha enviado el servidor? |
| `r.ok` | ¿Está entre 200 y 299, ambos incluidos? |
| `r.headers.get("content-type")` | ¿Qué formato se anuncia? Si falta, devuelve `null`. |
| `r.text()` y `r.json()` | ¿Cómo queremos interpretar el cuerpo? |
| `r.bodyUsed` | ¿Se ha empezado a consumir el cuerpo? |

## 7.4.2. Tres fallos distintos

Un 404 indica que el recurso no se encontró y un 500 señala un error del servidor. En ambos casos existe una respuesta HTTP. Si se interrumpe la conexión antes de recibirla, la promesa puede rechazarse. Una respuesta 200 también puede contener texto que no se pueda interpretar como JSON.

`throw new Error(...)` permite llevar un problema detectado por el programa al bloque `catch`. Aquí resolvemos el error HTTP directamente con `return`. Incluso en esa salida se ejecuta `finally`.

## Caso práctico resuelto: el inspector de avisos

[Probar el ejemplo en el navegador](../assets/ut7/7.4/index.html) · [Descargar las nueve prácticas y el servidor local](../assets/practicas-ut7.zip)

Abre la carpeta `7.4` del paquete. El HTML enlaza la hoja de estilos común a las prácticas. El JavaScript se ejecuta una vez leído el documento.

### aviso.txt

```text
Aviso de biblioteca
```

### index.html

```html
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>7.4 Propiedades y métodos HTTP</title>
  <link rel="stylesheet" href="estilos.css">
  <script defer src="app.js"></script>
</head>
<body>
<h1>7.4 Propiedades y métodos HTTP</h1>
<main>
<label><input id="fallo" type="checkbox"> Pedir un archivo inexistente</label>
<p id="datos"></p>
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

boton.addEventListener("click", async function () {
  const fallo = document.getElementById("fallo").checked;
  const datos = document.getElementById("datos");
  datos.textContent = "";
  estado.textContent = "Consultando…";
  boton.disabled = true;
  try {
    const r = await fetch(fallo ? "ausente.txt" : "aviso.txt");
    const tipo = r.headers.get("content-type") || "sin tipo";
    datos.textContent = "HTTP " + r.status + " · " + tipo;
    if (!r.ok) {
      estado.textContent = "Aviso no disponible";
      return;
    }
    console.log(r.bodyUsed);
    estado.textContent = await r.text();
    console.log(r.bodyUsed);
  } catch (error) {
    estado.textContent = "Error de conexión o lectura";
  } finally {
    boton.disabled = false;
  }
});
```

### Lectura del resultado

Sin marcar la casilla verás el aviso. La consola pasa de false a true cuando se lee el cuerpo. Marca la casilla y repite. Aparece HTTP 404 y se evita insertar la página de error como aviso. El tipo de contenido de ese error puede variar según el servidor.

## Ejercicio propuesto: el diagnóstico de un horario

### Contexto

Un enlace roto muestra una página de error en el espacio del horario.

### Datos de partida

`horario.txt` con «Lunes 8:30» y la ruta inexistente `viernes.txt`.

### Requisitos obligatorios

1. Selecciona la ruta con una casilla.
2. Muestra método, estado y tipo de contenido.
3. Lee solo respuestas correctas y diferencia una ruta inexistente de la pérdida de conexión.

### Pistas de diseño

Busca primero la solicitud en Red. ¿Existe una respuesta a la que puedas pedirle el estado?

### Casos que debes probar

- 200 → horario.
- 404 → código y aviso sin HTML del error.
- Sin red ni caché → no inventes un estado HTTP.

### Entrega

Entrega la carpeta del ejercicio con HTML, CSS, JavaScript y datos de prueba. Añade un README con los pasos de ejecución, una tabla de resultados esperados y observados y una breve justificación de tus decisiones para el criterio **RA7.d**.

[Volver al índice de la UT7](index.md)
