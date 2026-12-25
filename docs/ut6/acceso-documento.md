---
title: 6.3 Acceso al documento desde código
tags:
  - JavaScript
  - DWEC
  - RA6
---

# 6.3. Acceso al documento desde código

Una página tiene dos listas. En la primera aparecen las actividades de hoy y en la segunda las de mañana. Si tu programa encuentra tres actividades disponibles y en la lista de hoy solo hay dos, ¿dónde buscarías el error?

En el [apartado 6.2](objetos-propiedades.md) identificaste los objetos y propiedades del DOM. Ahora vas a **escribir y verificar código que accede a la estructura del documento** ([RA6.c](ra6.md)). Antes de cada consulta, decide desde dónde vas a buscar, qué condición deben cumplir los elementos y cuántos resultados esperas.

!!! tip "Material para practicar sin conexión"
    [Descarga los ejemplos y la plantilla del ejercicio](../assets/ut6/6-3-acceso-documento.zip). Descomprime el ZIP y abre `index.html` en el navegador. Consulta `apuntes.md` en tu editor. No necesitas servidor.

## Recorrer desde la raíz

### Una página para todas las consultas

Abre `agenda.html` y pulsa ++f12++. En **Elementos** localiza las dos listas. En **Consola** ejecuta los bloques de teoría una sola vez y en el orden indicado. Para empezar de nuevo, recarga la página. El ZIP también incluye `pruebas.html`, que ejecuta los bloques seguidos desde `consultas.js`.

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Agenda del centro</title>
</head>
<body>
  <main id="agenda">
    <h1>Agenda del centro</h1>
    <h2>Hoy</h2>
    <ul id="hoy">
      <li class="libre" data-aula="A1">Radio</li>
      <li class="completa" data-aula="B2">Teatro</li>
      <li class="libre" data-aula="A3">Cine</li>
    </ul>
    <h2>Mañana</h2>
    <ul id="manana">
      <li class="libre" data-aula="B1">Ajedrez</li>
    </ul>
    <label><input type="radio" name="turno" value="am" checked> Mañana</label>
    <label><input type="radio" name="turno" value="pm"> Tarde</label>
    <a id="volver" href="#agenda">Volver a la agenda</a>
  </main>
</body>
</html>
```

El siguiente dibujo muestra las rutas que interesan para la primera consulta. Se omiten los textos de sangría y el contenido de `head`.

```text
document
└── html
    ├── head
    └── body
        └── main [id="agenda"]
            ├── h1
            ├── h2
            ├── ul [id="hoy"]
            │   ├── li  Radio
            │   ├── li  Teatro
            │   └── li  Cine
            ├── h2
            ├── ul [id="manana"]
            │   └── li  Ajedrez
            ├── label
            ├── label
            └── a
```

### Bajar, subir y moverse entre hermanos

El objetivo es llegar a «Teatro» desde la raíz. Sigue cada línea en el dibujo.

```javascript
const raiz = document.documentElement;
const cuerpo = raiz.lastElementChild;
const agenda = cuerpo.firstElementChild;
const hoy = agenda.children[2];
const teatro = hoy.children[1];

