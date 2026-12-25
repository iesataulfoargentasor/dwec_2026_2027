---
title: 6.5 Eventos del modelo
tags:
  - JavaScript
  - DWEC
  - RA6
---

# 6.5. Programación de eventos del DOM

En el [apartado 6.4](crear-modificar.md) construiste filas con JavaScript. Imagina que ahora cada fila lleva su propio botón. **¿Cómo puede funcionar un botón que aún no existía cuando se abrió la página?**

En la [UT5](../ut5/modelo-eventos.md) aprendiste a registrar manejadores y a distinguir el origen de un evento del elemento que lo escucha. Aquí aplicarás esas ideas a un árbol que cambia mientras se usa la página. El objetivo principal del [RA6.e](ra6.md) es **asociar acciones a los eventos del modelo**.

Antes de escribir un manejador, responde a tres preguntas.

| Pregunta | Ejemplo |
| --- | --- |
| ¿Qué tiene que existir cuando registro el manejador? | El formulario y la lista que recibirá las filas. |
| ¿Qué evento quiero escuchar y dónde? | `submit` en el formulario para crear una fila y `click` en la lista para actuar sobre una de ellas. |
| ¿Qué parte del árbol debe cambiar? | Solo el estado de la fila elegida y el contador general. |

!!! tip "Material para practicar sin conexión"
    [Descarga los ejemplos y la plantilla del ejercicio](../assets/ut6/6-5-eventos-dom.zip). Descomprime el ZIP completo y abre `index.html` en el navegador. Consulta `apuntes.md` en tu editor. No necesitas servidor.

## 6.5.1. Carga de la página: `load`

El navegador lee el HTML de arriba abajo y va construyendo el árbol. Si ejecuta un script antes de leer el botón que buscas, `document.getElementById` devuelve `null`. Aunque el botón aparezca unos instantes después, una variable en la que guardaste `null` seguirá conteniendo ese valor.

El evento `load` de `window` indica que ha terminado la carga de la página y de los recursos que retrasan ese evento, como las imágenes de carga normal. Una imagen con carga diferida puede quedar pendiente. Tampoco es una garantía de que todos los recursos se hayan descargado correctamente.

### Laboratorio de carga

Vamos a observar una misma página en cuatro momentos. Abre `carga.html`, pulsa ++f12++, selecciona **Consola** y recarga. Si preparas los archivos a mano, respeta el orden de los dos scripts en `head`.

**Archivo `carga.html`**

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Cuándo existe el título</title>
  <script src="inicio.js"></script>
  <script src="diferido.js" defer></script>
</head>
<body>
  <h1 id="titulo">Laboratorio de carga</h1>
  <p>Compara este registro con la consola del navegador.</p>
  <ol id="registro"></ol>
</body>
</html>
```

**Archivo `inicio.js`**

```javascript
const tituloInicial = document.getElementById("titulo");
const pasos = [];

function registrar(momento) {
  // Volvemos a buscar el título en cada llamada.
  const existe = document.getElementById("titulo") !== null;
  const linea = momento + " | " + document.readyState + " | título: " + existe;
  pasos.push(linea);
  console.log(linea);
}

registrar("Script en head");

document.addEventListener("DOMContentLoaded", function () {
  registrar("DOMContentLoaded");
});

