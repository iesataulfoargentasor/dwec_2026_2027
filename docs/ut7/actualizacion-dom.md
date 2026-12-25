---
title: 7.5 Actualización dinámica del DOM
tags:
  - JavaScript
  - DWEC
  - RA7
---

# 7.5 Actualización dinámica del DOM

**[RA7.e](ra7.md)** · Se ha utilizado comunicación asíncrona en la actualización dinámica del documento web.

El centro ofrece dos talleres. **Radio** tiene dos plazas libres y **Cine** está completo. Pulsas **Consultar** y aparecen los dos talleres. Marcas **Solo con plazas**, vuelves a consultar y desaparece Cine. ¿Se ha borrado del archivo del servidor? ¿Se ha eliminado del array? ¿O ha cambiado únicamente la lista que ves?

En [7.4](respuesta-http.md) aprendiste a comprobar la respuesta HTTP. Ahora vamos a conectar esa respuesta con el [árbol DOM de la UT6](../ut6/crear-modificar.md). Al terminar podrás explicar qué datos han llegado, qué elementos se han creado y qué parte de la página se ha actualizado.

## 7.5.1. Diseñar la pantalla antes del código

Una **actualización dinámica del DOM** ocurre cuando JavaScript modifica el documento que el navegador ya tiene en memoria. Podemos cambiar un mensaje, añadir filas o retirar resultados anteriores sin cargar de nuevo toda la página.

### Qué permanece y qué cambia

Imagina que, además de consultar los talleres, estás escribiendo una pregunta en otro campo de la página. Para renovar los resultados basta con cambiar los hijos de la lista y el texto del aviso. El resto del formulario puede permanecer intacto.

| Elemento | Función | Qué cambia durante la consulta |
| --- | --- | --- |
| `<button id="consultar">` | Inicia la consulta. | Se desactiva durante la espera y se recupera al terminar. |
| `<input id="libres">` | Indica si queremos filtrar. | Se mantiene la selección y se impide cambiarla mientras llegan los datos. |
| `<ul id="lista">` | Contiene los resultados. | Se conserva el propio `ul` y se sustituyen sus hijos `li`. |
| `<p id="estado" role="status">` | Explica qué está pasando. | Su texto informa de la carga, el resultado o el fallo. |

### Una misma lista vacía puede significar cosas distintas

| Estado | Qué ha ocurrido | Mensaje de la práctica |
| --- | --- | --- |
| Inicial | Todavía no se ha pulsado el botón. | Pulsa el botón para empezar. |
| Cargando | Se han retirado los resultados anteriores y falta la respuesta. | Cargando talleres… |
| Éxito con resultados | Se han creado una o varias filas. | Talleres: 2 |
| Éxito sin resultados | El array estaba vacío o el filtro descartó todas las filas. | Sin resultados |
| Error | La consulta o la lectura de los datos ha fallado. | No se pudo cargar la lista. Reintenta. |

El atributo `role="status"` permite que un lector de pantalla anuncie las actualizaciones del mensaje sin que el usuario tenga que mover el foco hasta ese párrafo. Conviene que el párrafo ya exista antes de escribir en él. Utiliza palabras que indiquen qué ha ocurrido incluso si el usuario no distingue los colores.

## 7.5.2. Del array al árbol

### Tres representaciones de la misma información

**1. El archivo del servidor.** El cuerpo de la respuesta contiene texto escrito con la sintaxis de JSON. Este es uno de los objetos de la colección de talleres.

```json
{"id": 1, "nombre": "Radio", "plazas": 2}
```

**2. Los datos en JavaScript.** En la práctica, el archivo completo es un array de objetos. Dentro de la función `async`, después de comprobar `r.ok`, podemos escribir lo siguiente.

```javascript
const talleres = await r.json();
const primero = talleres[0];
console.log(primero.nombre); // Radio
console.log(primero.plazas); // 2
```

