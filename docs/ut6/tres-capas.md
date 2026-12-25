---
title: 6.8 Independizar las tres capas
tags:
  - JavaScript
  - DWEC
  - RA6
---

# 6.8. Las tres capas de implementación

Imagina que el centro te pide tres cambios en una lista de tareas. Quiere corregir el nombre de una actividad, cambiar el aspecto de las tareas terminadas y añadir un contador de pendientes. **¿Qué archivo abrirías para cada cambio?**

El [criterio RA6.h](ra6.md) pide independizar contenido, aspecto y comportamiento en una aplicación web. Al terminar este apartado podrás justificar dónde colocar cada decisión y demostrar que puedes cambiar una capa sin reescribir las otras.

| Capa | Pregunta que responde | Ejemplo | Archivo |
| --- | --- | --- | --- |
| Contenido y estructura | ¿Qué información y controles hay? | Una lista de tareas con una casilla por tarea. | HTML |
| Aspecto o presentación | ¿Cómo se muestra esa información? | Una tarea terminada aparece tachada y con un borde. | CSS |
| Comportamiento | ¿Qué debe suceder cuando cambia un dato? | Al marcar una tarea se actualiza el número de pendientes. | JavaScript |

!!! tip "Material para practicar sin conexión"
    [Descarga los ejemplos y la plantilla del ejercicio](../assets/ut6/6-8-tres-capas.zip). Descomprime el ZIP completo y abre `index.html` en el navegador. Consulta `apuntes.md` en tu editor. Cada práctica tiene su propia carpeta para que puedas cambiar sus archivos sin afectar a las demás.

## 6.8.1. Cómo se conectan los archivos

En una página sencilla de esta unidad utilizaremos la siguiente organización.

```text
tareas/
├── index.html    Contenido inicial y referencias a los otros archivos
├── estilos.css   Reglas de presentación
└── app.js        Lectura de datos, eventos y actualización del DOM
```

El navegador abre `index.html` y encuentra estas dos líneas en la cabecera.

```html
<link rel="stylesheet" href="estilos.css">
<script src="app.js" defer></script>
```

- `href` indica dónde está la hoja de estilos. El navegador aplica sus reglas a los elementos que coinciden con sus selectores.
- `src` indica dónde está el archivo JavaScript. Al usar `defer` en este script externo clásico, su ejecución espera a que el HTML se haya procesado, como viste en el [6.5](eventos-dom.md).
- Las dos rutas son relativas a la ubicación del documento en estos ejemplos. Si mueves el CSS a una carpeta `css` dentro de `tareas`, la ruta pasa a ser `css/estilos.css`. Comprueba también las mayúsculas y minúsculas del nombre.

Dividir el trabajo en tres archivos es el primer paso. Si el script decide el color, el tamaño y el margen de cada fila, todavía tendrás que editar JavaScript para cambiar la presentación. La separación se comprueba observando **qué cambio obliga a tocar qué archivo**.

## Qué evita cada capa

### HTML. Estructura, contenido y controles

Piensa primero en la tarea de la persona que usará la página. Para marcar una tarea como terminada, el navegador ya proporciona una casilla con dos estados. La etiqueta permite saber qué se está marcando y ampliar la zona que se puede pulsar.

```html
<label>
  <input type="checkbox">
  <span>Revisar el informe</span>
</label>
```

La casilla se puede enfocar con Tab y activar con la barra espaciadora. No hace falta programar un clic sobre un `div` ni imitar el teclado. El HTML también proporciona comportamientos propios de sus controles. Conviene aprovecharlos antes de añadir JavaScript.

### CSS. Expresar el aspecto de cada estado

Una clase como `completada` describe una situación de la tarea. La hoja de estilos decide cómo representarla. Si mañana el centro prefiere un borde en lugar de un tachado, la clase sigue teniendo sentido.

```css
.completada .nombre {
  text-decoration: line-through;
}
```

El espacio del selector indica que `.nombre` está dentro de un elemento con la clase `.completada`. De esta forma se tacha el nombre de la tarea y se mantiene legible el resto de la fila. El nombre `verde` sería menos útil porque dejaría de describir el resultado en cuanto cambiase el color.