console.log(raiz.children.length);                 // 2
console.log(cuerpo === document.body);             // true
console.log(agenda.id, hoy.id);                    // agenda hoy
console.log(teatro.textContent);                   // Teatro
console.log(teatro.parentElement === hoy);         // true
console.log(teatro.previousElementSibling.textContent); // Radio
console.log(teatro.nextElementSibling.textContent);     // Cine
```

Los índices empiezan en cero. En `agenda.children`, el título ocupa la posición 0, el primer subtítulo la 1 y la lista de hoy la 2. Dentro de esa lista, Teatro ocupa la posición 1.

**¿Qué ocurriría si alguien añadiese un párrafo antes de la lista?** La posición cambiaría. Si sabes que la lista tiene un identificador único, puedes llegar a ella directamente con `document.getElementById("hoy")`. En cambio, para encontrar la actividad siguiente a Teatro resulta cómodo partir del elemento que ya tienes.

Antes de encadenar propiedades, comprueba los extremos. El último elemento de la lista no tiene un hermano elemento posterior.

```javascript
const ultima = hoy.lastElementChild;
const siguiente = ultima.nextElementSibling;
if (siguiente === null) {
  console.log("Fin de la lista");
} else {
  console.log(siguiente.textContent);
}
```

## 6.3.1. Acceso al tipo de nodo

En el dibujo simplificado la primera rama de `hoy` es Radio. En el archivo hay un salto de línea y espacios entre `<ul id="hoy">` y el primer `li`. Vamos a comprobar si influyen.

```javascript
console.log(document.nodeType === Node.DOCUMENT_NODE); // true
console.log(raiz.nodeType === Node.ELEMENT_NODE);      // true
console.log(hoy.firstChild.nodeName);                  // "#text"
console.log(hoy.firstElementChild.nodeName);           // "LI"
console.log(hoy.childNodes.length, hoy.children.length); // 7 3
```

Hay tres elementos y cuatro textos de separación. `firstChild` y `childNodes` son útiles cuando interesa cualquier tipo de nodo. `firstElementChild` y `children` permiten centrarse en los elementos. El método adecuado depende de la pregunta.

### Recorrer solo los nodos que interesan

```javascript
for (const nodo of hoy.childNodes) {
  if (nodo.nodeType === Node.ELEMENT_NODE) {
    console.log(nodo.textContent);
  }
}
```

El bucle examina siete nodos y escribe tres nombres. Si solo necesitas los elementos, puedes recorrer `hoy.children` directamente. Prueba a escribir los tres `li` seguidos en una copia, sin espacios entre las etiquetas ni junto a la apertura y el cierre de `ul`. Predice qué recuento cambiará y compruébalo.

## 6.3.2. Acceso directo a los nodos

En la [UT5](../ut5/localizar-dom.md) utilizaste `getElementById` para conectar controles con eventos. Ahora necesitas también seleccionar grupos, buscar por su posición dentro de una sección y comprobar si hay coincidencias.

### Elegir el método

| Llamada sobre `document` | Qué busca | Qué devuelve |
| --- | --- | --- |
| `getElementById("hoy")` | El identificador exacto, sin `#`. Cada identificador debe ser único. | Un elemento o `null`. |
| `getElementsByTagName("li")` | Todos los elementos de ese nombre. | `HTMLCollection` en vivo. |
| `getElementsByClassName("libre")` | Elementos que tienen la clase indicada, sin punto. | `HTMLCollection` en vivo. |
| `getElementsByName("turno")` | Elementos HTML cuyo atributo `name` coincide. Es habitual en formularios. | `NodeList` en vivo. |
| `querySelector("li.libre")` | La primera coincidencia del selector CSS en orden del documento. | Un elemento o `null`. |
| `querySelectorAll("li.libre")` | Todas las coincidencias del selector CSS. | `NodeList` estática. |

```javascript
const lista = document.getElementById("hoy");
const actividades = document.getElementsByTagName("li");
const disponibles = document.getElementsByClassName("libre");
const turnos = document.getElementsByName("turno");

console.log(lista === hoy);                    // true
console.log(actividades.length);               // 4
console.log(disponibles.length);               // 3
console.log(turnos.length);                    // 2
console.log(turnos[0].value, turnos[0].checked); // am true
```

Con `lista === hoy` verificas que dos caminos llegan al mismo objeto. Para los botones de opción, `name` agrupa ambos controles. Si necesitas el seleccionado en este momento, pide `document.querySelector('input[name="turno"]:checked')`. Cambia a Tarde y repite la consulta antes de leer su `value`.

### Selectores CSS y ámbito de búsqueda

| Selector | Lectura |
| --- | --- |
| `#hoy` | El elemento con identificador `hoy`. |
| `.libre` | Cualquier elemento que tenga esa clase. |
| `li.libre` | Un `li` que tiene la clase `libre`. |
| `li .libre` | Un descendiente con esa clase dentro de un `li`. Aquí el espacio cambia la pregunta. |
| `#hoy > li` | Los `li` que sean hijos directos de la lista de hoy. |
| `li[data-aula="B2"]` | Un `li` cuyo atributo `data-aula` vale `B2`. |