Este fragmento presupone que el array contiene al menos un objeto. En el caso resuelto utilizaremos un bucle que también funciona si el array está vacío. Hasta aquí hemos obtenido datos. Para verlos en la página, debemos indicar dónde y cómo mostrarlos.

**3. Los elementos del documento.** El programa crea un `li` por cada taller que supera el filtro. Si se admiten los dos talleres, al inspeccionar la página veremos una estructura equivalente a esta.

```html
<ul id="lista">
  <li>Radio · Plazas: 2</li>
  <li>Cine · Plazas: 0</li>
</ul>
```

El archivo `index.html` original sigue conteniendo la lista vacía. La pestaña **Elementos** o **Inspector** de las herramientas de desarrollo muestra el árbol actual. **Ver código fuente** permite comparar ese resultado con el HTML recibido inicialmente.

### Esquema animado. Del JSON al DOM

Elige **Todos los talleres** y utiliza **Paso a paso**. Detente después de preparar Cine. Si ya hay dos filas en el fragmento, ¿cuántas se ven en la lista de la página? Avanza una vez más y observa ambos contadores.

<iframe src="../../assets/ut7/del-json-al-dom/index.html" title="Simulación del paso de los talleres desde el array hasta el fragmento y la lista del DOM" loading="lazy" style="display:block;width:100%;height:710px;border:0"></iframe>

[Ampliar la figura en su propia página](../assets/ut7/del-json-al-dom/index.html)

*Figura 1. Preparación e inserción de las filas de talleres.* La simulación hace visible el fragmento temporal para que puedas inspeccionarlo. En el programa real, las filas de ese fragmento todavía no aparecen en la página. Las pausas son didácticas. La animación utiliza datos de ejemplo y no realiza peticiones de red.

| Situación de la figura | Qué debes observar |
| --- | --- |
| Todos los talleres | Se preparan dos filas. Al insertarlas, el fragmento queda vacío y la lista recibe las dos. |
| Solo con plazas | Se reciben los mismos dos objetos. Se crea una sola fila porque Cine tiene cero plazas. |
| Filtro sin coincidencias | En esta variante los dos talleres tienen cero plazas y el filtro está activo. El bucle examina dos objetos y no crea filas. |
| Array vacío | El servidor devuelve `[]`. El bucle no llega a ejecutarse. |
| Error HTTP 404 | La comprobación de `r.ok` impide intentar leer el archivo como una lista de talleres. |
| JSON mal formado | Se recibe HTTP 200, pero `r.json()` no consigue interpretar el cuerpo. |

!!! question "¿Por qué sigue apareciendo Cine entre los datos si se ha filtrado?"
    La condición `continue` pasa a la siguiente vuelta del bucle antes de crear la fila. El objeto de Cine sigue en el array. Tampoco se ha enviado ninguna petición para modificar el archivo del servidor.

## 7.5.3. Crear, preparar e insertar elementos

### ¿Qué hace cada instrucción?

| Instrucción | Efecto |
| --- | --- |
| `document.getElementById("lista")` | Obtiene una referencia al contenedor que ya está en la página. |
| `lista.replaceChildren()` | Sin argumentos, retira todos los hijos de la lista. Conserva el elemento `ul`. |
| `document.createElement("li")` | Crea una fila que aún no pertenece a la lista visible. |
| `fila.textContent = nombre` | Escribe el nombre como texto literal. Sustituye el contenido anterior de esa fila. |
| `document.createDocumentFragment()` | Crea un contenedor temporal para preparar nodos fuera del árbol visible. |
| `bloque.append(fila)` | Coloca la fila dentro de ese fragmento. |
| `lista.append(bloque)` | Traslada los hijos del fragmento al final de la lista. El fragmento queda vacío. |

### Experimento 1. Crear una fila y decidir cuándo mostrarla

Abre [la práctica de los talleres](../assets/ut7/7.5/index.html). Pulsa F12 y abre la **Consola** de esa página. Copia los dos bloques en orden, sin recargar entre ellos. Para empezar, deja el botón **Consultar** sin pulsar.

