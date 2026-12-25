---
title: 6.1 El modelo de objetos del documento
tags:
  - JavaScript
  - DWEC
  - RA6
---

# 6.1. El modelo de objetos del documento (DOM)

En la UT5 programaste botones que cambiaban un mensaje al hacer clic. Si abrías el archivo HTML en el editor, el texto original seguía allí. **¿Dónde se había producido el cambio?**

El navegador interpreta el HTML y construye en memoria una representación del documento. Esa representación tiene forma de **árbol de nodos**. El DOM (*Document Object Model*) es el modelo y la interfaz de programación que permiten consultar ese árbol y trabajar con él.

En este apartado practicarás el [criterio RA6.a](ra6.md). Al terminar deberías poder dibujar el árbol de una página, justificar qué nodos son hijos o hermanos y comprobar en el navegador qué parte del árbol ha cambiado.

!!! tip "Material para practicar sin conexión"
    [Descarga los ejemplos y la plantilla del ejercicio](../assets/ut6/6-1-modelo-dom.zip). Descomprime el ZIP completo y abre `index.html` en el navegador. Puedes trabajar sin servidor. Abre también la carpeta en tu editor para comparar el código con el árbol.

## 6.1.1. Tipos de modelos DOM

Una **API** es el conjunto de operaciones y propiedades que un programa puede utilizar. Ya conoces algunas del DOM. Cuando escribes `document.getElementById("aviso")`, pides al documento que localice un elemento. Con `textContent` puedes consultar su texto.

El material original utiliza tres denominaciones históricas. Sirven para distinguir qué conceptos son comunes y cuáles dependen del tipo de documento.

| Denominación | Qué estudia | Ejemplo |
| --- | --- | --- |
| DOM Core | La estructura común de documentos y nodos. | Un elemento puede tener hijos y pertenecer a un documento. |
| XML DOM | La aplicación del modelo a documentos XML. | Un catálogo puede tener elementos llamados `libro` y `autor` definidos por quien diseña el documento. |
| HTML DOM | La estructura y las propiedades específicas de las páginas HTML. | Un botón puede estar desactivado y un campo de texto tiene una propiedad `value`. |

