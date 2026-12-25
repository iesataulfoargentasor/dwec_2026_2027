---
title: 6.6 Diferencias entre navegadores
tags:
  - JavaScript
  - DWEC
  - RA6
---

# 6.6. Diferencias en las implementaciones del modelo

Una alumna abre el formulario de reservas y elige una semana en un selector. Su compañero abre el mismo archivo y ve una caja de texto. Ambos han descargado la misma práctica. **¿Cómo pueden comprobar si solo cambia el aspecto o si JavaScript también obtiene resultados distintos?**

El [criterio RA6.f](ra6.md) pide identificar las diferencias que presenta el modelo en distintos navegadores. Vamos a observar la misma página en dos navegadores, repetir las mismas acciones y comparar los valores que devuelve el DOM. En el [6.7](compatibilidad.md) aprenderás a adaptar el programa cuando falte una característica.

!!! tip "Material para practicar sin conexión"
    [Descarga los ejemplos y la plantilla del ejercicio](../assets/ut6/6-6-diferencias-navegadores.zip). Descomprime el ZIP y abre el mismo `index.html` en dos navegadores. Abre `apuntes.md` y `pruebas.txt` en tu editor. Para los ejemplos basta con los archivos locales.

## La “guerra de navegadores” (contexto del PDF)

A finales de los años noventa y comienzos de los dos mil, Netscape e Internet Explorer incorporaron funciones propias para acceder a las páginas y gestionar eventos. Un programa que funcionaba en un navegador podía fallar en otro. Las bibliotecas de compatibilidad permitían escribir una sola llamada y resolver internamente esas diferencias.

### Reconocer código antiguo

| Si lo encuentras en apuntes antiguos | Qué intentaba resolver | Qué utilizamos en clase |
| --- | --- | --- |
| `attachEvent("onclick", avisar)` | Registrar un evento en versiones antiguas de Internet Explorer. | `addEventListener("click", avisar)`. Observa que el nombre del evento no lleva `on`. |
| `window.event` y `srcElement` | Acceder al evento y a su origen. | Recibir `evento` como parámetro y consultar `evento.target`. |
| Comparaciones con números como `nodo.nodeType === 1` | Identificar un elemento cuando no se disponía de constantes con nombre. | `nodo.nodeType === Node.ELEMENT_NODE`. La comparación numérica sigue siendo válida. |
| Tablas que definían manualmente constantes de `Node` | Suplir ausencias en implementaciones antiguas. | Consultar las constantes de la [interfaz Node](objetos-propiedades.md). |

El PDF menciona la falta de constantes de `Node` en versiones antiguas de Internet Explorer. El ejemplo que creaba un objeto `Node` con doce números solo imitaba esas constantes. No aportaba los métodos y propiedades de la interfaz. Además, emplear `globalThis` en una supuesta solución para navegadores tan antiguos introduciría otra dependencia que esos navegadores no conocían.

En estas prácticas no necesitas instalar navegadores antiguos ni sustituir objetos globales. Lo importante es explicar **qué problema resolvía** el código histórico y reconocer la forma actual de realizar la misma tarea.

## Qué ocurre ahora

Un **estándar** describe cómo debería comportarse una operación. La **implementación** es el código con el que un navegador realiza esa operación. El **motor** se encarga, entre otras tareas, de interpretar el documento y presentarlo en pantalla.

En equipos de escritorio, Chrome y Edge comparten la base Chromium y el motor Blink. Firefox utiliza Gecko y Safari utiliza WebKit. Para contrastar implementaciones conviene elegir, si están disponibles, Firefox y uno de los dos primeros. Si en el aula solo hay Chrome y Edge, puedes compararlos y dejar constancia de que comparten motor.

### Cuatro situaciones que conviene separar

| Observación | Qué podría explicarla | Cómo comprobarlo |
| --- | --- | --- |
| Un selector de fecha tiene un diseño distinto. | La interfaz del navegador, el idioma o el sistema operativo. | Compara `type` y `value` después de elegir la misma fecha. |
| El HTML declara `week` y un navegador devuelve `text` en la propiedad `type`. | Diferencia en el reconocimiento de un tipo de control. | Lee atributo y propiedad en ambos navegadores y prueba una semana imposible. |
| Un programa cuenta más hijos que otro. | Diferencias en la sangría del archivo o en la propiedad consultada. | Abre exactamente el mismo fichero y contrasta `childNodes` con `children`. |
| Un botón funciona en la consola, pero falla al abrir la página. | El script quizá se ejecutó antes de que existiera el botón. | Comprueba el momento de carga como en el [6.5](eventos-dom.md). |