```javascript
const primeraLibre = document.querySelector("li.libre");
const libresCentro = document.querySelectorAll("li.libre");
const libresHoy = lista.querySelectorAll("li.libre");

console.log(primeraLibre.textContent);          // Radio
console.log(libresCentro.length);               // 3
console.log(libresHoy.length);                  // 2
console.log(document.querySelectorAll("li .libre").length); // 0
console.log(lista.querySelector('[data-aula="B2"]') === teatro); // true

for (const actividad of libresHoy) {
  console.log(actividad.textContent);           // Radio y después Cine
}
```

Ya puedes explicar la diferencia entre tres y dos al principio del apartado. La búsqueda desde `document` incluye Ajedrez. La búsqueda desde `lista` solo considera candidatos dentro de la lista de hoy. Localizar primero una zona y consultar sus descendientes ayuda a evitar resultados de otras secciones.

### ¿Y si no hay coincidencias?

```javascript
const ausente = lista.querySelector(".cancelada");
const canceladas = lista.querySelectorAll(".cancelada");

console.log(ausente === null);       // true
console.log(canceladas.length);     // 0
console.log(canceladas[0]);         // undefined
console.log(canceladas.item(0));    // null
```

Con un único resultado, comprueba `elemento !== null` antes de leer sus propiedades. Con varios, consulta `length` o recórrelos con `for...of`. Una lista vacía existe como objeto. La condición `if (canceladas)` se cumple incluso con cero coincidencias.

!!! warning "Selector inválido"
    Una consulta sin coincidencias es distinta de un selector CSS mal escrito. Por ejemplo, `document.querySelector("li[")` lanza una excepción de sintaxis. Si aparece ese error, revisa el selector antes de comprobar el resultado.

### Comprobar la posición de un elemento

```javascript
console.log(teatro.matches("li.completa"));    // true
console.log(teatro.closest("li") === teatro); // true
console.log(teatro.closest("ul") === lista);  // true
console.log(lista.contains(teatro));          // true
console.log(teatro.closest("article"));       // null
```

- `matches` comprueba si el propio elemento cumple un selector.
- `closest` empieza por el propio elemento y después sube por sus antepasados hasta encontrar una coincidencia. Puede devolver `null`.
- `contains` comprueba si un nodo es el propio nodo de partida o uno de sus descendientes. Recibe un nodo, no una cadena CSS.

### Colecciones en vivo y listas estáticas

Una colección **en vivo** refleja los cambios que afectan a sus miembros. Una lista **estática** conserva las referencias que coincidían cuando se ejecutó la consulta. Observa qué ocurre al quitar temporalmente una clase que ya conoces de la [UT5](../ut5/apariencia-comportamiento.md).

```javascript
const vivas = lista.getElementsByClassName("libre");
const fijas = lista.querySelectorAll(".libre");
const radio = lista.firstElementChild;

console.log(vivas.length, fijas.length); // 2 2
radio.classList.remove("libre");
console.log(vivas.length, fijas.length); // 1 2
console.log(fijas[0] === radio);         // true
console.log(fijas[0].matches(".libre")); // false
console.log(lista.querySelectorAll(".libre").length); // 1

// Recuperamos la situación inicial para las consultas siguientes.
radio.classList.add("libre");
console.log(vivas.length, fijas.length); // 2 2
```

La lista estática sigue apuntando a Radio y Cine. El objeto Radio ha cambiado de clase. Una nueva consulta sí refleja ese cambio. No se ha hecho una copia completa de los elementos.

Tanto `NodeList` como `HTMLCollection` permiten usar índices y `length`. Si necesitas los métodos de arrays de la UT4, puedes obtener un array con `Array.from(vivas)`. Evita quitar la clase que define una colección en vivo mientras avanzas por sus índices. Si desaparece la primera coincidencia, la segunda pasa a ocupar su posición y podrías saltártela.

## 6.3.3. Atributos de un elemento

### Leer, comprobar y retirar atributos

```javascript
const enlace = document.getElementById("volver");
console.log(enlace.getAttribute("href"));  // "#agenda"
console.log(enlace.href);                  // URL completa terminada en #agenda
console.log(enlace.hasAttribute("title")); // false
console.log(enlace.getAttribute("title")); // null

enlace.setAttribute("title", "Ir al inicio");
console.log(enlace.title);                 // "Ir al inicio"
enlace.removeAttribute("title");
console.log(enlace.hasAttribute("title")); // false
```