window.addEventListener("load", function () {
  registrar("load");
  const registro = document.getElementById("registro");
  for (const paso of pasos) {
    const fila = document.createElement("li");
    fila.textContent = paso;
    registro.append(fila);
  }
  console.log("Primera búsqueda", tituloInicial);
});
```

**Archivo `diferido.js`**

```javascript
registrar("Script con defer");
```

Los dos scripts son clásicos y se ejecutan en la misma página. El primero define `registrar` antes de que el segundo la utilice. El array conserva los mensajes porque al principio todavía no existe la lista en la que queremos mostrarlos.

### Lectura de la secuencia

En este ejemplo debes obtener las siguientes líneas.

```text
Script en head | loading | título: false
Script con defer | interactive | título: true
DOMContentLoaded | interactive | título: true
load | complete | título: true
```

1. El primer script se ejecuta en `head`. El navegador aún no ha leído el `h1`.
2. El segundo lleva `defer`. Cuando se ejecuta, el HTML ya se ha procesado y el título existe.
3. Tras ejecutar los scripts diferidos se produce `DOMContentLoaded` en `document`.
4. Al recibir `load` en `window` se vuelcan los mensajes en la lista. La consola muestra además «Primera búsqueda null». La referencia inicial conserva el resultado obtenido al principio.

**Experimento.** En una copia de `carga.html` quita solo `defer` del segundo script. Recarga y compara la segunda línea. Su rótulo seguirá diciendo «Script con defer» porque lo escribimos a mano, pero ahora verás `loading` y `false`. Vuelve a poner el atributo al terminar.

## 6.5.2. Comprobar si el árbol está listo: `DOMContentLoaded`

### Elegir cuándo iniciar

Para conectar un formulario suele bastar con que existan sus controles. Esperar a que terminen de cargar las imágenes retrasaría esa tarea sin necesidad.

| Situación | Opción adecuada | Motivo |
| --- | --- | --- |
| El script externo clásico está en `head` y necesita los controles del cuerpo. | `<script src="app.js" defer></script>` | Se ejecuta después de procesar el HTML y antes de `DOMContentLoaded`. |
| El script está justo antes de `</body>`. | Llamar directamente a la función de inicio. | Los controles escritos antes del script ya existen. |
| El script se ejecuta pronto y debe esperar al árbol. | `document.addEventListener("DOMContentLoaded", iniciar)` | El navegador llamará a la función cuando haya procesado el HTML y ejecutado los scripts diferidos. |
| Necesitas esperar a la carga general de la página. | `window.addEventListener("load", iniciar)` | Espera también a los recursos que retrasan `load`. |

`DOMContentLoaded` no espera por sí mismo a que se carguen todas las imágenes. El atributo `defer` de la tabla corresponde a un script clásico **externo**. Añadirlo a un bloque clásico de JavaScript escrito directamente dentro de `script` no retrasa su ejecución.

### ¿Y si el evento ya ocurrió?

Un evento pasado no se reproduce al registrar un manejador nuevo. Abre `carga.html`, espera a ver las cuatro líneas y ejecuta este bloque en la consola.

```javascript
function iniciar() {
  const titulo = document.getElementById("titulo");
  titulo.textContent = "Controles preparados";
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", iniciar);
} else {
  iniciar();
}
```

El título cambia inmediatamente porque la consola ejecuta el bloque cuando el documento ya está preparado. Si ese mismo código se ejecutara al principio de `head`, se registraría la función para más tarde.

| `document.readyState` | Cómo interpretarlo |
| --- | --- |
| `"loading"` | El navegador sigue leyendo el HTML. Pueden faltar elementos. |
| `"interactive"` | El árbol ya se ha construido. Los scripts diferidos pueden estar ejecutándose y `DOMContentLoaded` puede estar pendiente o haber ocurrido ya. |
| `"complete"` | Han terminado las cargas que retrasan `load`. El navegador establece este estado antes de emitir el evento. |

Este patrón sirve para **acceder al árbol**. Si necesitas que otro script prepare unos datos, debes respetar también el orden entre los scripts. Puedes consultar la [secuencia de fin del análisis del HTML](https://html.spec.whatwg.org/multipage/parsing.html#the-end).

!!! warning "Registra una sola vez"
    `document.addEventListener("DOMContentLoaded", iniciar)` entrega la función al navegador. Si escribes `iniciar()` en ese lugar, la ejecutas inmediatamente. Para un mismo ejemplo elige una estrategia de inicio. Si llamas dos veces a una función que crea botones o registra nuevas funciones anónimas, puedes duplicar las acciones.

## 6.5.3. Actuar sobre el DOM cuando ocurre un evento

### Ratón y teclado

Queremos cambiar un mensaje al entrar en una zona con el ratón o al llegar a ella con el teclado. El botón contiene un `strong`. Escribiremos el mensaje en un párrafo independiente para conservar ese hijo.

**Archivo `zona.html`**

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Ratón y teclado</title>
  <script src="zona.js" defer></script>
</head>
<body>
  <h1>Consultar una pista</h1>
  <button type="button" id="zona">Ver <strong>pista</strong></button>
  <p id="mensaje" role="status">Acércate o usa Tab.</p>
  <button type="button" id="limpiar">Limpiar mensaje</button>
</body>
</html>
```

