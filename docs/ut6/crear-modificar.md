---
title: 6.4 Crear y modificar elementos
tags:
  - JavaScript
  - DWEC
  - RA6
---

# 6.4. Creación y modificación de elementos

En el [apartado 6.3](acceso-documento.md) consultaste listas que ya estaban escritas en el HTML. Ahora imagina que una persona escribe una tarea y pulsa «Añadir». ¿De dónde sale la nueva línea de la lista? ¿Qué ocurre si después la pasamos a otra lista?

El objetivo principal del [criterio RA6.d](ra6.md) es **crear elementos de la estructura del documento y modificar los existentes**. En este apartado comprobarás el resultado en la página, en el árbol DOM y en la consola.

!!! tip "Material para practicar sin conexión"
    [Descarga los ejemplos y la plantilla del ejercicio](../assets/ut6/6-4-crear-modificar.zip). Descomprime el ZIP y abre `index.html` en el navegador. Consulta `apuntes.md` en tu editor. Conserva todos los archivos en la misma carpeta. No necesitas servidor.

## Métodos `document.create…` (temario)

### Una página para experimentar

Abre `laboratorio.html` y pulsa ++f12++. En **Elementos** localiza las dos listas vacías. Después ejecuta en **Consola** los bloques del laboratorio en el orden indicado, una sola vez cada uno. Si necesitas empezar de nuevo, recarga la página.

```html
<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8"><title>Laboratorio del DOM</title></head>
<body>
  <h1 id="titulo">Tareas del aula</h1>
  <h2>Pendientes</h2>
  <ul id="tareas"></ul>
  <h2>Terminadas</h2>
  <ul id="hechas"></ul>
  <p id="estado">Estado de la lista</p>
  <div id="prueba"></div>
  <template id="plantilla">
    <li><strong class="unidad"></strong> · <span class="tema"></span></li>
  </template>
</body>
</html>
```

El ZIP también incluye `pruebas.html`. Al abrirlo se ejecutan juntos los bloques del laboratorio mediante `laboratorio.js`. Abre la consola y recarga para ver las salidas. Utiliza `laboratorio.html` si quieres detenerte entre instrucciones.

### Crear, preparar e insertar

| Método | Qué obtienes | Para qué sirve |
| --- | --- | --- |
| `document.createElement("li")` | Un elemento `li` sin padre. | Preparar una nueva entrada de una lista. |
| `document.createTextNode("Leer")` | Un nodo de texto. | Añadir texto junto a otros hijos sin sustituirlos. |
| `document.createComment("nota")` | Un comentario. | Dejar una anotación en el árbol que no se muestra como contenido visible. |
| `document.createAttribute("title")` | Un objeto `Attr` aún sin asociar a un elemento. | Trabajar con el atributo como objeto. Para asignar un valor sencillo basta con `setAttribute`. |
| `document.createDocumentFragment()` | Un contenedor temporal. | Preparar varios nodos y trasladarlos juntos a su destino. |