### JavaScript. Escuchar, decidir y actualizar

Supón que `fila` contiene el elemento `li` y `casilla` contiene su control. Esta es la decisión que debe expresar el programa.

```javascript
if (casilla.checked) {
  fila.classList.add("completada");
} else {
  fila.classList.remove("completada");
}
```

En el caso resuelto usaremos una forma equivalente con el segundo argumento de `toggle`.

```javascript
fila.classList.toggle("completada", casilla.checked);
```

| Valor de `casilla.checked` | Resultado al ejecutar la línea dos veces |
| --- | --- |
| `true` | La clase queda puesta las dos veces. |
| `false` | La clase queda quitada las dos veces. |

En el [6.5](eventos-dom.md) utilizaste `toggle("atendida")` para invertir una clase. Aquí la casilla ya guarda el estado actual. Si invirtieses la clase en cada repaso de la lista, podrías cambiar el aspecto de tareas que nadie ha tocado. El segundo argumento hace que la clase coincida con el valor que acabas de leer.

### Decisiones que conviene separar

| Si encuentras… | Qué problema puede causar | Cómo lo resolvemos en la práctica |
| --- | --- | --- |
| `onclick="guardar()"` en el HTML | Para cambiar el evento hay que revisar el marcado. | Registrar el manejador con `addEventListener` en `app.js`. |
| `style="color: green"` repetido en cada fila | Cambiar el diseño obliga a editar varias etiquetas. | Definir una regla común en la hoja de estilos. |
| `fila.style.color = "green"` en la lógica de la aplicación | El diseño queda repartido entre CSS y JavaScript. | Comunicar el estado con `classList` y definir el color en CSS. |
| Comprobar si un elemento es verde para decidir si está terminado | Un cambio de diseño puede alterar el funcionamiento. | Consultar la propiedad `checked` de la casilla. |
| Buscar el tercer `div` porque hoy contiene el contador | Al añadir un bloque anterior puede cambiar el resultado. | Dar un identificador estable al contador. |
| Escribir un mensaje importante solo mediante color o contenido generado por CSS | Sin la hoja de estilos se puede perder información. | Mostrar un texto explícito en el documento. |

## Cómo se relaciona con el DOM

El HTML proporciona los elementos iniciales. JavaScript localiza esos objetos y cambia sus propiedades, su contenido o sus clases. El navegador vuelve a aplicar las reglas CSS que correspondan al estado actual.

```text
HTML       La tarea tiene una casilla y un nombre.
                          ↓
Usuario    Marca la casilla con el ratón o el teclado.
                          ↓
DOM        checked pasa a true y se produce el evento change.
                          ↓
JavaScript Lee checked, añade la clase y actualiza el resumen.
                          ↓
CSS        La regla .completada .nombre tacha el nombre.
```

### Qué comparten las capas

| Dato compartido | Dónde se define | Quién lo utiliza |
| --- | --- | --- |
| `id="tareas"` | HTML | JavaScript localiza la lista y registra un evento. |
| `class="nombre"` | HTML inicial o fila creada desde JavaScript | CSS identifica la parte de la fila que debe tachar. |
| `checked` | Estado actual del control del navegador | JavaScript lo lee para saber si la tarea está terminada. |
| `completada` | JavaScript la añade o quita en el elemento | CSS aplica la presentación correspondiente. |
| `id="resumen"` | HTML | JavaScript escribe el resultado y CSS puede darle formato. |

Las capas comparten nombres y estructura. Si cambias un identificador en HTML, revisa las consultas que dependen de él. Si solo cambias el grosor de un borde, debería bastar con editar el CSS.

**¿Puede JavaScript crear contenido?** Sí. En el [6.4](crear-modificar.md) aprendiste a crear elementos. Los títulos y las instrucciones que se conocen de antemano se pueden escribir en HTML. Una tarea que el usuario acaba de introducir se crea durante la ejecución. El programa utiliza elementos con significado y deja la presentación a la hoja de estilos.