**Archivo `zona.js`**

```javascript
const zona = document.getElementById("zona");
const mensaje = document.getElementById("mensaje");
const limpiar = document.getElementById("limpiar");

function mostrarPista() {
  mensaje.textContent = "Comprueba primero qué elemento recibe el evento.";
}

function borrarPista() {
  mensaje.textContent = "Acércate o usa Tab.";
}

zona.addEventListener("mouseenter", mostrarPista);
zona.addEventListener("mouseleave", borrarPista);
zona.addEventListener("focus", mostrarPista);
zona.addEventListener("blur", borrarPista);
zona.addEventListener("click", mostrarPista);
limpiar.addEventListener("click", borrarPista);
```

Prueba primero con el ratón y después con el puntero fuera de los botones y la tecla Tab. En este ejemplo manda el último evento recibido. Por ejemplo, al salir con el ratón se borra la pista aunque el botón conserve el foco. El `click` permite mostrarla también al pulsar el botón en una pantalla táctil.

| Eventos | Qué sucede al desplazarse entre el botón y su `strong` |
| --- | --- |
| `mouseover` y `mouseout` | Pueden volver a ejecutarse al cruzar el límite de un hijo. Ambos burbujean. |
| `mouseenter` y `mouseleave` | El manejador del botón reacciona al entrar o salir del conjunto. Estos eventos no burbujean. |

Puedes comprobar la diferencia añadiendo estos mensajes desde la consola de `zona.html` y moviendo el puntero lentamente desde «Ver» hasta «pista».

```javascript
zona.addEventListener("mouseover", function (evento) {
  console.log("mouseover", evento.target.nodeName);
});
zona.addEventListener("mouseenter", function (evento) {
  console.log("mouseenter", evento.target.nodeName);
});
```

### Delegación

Supón que al cargar la página solo existe una lista vacía. Si buscas todos sus botones con `querySelectorAll` en ese instante, obtendrás una lista de longitud cero. Cuando añadas una fila más tarde, esa consulta anterior no incluirá el nuevo botón.

Una opción válida es registrar un manejador en cada botón al crearlo. Otra es **delegar** la gestión de los clics en la lista. Registras una sola función en un contenedor estable y utilizas el recorrido del evento para saber qué botón se activó.

```text
ul#tareas                 ← currentTarget, aquí se registró el manejador
└── li                    ↑
    └── button            ↑ botón que identifica la acción
        └── span          ↑ target si se pulsa el texto del span
```

En el [modelo de eventos de la UT5](../ut5/modelo-eventos.md) viste que el clic puede subir por los antepasados. Este recorrido se llama **burbujeo**. El manejador se ejecuta en la lista aunque el clic se haya originado en el `span`.

| Expresión usada dentro del manejador | Pregunta que responde |
| --- | --- |
| `evento.target` | ¿En qué elemento se originó el clic? |
| `evento.currentTarget` | ¿En qué objeto está registrado el manejador que se ejecuta ahora? |
| `evento.target.closest("button")` | ¿Es el origen un botón o está dentro de uno? |
| `lista.contains(boton)` | ¿Pertenece el botón encontrado a esta lista? |
| `boton.closest("li")` | ¿Cuál es la fila que contiene ese botón? |

Recuerda que `closest` comienza en el propio elemento. Cuando no encuentra coincidencias devuelve `null`. La búsqueda de la fila se hace desde el botón pulsado. Una consulta general como `document.querySelector("li")` encontraría siempre la primera fila coincidente del documento.