No atribuyas el fallo al navegador solo porque apareció en un ordenador distinto. Comprueba también la versión del archivo, la consola, el idioma, los permisos y las extensiones. En prácticas de almacenamiento y red, abrir un archivo mediante `file://` o servirlo por HTTP puede cambiar el resultado.

### Cómo preparar una comparación reproducible

1. **Identifica el entorno.** Anota el navegador, su versión y el sistema operativo. En un navegador de escritorio busca «Ayuda» o «Acerca de» en el menú.
2. **Controla las condiciones.** Abre el mismo archivo en ambos navegadores y utiliza la misma entrada. Si comparas el aspecto, iguala también el zoom y el tamaño de la ventana.
3. **Predice el resultado.** Escribe qué esperas obtener y con qué propiedad o método vas a comprobarlo.
4. **Ejecuta y registra.** Abre las herramientas de desarrollo con ++f12++. Consulta **Elementos** o **Inspector** para ver el árbol y **Consola** para leer los valores y errores.
5. **Repite antes de concluir.** Si hay una diferencia, cambia una sola condición y comprueba si persiste. Si los resultados coinciden, anota la coincidencia y limita la conclusión a las versiones probadas.

```text
Mismo HTML + mismo JavaScript + misma acción
                     │
           ┌─────────┴─────────┐
           ↓                   ↓
     Navegador A          Navegador B
     aspecto y datos      aspecto y datos
           └─────────┬─────────┘
                     ↓
       ¿Cambia el valor que lee el programa?
```

## Laboratorio 1. Propiedades que responden a preguntas distintas

Hay diferencias que puedes reproducir incluso en un solo navegador. Este laboratorio sirve de control antes de comparar dos implementaciones.

**Archivo `propiedades.html`**

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Propiedades del DOM</title>
  <link rel="stylesheet" href="aula.css">
  <script src="propiedades.js" defer></script>
</head>
<body>
  <h1>Panel del aula</h1>
  <p id="aviso">Aula 2<span hidden> · reserva interna</span></p>
  <label><input id="activo" type="checkbox" checked> Actividad abierta</label>
  <ul id="talleres">
    <li>Radio</li>
    <li>Cine</li>
  </ul>
  <button type="button" id="medir">Comprobar</button>
  <pre id="informe" role="status"></pre>
</body>
</html>
```

**Archivo `aula.css`**. Se comparte con el caso resuelto y el ejercicio.

```css
body {
  max-width: 44rem;
  margin: 2rem auto;
  padding: 0 1rem;
  font-family: system-ui, sans-serif;
  color: #172f46;
}

label {
  display: block;
  margin: 1rem 0;
}