## Laboratorio. Una ayuda que se puede consultar sin JavaScript

Antes de programar la lista completa, abre `ayuda/index.html`. El elemento `details` permite desplegar información. Su `summary` es la parte que se activa con el ratón o el teclado. El navegador abre y cierra el bloque por sí mismo.

### Archivo `ayuda/index.html`

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Ayuda para la entrega</title>
  <link rel="stylesheet" href="estilos.css">
  <script src="app.js" defer></script>
</head>
<body>
  <main>
    <h1>Entrega de la UT6</h1>
    <details id="ayuda">
      <summary>¿Qué debo entregar?</summary>
      <p>Incluye el HTML, el CSS, el JavaScript y la ficha de pruebas.</p>
    </details>
    <p id="estado" role="status"></p>
  </main>
</body>
</html>
```

### Archivo `ayuda/estilos.css`

```css
body {
  max-width: 40rem;
  margin: 2rem auto;
  padding: 0 1rem;
  font-family: system-ui, sans-serif;
  color: #172f46;
}

details {
  padding: 1rem;
  border: 2px solid #53677a;
}

details[open] {
  background: #edf7f5;
  border-color: #14695e;
}

summary {
  cursor: pointer;
  font-weight: bold;
}
```

### Archivo `ayuda/app.js`

```javascript
const ayuda = document.getElementById("ayuda");
const estado = document.getElementById("estado");

function informar() {
  if (ayuda.open) {
    estado.textContent = "Estás consultando los archivos de entrega.";
  } else {
    estado.textContent = "Ayuda cerrada.";
  }
}

ayuda.addEventListener("toggle", informar);
informar();
```

Al abrir el bloque, el navegador añade el atributo `open`. El selector `details[open]` aplica el aspecto de la ayuda abierta. El evento `toggle` permite que JavaScript actualice el mensaje leyendo `ayuda.open`. En este ejemplo `"toggle"` es el **nombre de un evento**. En `classList.toggle()` es el **nombre de un método**. Puedes consultar la [definición de details en el estándar HTML](https://html.spec.whatwg.org/multipage/interactive-elements.html#the-details-element).

### Experimento. Retirar una capa cada vez

Crea tres copias de la carpeta `ayuda` y conserva el original. En cada copia elimina de `index.html` solo las referencias que indica la tabla. Guarda, abre la copia correspondiente y activa el resumen.

| Versión | Qué debes retirar | Qué sigue funcionando | Qué cambia |
| --- | --- | --- | --- |
| Original | Nada. | Se abre la ayuda y se actualiza el mensaje. | El borde y el fondo cambian al abrir. |
| Sin CSS de autor | La línea `link`. | La ayuda y el mensaje siguen funcionando. | Aparecen los estilos predeterminados del navegador. |
| Sin JavaScript | La línea `script`. | Puedes abrir y cerrar la ayuda y se aplica `details[open]`. | El párrafo de estado queda vacío. |
| Solo HTML | Las dos líneas. | La pregunta y la respuesta siguen siendo accesibles. | No hay diseño personalizado ni mensaje adicional. |

Quitar la referencia al archivo en una copia evita provocar un error de carga. Si se deja el enlace apuntando a un archivo inexistente, la consola puede mostrar un error de ruta que no forma parte del experimento.

## Errores frecuentes

| Síntoma | Qué comprobar |
| --- | --- |
| El HTML se ve sin formato. | Revisa la ruta de `href`, el nombre del archivo y las reglas aplicadas en el inspector. |
| El botón no responde. | Comprueba `src`, la consola, el identificador y el momento de ejecución del script. |
| La clase aparece en el inspector pero nada cambia. | Comprueba que el selector CSS coincide con la estructura y que otra regla no lo sobrescribe. |
| Al cambiar el diseño dejan de funcionar los cálculos. | Busca decisiones basadas en colores, estilos o posiciones en lugar de datos. |
| La primera fila funciona y las nuevas no. | Comprueba si registraste los manejadores solo en las filas iniciales. Revisa la [delegación de eventos](eventos-dom.md#delegacion). |
| Al marcar una fila se tachan otras. | Distingue entre invertir una clase y hacerla coincidir con el estado real de cada casilla. |

## Caso práctico resuelto: lista de preparación del aula

Antes de una presentación, el equipo debe conectar el proyector, comprobar el sonido y abrir las diapositivas. También quiere añadir tareas imprevistas y consultar cuántas quedan pendientes.

La lista inicial debe poder utilizarse aunque falle el script. Si falta el CSS, se debe seguir entendiendo qué tareas están marcadas y cuántas quedan por hacer.

### Reparto de responsabilidades

| Decisión | Archivo que la resuelve |
| --- | --- |
| Qué tareas hay al abrir la página y qué etiqueta identifica cada casilla. | `tareas/index.html` |
| Cómo se distinguen los nombres de las tareas completadas. | `tareas/estilos.css` |
| Cuándo se añade una tarea, cómo se actualiza la lista y qué indica el contador. | `tareas/app.js` |

### Archivo `tareas/index.html`

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Preparación del aula</title>
  <link rel="stylesheet" href="estilos.css">
  <script src="app.js" defer></script>
</head>
<body>
  <main>
    <h1>Preparación del aula</h1>
    <p>Marca las tareas a medida que las completes.</p>
    <ul id="tareas">
      <li><label><input type="checkbox"> <span class="nombre">Conectar el proyector</span></label></li>
      <li><label><input type="checkbox"> <span class="nombre">Comprobar el sonido</span></label></li>
      <li><label><input type="checkbox"> <span class="nombre">Abrir las diapositivas</span></label></li>
    </ul>

    <p id="resumen" role="status">Puedes marcar las tareas de la lista.</p>
    <form id="alta" hidden novalidate>
      <label for="nueva">Nueva tarea</label>
      <input id="nueva" required maxlength="60">
      <button type="submit">Añadir</button>
    </form>
    <p id="aviso" role="status"></p>
  </main>
</body>
</html>
```