### Laboratorio de clics

Prueba los archivos `tareas.html` y `tareas.js`. El CSS se comparte con el caso resuelto y el ejercicio. El botón «Marcar» contiene un `span` para que puedas pulsar directamente sobre su texto.

**Archivo `tareas.html`**

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Delegación de clics</title>
  <link rel="stylesheet" href="aula.css">
  <script src="tareas.js" defer></script>
</head>
<body>
  <h1>Tareas del aula</h1>
  <button type="button" id="agregar">Añadir tarea</button>
  <ul id="tareas">
    <li>Tarea 1 <button type="button" data-accion="marcar"><span>Marcar</span></button></li>
  </ul>
  <p id="traza" role="status">Pulsa sobre una tarea o sobre su botón.</p>
</body>
</html>
```

**Archivo `aula.css`**

```css
body {
  max-width: 42rem;
  margin: 2rem auto;
  padding: 0 1rem;
  font-family: system-ui, sans-serif;
  color: #172f46;
}

li {
  margin: 0.6rem 0;
  padding: 0.6rem;
  background: #edf4fa;
  overflow-wrap: anywhere;
}

button, input {
  padding: 0.5rem;
  margin: 0.2rem;
  font: inherit;
  max-width: 100%;
  box-sizing: border-box;
}

button {
  background: #155377;
  color: white;
  border: 0;
  border-radius: 0.3rem;
}

button:focus-visible, input:focus-visible {
  outline: 3px solid #a34a00;
  outline-offset: 2px;
}

.hecha, .atendida, .favorita {
  background: #d7f4e7;
  border-left: 0.35rem solid #14695e;
}

.estado { font-weight: bold; }
```

**Archivo `tareas.js`**

```javascript
const lista = document.getElementById("tareas");
const agregar = document.getElementById("agregar");
const traza = document.getElementById("traza");
let numero = 1;

agregar.addEventListener("click", function () {
  numero++;
  const fila = document.createElement("li");
  const boton = document.createElement("button");
  boton.type = "button";
  boton.dataset.accion = "marcar";
  const texto = document.createElement("span");
  texto.textContent = "Marcar";
  boton.append(texto);
  fila.append("Tarea " + numero + " ", boton);
  lista.append(fila);
});