```javascript
const destino = document.getElementById("lista");
destino.replaceChildren();

const nueva = document.createElement("li");
nueva.textContent = "Fotografía · Plazas: 3";

console.log(nueva.textContent);
console.log(destino.children.length); // 0
```

La consola ya conoce «Fotografía», pero en la pantalla todavía no hay ninguna fila. Ejecuta ahora el segundo bloque.

```javascript
destino.append(nueva);
console.log(destino.children.length); // 1

nueva.textContent = "Fotografía · Plazas: 2";
console.log(destino.children.length); // Sigue siendo 1
```

La referencia `nueva` sigue identificando el mismo elemento después de insertarlo. Al cambiar su texto se modifica la fila visible. No hace falta buscarla otra vez. Pulsa **Consultar** en la práctica y comprueba que la fila de prueba desaparece al reconstruir la lista con los datos del servidor.

!!! tip "¿Por qué usamos textContent?"
    Prueba `nueva.textContent = "<b>Radio</b>";` antes de pulsar Consultar. Se muestran las etiquetas como parte del texto. Para un nombre recibido del servidor queremos texto literal. Usar `innerHTML` haría que el navegador interpretase el contenido como marcado.

### Experimento 2. ¿Se copian las filas o se mueven?

En la misma página, copia el bloque completo. Este experimento utiliza datos locales para que puedas concentrarte en el árbol DOM.

```javascript
function prepararLista() {
  const lista = document.getElementById("lista");
  lista.replaceChildren();
  const bloque = document.createDocumentFragment();

  for (const nombre of ["Radio", "Cine"]) {
    const fila = document.createElement("li");
    fila.textContent = nombre;
    bloque.append(fila);
  }

  const primera = bloque.firstElementChild;
  console.log("Antes", bloque.children.length, lista.children.length);
  lista.append(bloque);
  console.log("Después", bloque.children.length, lista.children.length);
  console.log("Misma fila", primera === lista.firstElementChild);
}

prepararLista();
```

| Salida | Qué demuestra |
| --- | --- |
| `Antes 2 0` | Las dos filas están preparadas en el fragmento. La lista visible está vacía. |
| `Después 0 2` | Las filas han cambiado de padre. El fragmento ya no contiene elementos. |
| `Misma fila true` | La primera fila sigue siendo el mismo objeto. No se ha creado una copia. |

Podríamos añadir cada fila directamente a la lista. El fragmento nos permite terminar de preparar el resultado antes de incorporarlo al documento. Así, si algo falla durante el recorrido, evitamos mostrar una lista a medio construir.

## 7.5.4. Filtrar, contar y actualizar sin duplicados

### Experimento 3. Una fila no equivale a una plaza

Con los datos originales de Radio y Cine hay **dos talleres y dos plazas**. Como los recuentos coinciden, un cálculo equivocado podría pasar inadvertido. Vamos a utilizar otros valores para comprobarlo. Ejecuta este bloque en la consola.

```javascript
function contarTalleres(soloLibres) {
  const datos = [
    { nombre: "Radio", plazas: 3 },
    { nombre: "Cine", plazas: 0 },
    { nombre: "Teatro", plazas: 2 }
  ];

  let filas = 0;
  let plazas = 0;

  for (const taller of datos) {
    if (soloLibres && taller.plazas === 0) continue;
    filas++;
    plazas += taller.plazas;
  }

  console.log("Recibidos", datos.length, "Visibles", filas, "Plazas", plazas);
}

contarTalleres(false);
contarTalleres(true);
```

| Consulta | Recibidos | Visibles | Plazas |
| --- | ---: | ---: | ---: |
| Todos | 3 | 3 | 5 |
| Solo con plazas | 3 | 2 | 5 |

El filtro reduce el número de filas, pero retirar un taller con cero plazas no cambia la suma. En el caso resuelto, `total++` cuenta talleres visibles. Si el enunciado pidiera sumar plazas, tendríamos que acumular el valor de `taller.plazas`.