El HTML contiene las tres tareas y sus etiquetas. El formulario lleva `hidden` porque añadir tareas depende del script. Al cargar el comportamiento se retirará esa ocultación. Sin JavaScript se mantienen las casillas originales y una instrucción que no promete un recuento automático.

### Archivo `tareas/estilos.css`

```css
body {
  max-width: 42rem;
  margin: 2rem auto;
  padding: 0 1rem;
  font-family: system-ui, sans-serif;
  color: #172f46;
}

ul {
  list-style: none;
  padding: 0;
}

li {
  margin-bottom: 0.6rem;
  padding: 0.75rem;
  border-left: 0.35rem solid #65798b;
  background: #edf4fa;
  overflow-wrap: anywhere;
}

li label {
  display: block;
  cursor: pointer;
}

.completada {
  border-color: #14695e;
  background: #e4f5ee;
}

.completada .nombre {
  text-decoration: line-through;
}

#resumen {
  font-weight: bold;
}

input[type="text"], #nueva, button {
  max-width: 100%;
  box-sizing: border-box;
  padding: 0.5rem;
  font: inherit;
}

button {
  background: #155377;
  color: white;
  border: 0;
  border-radius: 0.3rem;
}

input:focus-visible, button:focus-visible {
  outline: 3px solid #a34a00;
  outline-offset: 2px;
}
```

La clase `completada` afecta al fondo y al borde de la fila. El segundo selector afecta exclusivamente al nombre. El programa funcionará igual si sustituyes el tachado por negrita.

### Archivo `tareas/app.js`