// Este registro se ejecuta una sola vez, fuera de la función anterior.
lista.addEventListener("click", function (evento) {
  traza.textContent = "Origen: " + evento.target.nodeName +
    " · Manejador: " + evento.currentTarget.nodeName;

  const boton = evento.target.closest('button[data-accion="marcar"]');
  if (boton === null || !lista.contains(boton)) {
    return;
  }

  const fila = boton.closest("li");
  const marcada = fila.classList.toggle("hecha");
  const texto = boton.querySelector("span");
  texto.textContent = marcada ? "Desmarcar" : "Marcar";
});
```

| Acción | Origen habitual | Manejador | Cambio |
| --- | --- | --- | --- |
| Pulsa el nombre «Tarea 1» fuera del botón. | `LI` | `UL` | Cambia la traza. La fila conserva su estado. |
| Pulsa directamente sobre las letras de «Marcar». | `SPAN` | `UL` | La fila cambia de aspecto y el botón indica «Desmarcar». |
| Pulsa el espacio interior del botón fuera del texto. | `BUTTON` | `UL` | Se invierte el estado de la misma fila. |
| Añade dos tareas y marca la última. | `SPAN` o `BUTTON` | `UL` | Solo se marca la última. |

`classList.toggle` devuelve `true` cuando la clase queda puesta y `false` cuando queda quitada. La expresión `marcada ? "Desmarcar" : "Marcar"` elige el texto que describe la próxima acción. No dependemos únicamente del color para indicar el cambio.

### Cuándo funciona la delegación

- El contenedor debe existir al registrar el manejador y seguir siendo el mismo objeto. Puedes sustituir sus hijos y conservar el manejador del contenedor.
- El evento debe llegar hasta ese contenedor. `click` burbujea. `focus` y `blur` no burbujean. Para escuchar el foco por burbujeo existen `focusin` y `focusout`.
- `preventDefault()` cancela una acción predeterminada cancelable, como el envío de un formulario. `stopPropagation()` interrumpe el recorrido hacia otros nodos. Si un botón detiene la propagación del clic, este no llegará al manejador delegado de la lista durante el burbujeo.

## Errores frecuentes

| Síntoma | Qué revisar |
| --- | --- |
| Falla `addEventListener` porque el valor es `null`. | Comprueba el identificador y si el HTML de ese elemento ya se había leído. |
| La función se ejecuta al abrir la página y no al pulsar. | Al registrar el manejador, pasa la función sin invocarla. |
| La inicialización no se ejecuta al pegar el código en la consola. | El evento de carga puede haber ocurrido. Consulta `document.readyState`. |
| Los botones nuevos no responden. | Comprueba si registraste los manejadores únicamente en los botones que existían al principio. |
| Funciona al pulsar el borde, pero falla al pulsar las letras. | Comprueba `target` y busca el botón con `closest`. |
| Después de añadir tres filas un clic provoca varias acciones. | Revisa si estás registrando una función anónima nueva en la misma lista cada vez que añades una fila. |
| Al pulsar una acción desaparece el contenido y se recarga la página. | Revisa el `submit` del formulario y usa `type="button"` para las acciones que no deban enviar datos. |

## Caso práctico resuelto: turno de preguntas del aula

En una sesión de repaso se van incorporando dudas. El profesor necesita marcar cualquier pregunta como atendida, volver a abrirla o quitarla del panel. Puede haber dos preguntas con el mismo texto. Cada acción debe afectar únicamente a la fila elegida.

En el [6.4](crear-modificar.md) un botón fijo actuaba sobre la primera fila de una lista. Aquí cada pregunta tiene sus propios botones. El programa averigua qué fila debe cambiar a partir del clic que recibe el contenedor.

### Diseño de la solución

| Elemento que escucha | Evento | Acción |
| --- | --- | --- |
| Formulario `alta` | `submit` | Validar la pregunta y crear una fila. |
| Lista `preguntas` | `click` | Identificar el botón y la fila. Cambiar el estado o quitar la pregunta. |

Registramos dos manejadores, uno en el formulario y otro en la lista. Su número se mantiene aunque añadamos veinte preguntas.

### Archivos de partida

Utiliza `preguntas.html` y `preguntas.js` junto a `aula.css` del laboratorio anterior. El script se carga con `defer` en la cabecera.

**Archivo `preguntas.html`**

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Turno de preguntas</title>
  <link rel="stylesheet" href="aula.css">
  <script src="preguntas.js" defer></script>
</head>
<body>
  <h1>Turno de preguntas</h1>
  <form id="alta" novalidate>
    <label for="duda">Pregunta</label>
    <input id="duda" required maxlength="100">
    <button type="submit">Añadir</button>
  </form>
  <p id="aviso" role="status"></p>
  <p>Pendientes: <span id="pendientes">0</span> de <span id="total">0</span></p>
  <ul id="preguntas"></ul>
</body>
</html>
```

**Archivo `preguntas.js`**

