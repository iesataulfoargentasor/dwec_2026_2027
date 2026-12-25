---
title: 7.5 Actualización dinámica del DOM
tags:
  - JavaScript
  - DWEC
  - RA7
---

# 7.5 Actualización dinámica del DOM

**[RA7.e](ra7.md)** · Se ha utilizado comunicación asíncrona en la actualización dinámica del documento web.

## 7.5.1. Diseñar la pantalla antes del código

Al actualizar una lista, el usuario necesita saber si la consulta sigue pendiente, si no hay resultados o si hubo un problema. Una lista en blanco por sí sola puede significar las tres cosas.

| Estado | Qué ve el usuario | Qué hace el programa |
| --- | --- | --- |
| Inicial | Botón disponible | Espera un clic. |
| Cargando | Mensaje de espera | Vacía el resultado anterior y desactiva el botón. |
| Éxito | Filas y total | Crea elementos a partir de los datos. |
| Vacío | Aviso específico | Reconoce un array sin elementos. |
| Error | Mensaje y posibilidad de reintento | Evita dejar datos parciales. |

## 7.5.2. Del array al árbol

`await r.json()` interpreta el cuerpo como datos. `Array.isArray` comprueba que la colección es un array. En este ejemplo conocemos la estructura de sus filas. Como en la [UT6](../ut6/crear-modificar.md), construimos la lista en un fragmento y la incorporamos de una vez. Con `textContent` los nombres se muestran como texto literal.

Si dos respuestas llegan en orden inverso, la más antigua podría sobrescribir la reciente. Aquí evitamos iniciar otra petición con el mismo botón mientras hay una pendiente. `role="status"` permite que los lectores de pantalla anuncien los cambios de estado.

## Caso práctico resuelto: las plazas de los talleres

[Probar el ejemplo en el navegador](../assets/ut7/7.5/index.html) · [Descargar las nueve prácticas y el servidor local](../assets/practicas-ut7.zip)

Abre la carpeta `7.5` del paquete. El HTML enlaza la hoja de estilos común a las prácticas. El JavaScript se ejecuta una vez leído el documento.

### talleres.json

```json
[
  {"id":1,"nombre":"Radio","plazas":2},
  {"id":2,"nombre":"Cine","plazas":0}
]
```

### index.html

```html
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>7.5 Actualización dinámica del DOM</title>
  <link rel="stylesheet" href="estilos.css">
  <script defer src="app.js"></script>
</head>
<body>
<h1>7.5 Actualización dinámica del DOM</h1>
<main>
<label><input id="libres" type="checkbox"> Solo con plazas</label>
<ul id="lista"></ul>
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
  const lista = document.getElementById("lista");
  const libres = document.getElementById("libres");
  boton.disabled = true;
  libres.disabled = true;
  lista.replaceChildren();
  estado.textContent = "Cargando talleres…";
  try {
    const r = await fetch("talleres.json");
    if (!r.ok) throw new Error("HTTP " + r.status);
    const talleres = await r.json();
    if (!Array.isArray(talleres)) throw new Error("Formato inesperado");
    const bloque = document.createDocumentFragment();
    let total = 0;
    for (const taller of talleres) {
      if (libres.checked && taller.plazas === 0) continue;
      const fila = document.createElement("li");
      fila.textContent = taller.nombre + " · Plazas: " + taller.plazas;
      bloque.append(fila);
      total++;
    }
    lista.append(bloque);
    estado.textContent = total ? "Talleres: " + total : "Sin resultados";
  } catch (error) {
    estado.textContent = "No se pudo cargar la lista. Reintenta.";
  } finally {
    boton.disabled = false;
    libres.disabled = false;
  }
});
```

### Lectura del resultado

Sin filtrar aparecen Radio y Cine. Al pedir solo talleres con plazas queda Radio. El total cuenta talleres visibles. Repite la consulta tres veces. Como el contenido anterior se retira, no se acumulan filas. Cambia localmente los datos por `[]` para distinguir una consulta vacía de una fallida.

## Ejercicio propuesto: préstamo de material

### Contexto

El encargado necesita ver qué equipos se pueden prestar.

### Datos de partida

`equipos.json` con `[{"nombre":"Cámara","unidades":0},{"nombre":"Trípode","unidades":3}]`.

### Requisitos obligatorios

1. Carga con Fetch, crea una fila por equipo, filtra los disponibles y suma las unidades visibles.
2. Distingue espera, vacío y fallo.
3. Evita duplicados.

### Pistas de diseño

Distingue cuántas filas pintas de cuántas unidades sumas. Decide qué hacer antes de cada consulta.

### Casos que debes probar

- Dos equipos → 3 unidades.
- Solo disponibles → Trípode.
- Array vacío → mensaje específico.
- JSON roto → permite reintentar.

### Entrega

Entrega la carpeta del ejercicio con HTML, CSS, JavaScript y datos de prueba. Añade un README con los pasos de ejecución, una tabla de resultados esperados y observados y una breve justificación de tus decisiones para el criterio **RA7.e**.

[Volver al índice de la UT7](index.md)