```javascript
const tareas = document.getElementById("tareas");
const resumen = document.getElementById("resumen");
const alta = document.getElementById("alta");
const nueva = document.getElementById("nueva");
const aviso = document.getElementById("aviso");

function actualizar() {
  let hechas = 0;

  // Cada casilla indica el estado real de su tarea.
  for (const fila of tareas.children) {
    const casilla = fila.querySelector('input[type="checkbox"]');
    fila.classList.toggle("completada", casilla.checked);
    if (casilla.checked) {
      hechas++;
    }
  }

  const total = tareas.children.length;
  resumen.textContent = "Completadas: " + hechas + " de " + total +
    ". Pendientes: " + (total - hechas) + ".";
}

function crearTarea(texto) {
  // Reproducimos la estructura de las filas que ya hay en el HTML.
  const fila = document.createElement("li");
  const etiqueta = document.createElement("label");
  const casilla = document.createElement("input");
  casilla.type = "checkbox";

  const nombre = document.createElement("span");
  nombre.classList.add("nombre");
  nombre.textContent = texto;

  etiqueta.append(casilla, " ", nombre);
  fila.append(etiqueta);
  return fila;
}

// El evento change de las casillas sube hasta la lista.
tareas.addEventListener("change", function (evento) {
  if (evento.target.matches('input[type="checkbox"]')) {
    actualizar();
  }
});

alta.addEventListener("submit", function (evento) {
  evento.preventDefault();
  const texto = nueva.value.trim();

  if (texto === "") {
    aviso.textContent = "Escribe una tarea.";
    nueva.focus();
    return;
  }

  tareas.append(crearTarea(texto));
  nueva.value = "";
  aviso.textContent = "Tarea añadida.";
  actualizar();
  nueva.focus();
});

// Activamos la ampliación cuando los manejadores ya están preparados.
actualizar();
alta.hidden = false;
```

### Lectura del resultado

1. **Al cargar**, `actualizar()` consulta las casillas existentes. Con las tres desmarcadas se lee «Completadas: 0 de 3. Pendientes: 3.».
2. **Al pulsar el nombre de una tarea**, la etiqueta activa la casilla. Su evento `change` llega a la lista. El manejador consulta el estado de cada casilla y hace coincidir la clase de la fila con ese estado.
3. **Al añadir una tarea**, el formulario se valida y se construye un nuevo `li`. El texto se asigna con `textContent`. La hoja de estilos ya sabe presentar esa estructura.
4. **Al marcar la nueva casilla**, el evento llega al mismo manejador. No hemos registrado un manejador nuevo en cada fila.
5. **Al desmarcar**, el navegador actualiza `checked` y la función quita la clase correspondiente. El contador se vuelve a calcular desde la lista actual.

En la consola, ejecuta estas instrucciones después de marcar la primera tarea.

```javascript
const primera = document.getElementById("tareas").firstElementChild;
console.log(primera.querySelector("input").checked);  // true
console.log(primera.classList.contains("completada")); // true
console.log(document.getElementById("resumen").textContent);
```

La primera lectura comprueba el estado del control. La segunda verifica la clase que añadió el programa. Para comprobar el tachado selecciona el `span` del nombre en el inspector y busca la regla `.completada .nombre`. Son tres evidencias diferentes de una misma acción.

### Comprobaciones del caso resuelto

Empieza con las tres casillas desmarcadas y realiza los pasos 1 a 5 en orden. Los cambios se mantienen solo en la página abierta.

| Paso | Acción | Resultado esperado |
| --- | --- | --- |
| 1 | Marca «Conectar el proyector» pulsando su texto. | 1 completada de 3 y 2 pendientes. Solo se tacha ese nombre. |
| 2 | Envía una tarea formada por espacios. | Se indica el error y se conservan los recuentos. |
| 3 | Escribe «Probar el micrófono» y pulsa Intro. | 1 completada de 4 y 3 pendientes. La nueva casilla está desmarcada. |
| 4 | Llega a la nueva casilla con Tab o Mayús + Tab y pulsa Espacio. | 2 completadas de 4 y 2 pendientes. |
| 5 | Añade `<b>Ensayo</b>`. | Las etiquetas se muestran literalmente. Hay 5 tareas y 3 pendientes. |
| 6 | En una copia sin el enlace al CSS, añade una tarea y márcala. | Funcionan los controles y el resumen. No se aplica el tachado personalizado. |
| 7 | Abre otra copia sin el script. | Puedes leer y marcar las tres tareas iniciales. El formulario sigue oculto y no aparece un contador automático. |

### Prueba de mantenimiento

En tres copias independientes, introduce un cambio cada vez. Compara los archivos modificados con el original.