```javascript
const alta = document.getElementById("alta");
const duda = document.getElementById("duda");
const aviso = document.getElementById("aviso");
const preguntas = document.getElementById("preguntas");
const pendientes = document.getElementById("pendientes");
const total = document.getElementById("total");

function actualizarContadores() {
  const cantidad = preguntas.children.length;
  const atendidas = preguntas.querySelectorAll("li.atendida").length;
  pendientes.textContent = cantidad - atendidas;
  total.textContent = cantidad;
}

function crearBoton(accion, rotulo) {
  const boton = document.createElement("button");
  boton.type = "button";
  boton.dataset.accion = accion;
  const texto = document.createElement("span");
  texto.textContent = rotulo;
  boton.append(texto);
  return boton;
}

function crearPregunta(enunciado) {
  const fila = document.createElement("li");
  const titulo = document.createElement("strong");
  titulo.textContent = enunciado;

  const estado = document.createElement("span");
  estado.classList.add("estado");
  estado.textContent = "Pendiente";

  // Cada botón indica qué acción representa mediante data-accion.
  fila.append(titulo, " · ", estado, " ",
    crearBoton("estado", "Atender"),
    crearBoton("quitar", "Quitar"));
  return fila;
}

alta.addEventListener("submit", function (evento) {
  evento.preventDefault();
  const enunciado = duda.value.trim();
  if (enunciado === "") {
    aviso.textContent = "Escribe una pregunta.";
    duda.focus();
    return;
  }

  preguntas.append(crearPregunta(enunciado));
  actualizarContadores();
  aviso.textContent = "Pregunta añadida.";
  duda.value = "";
  duda.focus();
});

// La lista ya existe cuando se registra el manejador.
// Sus botones se crearán más adelante.
preguntas.addEventListener("click", function (evento) {
  const boton = evento.target.closest("button[data-accion]");
  if (boton === null || !preguntas.contains(boton)) {
    return;
  }

  const fila = boton.closest("li");
  if (fila === null || fila.parentElement !== preguntas) {
    return;
  }

  const accion = boton.dataset.accion;
  if (accion === "estado") {
    const atendida = fila.classList.toggle("atendida");
    const estado = fila.querySelector(".estado");
    const rotulo = boton.querySelector("span");
    estado.textContent = atendida ? "Atendida" : "Pendiente";
    rotulo.textContent = atendida ? "Reabrir" : "Atender";
    aviso.textContent = atendida ? "Pregunta atendida." : "Pregunta reabierta.";
  } else if (accion === "quitar") {
    fila.remove();
    aviso.textContent = "Pregunta retirada.";
    duda.focus();
  } else {
    return;
  }

  actualizarContadores();
});

actualizarContadores();
```

### Lectura del resultado

Introduce «¿Qué es un nodo?» y «¿Para qué sirve defer?» en ese orden. Pulsa sobre las letras de «Atender» en la segunda fila.

```text
ul#preguntas                       ← escucha el clic
├── li                             ← primera pregunta, permanece igual
└── li                             ← fila que debe cambiar
    ├── strong                     → ¿Para qué sirve defer?
    ├── span.estado                → Pendiente
    ├── button [data-accion="estado"]
    │   └── span                   ← origen del clic en «Atender»
    └── button [data-accion="quitar"]
        └── span                   → Quitar
```

1. **El clic llega a la lista.** Aunque el `span` no tiene un manejador propio, el clic burbujea hasta `ul`. En el esquema se han omitido los textos de separación.
2. **Se identifica la acción.** `closest("button[data-accion]")` sube desde el `span` hasta el botón. `dataset.accion` devuelve `"estado"`. El programa no tiene que interpretar las palabras «Atender» o «Reabrir».
3. **Se localiza la fila.** `boton.closest("li")` encuentra el segundo `li`. Dentro de él se busca `.estado`. La primera pregunta conserva su texto.
4. **Se actualiza la presentación.** `toggle` añade la clase `atendida`. El estado pasa a «Atendida» y el botón ofrece «Reabrir». El mismo botón permite invertir la acción.
5. **Se cuentan las preguntas.** Hay dos filas y una atendida. El resumen muestra «Pendientes: 1 de 2». Si pulsas el título de la pregunta, no se encuentra ningún botón y el manejador termina sin modificar nada.

Para seguir el recorrido en la consola, añade temporalmente estas dos líneas **al principio del manejador de clic de la lista**. Guarda, recarga y vuelve a crear las preguntas. No las pongas fuera de la función porque `evento` es su parámetro.

```javascript
console.log("Origen", evento.target.nodeName);
console.log("Escucha", evento.currentTarget.id);
```

Recarga para comenzar con la lista vacía. Realiza las acciones en orden.