`getAttribute("href")` lee el valor del atributo en el árbol actual. La propiedad `href` del enlace resuelve esa referencia en relación con la dirección base de la página. Por eso cada alumno puede obtener una dirección completa diferente.

Si un atributo existe con valor vacío, `getAttribute` devuelve `""`. Si falta, devuelve `null`. Para averiguar únicamente si está presente, usa `hasAttribute`. En los formularios, recuerda que el estado actual de un botón de opción se consulta con `checked`. El atributo HTML `checked` indica su selección inicial.

### La colección `attributes`

`attributes` es un `NamedNodeMap`. Permite consultar los objetos de atributo, además de sus valores.

```javascript
const atributo = enlace.attributes.getNamedItem("href");
if (atributo !== null) {
  console.log(atributo.name, atributo.value); // href #agenda
}
console.log(enlace.attributes.getNamedItem("title")); // null
```

| Necesidad | Desde el elemento | Desde `attributes` |
| --- | --- | --- |
| Consultar por nombre | `getAttribute("href")` devuelve el valor. | `getNamedItem("href")` devuelve un objeto `Attr` o `null`. |
| Consultar por posición | Es preferible usar un nombre conocido. | `item(0)` devuelve el primer atributo o `null` si no existe. |
| Asignar | `setAttribute("title", "Inicio")` recibe nombre y valor. | `setNamedItem(atributo)` recibe un objeto `Attr`. |
| Eliminar | `removeAttribute("title")` tolera que falte. | `removeNamedItem("title")` lanza un error si no existe. |

### Clases y datos propios

`className` representa el conjunto de clases en una cadena. Si solo quieres cambiar una de ellas sin perder las restantes, utiliza `classList`. Los atributos `data-*` permiten asociar información propia a cada elemento.

```javascript
console.log(teatro.classList.contains("completa")); // true
teatro.classList.add("destacada");
console.log(teatro.className);                      // "completa destacada"
teatro.classList.toggle("destacada");               // quita la clase añadida
console.log(teatro.dataset.aula);                   // "B2"
console.log(teatro.getAttribute("data-aula"));      // "B2"
```

`data-aula` se consulta con `dataset.aula`. Cuando hay varias palabras, `data-plazas-libres` se convierte en `dataset.plazasLibres`. Los valores que lees en `dataset` son cadenas. Si el atributo no existe, esa propiedad normalmente devuelve `undefined`. Comprueba el dato antes de convertirlo con `Number` para hacer cálculos.

## Errores frecuentes

| Síntoma | Qué revisar |
| --- | --- |
| `getElementById("#hoy")` devuelve `null`. | Usa `"hoy"` como identificador. El signo `#` pertenece a la sintaxis de los selectores CSS. |
| Una búsqueda encuentra datos de otra lista. | Revisa si la consulta empieza en `document` o en la sección adecuada. |
| `querySelectorAll(...).textContent` devuelve `undefined`. | Has obtenido una lista. Recorre sus elementos o selecciona uno tras comprobar que existe. |
| Esperabas una etiqueta y obtienes `#text`. | Revisa la sangría y decide si te interesa `firstElementChild`. |
| Una consulta funciona en la consola pero falla al abrir la página. | Comprueba el momento de ejecución. Coloca el script después del contenido o carga un script clásico externo con `defer` en `head`. |
| Al sumar dos cantidades obtienes `"23"` en vez de 5. | Los datos leídos de `dataset` son texto. Convierte cada cantidad antes de sumar. |