### ¿Qué ocurre al consultar otra vez?

- **Añadir al final** con `append` es útil si vas a incorporar una página más de resultados y quieres conservar los anteriores.
- **Sustituir la lista** es lo adecuado para repetir una consulta completa. En esta práctica retiramos los hijos al principio y añadimos el fragmento al final. Sin la limpieza inicial, dos consultas de dos talleres acabarían mostrando cuatro filas.
- **Actualizar una fila** es suficiente cuando ya tienes la referencia a un taller y solo cambia su número de plazas, como en el primer experimento.

Otra opción es conservar la lista anterior durante la carga y usar `lista.replaceChildren(bloque)` cuando esté preparado el resultado nuevo. En ese diseño aclara si los datos visibles están pendientes de actualización y qué harás con ellos si falla la petición.

### ¿Por qué se desactivan dos controles?

En [7.1](comunicacion-asincrona.md) vimos que dos peticiones pueden terminar en orden inverso. En esta práctica el botón desactivado evita iniciar una segunda consulta con otro clic. La casilla desactivada mantiene el criterio seleccionado mientras llega la respuesta. El bloque `finally` recupera ambos controles incluso si la carga falla.

La casilla se aplica al pulsar **Consultar**. El programa solicita otra vez el mismo archivo y filtra en el navegador. Si quisiéramos filtrar al instante sin repetir la petición, podríamos guardar el array recibido y volver a construir la lista al cambiar la casilla. Habría que decidir cuándo renovar esos datos para evitar mostrar plazas desactualizadas.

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

### Cómo seguir el código

1. **Preparar la vista.** En el manejador del clic se localizan la lista y la casilla. Se bloquean temporalmente los controles y se muestra el mensaje de carga antes del primer `await`.
2. **Recibir y comprobar.** `fetch` solicita `talleres.json`. Si el estado HTTP indica un fallo, `throw` lleva la ejecución a `catch`. Si la respuesta es correcta, `r.json()` intenta interpretar su cuerpo.
3. **Comprobar el tipo.** `Array.isArray(talleres)` distingue una colección de un objeto suelto. Por ejemplo, `{"nombre":"Radio"}` es JSON válido, pero aquí se espera un array. Esta comprobación no valida los campos de cada objeto. El ejemplo usa datos conocidos con plazas numéricas. En [7.9](proyecto.md) se comprueba cada registro.
4. **Recorrer y filtrar.** Si la casilla está marcada y el taller tiene cero plazas, `continue` evita crear su fila. En los demás casos se añade un `li` al fragmento y se incrementa `total`.
5. **Mostrar el resultado.** `lista.append(bloque)` traslada las filas. El operador condicional muestra el número de talleres si `total` es mayor que cero y «Sin resultados» si vale cero.
6. **Recuperar los controles.** Si algo falla, `catch` muestra un aviso distinto del resultado vacío. `finally` permite cambiar el filtro y volver a consultar.

### Lectura del resultado

Abre el [ejemplo real](../assets/ut7/7.5/index.html). En las herramientas de desarrollo, localiza `ul#lista` en **Elementos** o **Inspector**. En **Red** busca `talleres.json`. Observa primero la respuesta y después los hijos del `ul`.

| Acción | Objetos recibidos | Filas visibles | Mensaje esperado |
| --- | ---: | --- | --- |
| Consultar sin marcar la casilla | 2 | Radio y Cine | Talleres: 2 |
| Marcar la casilla y volver a consultar | 2 | Radio | Talleres: 1 |
| Repetir con la casilla marcada | 2 | Radio, una sola vez | Talleres: 1 |
| Desmarcar y volver a consultar | 2 | Radio y Cine | Talleres: 2 |

Para comprobar el resto de los casos, descarga el paquete, trabaja en una copia y sigue las [instrucciones del servidor local](index.md). Guarda el contenido original de `7.5/talleres.json` antes de modificarlo. Después de cada cambio, guarda el archivo y pulsa **Consultar**.