En documentación antigua puedes encontrar referencias a XML. `createCDATASection()` no se admite en documentos HTML, `createProcessingInstruction()` se utiliza principalmente con XML y `createEntityReference()` pertenece a versiones antiguas de la API. Para estas actividades basta con los métodos de la tabla. Consulta la [interfaz Document del estándar DOM](https://dom.spec.whatwg.org/#interface-document) si quieres ampliar.

**Paso 1. Crear el elemento y preparar su contenido.**

```javascript
const tareas = document.getElementById("tareas");
const hechas = document.getElementById("hechas");
const ficha = document.createElement("li");
const texto = document.createTextNode("Leer el tema");

ficha.appendChild(texto);
console.log(ficha.textContent);      // "Leer el tema"
console.log(ficha.parentNode);       // null
console.log(tareas.children.length); // 0
```

El texto ya tiene padre, `ficha`. La ficha todavía está fuera del árbol de la página. Podemos trabajar con ella porque conservamos su referencia en una constante.

**Paso 2. Insertar en el lugar elegido.**

```javascript
const insertado = tareas.appendChild(ficha);
console.log(insertado === ficha);         // true
console.log(ficha.parentElement === tareas); // true
console.log(tareas.children.length);      // 1
```

```text
Antes de insertar                 Después de insertar
ul#tareas (vacía)                 ul#tareas
                                  └── li
li  (sin padre)                       └── "Leer el tema"
└── "Leer el tema"
```

`appendChild` devuelve el nodo insertado. `insertado` y `ficha` son dos referencias al mismo elemento. No se han creado dos tareas.

**Paso 3. Preparar otra entrada con `textContent`.**

```javascript
const segunda = document.createElement("li");
segunda.textContent = "Resolver dudas";
tareas.append(segunda);
console.log(tareas.children.length); // 2
```

Al crear un elemento vacío resulta cómodo asignar `textContent`. Si el elemento ya tenía hijos, esa asignación sustituye todo su contenido. En cambio, `append` añade al final y conserva lo anterior.

## Insertar, mover y borrar

### Elegir la posición

| Objetivo | Operación | Dónde queda el nodo |
| --- | --- | --- |
| Añadir al final | `padre.appendChild(nodo)` o `padre.append(nodo)` | Después del último hijo. |
| Añadir al principio | `padre.prepend(nodo)` | Antes del primer hijo. |
| Insertar antes de una referencia | `padre.insertBefore(nodo, ref)` | Justo antes de `ref`, que debe ser hijo directo de `padre`. Con `null` se añade al final. |
| Insertar junto a un elemento | `ref.before(nodo)` o `ref.after(nodo)` | Como hermano anterior o posterior de `ref`. |
| Sustituir un hijo | `padre.replaceChild(nuevo, viejo)` o `viejo.replaceWith(nuevo)` | En la posición del elemento sustituido. |
| Retirar un hijo | `padre.removeChild(hijo)` o `hijo.remove()` | El hijo queda separado del padre. |
| Reemplazar todo el contenido | `padre.replaceChildren(a, b)` | Solo quedan los hijos indicados. Sin argumentos se vacía el contenedor. |

`appendChild` recibe un nodo. `append` puede recibir varios nodos y cadenas, que se insertan como texto. `append` devuelve `undefined`. Si necesitas utilizar el elemento más tarde, conserva la referencia creada con `createElement`.

Vamos a insertar una tarea **entre las dos anteriores**. La función devuelve un elemento preparado para que quien la llame decida dónde ponerlo.

```javascript
function crearTarea(nombre) {
  const entrada = document.createElement("li");
  entrada.textContent = nombre;
  return entrada;
}

const intermedia = crearTarea("Tomar notas");
tareas.insertBefore(intermedia, segunda);
console.log(tareas.children[1].textContent); // "Tomar notas"

const inicial = crearTarea("Abrir los apuntes");
tareas.prepend(inicial);
console.log(tareas.firstElementChild.textContent); // "Abrir los apuntes"
```

El orden debe ser «Abrir los apuntes», «Leer el tema», «Tomar notas» y «Resolver dudas». Si hubieras usado `prepend` en ambos pasos, «Tomar notas» habría quedado antes de «Leer el tema».

### Mover frente a copiar

¿Qué ocurre si pasamos a `append` una tarea que ya tiene padre? Haz una predicción antes de ejecutar el bloque.

```javascript
hechas.append(ficha);
console.log(tareas.children.length, hechas.children.length); // 3 1
console.log(hechas.firstElementChild === ficha);             // true

const copia = ficha.cloneNode(true);
copia.textContent = "Volver a leer el tema";
tareas.append(copia);
console.log(copia === ficha);       // false
console.log(ficha.textContent);     // "Leer el tema"
console.log(tareas.children.length, hechas.children.length); // 4 1
```

| Operación | Pendientes | Terminadas | Total |
| --- | --- | --- | --- |
| Antes de mover | 4 | 0 | 4 |
| Después de mover `ficha` | 3 | 1 | 4 |
| Después de insertar `copia` | 4 | 1 | 5 |

Mover conserva el objeto y cambia su posición. `cloneNode(true)` crea otro nodo con una copia de sus descendientes. Con `false` se copia el elemento con sus atributos, pero sin sus hijos. Si el original tiene un `id`, cambia o elimina el de la copia antes de insertarla. Los manejadores registrados mediante `addEventListener` no se copian al clonar.

### Sustituir y retirar

```javascript
const revision = crearTarea("Revisar el ejercicio");
segunda.replaceWith(revision);
console.log(segunda.parentNode); // null

inicial.remove();
console.log(inicial.textContent);    // "Abrir los apuntes"
console.log(tareas.children.length); // 3
```

En Pendientes quedan «Tomar notas», «Revisar el ejercicio» y «Volver a leer el tema». La constante `inicial` sigue permitiendo consultar el nodo retirado. Si lo vuelves a insertar, reaparecerá. Para continuar el laboratorio déjalo fuera de la lista.

### `DocumentFragment`

Usaremos la segunda lista para preparar un bloque de tres unidades. El fragmento permite reunirlas antes de incorporarlas al documento.

```javascript
const bloque = document.createDocumentFragment();
for (const unidad of ["UT4", "UT5", "UT6"]) {
  bloque.append(crearTarea(unidad));
}

console.log(bloque.children.length); // 3
console.log(hechas.children.length); // 1
hechas.append(bloque);
console.log(bloque.children.length); // 0
console.log(hechas.children.length); // 4
```

Observa el inspector. Los tres `li` han pasado a ser hijos directos de `hechas`. No hay un elemento intermedio llamado «fragmento». La ventaja didáctica es que podemos preparar y revisar el conjunto antes de insertarlo. No hay que suponer que siempre será más rápido. La [referencia de DocumentFragment](https://developer.mozilla.org/en-US/docs/Web/API/DocumentFragment#performance) explica este matiz.

### `<template>`

En `laboratorio.html` ya hay una plantilla con un `li`, un `strong` y un `span`. El navegador conserva esa estructura en `plantilla.content` sin mostrarla como una tarea. Podemos reutilizarla sin escribir las etiquetas de nuevo.

```javascript
const plantilla = document.getElementById("plantilla");

function insertarUnidad(numero, nombre) {
  const contenido = plantilla.content.cloneNode(true);
  contenido.querySelector(".unidad").textContent = numero;
  contenido.querySelector(".tema").textContent = nombre;
  tareas.append(contenido);
}

insertarUnidad("UT5", "Formularios");
insertarUnidad("UT6", "DOM");
console.log(tareas.children.length);             // 5
console.log(plantilla.content.children.length); // 1
```

Las búsquedas se hacen dentro de cada copia, como en las consultas por sección del [apartado 6.3](acceso-documento.md). Si insertaras directamente `plantilla.content`, sus hijos se trasladarían y la plantilla quedaría vacía. Con una copia nueva en cada llamada se conserva el original.

## Modificar lo que ya existe

### Elegir el elemento exacto

```javascript
const titulo = document.getElementById("titulo");
titulo.textContent = "Plan de trabajo";
titulo.setAttribute("title", "Tareas de la semana");
titulo.classList.add("destacado");

const ultima = tareas.lastElementChild;
ultima.querySelector(".tema").textContent = "Crear elementos";
console.log(ultima.textContent);            // "UT6 · Crear elementos"
console.log(ultima.children.length);        // 2
```

El último `li` conserva el `strong` y el `span` porque hemos escrito solo en el `span`. Si asignásemos `ultima.textContent`, sustituiríamos también el elemento que presenta «UT6» en negrita. La clase `destacado` se puede comprobar en el inspector. En el laboratorio no se ha definido un estilo para ella.

| Quieres cambiar… | Herramienta |
| --- | --- |
| El texto de un título o un mensaje | `textContent` sobre el elemento concreto. |
| El contenido actual de un campo de formulario | La propiedad `value` del control. |
| Un atributo | `setAttribute` y `removeAttribute`. |
| Una clase sin perder las demás | `classList.add`, `remove` o `toggle`. |
| La visibilidad | `elemento.hidden = true` para ocultar o `false` para volver a mostrar. |
| Todos los hijos de una zona | `replaceChildren()` para vaciarla o `replaceChildren(nuevo)` para sustituirlos. |

### Texto literal y marcado HTML

Vamos a comparar dos formas de tratar la misma cadena fija. Usa el contenedor de pruebas para no perder las tareas.

```javascript
const prueba = document.getElementById("prueba");
const ejemplo = "<strong>Listo</strong>";

prueba.textContent = ejemplo;
console.log(prueba.textContent);     // "<strong>Listo</strong>"
console.log(prueba.children.length); // 0

// Solo para comparar con un marcado fijo escrito por nosotros.
prueba.innerHTML = ejemplo;
console.log(prueba.textContent);     // "Listo"
console.log(prueba.children.length); // 1

prueba.replaceChildren();
console.log(prueba.hasChildNodes()); // false
```

!!! warning "Datos del usuario"
    Para mostrar lo que alguien escribe en un formulario, utiliza `textContent` en el elemento que deba mostrarlo. `innerHTML` interpreta el marcado y puede introducir contenido peligroso si recibe datos sin tratar. Tampoco uses `innerHTML +=` para añadir una fila. Al reconstruir los hijos puedes perder referencias a los controles visibles y sus manejadores. Consulta la [referencia de innerHTML](https://developer.mozilla.org/en-US/docs/Web/API/Element/innerHTML).

### Actualizar un resumen

```javascript
const estado = document.getElementById("estado");
estado.textContent = "Pendientes: " + tareas.children.length +
  " · Terminadas: " + hechas.children.length;
console.log(estado.textContent); // "Pendientes: 5 · Terminadas: 4"
```

La cadena contiene los recuentos en el momento de la asignación. Si después mueves otra tarea, tendrás que volver a calcular el resumen. Este detalle será importante en el caso resuelto.

## Ejemplo unido (crear + modificar)

### Un selector de color creado desde JavaScript

En `colores.html` solo están el título, un contenedor y un mensaje. El script crea la etiqueta, el desplegable, las opciones y el botón. El CSS se comparte con las prácticas siguientes.

**Archivo `colores.html`**

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Selector de color</title>
  <link rel="stylesheet" href="aula.css">
</head>
<body class="aula">
  <h1>Color de la página</h1>
  <div id="app"></div>
  <p id="mensaje" role="status">Elige un color y pulsa Aplicar.</p>
  <script src="colores.js"></script>
</body>
</html>
```

**Archivo `aula.css`**

```css
.aula {
  max-width: 42rem;
  margin: 2rem auto;
  padding: 0 1rem;
  font-family: system-ui, sans-serif;
  color: #172f46;
}

.fondo-rojo { background-color: #ffe8e8; }
.fondo-azul { background-color: #e2efff; }
.fondo-verde { background-color: #ddf5eb; }

input, select, button {
  font: inherit;
  padding: 0.5rem;
  margin: 0.25rem;
  max-width: 100%;
  box-sizing: border-box;
}

button {
  background: #155377;
  color: white;
  border: 0;
  border-radius: 0.3rem;
}

button:disabled {
  background: #596572;
}

li {
  margin-bottom: 0.5rem;
  overflow-wrap: anywhere;
}

.revisado, .emitida {
  color: #12634e;
  font-weight: bold;
}
```

**Archivo `colores.js`**

```javascript
const app = document.getElementById("app");
const mensaje = document.getElementById("mensaje");
const etiqueta = document.createElement("label");
etiqueta.htmlFor = "color";
etiqueta.textContent = "Color de fondo";

const selector = document.createElement("select");
selector.id = "color";
for (const color of ["rojo", "azul", "verde"]) {
  const opcion = document.createElement("option");
  opcion.value = color;
  opcion.textContent = color;
  selector.append(opcion);
}

const aplicar = document.createElement("button");
aplicar.type = "button";
aplicar.textContent = "Aplicar";
aplicar.addEventListener("click", function () {
  document.body.classList.remove("fondo-rojo", "fondo-azul", "fondo-verde");
  document.body.classList.add("fondo-" + selector.value);
  mensaje.textContent = "Fondo aplicado: " + selector.value;
});

app.append(etiqueta, selector, aplicar);
```

El script se carga al final del cuerpo, cuando `app` ya existe. `htmlFor` relaciona la etiqueta con el identificador del desplegable. Las tres opciones se preparan antes de insertar el conjunto. Si aplicas azul y luego verde, el cuerpo termina con las clases `aula` y `fondo-verde`. El formato general de la página se conserva.

## Errores frecuentes

| Síntoma | Qué revisar |
| --- | --- |
| El elemento existe en la consola, pero no aparece en pantalla. | Comprueba si lo has insertado en un contenedor de la página. |
| Después de un bucle solo queda la última fila. | Si necesitas varias filas, crea un elemento distinto en cada vuelta. |
| Al modificar un texto desaparece también un botón. | Has escrito en el contenedor completo. Localiza el hijo que contiene solo el texto. |
| El contador incluye espacios de sangría. | Para contar elementos usa `children.length`. |
| Al retirar un hijo se produce un error. | Comprueba que el hijo existe y que pertenece al padre indicado. |
| Todos los cambios desaparecen al recargar. | Has modificado el árbol en memoria. Los ejemplos no guardan datos ni reescriben el archivo HTML. |

## Caso práctico resuelto: revisión de equipos del aula

El aula dispone de varios equipos que el grupo debe revisar. Cada vez que se registra uno, aparece en «Pendientes». Al completar una revisión, el primer equipo pendiente pasa a «Revisados». También se puede anular la última entrada pendiente si se ha introducido por error.

**Regla de trabajo.** Cada fila representa un equipo. Al revisarlo debe cambiar de lista sin duplicarse. Su nombre se conserva y se actualiza el texto de estado. Los nombres se introducen a mano, así que vamos a mostrarlos como texto literal.

### Archivos de partida

Utiliza `equipos.html` y `equipos.js` junto a `aula.css`. La página ya contiene las dos listas, el formulario y los botones. JavaScript creará las filas.

**Archivo `equipos.html`**

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Revisión de equipos</title>
  <link rel="stylesheet" href="aula.css">
</head>
<body class="aula">
  <h1>Revisión de equipos</h1>
  <form id="alta" novalidate>
    <label for="nombre">Equipo</label>
    <input id="nombre" required maxlength="40">
    <button type="submit">Añadir</button>
  </form>
  <p id="aviso" role="status"></p>
  <h2>Pendientes (<span id="numPendientes">0</span>)</h2>
  <ol id="pendientes"></ol>
  <button type="button" id="revisar">Revisar el primero</button>
  <button type="button" id="anular">Anular el último pendiente</button>
  <h2>Revisados (<span id="numRevisados">0</span>)</h2>
  <ol id="revisados"></ol>
  <script src="equipos.js"></script>
</body>
</html>
```

**Archivo `equipos.js`**

```javascript
const alta = document.getElementById("alta");
const nombre = document.getElementById("nombre");
const aviso = document.getElementById("aviso");
const pendientes = document.getElementById("pendientes");
const revisados = document.getElementById("revisados");
const numPendientes = document.getElementById("numPendientes");
const numRevisados = document.getElementById("numRevisados");
const revisar = document.getElementById("revisar");
const anular = document.getElementById("anular");

function actualizarPanel() {
  const cantidad = pendientes.children.length;
  numPendientes.textContent = cantidad;
  numRevisados.textContent = revisados.children.length;
  revisar.disabled = cantidad === 0;
  anular.disabled = cantidad === 0;
}

function crearEquipo(nombreEquipo) {
  const fila = document.createElement("li");
  const etiqueta = document.createElement("strong");
  etiqueta.textContent = nombreEquipo;

  const estado = document.createElement("span");
  estado.classList.add("estado");
  estado.textContent = "Pendiente";

  // El separador es un nodo de texto entre dos elementos.
  fila.append(etiqueta, " · ", estado);
  return fila;
}

alta.addEventListener("submit", function (evento) {
  evento.preventDefault();
  const valor = nombre.value.trim();
  if (valor === "") {
    aviso.textContent = "Escribe el nombre del equipo.";
    nombre.focus();
    return;
  }

  pendientes.append(crearEquipo(valor));
  aviso.textContent = "Equipo añadido: " + valor;
  nombre.value = "";
  nombre.focus();
  actualizarPanel();
});

revisar.addEventListener("click", function () {
  const fila = pendientes.firstElementChild;
  if (fila === null) {
    return;
  }

  // Solo cambia el estado de esta fila. Conservamos el nombre.
  fila.querySelector(".estado").textContent = "Revisado";
  fila.classList.add("revisado");
  revisados.append(fila);
  aviso.textContent = "Revisión completada.";
  actualizarPanel();
});

anular.addEventListener("click", function () {
  const fila = pendientes.lastElementChild;
  if (fila === null) {
    return;
  }
  fila.remove();
  aviso.textContent = "Se anuló el último pendiente.";
  actualizarPanel();
});

// Al abrir la página las listas están vacías.
actualizarPanel();
```

### Lectura del resultado

Introduce «Portátil 04» y «Proyector» en ese orden. Antes de revisar, inspecciona el primer `li`. Tiene dos elementos hijos y un texto separador. El siguiente dibujo omite el espacio de sangría del HTML.

```text
ol#pendientes
├── li
│   ├── strong → "Portátil 04"
│   ├── Text   → " · "
│   └── span.estado → "Pendiente"
└── li
    ├── strong → "Proyector"
    ├── Text   → " · "
    └── span.estado → "Pendiente"

ol#revisados (vacía)
```

1. `crearEquipo` prepara una fila nueva en cada llamada. La función devuelve el elemento, y el manejador del formulario lo inserta en Pendientes.
2. «Revisar el primero» obtiene la primera fila. El selector `.estado` se busca dentro de esa fila. Así se cambia solo la palabra «Pendiente» y se conserva el nombre en negrita.
3. `revisados.append(fila)` cambia el padre de la fila. La lista de origen deja de contenerla sin necesidad de llamar antes a `remove()`.
4. `actualizarPanel` cuenta los elementos que existen en ese momento. Como los recuentos se leen de las listas, no hay que mantener dos variables de conteo adicionales.
5. «Anular» elimina la última fila de Pendientes. No modifica los equipos que ya se revisaron.

**Comprueba que se mueve el mismo objeto.** Con los dos equipos todavía pendientes, guarda la referencia en la consola de `equipos.html`.

```javascript
const antes = document.getElementById("pendientes").firstElementChild;
console.log(antes.querySelector(".estado").textContent); // "Pendiente"
```

Pulsa «Revisar el primero» una vez y ejecuta el segundo bloque sin recargar la página.

```javascript
const despues = document.getElementById("revisados").firstElementChild;
console.log(antes === despues);         // true
console.log(antes.parentElement.id);    // "revisados"
console.log(antes.textContent);         // "Portátil 04 · Revisado"
```

La igualdad compara las referencias. Dos filas distintas con el mismo texto no superarían esta prueba.

Recarga y realiza estas acciones en orden.

| Paso | Acción | Pendientes | Revisados | Qué comprobar |
| --- | --- | --- | --- | --- |
| 1 | Abre la página. | 0 | 0 | Revisar y Anular están desactivados. |
| 2 | Envía solo espacios. | 0 | 0 | Aparece un aviso y el campo recupera el foco. |
| 3 | Añade Portátil 04 con Intro y Proyector con el botón. | 2 | 0 | Hay dos filas distintas y se respeta el orden. |
| 4 | Revisa el primero. | 1 | 1 | El portátil conserva su nombre y pasa a Revisados. |
| 5 | Anula el último pendiente. | 0 | 1 | Desaparece Proyector y los dos botones se desactivan. |
| 6 | Añade `<b>Cámara</b>`. | 1 | 1 | Se muestran las etiquetas literalmente. No se crea un elemento `b`. |
| 7 | Recarga la página. | 0 | 0 | Se recupera el HTML inicial. |

## Ejercicio propuesto: escaleta de la radio escolar

### Contexto

Una **escaleta** es la lista ordenada de secciones que se emitirán en un programa. El equipo de la radio quiere preparar esa lista, dar prioridad a un aviso de última hora y conservar el orden real de las secciones emitidas. Cada sección tendrá un título y una duración en minutos.

El objetivo es que cada sección tenga una única fila durante todo su recorrido por el programa. Al emitirla deben conservarse su título y su duración.

### Datos de partida

Utiliza `radio.html`, `aula.css` y `radio.js` del ZIP. Si preparas los archivos a mano, reutiliza el CSS del selector de colores y crea `radio.js` vacío. La plantilla incluye todos los controles. Debes programar la creación y gestión de las filas.

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Escaleta de la radio</title>
  <link rel="stylesheet" href="aula.css">
</head>
<body class="aula">
  <h1>Escaleta de la radio</h1>
  <form id="programa" novalidate>
    <label for="titulo">Título</label>
    <input id="titulo" required maxlength="50">
    <label for="minutos">Minutos (1 a 15)</label>
    <input id="minutos" type="number" min="1" max="15" step="1" required>
    <label><input id="urgente" type="checkbox"> Aviso urgente</label>
    <button type="submit">Incorporar</button>
  </form>
  <p id="mensaje" role="status"></p>
  <h2>Por emitir (<span id="cantidad">0</span>)</h2>
  <ol id="cola"></ol>
  <p>Minutos pendientes: <span id="tiempo">0</span></p>
  <button type="button" id="emitir">Emitir la primera</button>
  <button type="button" id="retirar">Retirar la última pendiente</button>
  <h2>Emitidas (<span id="totalEmitidas">0</span>)</h2>
  <ol id="historial"></ol>
  <button type="button" id="vaciar">Vaciar historial</button>
  <script src="radio.js"></script>
</body>
</html>
```

### Requisitos obligatorios

1. **Repaso de la UT5.** Escucha `submit` y evita la navegación. Comprueba el título tras quitar los espacios de los extremos y exige una duración entera de 1 a 15 minutos. Si hay un error, informa del primer fallo, devuelve el foco al campo correspondiente y conserva los datos y las listas.
2. **RA6.d. Crear.** En cada alta válida crea un `li` nuevo. Incluye el título en `strong`, la duración visible y un `span` con la clase `estado` y el texto «Pendiente». Guarda también los minutos en `data-minutos` del `li`. Usa `textContent` para el título. Admite dos títulos iguales como secciones independientes.
3. **RA6.d. Insertar.** Una sección normal va al final. Un aviso urgente pasa al principio, incluso si ya había otro urgente. Tras el alta válida, limpia los campos, desmarca la casilla y devuelve el foco al título.
4. **RA6.d. Mover y modificar.** Al emitir, traslada la primera fila de la cola al final del historial. Conserva el mismo nodo, cambia su estado a «Emitida» y añade al `li` la clase `emitida`. Conserva el título y la duración.
5. **RA6.d. Retirar y vaciar.** Permite eliminar la última sección pendiente sin enviarla al historial. «Vaciar historial» debe quitar todas las filas emitidas y respetar las pendientes.
6. **RA6.c y RA6.d. Actualizar.** Al iniciar y después de cada operación muestra el número de secciones pendientes, sus minutos totales y el número de emitidas. Desactiva Emitir y Retirar cuando la cola esté vacía. Desactiva Vaciar historial cuando no haya emisiones.
7. **Verificación.** Comprueba desde la consola que la fila emitida conserva su identidad. Documenta el resultado junto a las pruebas. Mantén HTML, CSS y JavaScript en archivos separados.

No necesitas programar un reproductor, un temporizador ni almacenamiento. Basta con los eventos del formulario y de los tres botones existentes. No es necesario añadir un manejador a cada fila.

### Pistas de diseño

- Dibuja una fila antes de programarla. ¿Qué parte tendrá que cambiar cuando se emita?
- Separa la función que construye una fila de la decisión de dónde insertarla.
- ¿Qué diferencia hay entre el primer hijo y el primer **elemento** hijo de una lista con saltos de línea?
- En el [6.3](acceso-documento.md) sumaste cantidades leídas desde `dataset`. Recuerda el tipo de dato que devuelve y qué lista debes recorrer.
- Si vacías el historial, asegúrate de conservar el propio `ol` para poder recibir nuevas filas.

### Casos que debes probar

Empieza con las listas vacías y sigue el orden. Las tres últimas columnas muestran los valores esperados tras cada acción.

| Paso | Acción | Pendientes | Minutos pendientes | Emitidas |
| --- | --- | --- | --- | --- |
| 1 | Abre la página y comprueba los tres botones de gestión. | 0 | 0 | 0 |
| 2 | Prueba un título de espacios. Con un título válido prueba duración vacía, 0, 1.5 y 16 por separado. | 0 | 0 | 0 |
| 3 | Incorpora Noticias, 5 minutos, con Intro. | 1 | 5 | 0 |
| 4 | Añade Entrevista, 15 minutos, sin marcar urgente. | 2 | 20 | 0 |
| 5 | Añade Aviso, 1 minuto, como urgente. Comprueba que queda primero. | 3 | 21 | 0 |
| 6 | Emite la primera sección y verifica la identidad de la fila Aviso. | 2 | 20 | 1 |
| 7 | Retira la última pendiente. Debe desaparecer Entrevista. | 1 | 5 | 1 |
| 8 | Incorpora otra sección Noticias de 3 minutos. | 2 | 8 | 1 |
| 9 | Emite la primera. Debe pasar al historial la de 5 minutos. | 1 | 3 | 2 |
| 10 | Vacía el historial y comprueba que sigue pendiente Noticias de 3 minutos. | 1 | 3 | 0 |
| 11 | Emite la sección restante y revisa qué botones están activos. | 0 | 0 | 1 |
| 12 | Añade `<em>Música</em>`, 2 minutos. Comprueba que las etiquetas se ven literalmente. | 1 | 2 | 1 |

Realiza una prueba adicional al recargar. Añade dos avisos urgentes consecutivos y explica cuál queda primero. Repite los pasos 3 a 7 desde las listas vacías en un segundo navegador disponible.

### Entrega

Entrega un ZIP con `radio.html`, `aula.css`, `radio.js` y `pruebas.txt`. En la ficha anota los resultados esperados y observados, las instrucciones de consola que demuestran que se ha movido la misma fila y una breve explicación de la diferencia entre mover, clonar y eliminar un nodo.

En el [apartado 6.5](eventos-dom.md) estudiarás cómo gestionar eventos en una página cuya estructura puede cambiar durante la ejecución.