| Encargo | Cambio mínimo | Qué debe seguir funcionando |
| --- | --- | --- |
| Sustituir «Comprobar el sonido» por «Comprobar los altavoces». | Edita solo el texto de la segunda tarea en HTML. | La etiqueta sigue activando su casilla. |
| Mostrar las tareas terminadas en negrita en lugar de tacharlas. | Sustituye `text-decoration: line-through` por `font-weight: bold` en la regla del nombre. | Las casillas y el contador responden igual. |
| Impedir añadir más de cinco tareas. | En el manejador de `submit` comprueba el tamaño de la lista antes de insertar. | El diseño y las tres tareas iniciales siguen siendo los mismos. |

## Ejercicio propuesto: planificador de talleres de la jornada cultural

### Contexto

Cada estudiante puede elegir varios talleres para la jornada cultural. Dispone de **90 minutos**. El centro quiere que la oferta y la duración de cada actividad puedan consultarse aunque no se cargue JavaScript. Cuando el programa funcione, debe calcular el tiempo elegido e indicar si se supera el límite.

La prueba principal de esta actividad será cambiar un taller, su presentación y el límite de tiempo de forma independiente.

### Datos de partida

Utiliza la carpeta `talleres` del ZIP. Incluye el documento inicial, `estilos.css` y `app.js` para completar, y la ficha `pruebas.txt`. Puedes añadir clases y atributos necesarios para tu solución al HTML. Mantén una única fuente para la duración de cada taller.

**Archivo `talleres/index.html`**

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Planificador de talleres</title>
  <link rel="stylesheet" href="estilos.css">
  <script src="app.js" defer></script>
</head>
<body>
  <main>
    <h1>Jornada cultural</h1>
    <p>Marca los talleres que te interesan. La duración se indica en minutos.</p>
    <fieldset>
      <legend>Talleres disponibles</legend>
      <ul id="talleres">
        <li><label><input type="checkbox"> Radio · <span class="minutos">30</span> min</label></li>
        <li><label><input type="checkbox"> Teatro · <span class="minutos">45</span> min</label></li>
        <li><label><input type="checkbox"> Fotografía · <span class="minutos">60</span> min</label></li>
        <li><label><input type="checkbox"> Cine · <span class="minutos">25</span> min</label></li>
      </ul>
    </fieldset>
    <p id="resumen" role="status">Puedes consultar y marcar los talleres.</p>
    <button id="limpiar" type="button" hidden>Limpiar selección</button>
  </main>