- Escribe `[]`. Espera «Sin resultados» con la casilla marcada o desmarcada.
- Restaura los dos objetos, cambia las plazas de Radio a 0 y activa el filtro. Obtendrás «Sin resultados». Desactiva el filtro y consulta de nuevo. Esta vez sí aparecen las dos filas.
- Deja solo un corchete de apertura `[`. El servidor puede devolver 200 aunque el contenido esté incompleto. La lectura falla y se ofrece un reintento.
- Restaura el archivo original. Comprueba que se recupera la lista sin recargar la página.

### Comprueba lo que has aprendido

1. Si la consola muestra un array con dos talleres, ¿por qué puede seguir vacío el `ul`?
2. ¿Qué ocurre si se crea un único `li` antes del bucle y se añade repetidamente ese mismo nodo?
3. ¿Por qué `bloque.children.length` vale cero después de insertar el fragmento?
4. ¿Qué diferencia hay entre recibir `[]` y recibir `{}` en esta práctica?
5. Si un nombre contiene `<em>Radio</em>`, ¿qué muestra `textContent`?

??? success "Contrasta tus respuestas"
    1. Puede que todavía no se hayan insertado las filas o que ningún objeto supere el filtro. Recibir datos no cambia por sí solo el DOM.
    2. Al reutilizar la misma referencia, el programa mueve el nodo existente. Quedará una sola fila con el último texto asignado. Crea un elemento distinto por cada fila que necesites.
    3. Sus hijos pasan a la lista. Para contar las filas insertadas consulta `lista.children.length`.
    4. `[]` es un array vacío válido. `{}` es un objeto y falla la comprobación `Array.isArray`. El primer caso muestra «Sin resultados» y el segundo activa el aviso de error.
    5. Se ven las etiquetas y la palabra como texto literal. No se crea un elemento `em`.

## Ejercicio propuesto: préstamo de material

### Contexto

El encargado necesita ver qué equipos se pueden prestar.

### Datos de partida

`equipos.json` con `[{"nombre":"Cámara","unidades":0},{"nombre":"Trípode","unidades":3}]`.

### Requisitos obligatorios

1. Prepara un botón de consulta, una casilla «Solo disponibles», una lista y una zona para los mensajes de estado.
2. Solicita `equipos.json` con Fetch. Comprueba el estado HTTP y que se ha recibido un array.
3. Crea una fila por equipo admitido usando `textContent`. Si la casilla está marcada, muestra solo equipos con unidades disponibles.
4. Indica por separado el número de equipos visibles y la suma de sus unidades.
5. Distingue carga, resultado vacío y error. Evita duplicados y consultas simultáneas. Permite reintentar tras un fallo.

### Pistas de diseño

Antes de programar, dibuja el contenido de la lista con la casilla marcada y desmarcada. ¿Qué contador aumenta siempre en uno? ¿Cuál depende del campo `unidades`? Decide en qué momento debes reiniciar ambos.

### Casos que debes probar

| Prueba | Resultado esperado |
| --- | --- |
| Sin filtro | Cámara y Trípode. Dos equipos y tres unidades. |
| Solo disponibles | Trípode. Un equipo y tres unidades. |
| Repetir la consulta tres veces | Mismas filas y totales, sin duplicados. |
| Todos con cero unidades y filtro activo | Ninguna fila, sin resultados. |
| Array vacío | Sin resultados y sin datos anteriores. |
| Archivo inexistente o JSON incompleto | Mensaje de error y controles disponibles. |
| Recuperar el archivo original tras el fallo | Resultados correctos sin recargar la página. |

### Entrega

Entrega la carpeta del ejercicio con HTML, CSS, JavaScript y datos de prueba. Añade un README con los pasos de ejecución, una tabla de resultados esperados y observados y una breve justificación de tus decisiones para el criterio **RA7.e**.

[Continúa con 7.6. Envío y recepción de datos](formatos.md) · [Volver al índice de la UT7](index.md)