Puedes consultar las definiciones de los [selectores del DOM](https://dom.spec.whatwg.org/#interface-parentnode) y de las [colecciones del documento HTML](https://html.spec.whatwg.org/multipage/dom.html#dom-document-getelementsbyname).

## Caso práctico resuelto: consulta del material audiovisual

El centro presta material en dos edificios. Queremos saber qué equipos están disponibles en el edificio elegido y cuántas unidades se pueden prestar. La página ya contiene todos los datos. No vamos a crear ni a eliminar elementos.

Antes de programar, decide cómo llegarás a cada dato.

| Información | Cómo localizarla |
| --- | --- |
| Edificio elegido | Leer `value` del desplegable. |
| Sección correspondiente | Buscar el elemento cuyo `id` coincide con ese valor. |
| Nombre del edificio | Consultar el `h2` dentro de la sección. |
| Equipos disponibles | Buscar los `li` con clase `disponible` dentro de esa misma sección. |
| Unidades de cada equipo | Leer `data-unidades` y convertir el texto a número. |

### Archivos de partida

Guarda los tres archivos en la misma carpeta o abre `material.html` desde el índice del ZIP.

**Archivo `material.html`**

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Material audiovisual</title>
  <link rel="stylesheet" href="consulta.css">
</head>
<body>
  <main>
    <h1>Material audiovisual</h1>
    <section id="norte">
      <h2>Edificio Norte</h2>
      <ul>
        <li class="disponible" data-unidades="2">Cámara</li>
        <li class="prestado" data-unidades="0">Trípode</li>
        <li class="disponible" data-unidades="3">Micrófono</li>
      </ul>
    </section>
    <section id="sur">
      <h2>Edificio Sur</h2>
      <ul>
        <li class="disponible" data-unidades="4">Auriculares</li>
        <li class="prestado" data-unidades="0">Proyector</li>
      </ul>
    </section>

    <label for="edificio">Edificio</label>
    <select id="edificio">
      <option value="">Elige un edificio</option>
      <option value="norte">Norte</option>
      <option value="sur">Sur</option>
    </select>
    <button type="button" id="consultar">Consultar</button>
    <pre id="informe" role="status">Selecciona un edificio.</pre>
  </main>
  <script src="material.js"></script>
</body>
</html>
```

**Archivo `consulta.css`**

```css
body {
  max-width: 42rem;
  margin: 2rem auto;
  padding: 0 1rem;
  font-family: system-ui, sans-serif;
  color: #172f46;
}

section {
  padding: 0.25rem 1rem;
  margin-bottom: 1rem;
  border-left: 0.35rem solid #14695e;
  background: #edf7f5;
}

li.prestado, li.completo {
  text-decoration: line-through;
}

select, button {
  padding: 0.5rem;
  font: inherit;
}

button {
  background: #155377;
  color: white;
  border: 0;
  border-radius: 0.3rem;
}

pre {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  line-height: 1.6;
}
```

**Archivo `material.js`**

```javascript
const edificio = document.getElementById("edificio");
const consultar = document.getElementById("consultar");
const informe = document.getElementById("informe");

function consultarMaterial() {
  if (edificio.value === "") {
    informe.textContent = "Elige un edificio.";
    return;
  }

  // El valor de la opción es el id de una sección.
  const zona = document.getElementById(edificio.value);
  if (zona === null) {
    informe.textContent = "No se encuentra el edificio.";
    return;
  }

  // Las dos búsquedas se limitan al edificio elegido.
  const titulo = zona.querySelector("h2");
  const equipos = zona.querySelectorAll("li.disponible");
  if (titulo === null) {
    informe.textContent = "Falta el nombre del edificio.";
    return;
  }
  if (equipos.length === 0) {
    informe.textContent = titulo.textContent + " sin material disponible.";
    return;
  }

  // En cada clic se empieza de nuevo.
  const lineas = [titulo.textContent];
  let total = 0;
  for (const equipo of equipos) {
    const cantidad = Number(equipo.dataset.unidades);
    if (!Number.isInteger(cantidad) || cantidad < 1) {
      informe.textContent = "Revisa las unidades de " + equipo.textContent + ".";
      return;
    }
    lineas.push(equipo.textContent + " (" + cantidad + ")");
    total += cantidad;
  }

  lineas.push("Tipos de equipo: " + equipos.length);
  lineas.push("Unidades disponibles: " + total);
  informe.textContent = lineas.join("\n");
}

consultar.addEventListener("click", consultarMaterial);
```

### Lectura del resultado

Selecciona «Norte» y pulsa «Consultar». El siguiente esquema muestra el punto de partida de cada consulta.

```text
document
├── section#norte  ← zona elegida
│   ├── h2         → Edificio Norte
│   └── ul
│       ├── li.disponible  → Cámara      → "2"
│       ├── li.prestado    → Trípode     → fuera de la selección
│       └── li.disponible  → Micrófono   → "3"
└── section#sur    ← fuera de la búsqueda
```

El esquema resume las dos secciones y omite sus antepasados comunes. La variable `zona` contiene el elemento `section` del Norte. Su método `querySelectorAll` devuelve dos elementos, aunque en todo el documento haya tres equipos disponibles.

| Vuelta | Nombre | `dataset.unidades` | `Number(...)` | Total acumulado |
| --- | --- | --- | --- | --- |
| 1 | Cámara | `"2"` | 2 | 2 |
| 2 | Micrófono | `"3"` | 3 | 5 |

El informe distingue **tipos de equipo** de **unidades físicas**. `length` cuenta elementos de la lista. El acumulador suma las cantidades asociadas a esos elementos.

```text
Edificio Norte
Cámara (2)
Micrófono (3)
Tipos de equipo: 2
Unidades disponibles: 5
```

Para verificar la selección, abre la consola de `material.html` y contrasta estas dos consultas. La variable `zona` del ejemplo solo existe dentro de la función. Por eso en la consola localizamos de nuevo la sección.

```javascript
console.log(document.querySelectorAll("li.disponible").length); // 3
const norte = document.getElementById("norte");
console.log(norte.querySelectorAll("li.disponible").length);    // 2
```

| Prueba | Resultado esperado |
| --- | --- |
| Pulsa Consultar sin elegir. | Aparece «Elige un edificio». |
| Elige Norte. | Se muestran Cámara y Micrófono, con 5 unidades en total. |
| Cambia a Sur y pulsa Consultar dos veces. | Solo aparecen Auriculares y 4 unidades en cada consulta. |
| En una copia, cambia la clase de Auriculares a `prestado` y sus unidades a 0. Recarga y consulta Sur. | Se informa de que no hay material disponible en ese edificio. |
| En otra copia, quita `data-unidades` de Cámara y consulta Norte. | Se indica qué equipo hay que revisar. No aparece un total incorrecto. |

Al faltar el atributo, `equipo.dataset.unidades` devuelve `undefined`. `Number(undefined)` produce `NaN` y `Number.isInteger` devuelve `false`. El `return` detiene el cálculo antes de presentar el informe.

## Ejercicio propuesto: buscador de talleres por turno

### Contexto

El centro organiza talleres de mañana y tarde. El alumnado quiere consultar las plazas disponibles en un turno y localizar el primer taller que pueda admitir a un grupo completo. No se repartirán las personas entre talleres.

La aplicación debe consultar los elementos de la página cada vez que se pulse el botón. Si se modifica el HTML de partida, el resultado debe adaptarse sin tener que cambiar una lista de datos en JavaScript.

### Datos de partida

Utiliza `talleres.html`, `consulta.css` y `talleres.js` del ZIP. Si trabajas a mano, reutiliza el CSS del caso resuelto y crea `talleres.js` vacío. El bloque de información general comparte la clase `abierto` con los talleres para que puedas comprobar el alcance de tu búsqueda.

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Buscador de talleres</title>
  <link rel="stylesheet" href="consulta.css">
</head>
<body>
  <main>
    <h1>Talleres del centro</h1>
    <p class="abierto">Plazo de inscripción abierto</p>
    <section id="manana">
      <h2>Turno de mañana</h2>
      <ul>
        <li class="abierto" data-plazas-libres="2">Radio</li>
        <li class="completo" data-plazas-libres="0">Fotografía</li>
        <li class="abierto" data-plazas-libres="5">Robótica</li>
      </ul>
    </section>
    <section id="tarde">
      <h2>Turno de tarde</h2>
      <ul>
        <li class="abierto" data-plazas-libres="4">Teatro</li>
        <li class="abierto" data-plazas-libres="3">Cine</li>
      </ul>
    </section>

    <label for="turno">Turno</label>
    <select id="turno">
      <option value="">Elige un turno</option>
      <option value="manana">Mañana</option>
      <option value="tarde">Tarde</option>
    </select>
    <label for="personas">Personas (1 a 10)</label>
    <input id="personas" type="number" min="1" max="10" step="1" required>
    <button id="buscar" type="button">Buscar</button>
    <pre id="resultado" role="status">Elige un turno e indica el tamaño del grupo.</pre>
  </main>
  <script src="talleres.js"></script>
</body>
</html>
```

### Requisitos obligatorios

1. **RA6.c. Localización.** Obtén los controles con `document.getElementById`. Asocia un manejador de `click` al botón mediante `addEventListener`. Lee el turno y el tamaño del grupo en cada pulsación.
2. **Repaso de la UT5.** Comprueba primero que hay un turno elegido y después que el grupo tiene de 1 a 10 personas, sin decimales. Si falta un dato o es incorrecto, sustituye el informe anterior por un aviso y termina la consulta.
3. **RA6.c. Ámbito.** Localiza la sección elegida. Desde ella recupera el título con `querySelector` y los talleres abiertos con `querySelectorAll`. Si falta la sección o el título, avisa sin producir errores en la consola.
4. **RA6.c. Atributos.** Lee las plazas de cada taller abierto con `dataset`. Deben ser enteros positivos. Si un dato falta o es incorrecto, identifica el taller en el aviso y no muestres un total parcial.
5. **RA6.c. Informe.** Muestra el título del turno, el número de talleres abiertos y la suma de todas sus plazas libres. Añade el nombre del **primer taller en el orden del HTML** que tenga plazas suficientes para todo el grupo. Si ninguno cumple, conserva los totales y explica que el grupo no cabe en un único taller.
6. **RA6.c. Lista vacía.** Si todos están completos, muestra el turno, ambos totales a cero y un aviso de que no hay talleres abiertos.
7. **RA6.c. Verificación.** Escribe con `textContent` en `resultado`, sin modificar los talleres. Documenta qué has buscado, desde qué elemento y cómo has comprobado que se excluyen el mensaje general y el otro turno.

### Pistas de diseño

- Compara en la consola los resultados de `.abierto` y `li.abierto`. ¿Cuántas coincidencias corresponden realmente al turno solicitado?
- El botón es de tipo `button`. Si quieres aprovechar las restricciones del campo numérico, puedes consultar `checkValidity()` del propio campo.
- Recuerda cómo se escribe `data-plazas-libres` al acceder mediante `dataset`.
- ¿Qué ocurriría con el total si abandonaras el bucle al encontrar el primer taller adecuado? Conserva la primera coincidencia y termina de sumar.
- Inicializa los datos del informe en cada consulta. No necesitas crear nodos, reservar plazas ni guardar datos entre recargas.

### Casos que debes probar

Parte del HTML original salvo en las pruebas que indican una copia. En los casos válidos comprueba siempre el título, los dos totales y el taller propuesto.

| Prueba | Acción | Qué debes verificar |
| --- | --- | --- |
| 1 | Deja el turno sin elegir e indica 2 personas. | Se solicita el turno. |
| 2 | Elige mañana y prueba el campo vacío, 0, 2.5 y 11 por separado. | Se rechazan los cuatro intentos. |
| 3 | Mañana, 2 personas. | Hay dos talleres abiertos y siete plazas. Se propone Radio, aunque Robótica también tenga sitio. |
| 4 | Mañana, 5 personas. | Robótica admite al grupo justo en el límite. |
| 5 | Tarde, 3 personas. | Se propone Teatro por aparecer antes que Cine. Las plazas de mañana no se suman. |
| 6 | Tarde, 5 personas. | Hay siete plazas en total, pero ningún taller admite a las cinco personas juntas. |
| 7 | Alterna mañana y tarde con 1 persona. Después prueba 10 personas. | Los extremos son válidos y los totales no se acumulan entre consultas. |
| 8 | En una copia, cambia los dos talleres de tarde a `completo` con cero plazas. | La consulta de tarde devuelve cero talleres abiertos y cero plazas. |
| 9 | En otra copia, elimina el atributo de plazas de Robótica y busca para 1 persona por la mañana. | Se informa del dato que falta incluso si Radio ya admite al grupo. |
| 10 | En otra copia, cambia únicamente el `value` de la opción Tarde a `noche`. | Se detecta la ausencia de esa sección sin lanzar una excepción. |

### Entrega

Entrega un ZIP con `talleres.html` en su versión original, `consulta.css`, `talleres.js` y `pruebas.txt`. Anota en la ficha los selectores y el punto de partida de cada consulta, los datos probados, el resultado esperado y el observado. Repite las pruebas 3 y 6 en otro navegador disponible. Explica por qué conocer el total de plazas no basta para decidir si el grupo cabe.

En el [apartado 6.4](crear-modificar.md) utilizarás los elementos que has aprendido a localizar para modificar la estructura del documento.