</body>
</html>
```

### Requisitos obligatorios

1. **RA6.h. Contenido.** Mantén en HTML los nombres y los minutos. Cada casilla debe poder activarse al pulsar su etiqueta y con el teclado. Sin JavaScript deben seguir visibles los talleres y sus duraciones. El botón Limpiar permanecerá oculto en ese caso.
2. **RA6.h. Presentación.** En `estilos.css` diseña una clase `seleccionado` para las filas marcadas y otra `exceso` para el resumen cuando se supere el límite. Asegúrate de que el foco se distingue al usar Tab. La información esencial debe seguir siendo comprensible sin CSS.
3. **RA6.c y RA6.e. Lectura y eventos.** Usa `addEventListener` para escuchar `change` en la lista y `click` en el botón. Consulta las casillas y lee los minutos de cada fila desde su `span`. No copies el catálogo a un array de JavaScript ni dependas del orden de las filas.
4. **RA6.d. Resumen.** Define el límite de 90 minutos en una única constante de `app.js`. Al iniciar y después de cada cambio muestra el número de talleres elegidos, los minutos totales, el límite y cuántos minutos quedan o sobran. Si suman exactamente 90, indica que se ha completado el tiempo sin superarlo.
5. **RA6.h. Estados.** Haz coincidir la clase `seleccionado` con cada casilla marcada. Aplica `exceso` solo si el total supera el límite. No impidas la selección cuando se supere. Explica el exceso con texto además de cambiar el aspecto.
6. **RA6.e. Reinicio.** Muestra el botón al preparar el comportamiento. Al pulsarlo, desmarca todas las casillas, retira las clases que ya no correspondan y actualiza el resumen. Debe funcionar también cuando no hay nada marcado.
7. **RA6.h. Separación.** Entrega el HTML, el CSS y el JavaScript en archivos independientes. Evita `onclick`, `onchange`, bloques `style` y estilos en línea. El script debe comunicar estados mediante propiedades y clases, sin asignar colores ni márgenes.
8. **RA6.h. Verificación.** Comprueba las tres capas con las pruebas siguientes. Documenta qué sigue funcionando cuando retiras una referencia y qué archivo has tocado para cada cambio de mantenimiento.

### Pistas de diseño

- ¿Qué dato permite decidir si sumas los minutos de una fila? ¿Seguirá existiendo si quitas el CSS?
- `textContent` devuelve una cadena. Recuerda qué pasa si utilizas el operador `+` antes de convertir los minutos a número.
- Piensa en una función que recorra la lista y deje el resumen correcto siempre que se invoque, incluso dos veces seguidas.
- Cuando haces `casilla.checked = false` desde JavaScript, no se dispara automáticamente el evento `change`. Tenlo en cuenta al limpiar la selección.
- Para evitar un límite desactualizado, genera el texto del resumen a partir de la misma constante que utilizas en el cálculo.

### Casos que debes probar

Empieza sin marcar ningún taller. Realiza las pruebas 1 a 7 en orden. En las siguientes trabaja con copias independientes de la versión terminada.

| Paso | Acción | Resultado esperado |
| --- | --- | --- |
| 1 | Abre la página con todos los archivos. | 0 talleres, 0 minutos utilizados y 90 disponibles. |
| 2 | Marca Radio pulsando su etiqueta. | 1 taller, 30 minutos y 60 disponibles. |
| 3 | Marca Fotografía con el teclado. | 2 talleres y 90 minutos. No hay exceso. |
| 4 | Marca Cine. | 3 talleres y 115 minutos. Se indica un exceso de 25 minutos. |
| 5 | Desmarca Radio. | 2 talleres y 85 minutos. Quedan 5 y desaparece el aviso de exceso. |
| 6 | Marca Teatro. | 3 talleres y 130 minutos. El exceso es de 40. |
| 7 | Pulsa Limpiar dos veces. | Se recupera el estado inicial sin errores. |
| 8 | Retira únicamente el enlace al CSS y marca Fotografía y Teatro. | El texto indica 105 minutos y un exceso de 15. Los controles siguen funcionando. |
| 9 | Retira únicamente la referencia a `app.js`. | La oferta se puede leer y marcar. No hay cálculo automático y Limpiar no aparece. |
| 10 | Cambia solo en el HTML la duración de Cine a 35 y marca únicamente Cine. | Se leen 35 minutos y quedan 55 sin editar el script. |
| 11 | Cambia solo en CSS el aspecto de `.seleccionado`. | La presentación cambia y los valores del caso 3 se mantienen. |
| 12 | Cambia solo en JavaScript el límite a 100 y marca Radio y Fotografía. | El texto informa del nuevo límite y de los 10 minutos restantes. |

Repite las pruebas 3, 4 y 7 en otro navegador disponible. En cada caso recupera antes la selección necesaria. Conserva los archivos originales para la entrega.

### Entrega

Entrega un ZIP con `index.html`, `estilos.css`, `app.js` y `pruebas.txt`. Incluye en la ficha los resultados esperados y observados, los navegadores utilizados y una explicación de qué responsabilidad tiene cada archivo. Indica qué modificaste en las pruebas 10, 11 y 12 y por qué las otras dos capas pudieron permanecer intactas.

!!! success "Lista de comprobación de la práctica"
    - La información inicial se entiende al abrir el HTML sin los otros dos archivos.
    - Las casillas se pueden activar con el teclado y mediante sus etiquetas.
    - El CSS define el aspecto de los estados.
    - El JavaScript consulta datos, gestiona eventos y actualiza el DOM.
    - Los mensajes se entienden sin depender del color.
    - Las pruebas de mantenimiento y los dos navegadores quedan documentados.
