---
title: 6.2 Objetos, propiedades y métodos
tags:
  - JavaScript
  - DWEC
  - RA6
---

# 6.2. Objetos del modelo: propiedades y métodos

En el [apartado 6.1](modelo-dom.md) dibujaste el árbol de una página. Ahora vas a interrogar a sus nodos desde JavaScript. Empieza por una pregunta que suele sorprender en clase. **Si un párrafo muestra «Sala 2», ¿por qué puede devolver `null` al consultar `nodeValue`?**

El objetivo principal es el [criterio RA6.b](ra6.md). Debes identificar el objeto con el que trabajas, elegir la propiedad o el método adecuado y explicar el resultado que obtienes.

!!! tip "Material para practicar sin conexión"
    [Descarga los ejemplos y la plantilla del ejercicio](../assets/ut6/6-2-objetos-propiedades.zip). Descomprime la carpeta y abre `index.html` en el navegador. Abre también la carpeta en tu editor. No necesitas servidor ni instalar bibliotecas.

## 6.2.1. Objetos del modelo

### Cómo leer una expresión de JavaScript

Imagina que en la página hay un párrafo `<p id="sala">Sala 2</p>`. Utilizamos tres instrucciones que puedes probar en la consola de `nodos.html`.

```javascript
const sala = document.getElementById("sala");
console.log(sala.nodeName);        // "P"
console.log(sala.hasChildNodes()); // true
```

| Fragmento | Qué es | Cómo se interpreta |
| --- | --- | --- |
| `document` | Objeto | Representa el documento de la página abierta. |
| `getElementById("sala")` | Llamada a un método de `document` | Busca el elemento con ese identificador. El argumento es la cadena `"sala"`. |
| `sala` | Constante que guarda una referencia | Permite volver a consultar el mismo elemento. |
| `sala.nodeName` | Lectura de una propiedad | Obtiene el nombre del nodo. |
| `sala.hasChildNodes()` | Llamada a un método del nodo | Pregunta si tiene algún hijo. Devuelve un valor lógico. |

El punto indica sobre qué objeto se trabaja. Los paréntesis indican que se ejecuta una función. `sala.hasChildNodes` sin paréntesis permite obtener la función, pero todavía no ha respondido a la pregunta. Por el contrario, `sala.nodeName()` intenta llamar como función a una cadena y produce un error.

### Un documento para todas las pruebas

Guarda esta página como `nodos.html`. El último párrafo está vacío a propósito. Mantén en una sola línea el contenido de cada párrafo para que los recuentos coincidan con los apuntes.

```html
<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8"><title>Laboratorio de nodos</title></head>
<body>
  <h1>Sesión de cine</h1>
  <p id="sala">Sala 2</p>
  <p id="pase">Inicio <strong>18:00</strong><!--revisado-->.</p>
  <p id="aviso"></p>
</body>
</html>
```

Abre `nodos.html`, pulsa ++f12++ y selecciona **Consola**. Ejecuta el primer bloque para definir `sala` y después los bloques siguientes en orden, sin recargar la página. Si prefieres verlos todos juntos, el ZIP incluye `consultas.js` para leerlo en el editor y `pruebas.html` para ejecutarlo al abrir la página.

### Qué objetos hay en el ejemplo

```text
Document
├── DocumentType html
└── html
    ├── head
    │   ├── meta
    │   └── title
    │       └── "Laboratorio de nodos"
    └── body
        ├── h1
        │   └── "Sesión de cine"
        ├── p [id="sala"]
        │   └── "Sala 2"
        ├── p [id="pase"]
        │   ├── "Inicio "
        │   ├── strong
        │   │   └── "18:00"
        │   ├── Comment "revisado"
        │   └── "."
        └── p [id="aviso"]
```

Como en el 6.1, omitimos los textos de sangría y abreviamos los atributos. El espacio después de «Inicio» pertenece a la frase y sí aparece en el dibujo.

| Objeto | Qué representa | Ejemplo |
| --- | --- | --- |
| `Document` | El documento completo. | `document` |
| `DocumentType` | La declaración de tipo de documento. | `document.doctype` en la página de ejemplo. |
| `Element` | Un elemento del árbol. | El párrafo guardado en `sala`. |
| `Attr` | Un atributo asociado a un elemento. | El atributo `id` del párrafo. Queda fuera de la lista de hijos. |
| `Text` | Un fragmento de texto. | El hijo que contiene «Sala 2». |
| `Comment` | Un comentario del código HTML. | `<!--revisado-->` |
| `DocumentFragment` | Un contenedor temporal que permite reunir nodos en memoria. | Se trabajará al [crear elementos](crear-modificar.md). |