| Paso | Acción | Pendientes | Total | Qué comprobar |
| --- | --- | --- | --- | --- |
| 1 | Envía solo espacios. | 0 | 0 | Se indica el error y el campo recupera el foco. |
| 2 | Añade las dos preguntas anteriores, una con Intro y otra con el botón. | 2 | 2 | No se recarga la página. |
| 3 | Pulsa el título de la segunda pregunta. | 2 | 2 | Ninguna fila cambia. |
| 4 | Pulsa el texto de «Atender» en la segunda. | 1 | 2 | Solo la segunda cambia a «Atendida». |
| 5 | Con el foco en «Reabrir», pulsa Intro. | 2 | 2 | La pregunta vuelve a «Pendiente» una sola vez. |
| 6 | Atiende la primera y después quítala. | 1 | 1 | Queda la segunda, todavía pendiente. |
| 7 | Añade otra pregunta igual a la que queda y atiende solo la nueva. | 1 | 2 | El texto repetido no confunde al programa. |
| 8 | Quita las dos filas y añade `<b>DOM</b>`. | 1 | 1 | La lista vuelve a funcionar y las etiquetas se muestran literalmente. |

## Ejercicio propuesto: votación de propuestas para la jornada cultural

### Contexto

La clase organiza una jornada cultural. Durante la sesión se añaden propuestas y se vota con los botones de cada fila. Un voto puede corregirse, pero ninguna propuesta debe quedar con una puntuación negativa. El panel tiene que funcionar desde el principio y también después de borrar todas las propuestas y crear otras.

El reto es **gestionar todos los botones de las filas con un único manejador de clic en la lista**. El formulario tendrá su propio manejador de envío.

### Datos de partida

Utiliza `votacion.html`, `aula.css` y `votacion.js` del ZIP. La primera propuesta ya está en el HTML y sirve de modelo para las siguientes. El archivo JavaScript está preparado para que escribas tu solución.

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Jornada cultural</title>
  <link rel="stylesheet" href="aula.css">
  <script src="votacion.js" defer></script>
</head>
<body>
  <h1>Votación de propuestas</h1>
  <form id="formulario" novalidate>
    <label for="nombre">Propuesta</label>
    <input id="nombre" required maxlength="60">
    <button type="submit">Añadir propuesta</button>
  </form>
  <p id="mensaje" role="status"></p>
  <p>Propuestas: <span id="cantidad">0</span> · Votos: <span id="votos">0</span></p>

  <ul id="propuestas">
    <li>
      <strong>Radio en directo</strong>
      <span class="estado">0</span> votos
      <button type="button" data-accion="sumar"><span>Sumar</span></button>
      <button type="button" data-accion="restar" disabled><span>Restar</span></button>
      <button type="button" data-accion="eliminar"><span>Eliminar</span></button>
    </li>
  </ul>