input, select, button {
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

pre {
  padding: 1rem;
  background: #edf7f5;
  border-left: 0.35rem solid #14695e;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  line-height: 1.6;
}
```

**Archivo `propiedades.js`**

```javascript
const aviso = document.getElementById("aviso");
const activo = document.getElementById("activo");
const talleres = document.getElementById("talleres");
const medir = document.getElementById("medir");
const informe = document.getElementById("informe");

function comparar() {
  const lineas = [
    "textContent: " + aviso.textContent,
    "innerText: " + aviso.innerText,
    "Atributo checked presente: " + activo.hasAttribute("checked"),
    "Estado actual: " + activo.checked,
    "Nodos hijos: " + talleres.childNodes.length,
    "Elementos hijos: " + talleres.children.length
  ];
  informe.textContent = lineas.join("\n");
}

medir.addEventListener("click", comparar);
comparar();
```

### Leer los resultados

Empieza con la casilla marcada. Después desmárcala y pulsa «Comprobar». El informe solo se actualiza al abrir la página o pulsar el botón.

| Lectura | Con la casilla marcada | Tras desmarcar y comprobar |
| --- | --- | --- |
| `aviso.textContent` | Aula 2 · reserva interna | Aula 2 · reserva interna |
| `aviso.innerText` | Aula 2 | Aula 2 |
| `activo.hasAttribute("checked")` | `true` | `true` |
| `activo.checked` | `true` | `false` |
| `talleres.childNodes.length` | 5 | 5 |
| `talleres.children.length` | 2 | 2 |

**Texto del árbol y texto mostrado.** El párrafo está visible y el `span` lleva `hidden`. `textContent` incluye el texto de ese hijo. En este párrafo, `innerText` tiene en cuenta la presentación y omite la parte oculta. Aunque se asocie históricamente a Internet Explorer, [innerText forma parte del estándar HTML](https://html.spec.whatwg.org/multipage/dom.html#the-innertext-idl-attribute). Prueba a retirar `hidden` en el inspector y vuelve a pulsar «Comprobar».

**Atributo y estado actual.** El atributo booleano `checked` indica la selección predeterminada. Al pulsar la casilla cambia la propiedad `checked`. El atributo sigue presente. Para comprobar la elección actual de un usuario, utiliza la propiedad como en la [UT5](../ut5/formularios.md).

**Nodos y elementos.** La lista contiene dos elementos `li` y tres fragmentos de texto de sangría. Si tu editor ha reformateado la lista, revisa el árbol. Recupera el archivo del ZIP antes de comparar los navegadores.

Estas tres parejas permiten obtener resultados distintos dentro de una misma página. Si cada navegador devuelve los mismos valores para cada propiedad, la prueba muestra un comportamiento común.

## Laboratorio 2. El modo del documento

El navegador conserva un modo de compatibilidad para páginas antiguas llamado *quirks mode*. Puede cambiar la manera en que se comparan las mayúsculas y minúsculas de los nombres de clase. No reproduce todas las características de una versión antigua de Internet Explorer.

En el ZIP encontrarás `estandar.html` y `sin-doctype.html`. El segundo es una copia del primero sin la línea `<!DOCTYPE html>`. Se omite solo para este experimento. Mantén la declaración en tus páginas de clase.

**Archivo `estandar.html`**

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Modo del documento</title>
  <link rel="stylesheet" href="caja.css">
  <script src="modo.js" defer></script>
</head>
<body>
  <h1>¿Coincide el selector?</h1>
  <div class="Aula">Taller de radio</div>
  <pre id="datos"></pre>
</body>
</html>
```

**Archivo `caja.css`**

```css
.aula {
  padding: 10px;
  border: 2px solid #155377;
  background: #edf7f5;
}
```

**Archivo `modo.js`**

```javascript
const datos = document.getElementById("datos");
const exacta = document.querySelector(".Aula");
const minusculas = document.querySelector(".aula");

datos.textContent = "Modo: " + document.compatMode +
  "\n¿Se encuentra .Aula? " + (exacta !== null) +
  "\n¿Se encuentra .aula? " + (minusculas !== null);
```

El HTML contiene `class="Aula"` con A mayúscula. El CSS busca `.aula` con a minúscula. La primera consulta de JavaScript utiliza exactamente el nombre de la clase. La segunda cambia solo la inicial. Observa si aparece el borde y contrasta lo que ves con el informe.

| Archivo | `document.compatMode` | `.Aula` | `.aula` | Aspecto de la caja |
| --- | --- | --- | --- | --- |
| `estandar.html` | `CSS1Compat` | `true` | `false` | Sin el borde de la regla `.aula`. |
| `sin-doctype.html` | `BackCompat` | `true` | `true` | Con borde y fondo de color. |

Abre los dos archivos primero en un navegador y después en otro. En el modo estándar la diferencia entre A y a importa en este selector de clase. En el modo *quirks* ambas consultas encuentran el elemento. Si reproduces las dos filas en ambos navegadores, **lo que cambió fue el documento**. Para comprobar una diferencia entre navegadores compara la misma fila de la tabla.

**Prueba de control.** En una copia del archivo estándar cambia el atributo a `class="aula"`. Predice qué selector encontrará el elemento y comprueba si se aplica el borde. En tus proyectos conserva el `doctype` y escribe el nombre de la clase igual en HTML, CSS y JavaScript.

La propiedad [document.compatMode](https://dom.spec.whatwg.org/#dom-document-compatmode) distingue el modo *quirks* del resto. El valor `CSS1Compat` también puede aparecer en el modo de compatibilidad limitada de algunos documentos antiguos.

## Cómo investigar una diferencia

- **Consulta una referencia concreta.** En MDN busca la propiedad o el tipo de control utilizado y revisa la tabla «Browser compatibility». Comprueba si la nota se refiere a escritorio o a móvil.
- **Registra los datos antes de cambiar el código.** Un mensaje de validación puede estar en otro idioma aunque las propiedades de validez coincidan.
- **Evita decidir por el nombre del navegador.** La cadena `navigator.userAgent` no demuestra que una característica esté disponible. La detección de características y las alternativas se desarrollan en el [6.7](compatibilidad.md).

## Errores frecuentes

| Conclusión precipitada | Comprobación que falta |
| --- | --- |
| «En mi navegador falla JavaScript». | Busca el primer error de la consola y comprueba que se ha cargado el archivo correcto. |
| «El selector de fecha se ve distinto, luego el valor es distinto». | Lee `value` con la misma fecha en los dos navegadores. |
| «El atributo aparece en el inspector, así que el control está implementado». | Compara el atributo con la propiedad del DOM y prueba un valor inválido. |
| «El navegador ha añadido nodos». | Compara el HTML exacto, la sangría y el método de recuento. |
| «He probado dos navegadores y funciona en todos». | Indica únicamente los navegadores, las versiones y los casos que has comprobado. |

## Caso práctico resuelto: reserva semanal del aula de informática

El centro quiere reservar un aula por semanas. El formulario utiliza `<input type="week">`. En algunos equipos aparece un selector de semanas y en otros se puede escribir cualquier texto. La coordinación pide comprobar qué dato recibiría el programa antes de decidir cómo adaptar la aplicación.

El objetivo es **comparar el mismo control en varias implementaciones**. La página no envía ni guarda reservas. Para que las pruebas sean repetibles, elegiremos los datos en un desplegable y JavaScript los asignará al campo. Así todos los navegadores reciben exactamente la misma cadena, incluso si su interfaz impide escribirla a mano.

### Datos de la prueba

Una semana como `2026-W12` se identifica mediante el año, un guion, la letra W y el número de semana con dos cifras. La semana 54 no existe. Consulta la [referencia del control week](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/week) para ver cómo se representa el valor.

| Entrada solicitada | Qué queremos comprobar |
| --- | --- |
| `2026-W12` | Si el control conserva una semana válida. |
| `2026-W54` | Si descarta un número de semana imposible. |
| `viernes` | Si conserva una palabra que no representa una semana. |
| Cadena vacía | Cómo responde `required` cuando falta el dato. |

### Archivos de partida

Utiliza `reserva.html`, `reserva.js` y el archivo `aula.css` del primer laboratorio.

**Archivo `reserva.html`**

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Reserva semanal</title>
  <link rel="stylesheet" href="aula.css">
  <script src="reserva.js" defer></script>
</head>
<body>
  <h1>Reserva semanal del aula</h1>
  <label for="caso">Dato de prueba</label>
  <select id="caso">
    <option value="2026-W12">Semana 12 de 2026</option>
    <option value="2026-W54">Semana 54 de 2026</option>
    <option value="viernes">Texto libre</option>
    <option value="">Sin dato</option>
  </select>
  <button type="button" id="probar">Probar dato</button>

  <label for="semana">Semana de reserva</label>
  <input id="semana" type="week" required>
  <pre id="informe" role="status"></pre>
</body>
</html>
```

**Archivo `reserva.js`**

```javascript
const caso = document.getElementById("caso");
const probar = document.getElementById("probar");
const semana = document.getElementById("semana");
const informe = document.getElementById("informe");

function ejecutarPrueba() {
  // Conservamos lo solicitado antes de entregárselo al control.
  const solicitado = caso.value;
  semana.value = solicitado;

  // Leemos lo que el navegador ha dejado realmente en el campo.
  const conservado = semana.value;
  const lineas = [
    "Atributo type: " + semana.getAttribute("type"),
    "Propiedad type: " + semana.type,
    'Solicitado: "' + solicitado + '"',
    'Conservado: "' + conservado + '"',
    "Falta el dato: " + semana.validity.valueMissing,
    "Cumple las restricciones: " + semana.checkValidity()
  ];

  informe.textContent = lineas.join("\n");
}

probar.addEventListener("click", ejecutarPrueba);
ejecutarPrueba();
```

### Lectura del resultado

1. **Lo pedido en el HTML.** `semana.getAttribute("type")` devuelve `"week"` porque eso figura en la etiqueta.
2. **El tipo utilizado.** `semana.type` permite comprobar si el navegador reconoce el tipo solicitado. Cuando recurre a un campo de texto, esta propiedad devuelve `"text"`.
3. **El dato de entrada.** Guardamos `caso.value` antes de asignarlo. Así podemos compararlo con lo que queda después en `semana.value`.
4. **La validación.** `validity.valueMissing` indica si falta el dato obligatorio. `checkValidity()` comprueba las restricciones que realmente aplica el control. Ya utilizaste estas consultas en el [5.5](../ut5/validacion.md).
5. **La presentación.** `textContent` muestra los resultados. Las comillas permiten reconocer una cadena vacía sin confundirla con un fallo del informe.

Elige «Semana 54 de 2026» y pulsa «Probar dato». Sigue las dos posibilidades.

```text
                     Entrada "2026-W54"
                              │
              ┌───────────────┴───────────────┐
              ↓                               ↓
     Tipo efectivo "week"             Tipo efectivo "text"
     Semana inexistente               Texto no vacío
     value queda en ""                value conserva "2026-W54"
     required no se cumple            required se cumple
     checkValidity() → false          checkValidity() → true
```

La eliminación del valor inválido se produce **al asignar la cadena** al control de semana. Cuando se llama a `checkValidity()` el campo ya está vacío. El fallo de esta prueba se debe entonces a `required`. Si aparece una advertencia en la consola sobre el formato de la semana, anótala y comprueba que el informe sigue actualizándose.

### Comparación de las pruebas

La tabla recoge dos comportamientos posibles. En cada pareja se indica el valor conservado y el resultado de `checkValidity()`.

| Dato asignado | Si `type` devuelve `week` | Si `type` devuelve `text` |
| --- | --- | --- |
| `"2026-W12"` | `"2026-W12"` y `true` | `"2026-W12"` y `true` |
| `"2026-W54"` | `""` y `false` | `"2026-W54"` y `true` |
| `"viernes"` | `""` y `false` | `"viernes"` y `true` |
| `""` | `""` y `false` | `""` y `false` |

En la comprobación de escritorio de estos ejemplos se observaron los siguientes resultados. Las versiones son parte de la prueba. Si en tu equipo sale otra cosa, conserva tus datos y explica cómo los has obtenido.

| Navegador de prueba | Motor | `getAttribute("type")` | `type` | `value` al asignar `"2026-W54"` |
| --- | --- | --- | --- | --- |
| Edge 159.0.4402.78 | Blink | `week` | `week` | `""` |
| Chrome 159.0.8154.113 | Blink | `week` | `week` | `""` |
| Firefox 153.0 de Playwright | Gecko | `week` | `text` | `"2026-W54"` |

**Conclusión para el centro.** Una reserva imposible supera la comprobación de campo obligatorio cuando el control se interpreta como texto. Probar solo la semana válida habría ocultado la diferencia. Antes de aceptar reservas hay que comprobar que el dato representa una semana válida. La estrategia de compatibilidad se trabajará en el siguiente apartado.

**Prueba de control.** En una copia de `reserva.html` retira únicamente `required`. Repite la prueba con la semana 54. Si el tipo efectivo es `week`, el control deja el valor vacío y ahora `checkValidity()` devuelve `true` porque se admite un campo vacío. Vuelve al archivo original para las demás comparaciones.

## Ejercicio propuesto: calendario de prácticas en empresa

### Contexto

El departamento quiere registrar el mes de inicio de las prácticas y la fecha de la primera tutoría. Una alumna indica que puede introducir un mes imposible. Otra dice que el navegador lo impide. Te encargan preparar una página de diagnóstico y un informe que permita reproducir el resultado.

Debes comparar `month` y `date` en dos navegadores. Una coincidencia bien comprobada también es un resultado válido. No tienes que programar controles alternativos ni corregir los datos de entrada.

### Datos de partida

Utiliza `practicas.html`, `aula.css` y `practicas.js` del ZIP. La plantilla contiene los controles y los botones. El JavaScript queda para tu solución. Si escribes los archivos a mano, reutiliza el CSS del primer laboratorio.

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Calendario de prácticas</title>
  <link rel="stylesheet" href="aula.css">
  <script src="practicas.js" defer></script>
</head>
<body>
  <h1>Calendario de prácticas</h1>
  <label for="prueba">Caso de prueba</label>
  <select id="prueba">
    <option value="normal">Datos válidos</option>
    <option value="mes">Mes imposible</option>
    <option value="dia">Día imposible</option>
    <option value="bisiesto">Año bisiesto</option>
    <option value="texto">Texto libre</option>
    <option value="vacio">Ambos vacíos</option>
  </select>
  <button type="button" id="ejecutar">Ejecutar prueba</button>
  <button type="button" id="limpiar">Limpiar</button>

  <label for="inicio">Mes de inicio</label>
  <input type="month" id="inicio" required>
  <label for="tutoria">Primera tutoría</label>
  <input type="date" id="tutoria" required>
  <pre id="salida" role="status"></pre>
</body>
</html>
```

Usa las cadenas exactas de esta tabla. El mes se expresa en formato año-mes y la fecha en formato año-mes-día. Los datos sirven para probar cada campo por separado. No tienes que comprobar relaciones entre las dos fechas.

| Valor de la opción | Cadena para `inicio` | Cadena para `tutoria` |
| --- | --- | --- |
| `normal` | `"2027-03"` | `"2027-03-15"` |
| `mes` | `"2027-13"` | `"2027-03-15"` |
| `dia` | `"2027-02"` | `"2027-02-29"` |
| `bisiesto` | `"2028-02"` | `"2028-02-29"` |
| `texto` | `"marzo"` | `"lunes"` |
| `vacio` | `""` | `""` |

### Requisitos obligatorios

1. **RA6.f. Entorno.** Elige dos navegadores de escritorio, a ser posible con motores diferentes. Anota sus versiones, el sistema operativo y la forma de apertura. Usa los mismos archivos en ambos.
2. **RA6.e. Eventos.** Registra un manejador de `click` en cada botón. Al pulsar «Ejecutar prueba», lee la opción actual y asigna los dos valores de la tabla mediante JavaScript. No dependas de que se puedan escribir a mano en el calendario.
3. **RA6.c. Consultas.** Para cada control muestra su identificador, el atributo `type`, la propiedad `type`, la cadena solicitada, la cadena que queda en `value`, `validity.valueMissing` y `checkValidity()`.
4. **RA6.d. Presentación.** Escribe en `salida` un informe con dos bloques claramente separados. Muestra las cadenas entre comillas. Sustituye el informe anterior y conserva los campos visibles. «Limpiar» debe vaciar ambos campos y el informe, y dejar seleccionada la primera opción.
5. **RA6.f. Comparación.** Ejecuta los seis casos en ambos navegadores. Anota por separado la apariencia del control y los resultados que devuelve JavaScript. No deduzcas el tipo de campo a partir de un dibujo de calendario.
6. **RA6.f. Conclusión.** Explica con datos si los dos entornos tratan igual el mes imposible y el día imposible. Si coinciden, describe qué has podido verificar y qué queda sin comprobar. Indica si el campo obligatorio basta para garantizar que se ha recibido un mes válido en los entornos estudiados.

### Pistas de diseño

- Guarda los datos originales antes de asignarlos. Una vez que el control descarta una cadena, no puedes reconstruirla leyendo únicamente `value`.
- Puedes preparar una función que reciba un control y el valor solicitado. ¿Qué operaciones repetirías para ambos campos?
- Comprueba qué significa que `checkValidity()` devuelva `true` cuando la propiedad `type` indica `text`.
- En la referencia de [month](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/month) y de [date](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/input/date) puedes contrastar el formato de los valores con el aspecto que ofrece el navegador.
- No uses `navigator.userAgent` para elegir qué resultado mostrar. El informe debe proceder de los controles observados.

### Casos que debes probar

| Paso | Acción | Qué debes verificar |
| --- | --- | --- |
| 1 | Ejecuta Datos válidos. | Compara lo que muestra el control con la cadena que lee JavaScript. |
| 2 | Ejecuta Mes imposible. | Observa si se conserva el mes 13. La fecha de tutoría es idéntica a la anterior y sirve de control. |
| 3 | Ejecuta Día imposible. | Registra qué ocurre con el 29 de febrero de 2027. |
| 4 | Ejecuta Año bisiesto. | Contrasta el 29 de febrero de 2028 con el caso anterior. |
| 5 | Ejecuta Texto libre. | Comprueba si ambos campos reaccionan igual ante palabras. |
| 6 | Ejecuta Ambos vacíos. | Observa la relación entre `required`, `valueMissing` y el resultado de la validación. |
| 7 | Vuelve a Datos válidos después de una prueba fallida. | El informe se renueva sin arrastrar datos anteriores. |
| 8 | Pulsa Limpiar y después Ejecutar prueba. | Primero se vacían los campos y el informe. Después se reproduce el caso inicial. |

### Entrega

Entrega un ZIP con `practicas.html`, `aula.css`, `practicas.js` y `pruebas.txt`. La ficha debe incluir los dos entornos, los resultados de ambos campos para las seis entradas, las dos comprobaciones finales y una conclusión razonada. Adjunta una captura de la misma prueba en cada navegador donde se vean los controles y el informe. Elige un caso que ayude a defender tu conclusión.

El paso siguiente será [programar para distintas implementaciones](compatibilidad.md) a partir de lo que has observado.
