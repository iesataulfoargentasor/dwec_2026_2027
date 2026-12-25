---
title: 7.3 Objetos y promesas
tags:
  - JavaScript
  - DWEC
  - RA7
---

# 7.3 Objetos y promesas

**[RA7.c](ra7.md)** · Se han utilizado los objetos relacionados.

## 7.3.1. Qué guarda cada variable

Una **promesa** (`Promise`) representa un resultado futuro. Empieza pendiente y puede cumplirse con un valor o rechazarse con un motivo. La función `async` también devuelve una promesa. Por eso un manejador puede iniciar la consulta y terminar su parte inmediata sin bloquear la interfaz.

| Expresión | Qué obtienes |
| --- | --- |
| `new Request("ruta.txt")` | Una descripción de la petición. Aún no se ha enviado. |
| `fetch(peticion)` | Una promesa de respuesta. |
| `await fetch(peticion)` | Un objeto `Response` cuando hay respuesta accesible. |
| `respuesta.text()` | Una segunda promesa, esta vez del texto del cuerpo. |
| `await respuesta.text()` | La cadena que ya puedes mostrar. |

## 7.3.2. ¿Por qué hay dos esperas?

Primero se conocen el estado y las cabeceras, aunque todavía falten datos por recibir. Después se termina de leer el cuerpo. Si guardas `respuesta.text()` sin esperar, guardas una promesa. Si necesitas el texto en dos lugares, léelo una vez y reutiliza la cadena.

Una misma promesa admite varias esperas. En cambio, intentar consumir dos veces el mismo cuerpo de respuesta provoca un error. Observa en qué punto del ejemplo se obtiene cada valor.

## Caso práctico resuelto: la ruta del autobús

[Probar el ejemplo en el navegador](../assets/ut7/7.3/index.html) · [Descargar las nueve prácticas y el servidor local](../assets/practicas-ut7.zip)

Abre la carpeta `7.3` del paquete. El HTML enlaza la hoja de estilos común a las prácticas. El JavaScript se ejecuta una vez leído el documento.

### ruta.txt

```text
Ruta 1
```

### index.html

```html
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>7.3 Objetos y promesas</title>
  <link rel="stylesheet" href="estilos.css">
  <script defer src="app.js"></script>
</head>
<body>
<h1>7.3 Objetos y promesas</h1>
<main>
<p id="detalle"></p>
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
  const detalle = document.getElementById("detalle");
  const peticion = new Request("ruta.txt");
  boton.disabled = true;
  detalle.textContent = "";
  estado.textContent = "Consultando…";
  try {
    console.log("1. Inicio");
    const pendiente = fetch(peticion);
    console.log("2. Petición iniciada");
    const respuesta = await pendiente;
    console.log("3. Estado", respuesta.status);
    if (!respuesta.ok) throw new Error("Ruta no disponible");
    const texto = await respuesta.text();
    estado.textContent = texto;
    detalle.textContent = "Caracteres: " + texto.length;
    console.log("4. Texto leído");
  } catch (error) {
    estado.textContent = "No se pudo consultar la ruta.";
  } finally {
    boton.disabled = false;
  }
}
boton.addEventListener("click", consultar);
```

### Lectura del resultado

Abre Consola y pulsa el botón. Primero aparecen 1 y 2. Con respuesta 200 aparecen 3 y 4. La cadena «Ruta 1» tiene seis caracteres si el archivo no termina en salto de línea. La misma cadena sirve para el aviso y el recuento. Con un 404 se alcanza el mensaje 3 y se salta a `catch` antes del 4.

## Ejercicio propuesto: la contraseña literaria del día

### Contexto

La biblioteca publica una palabra para un concurso de lectura.

### Datos de partida

`palabra.txt` contiene «Faro» sin salto final. Prepara dos salidas.

### Requisitos obligatorios

1. Construye un Request, conserva la promesa de Fetch, espera la respuesta y lee el cuerpo una sola vez.
2. Muestra la palabra en mayúsculas y su longitud.
3. Registra el orden de las operaciones.

### Pistas de diseño

Pon un mensaje de consola antes y después de cada espera. Borra el recuento al iniciar otra consulta.

### Casos que debes probar

- Faro → FARO y 4.
- Archivo vacío → longitud 0.
- Recurso ausente → error sin mostrar la longitud anterior.

### Entrega

Entrega la carpeta del ejercicio con HTML, CSS, JavaScript y datos de prueba. Añade un README con los pasos de ejecución, una tabla de resultados esperados y observados y una breve justificación de tus decisiones para el criterio **RA7.c**.

[Volver al índice de la UT7](index.md)