</body>
</html>
```

### Requisitos obligatorios

1. **RA6.e. Inicio.** Aprovecha el `defer` de la plantilla para preparar el panel una sola vez. Al abrir la página, muestra el número real de propuestas y votos a partir de las filas existentes.
2. **RA6.e. Envío.** Escucha `submit` y evita la navegación. Rechaza títulos vacíos tras aplicar `trim()`. Si hay un error, informa de él y devuelve el foco al campo. Admite propuestas con el mismo título como filas independientes.
3. **RA6.d. Creación.** En cada alta válida crea un `li` con la estructura del ejemplo. Empieza con cero votos y Restar desactivado. Conserva los `span` de los botones y sus valores de `data-accion`. Usa `textContent` para el título. Limpia el campo y devuelve el foco tras añadir.
4. **RA6.e. Delegación.** Registra un solo manejador de `click` en `propuestas`. Identifica el botón aunque se pulse su `span`. Comprueba que pertenece a la lista y localiza su fila. Ignora los clics sobre el título, la puntuación y el fondo de la fila. No registres manejadores individuales en los botones de las propuestas.
5. **RA6.e. Acciones.** Sumar incrementa en uno únicamente la puntuación de esa propuesta. Restar la reduce sin bajar de cero. Restar debe estar desactivado exactamente cuando la fila tenga cero votos. Eliminar retira solo la fila seleccionada y sus votos.
6. **RA6.c y RA6.d. Presentación.** Aplica la clase `favorita` a cada fila con tres votos o más y retírala al bajar de tres. Puede haber varias favoritas. Recalcula la cantidad de propuestas y los votos totales tras cada cambio. Si la lista queda vacía, ambos valores deben ser cero.
7. **RA6.e. Verificación.** Anota el origen y el receptor de un clic en las letras de «Sumar» y de otro clic en el título. Explica por qué una fila añadida más tarde responde sin registrar en ella otro manejador.

No se necesita guardar las votaciones, ordenar las propuestas, identificar votantes ni calcular un ganador. Al recargar se recupera la plantilla inicial.

### Pistas de diseño

- El valor de `data-accion` está en el botón. ¿Qué ocurre si consultas directamente `evento.target.dataset.accion` al pulsar el `span`?
- La puntuación de la fila y el total de votos son dos datos distintos. Antes de usar `+`, recuerda qué tipo de dato devuelve `textContent`.
- Busca el contador y el botón Restar dentro de la fila sobre la que se actuó.
- Una propuesta puede tener cuatro votos y bajar a tres. ¿Debe perder la clase `favorita` en ese momento?
- Para comprobar que un clic produce una sola acción, añade varias propuestas y pulsa una única vez «Sumar» en la primera.

### Casos que debes probar

Empieza con la plantilla original. Realiza las acciones en orden y comprueba también los botones y las clases de cada fila.

| Paso | Acción | Propuestas | Votos | Qué observar |
| --- | --- | --- | --- | --- |
| 1 | Abre la página. | 1 | 0 | Radio en directo tiene Restar desactivado. |
| 2 | Intenta añadir solo espacios. | 1 | 0 | Se muestra un aviso y no se crea una fila. |
| 3 | Añade Teatro con Intro y Cine con el botón. | 3 | 0 | Ambas filas nuevas tienen sus tres botones. |
| 4 | Pulsa las letras de «Sumar» en Teatro una vez. | 3 | 1 | Solo Teatro suma un voto y habilita Restar. |
| 5 | Pulsa el título, la puntuación y el fondo de Teatro. | 3 | 1 | No cambia ninguna puntuación. |
| 6 | Suma tres veces más en Teatro. Después resta una vez. | 3 | 3 | Teatro conserva la clase favorita al bajar de cuatro a tres. |
| 7 | Resta otra vez en Teatro. | 3 | 2 | Al bajar a dos desaparece el destacado. |
| 8 | Con Tab llega a Sumar en Cine y pulsa Intro una vez. | 3 | 3 | Cine tiene un voto. Teatro conserva dos. |
| 9 | Elimina Teatro. | 2 | 1 | Se retiran sus dos votos. |
| 10 | Resta el voto de Cine e intenta restar de nuevo. | 2 | 0 | No aparecen votos negativos. |
| 11 | Añade otro Cine y suma una vez solo en el nuevo. | 3 | 1 | El primer Cine sigue a cero. |
| 12 | Elimina todas las filas. | 0 | 0 | La lista vacía sigue disponible. |
| 13 | Añade `<em>Debate</em>` y suma un voto. | 1 | 1 | Las etiquetas se muestran literalmente y la fila responde. |

Recarga y repite los pasos 1 a 5 en otro navegador disponible. Comprueba por separado que un clic en la zona interior del botón fuera del `span` también funciona.

### Entrega

Entrega un ZIP con `votacion.html`, `aula.css`, `votacion.js` y `pruebas.txt`. En la ficha incluye el resultado esperado y el observado en cada prueba, los valores de `target` y `currentTarget` y una explicación breve de cómo identificas la fila que debe cambiar. Indica los navegadores utilizados.

En el [apartado 6.6](diferencias-navegadores.md) estudiarás las diferencias que pueden aparecer al probar una página en distintos navegadores.