En clase trabajarás directamente con el DOM de HTML. Las referencias actuales son el [estándar DOM de WHATWG](https://dom.spec.whatwg.org/) y el [estándar HTML](https://html.spec.whatwg.org/). JavaScript es el lenguaje con el que vamos a utilizar esa API.

### De la ventana al documento

En la [UT3](../ut3/document.md) utilizaste `document` para consultar el título y la dirección de la página. En la [UT5](../ut5/modelo-eventos.md) localizaste elementos para asociarles manejadores. Ahora interesa saber qué posición ocupa cada uno.

| Expresión | Qué representa en una página HTML |
| --- | --- |
| `window` | La ventana o contexto del navegador. Queda fuera del árbol de nodos del documento. |
| `window.document` y `document` | Dos formas de acceder al mismo objeto en el script de esta página. |
| `document.documentElement` | El elemento raíz `<html>`. |
| `document.head` | El elemento `<head>`, que contiene los metadatos. |
| `document.body` | El elemento `<body>`, donde situamos el contenido de la página. |

Abre `pagina.html`, pulsa ++f12++ y selecciona **Consola**. Predice los resultados antes de ejecutar cada instrucción.

```javascript
console.log(window.document === document);          // true
console.log(document === document.documentElement); // false
console.log(document.title);                        // Página sencilla
```

El navegador compara las referencias de las dos primeras líneas. En la primera llegas al mismo documento por dos caminos. En la segunda comparas el documento completo con uno de sus hijos.

### Tres formas de mirar la misma página

| Qué quieres averiguar | Dónde mirar |
| --- | --- |
| ¿Qué escribió quien creó el archivo? | El editor o la opción «Ver código fuente de la página». |
| ¿Qué estructura existe ahora? | La pestaña **Elementos** de Edge o Chrome, o **Inspector** de Firefox. |
| ¿Qué ve la persona que usa la página? | El área visible del navegador, donde también influye el CSS. |

Un comentario HTML pertenece al árbol aunque no aparezca en la página visible. Además, el navegador puede completar etiquetas omitidas y JavaScript puede cambiar el contenido después de la carga. Por eso las tres vistas aportan información distinta.

## 6.1.2. Estructura del árbol DOM

### Del HTML al dibujo

Este es el archivo `pagina.html`. Fíjate en el espacio justo antes de `<strong>`.

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <title>Página sencilla</title>
  </head>
  <body>
    <!-- Mensaje del aula -->
    <p id="aviso">Esta página es <strong>muy sencilla</strong>.</p>
  </body>
</html>
```

Para construir el dibujo, lee las etiquetas de apertura y aumenta un nivel la sangría cuando entres en un elemento. Al encontrar su cierre, vuelve al nivel anterior. `meta` es un elemento vacío de HTML. No lleva etiqueta de cierre ni contiene otros nodos.

```text
Document
├── <!DOCTYPE html> (DocumentType)
└── html [lang="es"]
    ├── head
    │   ├── meta [charset="utf-8"]
    │   └── title
    │       └── "Página sencilla" (Text)
    └── body
        ├── " Mensaje del aula " (Comment)
        └── p [id="aviso"]
            ├── "Esta página es " (Text)
            ├── strong
            │   └── "muy sencilla" (Text)
            └── "." (Text)
```

**Convenio de dibujo.** Omitimos solo los nodos de texto formados exclusivamente por espacios y saltos de línea de la sangría. Conservamos los espacios que forman parte de una frase. Los corchetes indican atributos del elemento. Cada línea del dibujo representa un nodo.

### Qué cuenta como nodo

| Pieza | Cómo identificarla |
| --- | --- |
| Documento | `Document` es el nodo superior del árbol de esta página. |
| Tipo de documento | `<!DOCTYPE html>` aparece como un nodo `DocumentType`, hermano de `html` en este ejemplo. |
| Elemento | Las etiquetas `<p>` y `</p>` delimitan **un solo elemento**. El cierre no añade otro nodo. |
| Texto | El navegador representa fragmentos de texto, incluidos los signos de puntuación. El punto final está fuera de `strong` y dentro de `p`. |
| Comentario | `<!-- Mensaje del aula -->` es un nodo de comentario, aunque no se vea junto al párrafo. |
| Atributo | `id="aviso"` pertenece a `p`. El DOM puede representarlo mediante un objeto `Attr`, pero no aparece entre los hijos de `p`. |

**Todo elemento es un nodo.** También existen nodos que no son elementos, como un texto o un comentario. Esta distinción explica por qué un mismo párrafo puede tener tres nodos hijos y un solo elemento hijo.

### Relaciones entre nodos

Utiliza el dibujo para responder sin mirar todavía la consola.

| Relación | Pregunta | Respuesta razonada |
| --- | --- | --- |
| Padre | ¿Quién contiene directamente a `strong`? | `p`. Solo hay que subir un nivel. |
| Hijo | ¿Es `"muy sencilla"` hijo directo de `p`? | No. Su padre inmediato es `strong`. |
| Descendiente | ¿Pertenece ese texto al interior de `p`? | Sí. Llegas a él pasando por `strong`. |
| Antepasado | ¿Es `body` antepasado de `strong`? | Sí. Desde `strong` subes a `p` y después a `body`. |
| Hermanos | ¿Son hermanos `head` y `body`? | Sí. Ambos tienen como padre a `html`. |
| Hoja | ¿Es `strong` una hoja? | No. Tiene un hijo de texto. En cambio, `meta` y el texto del título sí son hojas. |

Para saber si dos nodos son hermanos, compara sus padres. Estar a la misma profundidad no basta. Por ejemplo, `title` y `p` están al mismo nivel en el dibujo y tienen padres diferentes.

### Comprobar el árbol con la consola

En `pagina.html` abre **Elementos** y despliega `body`, `p` y `strong`. Después prueba estas consultas en la consola. Son observaciones guiadas. En [6.2](objetos-propiedades.md) estudiarás las propiedades y en [6.3](acceso-documento.md) practicarás el recorrido del árbol.

```javascript
const aviso = document.getElementById("aviso");
console.log(aviso.parentElement === document.body); // true
console.log(aviso.childNodes.length);               // 3
console.log(aviso.children.length);                 // 1
console.log(aviso.textContent);                     // Esta página es muy sencilla.
```

- `childNodes` incluye todos los nodos hijos directos. Aquí son un texto, un elemento y otro texto.
- `children` cuenta únicamente los elementos hijos directos. Aquí solo aparece `strong`.
- `textContent` reúne el texto de los descendientes del párrafo en orden. Por eso aparece también «muy sencilla», sin las etiquetas.

### El efecto de la sangría

Compara las dos listas de `listas.html`. Tienen los mismos elementos y se ven igual en el navegador. La posición de los saltos de línea sí cambia.

```html
<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8"><title>Dos listas</title></head>
<body>
  <ul id="compacta"><li>Uno</li><li>Dos</li></ul>
  <ul id="sangrada">
    <li>Uno</li>
    <li>Dos</li>
  </ul>
</body>
</html>
```

```javascript
const a = document.getElementById("compacta");
const b = document.getElementById("sangrada");
console.log(a.childNodes.length, a.children.length); // 2 2
console.log(b.childNodes.length, b.children.length); // 5 2
console.log(b.childNodes); // Despliega la lista en la consola
```

```text
ul compacta               ul sangrada
├── li                    ├── Text (salto y espacios)
└── li                    ├── li
                          ├── Text (salto y espacios)
                          ├── li
                          └── Text (salto y espacios)
```

El esquema se detiene en los hijos directos de cada lista. «Uno» y «Dos» son hijos de los respectivos `li`. En la segunda lista hay tres fragmentos adicionales de texto, uno antes del primer elemento, otro entre ambos y otro al final. No se crea un nodo por cada espacio.

!!! tip "Si obtienes otra cifra"
    Comprueba si el editor ha reformateado las listas al guardar. Observa los nodos en la consola antes de modificar el archivo. Las herramientas de inspección pueden ocultar parte de los espacios en blanco.

## Errores frecuentes

| Si piensas que… | Comprueba lo siguiente |
| --- | --- |
| `window` es el padre de `document` en el árbol. | `window` permite acceder al documento, pero no es un nodo de ese árbol. |
| `html` y `document` son el mismo objeto. | Localiza el nodo del tipo de documento y el elemento raíz en el primer dibujo. |
| El atributo `id` añade un hijo. | Cuenta los hijos del párrafo y señala a qué elemento pertenece el atributo. |
| Todo texto del párrafo es hijo directo suyo. | Dibuja primero `strong` y coloca su texto un nivel por debajo. |
| Cambiar lo que veo en Elementos cambia mi archivo. | Recarga el ejemplo y compara el resultado con el editor. |

## Caso práctico resuelto: el tablón de la biblioteca

En la biblioteca del centro hay una sesión de lectura. El tablón debe mostrar si aún quedan plazas. Al pulsar un botón cambia el estado de la sesión. ¿Qué parte del árbol se modifica? ¿Qué seguirá igual al recargar la página?

El objetivo es **reconocer la estructura antes y después del clic**. El botón utiliza `addEventListener`, que ya estudiaste en la [UT5](../ut5/modelo-eventos.md).

### Archivos de partida

Guarda los tres archivos en la misma carpeta o abre `biblioteca.html` desde el índice del ZIP.

**Archivo `biblioteca.html`**

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Tablón de la biblioteca</title>
  <link rel="stylesheet" href="aula.css">
</head>
<body>
  <main id="tablon">
    <h1>Biblioteca</h1>
    <!-- Sesión de lectura -->
    <p id="sesion">Lectura en <strong>Sala 2</strong>.</p>
    <p id="estado" role="status">Plazas libres</p>
    <button id="completar" type="button">Completar aforo</button>
  </main>
  <script src="biblioteca.js"></script>
</body>
</html>
```

**Archivo `aula.css`**

```css
body {
  font-family: system-ui, sans-serif;
  max-width: 38rem;
  margin: 2rem auto;
  padding: 0 1rem;
  color: #172f46;
}

main {
  padding: 1.5rem;
  border-left: 0.4rem solid #14695e;
  background: #edf7f5;
}

button {
  padding: 0.6rem 1rem;
  font: inherit;
  color: white;
  background: #155377;
  border: 0;
  border-radius: 0.3rem;
}
```

**Archivo `biblioteca.js`**

```javascript
const tablon = document.getElementById("tablon");
const sesion = document.getElementById("sesion");
const estado = document.getElementById("estado");
const completar = document.getElementById("completar");

// Observamos el árbol una vez que el navegador ha leído el tablón.
console.log("Elementos del tablón", tablon.children.length);
console.log("Nodos hijos de la sesión", sesion.childNodes.length);
console.log("Texto inicial", estado.textContent);

completar.addEventListener("click", function () {
  // El cambio se limita al contenido del párrafo de estado.
  estado.textContent = "Aforo completo";
  console.log("Texto actual", estado.textContent);
  console.log("Mismo párrafo", estado === document.getElementById("estado"));
});
```

### Dibujo del árbol

Nos centramos en el **subárbol** que empieza en `main`. Un subárbol es un nodo junto con todos sus descendientes. Aplicamos el convenio de omitir la sangría y abreviamos los atributos para que se vea mejor la estructura.

```text
main [id="tablon"]
├── h1
│   └── "Biblioteca"
├── Comment " Sesión de lectura "
├── p [id="sesion"]
│   ├── "Lectura en "
│   ├── strong
│   │   └── "Sala 2"
│   └── "."
├── p [id="estado"]
│   └── "Plazas libres"
└── button [id="completar"]
    └── "Completar aforo"
```

El `script` está después del cierre de `main`. Es hermano de `main` y queda fuera de este dibujo. El enlace al CSS está en `head`. El fondo verde que ves en pantalla es una decisión de estilo y no añade un hijo al tablón.

### Lectura del resultado

1. **Antes de pulsar**, abre la consola. `tablon.children.length` da 4. Los elementos son el título, los dos párrafos y el botón. El comentario se ve en el dibujo, pero no es un elemento.
2. **Observa la sesión**. El párrafo `sesion` tiene tres hijos directos. El texto «Sala 2» está un nivel más abajo, dentro de `strong`.
3. **Pulsa «Completar aforo»** con el párrafo de estado desplegado en Elementos. Al asignar `textContent` se sustituye el contenido de ese párrafo por un nuevo nodo de texto. La comparación de la consola devuelve `true` porque el elemento `p` sigue siendo el mismo.
4. **Compara con el editor**. El archivo conserva «Plazas libres». Al recargar se construye de nuevo el documento y el programa no recupera ningún estado guardado.

```text
Antes del clic                     Después del clic
p [id="estado"]                    p [id="estado"]
└── "Plazas libres"                └── "Aforo completo"
```

| Prueba | Qué debes observar |
| --- | --- |
| Abre el archivo y consulta la consola. | Aparecen 4 elementos en el tablón, 3 nodos en la sesión y el texto «Plazas libres». |
| Ejecuta `document.getElementById("tablon").childNodes.length`. | Con la sangría del ejemplo aparecen 11 nodos. Son 4 elementos, 1 comentario y 6 textos de separación. |
| Pulsa el botón. | Aparecen «Aforo completo» y «Mismo párrafo true». La sala sigue destacada. |
| Pulsa de nuevo. | El texto visible sigue igual. No se añade otro párrafo. |
| Recarga. | Vuelve el contenido inicial. |

**¿Qué pasaría si escribieras en `sesion.textContent` en vez de en `estado.textContent`?** Se sustituiría todo el contenido del primer párrafo, incluido el elemento `strong`. Por eso conviene identificar el nodo exacto antes de cambiar nada.

## Ejercicio propuesto: el panel de la radio escolar

### Contexto

La radio escolar publica un panel con el programa, el estudio y el estado de emisión. El equipo quiere comprobar que al empezar el directo solo cambia el mensaje de estado. Tu tarea es representar el árbol, programar ese cambio y aportar pruebas de que el resto se conserva.

### Datos de partida

Utiliza `radio.html`, `aula.css` y `radio.js` en la misma carpeta. El ZIP incluye la plantilla y una ficha `observaciones.txt`. Si lo preparas a mano, reutiliza el CSS del caso resuelto y crea un archivo JavaScript vacío.

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Radio escolar</title>
  <link rel="stylesheet" href="aula.css">
</head>
<body>
  <main id="radio">
    <h1>Radio escolar</h1>
    <section id="programa">
      <h2>Recreo en directo</h2>
      <!-- Datos del estudio -->
      <p id="lugar">Desde <strong>Estudio 1</strong> a las <em>11:15</em>.</p>
    </section>
    <p id="emision" role="status">En espera</p>
    <button type="button" id="iniciar">Iniciar emisión</button>
  </main>
  <script src="radio.js"></script>
</body>
</html>
```

### Requisitos obligatorios

1. **RA6.a. Representación.** Dibuja el árbol desde `Document` hasta las hojas. Incluye el tipo de documento, la cabecera, el cuerpo, el comentario y los textos. Anota los atributos junto al elemento al que pertenecen. Omite únicamente los textos de sangría y explica esa decisión.
2. **RA6.a. Relaciones.** Indica el padre de `strong`, el padre del texto «Estudio 1», los elementos hermanos de `section` y dos antepasados de `em`. Explica si `h1` y `h2` son hermanos.
3. **RA6.a. Recuentos.** Predice cuántos nodos hijos directos y cuántos elementos hijos tiene cada uno de estos elementos, `radio`, `programa` y `lugar`. Cuenta ahora también la sangría del archivo real. Verifica las cifras en la consola y justifica las diferencias con tu dibujo.
4. **Aplicación de la UT5.** En `radio.js` localiza los controles necesarios con `document.getElementById`. Asocia un manejador de `click` con `addEventListener` para que «Iniciar emisión» cambie el texto de `emision` a «En directo». Conserva el título, el estudio, la hora y el botón.
5. **RA6.a. Comprobación.** Dibuja la rama que cambia antes y después del clic. Explica qué elemento se conserva, qué ocurre con su contenido y por qué el archivo original sigue igual. Anota qué ocurre al recargar.

La parte central de esta actividad es **explicar el árbol**. Basta con las consultas de este apartado y el manejo de eventos de la UT5. No necesitas crear elementos, recorrer el documento con bucles ni guardar datos.

### Pistas de diseño

- Empieza por los hijos directos de cada elemento. Después desciende un nivel.
- Rodea cada fragmento de texto entre etiquetas, incluidos los signos de puntuación. Distingue los espacios que forman parte de la frase de los que solo sirven para dar sangría.
- Para evitar errores en los recuentos, despliega `childNodes` en la consola y comprueba qué representa cada entrada.
- Antes de programar, señala en tu dibujo el elemento más pequeño cuyo contenido debe cambiar.

### Casos que debes probar

| Prueba | Acción | Qué debes verificar |
| --- | --- | --- |
| 1 | Abre la página sin pulsar el botón. | El estado inicial es «En espera». Localiza el comentario en el inspector y explica por qué no aparece en pantalla. |
| 2 | Contrasta el dibujo con el navegador. | Comprueba los dos recuentos de cada uno de los tres elementos y explica cada diferencia. |
| 3 | Pulsa «Iniciar emisión». | El mensaje cambia a «En directo». Se conservan el estudio en negrita y la hora en cursiva. |
| 4 | Pulsa una segunda vez. | No se duplica el mensaje ni cambia el número de elementos del panel. |
| 5 | Compara el archivo, el inspector y la página antes de recargar. | Identifica en qué vistas aparece el nuevo texto. |
| 6 | Recarga la página. | Se recupera «En espera». Razona por qué. |
| 7 | Abre la página en otro navegador disponible. | Repite el recuento de `lugar` y el primer clic. Anota los navegadores utilizados y los resultados. |

### Entrega

Entrega un ZIP con `radio.html`, `aula.css`, `radio.js` y `observaciones.txt`. Incluye en la ficha el árbol inicial, las relaciones, la tabla de recuentos, la rama antes y después del clic y el resultado de las siete pruebas. Si prefieres dibujar a mano, adjunta una imagen legible e indica su nombre en la ficha.

Para continuar, pasa al [apartado 6.2 sobre objetos, propiedades y métodos](objetos-propiedades.md).