¿Por qué hay distintos objetos? Un texto y un párrafo tienen un tipo y un nombre de nodo. El párrafo además puede tener un identificador y atributos. Un control de formulario, como los que utilizaste en la UT5, dispone de propiedades específicas como `value`.

## 6.2.2. La interfaz `Node`

Una **interfaz** describe qué propiedades y métodos ofrecen los objetos que la implementan. `Node` reúne las operaciones comunes a los nodos. Un elemento cumple esa interfaz y dispone además de las características de `Element`.

### Identificar el tipo con `nodeType`

`nodeType` devuelve un número. Para que el código se entienda, puedes compararlo con una constante de `Node`. Así quien lee el programa sabe qué tipo esperabas encontrar.

```javascript
const pase = document.getElementById("pase");
const aviso = document.getElementById("aviso");
const texto = sala.firstChild;

console.log(document.nodeType === Node.DOCUMENT_NODE);  // true
console.log(document.doctype.nodeType);                 // 10
console.log(sala.nodeType === Node.ELEMENT_NODE);       // true
console.log(texto.nodeType === Node.TEXT_NODE);         // true
console.log(pase.nodeType === texto.nodeType);          // false
```

En este archivo existe `<!DOCTYPE html>`. En una página que carezca de esa declaración, `document.doctype` puede valer `null`. En ese caso no se puede consultar directamente su `nodeType`.

| Constante | Valor | Qué identifica |
| --- | --- | --- |
| `Node.ELEMENT_NODE` | 1 | Elemento |
| `Node.ATTRIBUTE_NODE` | 2 | Atributo |
| `Node.TEXT_NODE` | 3 | Texto |
| `Node.CDATA_SECTION_NODE` | 4 | Sección CDATA en XML |
| `Node.ENTITY_REFERENCE_NODE` | 5 | Constante histórica en desuso |
| `Node.ENTITY_NODE` | 6 | Constante histórica en desuso |
| `Node.PROCESSING_INSTRUCTION_NODE` | 7 | Instrucción de procesamiento, propia de documentos como XML |
| `Node.COMMENT_NODE` | 8 | Comentario |
| `Node.DOCUMENT_NODE` | 9 | Documento |
| `Node.DOCUMENT_TYPE_NODE` | 10 | Tipo de documento |
| `Node.DOCUMENT_FRAGMENT_NODE` | 11 | Fragmento de documento |
| `Node.NOTATION_NODE` | 12 | Constante histórica en desuso |

La [especificación de la interfaz Node](https://dom.spec.whatwg.org/#interface-node) conserva las doce constantes por compatibilidad. En las prácticas céntrate en reconocer elementos, textos, comentarios, atributos, el documento y su declaración de tipo. No necesitas memorizar los doce números.

### Propiedades de `Node`

Antes de consultar una propiedad, decide qué pregunta quieres responder.

| Pregunta | Propiedad | Resultado |
| --- | --- | --- |
| ¿Qué tipo de nodo tengo? | `nodeType` | Un número que puedes comparar con una constante. |
| ¿Cómo se llama? | `nodeName` | Un nombre como `"P"`, `"#text"` o `"#document"`. |
| ¿Cuál es el valor propio del nodo? | `nodeValue` | El contenido de un texto o comentario, el valor de un atributo o `null` en un elemento. |
| ¿Qué texto contiene el elemento? | `textContent` | En un elemento reúne los textos descendientes, sin etiquetas ni comentarios. |
| ¿A qué documento pertenece? | `ownerDocument` | Para los elementos y textos de esta página devuelve `document`. En el propio documento devuelve `null`. |
| ¿Cuál es su padre? | `parentNode` y `parentElement` | El primero da el nodo padre. El segundo solo lo devuelve si es un elemento. Si no hay un padre adecuado, se obtiene `null`. |
| ¿Qué hijos directos tiene? | `childNodes` | Una `NodeList` que incluye también textos y comentarios. |
| ¿Cuál es el primer o último hijo? | `firstChild` y `lastChild` | Un nodo de cualquier tipo o `null` si no tiene hijos. |
| ¿Qué hay justo antes o después? | `previousSibling` y `nextSibling` | El hermano inmediato o `null` en el extremo correspondiente. |

### Comparar `nodeName`, `nodeValue` y `textContent`

Vuelve al párrafo de la sala. El elemento y su hijo son dos objetos diferentes. Haz una predicción para cada línea.

```javascript
console.log(sala.nodeName, sala.nodeValue);   // "P", null
console.log(texto.nodeName, texto.nodeValue); // "#text", "Sala 2"
console.log(sala.textContent);               // "Sala 2"
console.log(pase.textContent);               // "Inicio 18:00."
console.log(aviso.textContent);              // ""
```

El párrafo devuelve `null` en `nodeValue` incluso cuando contiene texto. «Sala 2» es el valor de su hijo de tipo `Text`. En cambio, `sala.textContent` permite leer esa cadena desde el párrafo.

| Objeto del ejemplo | `nodeName` | `nodeValue` | `textContent` |
| --- | --- | --- | --- |
| `document` | `"#document"` | `null` | `null` |
| `document.doctype` | `"html"` | `null` | `null` |
| `pase` | `"P"` | `null` | `"Inicio 18:00."` |
| Primer hijo de `pase` | `"#text"` | `"Inicio "` | `"Inicio "` |
| Comentario de `pase` | `"#comment"` | `"revisado"` | `"revisado"` |
| `aviso` | `"P"` | `null` | `""` |

El comentario tiene contenido propio si lo consultas directamente. Cuando lees el texto del párrafo que lo contiene, el comentario se omite. La cadena vacía `""` del último párrafo indica que no hay texto que reunir. No equivale al valor `null`.

### Propiedades adicionales de los elementos

| Propiedad | Utilidad |
| --- | --- |
| `id` y `className` | Consultan el identificador y las clases de un elemento HTML. |
| `tagName` | En estos elementos HTML coincide con `nodeName`. Un nodo de texto no tiene `tagName`. |
| `attributes` | Colección de atributos del elemento, denominada `NamedNodeMap`. |
| `children` | Colección de elementos hijos directos, denominada `HTMLCollection`. |
| `firstElementChild` y `lastElementChild` | Primer y último elemento hijo. Omiten los textos y los comentarios. |
| `previousElementSibling` y `nextElementSibling` | Permiten consultar los hermanos que son elementos, saltando otros tipos de nodo. |

Un elemento dispone de esas propiedades. Algunas, como `children`, también existen en `Document` y `DocumentFragment`. Un texto carece de `children` y `attributes`. Puedes contar entradas de una colección con `length`, igual que al consultar la longitud de un array, aunque estas colecciones no son arrays.

```javascript
console.log(sala.id, sala.tagName);              // "sala", "P"
console.log(sala.attributes.length);             // 1
console.log(sala.childNodes.length);             // 1
console.log(sala.children.length);               // 0
console.log(pase.childNodes.length);             // 4
console.log(pase.children.length);               // 1
console.log(pase.firstChild.nodeName);           // "#text"
console.log(pase.firstElementChild.nodeName);    // "STRONG"
```

¿De dónde salen los cuatro hijos de `pase`? Son el texto inicial, el elemento `strong`, el comentario y el punto final. «18:00» pertenece a `strong` y no se vuelve a contar como hijo directo de `pase`.

### Padre y documento propietario

```javascript
const raiz = document.documentElement;
console.log(raiz.parentNode === document); // true
console.log(raiz.parentElement);           // null
console.log(sala.ownerDocument === document); // true
console.log(document.ownerDocument);          // null
```

El padre de `html` es el documento, cuyo tipo es 9. Por eso `parentNode` lo devuelve y `parentElement` devuelve `null`. El documento propietario de `sala` es el documento completo, aunque el padre inmediato de ese párrafo sea `body`.

### Métodos de `Node` (temario)

El método que usaremos en este apartado es `hasChildNodes()`. Basta con que exista un hijo de cualquier tipo para que devuelva `true`.

```javascript
console.log(sala.hasChildNodes()); // true, contiene un texto
console.log(sala.children.length); // 0, no contiene elementos
console.log(texto.hasChildNodes()); // false
console.log(aviso.hasChildNodes()); // false
console.log(aviso.firstChild);      // null
```

Estas otras operaciones pertenecen al temario. De momento identifica su finalidad. Practicarás la modificación del árbol en el [apartado 6.4](crear-modificar.md).

| Llamada | Para qué sirve |
| --- | --- |
| `padre.appendChild(nodo)` | Coloca el nodo al final. Si ya estaba en el árbol, lo mueve. |
| `padre.removeChild(hijo)` | Retira un hijo directo del padre. |
| `padre.replaceChild(nuevo, anterior)` | Sustituye el hijo anterior por el nuevo. |
| `padre.insertBefore(nuevo, referencia)` | Inserta antes del hijo de referencia. Con `null` como referencia inserta al final. |

También encontrarás métodos como `append()`, `prepend()`, `before()`, `after()`, `replaceWith()` y `remove()`. Fíjate siempre en el objeto desde el que se llama al método. Por ejemplo, `padre.removeChild(hijo)` se invoca sobre el padre y `hijo.remove()` sobre el propio elemento que quieres retirar.

## Errores frecuentes

| Síntoma | Qué revisar |
| --- | --- |
| Obtienes `null` al buscar un elemento. | Comprueba el identificador y que el script esté después del HTML al que accede. |
| `aviso.firstChild.nodeName` produce un error. | El aviso vacío no tiene primer hijo. Comprueba antes `aviso.hasChildNodes()`. |
| `sala.firstElementChild` devuelve `null` aunque se ve texto. | El único hijo es de tipo `Text`. |
| Una condición con `if (aviso.hasChildNodes)` se cumple incluso con el aviso vacío. | Estás consultando la función. Escribe `if (aviso.hasChildNodes())` para ejecutarla. |
| El primer hijo aparece como `#text` en vez de `STRONG`. | Mira si hay texto o sangría antes de la etiqueta. |
| El Inspector muestra un atributo que no aparece en `childNodes`. | Los atributos están asociados al elemento y se consultan en `attributes`. |

## Caso práctico resuelto: inspector de la cartelera de cine

El equipo del cine del centro quiere revisar tres zonas de la cartelera. Necesita saber qué tipo de nodo ha seleccionado, qué texto contiene, cuántos hijos tiene y cómo se llama el primero. El inspector debe funcionar incluso si el aviso está vacío.

Vamos a reutilizar los tres párrafos del laboratorio. El usuario elige uno y pulsa «Inspeccionar». Los datos aparecerán en un bloque `pre` que conserva los saltos de línea.

### Archivos de partida

Guarda los tres archivos en la misma carpeta. El HTML contiene los datos, el CSS da formato a la página y el JavaScript se encarga de las consultas. En el ZIP puedes abrir directamente `cartelera.html`.

**Archivo `cartelera.html`**

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Inspector de la cartelera</title>
  <link rel="stylesheet" href="inspector.css">
</head>
<body>
  <main>
    <h1>Cartelera del centro</h1>
    <p id="sala">Sala 2</p>
    <p id="pase">Inicio <strong>18:00</strong><!--revisado-->.</p>
    <p id="aviso"></p>

    <label for="zona">Zona de la cartelera</label>
    <select id="zona">
      <option value="sala">Sala</option>
      <option value="pase">Pase</option>
      <option value="aviso">Aviso</option>
    </select>
    <button type="button" id="consultar">Inspeccionar</button>
    <pre id="informe" role="status">Elige una zona y pulsa Inspeccionar.</pre>
  </main>
  <script src="cartelera.js"></script>
</body>
</html>
```

**Archivo `inspector.css`**

```css
body {
  max-width: 40rem;
  margin: 2rem auto;
  padding: 0 1rem;
  font-family: system-ui, sans-serif;
  color: #172f46;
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
  padding: 1rem;
  border-left: 0.4rem solid #14695e;
  background: #edf7f5;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  line-height: 1.6;
}
```

**Archivo `cartelera.js`**

```javascript
const zona = document.getElementById("zona");
const consultar = document.getElementById("consultar");
const informe = document.getElementById("informe");

function inspeccionar() {
  // El valor de cada opción coincide con el id de un párrafo.
  const elemento = document.getElementById(zona.value);

  if (elemento === null) {
    informe.textContent = "No se encuentra la zona seleccionada.";
    return;
  }

  // Solo consultamos el nombre del primer hijo si existe.
  const tieneHijos = elemento.hasChildNodes();
  let primero = "Sin hijos";
  if (tieneHijos) {
    primero = elemento.firstChild.nodeName;
  }

  // Las comillas permiten reconocer un texto vacío en el informe.
  const lineas = [
    "Identificador: " + elemento.id,
    "Nombre del nodo: " + elemento.nodeName,
    "Tipo: " + elemento.nodeType,
    "Valor propio: " + elemento.nodeValue,
    'Texto: "' + elemento.textContent + '"',
    "Tiene hijos: " + tieneHijos,
    "Nodos hijos: " + elemento.childNodes.length,
    "Elementos hijos: " + elemento.children.length,
    "Primer hijo: " + primero
  ];

  informe.textContent = lineas.join("\n");
}

consultar.addEventListener("click", inspeccionar);
```

### Lectura del resultado

Selecciona «Pase» y pulsa el botón. Sigue el valor que pasa de una instrucción a otra.

```text
zona.value                         → "pase"
document.getElementById("pase")    → el elemento p de la sesión
elemento.firstChild                → el nodo de texto "Inicio "
elemento.firstChild.nodeName       → "#text"
```

La primera línea obtiene una **cadena**. La segunda utiliza esa cadena para obtener un **objeto**. En las siguientes se consultan propiedades de dos objetos diferentes, el párrafo y su primer hijo.

```text
Identificador: pase
Nombre del nodo: P
Tipo: 1
Valor propio: null
Texto: "Inicio 18:00."
Tiene hijos: true
Nodos hijos: 4
Elementos hijos: 1
Primer hijo: #text
```

1. `nodeName` devuelve `P` para los tres párrafos. El `id` permite distinguirlos.
2. `nodeType` vale 1 porque se está inspeccionando el elemento. Su valor propio es `null`. Al concatenarlo con una cadena, JavaScript muestra la palabra `null`.
3. `hasChildNodes()` devuelve un booleano. Si es `false`, se mantiene «Sin hijos» y se evita acceder a una propiedad de `null`.
4. `join("\n")` es un método del array de líneas que estudiaste en la UT4. `hasChildNodes()` es un método del nodo. Ambos llevan paréntesis, pero trabajan con objetos diferentes.
5. El informe se escribe en `pre`. Los párrafos inspeccionados se conservan y cada consulta sustituye el informe anterior.

Comprueba las tres opciones y repite la primera.

| Zona | `textContent` | `hasChildNodes()` | Nodos hijos | Elementos hijos | Primer hijo |
| --- | --- | --- | --- | --- | --- |
| Sala | `"Sala 2"` | `true` | 1 | 0 | `#text` |
| Pase | `"Inicio 18:00."` | `true` | 4 | 1 | `#text` |
| Aviso | `""` | `false` | 0 | 0 | Sin hijos |

**Prueba adicional.** En una copia del HTML cambia `<p id="aviso"></p>` por `<p id="aviso"> </p>`, con un espacio entre las etiquetas. Recarga y vuelve a inspeccionarlo. Ahora el texto es `" "`, tiene un hijo de tipo `#text` y sigue teniendo cero elementos hijos. A simple vista apenas se aprecia la diferencia.

## Ejercicio propuesto: ficha técnica de una exposición

### Contexto

El centro prepara una exposición de fotografía. Una ficha incluye el título de la obra, una descripción, una indicación interna para el profesorado y un espacio reservado para premios. Dos zonas parecen vacías. Tu programa debe permitir averiguar si contienen algún nodo y de qué tipo es.

### Datos de partida

Utiliza `exposicion.html`, `inspector.css` y `exposicion.js` del ZIP. Reutiliza el CSS del caso resuelto si creas los archivos a mano. Conserva los cuatro elementos en el formato indicado. La ausencia de espacios en algunos de ellos es intencionada.

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Exposición de fotografía</title>
  <link rel="stylesheet" href="inspector.css">
</head>
<body>
  <main>
    <h1>Exposición de fotografía</h1>
    <article id="obra">
      <h2 id="titulo">Marea baja</h2>
      <p id="detalle"><strong>Castro Urdiales</strong> en otoño.</p>
      <div id="nota"><!--Falta revisar el marco--></div>
      <div id="premio"></div>
    </article>

    <label for="parte">Parte de la ficha</label>
    <select id="parte">
      <option value="titulo">Título</option>
      <option value="detalle">Descripción</option>
      <option value="nota">Nota interna</option>
      <option value="premio">Premio</option>
    </select>
    <button type="button" id="analizar">Analizar</button>
    <pre id="resultado" role="status">Selecciona una parte de la ficha.</pre>
  </main>
  <script src="exposicion.js"></script>
</body>
</html>
```

### Requisitos obligatorios

1. **RA6.b. Identificación de objetos.** En `exposicion.js` localiza los controles con `document.getElementById`. Al pulsar «Analizar» lee la opción actual y localiza el elemento correspondiente. Si no existe, muestra un aviso y termina la consulta.
2. **RA6.b. Propiedades del elemento.** Muestra su identificador, nombre de nodo, tipo numérico, valor propio y texto entre comillas. Añade el identificador de su elemento padre. En la plantilla los cuatro tienen padre.
3. **RA6.b. Método y colecciones.** Indica si tiene hijos mediante `hasChildNodes()`. Muestra por separado el número de nodos hijos y el de elementos hijos.
4. **RA6.b. Primer hijo.** Si existe, muestra su `nodeName` y su `nodeValue`. Clasifícalo como «Elemento», «Texto» o «Comentario» comparando su tipo con las constantes de `Node`. Si falta, escribe «Sin hijos» y evita acceder a sus propiedades.
5. **Aplicación de la UT5.** Usa `addEventListener` y escribe el informe con `textContent` en `resultado`. Cada consulta debe sustituir la anterior y respetar los datos de la obra.
6. **Justificación.** En la ficha de pruebas identifica un objeto, dos propiedades y un método del DOM que hayas empleado. Explica qué devuelve cada consulta y por qué las dos zonas aparentemente vacías producen informes distintos.

Para resolverlo basta con las propiedades y los métodos de este apartado. No se pide recorrer todo el árbol, crear nodos ni insertar HTML.

### Pistas de diseño

- Dibuja el primer nivel que hay dentro de cada elemento antes de programar.
- Distingue entre «no se encontró el elemento» y «se encontró el elemento, pero carece de hijos». ¿Qué debes comprobar primero?
- ¿Qué objeto consultas para obtener el nombre del elemento seleccionado? ¿Y para obtener el nombre de su primer hijo?
- Intenta explicar por qué una comprobación basada únicamente en `textContent === ""` puede dar información insuficiente.

### Casos que debes probar

Anota primero tu predicción. Después contrasta cada resultado con las pestañas **Elementos** y **Consola**.

| Prueba | Acción | Qué debes verificar |
| --- | --- | --- |
| 1 | Analiza el título. | Distingue el nombre y el valor propio del título de los de su hijo. |
| 2 | Analiza la descripción. | Identifica el tipo del primer hijo y explica cómo se forma la frase completa. |
| 3 | Analiza la nota interna. | Compara el texto del contenedor con el valor propio del primer hijo. |
| 4 | Analiza el premio. | Debe funcionar sin errores en la consola aunque falte el primer hijo. |
| 5 | Alterna entre nota, premio y descripción. | El informe anterior se reemplaza y la obra no cambia. |
| 6 | En una copia, añade un único espacio dentro de `premio` y recarga. | Compara los recuentos con la prueba 4 y justifica el cambio. |
| 7 | En una copia, cambia solo el `value` de la opción Título a `ausente` y recarga. | Comprueba que se informa del identificador inexistente sin producir una excepción. |
| 8 | Abre la versión original en otro navegador disponible. | Compara las pruebas 2, 3 y 4 y anota los navegadores utilizados. |

### Entrega

Entrega un ZIP con `exposicion.html` en su versión original, `inspector.css`, `exposicion.js` y `pruebas.txt`. Incluye la tabla de predicciones y resultados, las ocho pruebas y la justificación de los objetos, propiedades y métodos utilizados. No incluyas las copias temporales de las pruebas 6 y 7.

En el [apartado 6.3](acceso-documento.md) utilizarás estas propiedades para desplazarte por la estructura del documento.
