---
title: 5.3 Utilización de formularios
tags:
  - JavaScript
  - DWEC
  - RA5
---

# 5.3. Utilización de formularios desde código

Imagina que en la pantalla has escrito un nombre, has elegido «2.º DAW» y has marcado dos módulos. ¿Qué datos recibirá el programa? ¿Cómo se distinguen dos casillas con el mismo nombre? ¿Qué pasa si dejas los comentarios en blanco?

Un **formulario** reúne controles para recoger datos. Podemos leerlos con JavaScript, modificarlos y preparar un resumen antes de decidir si queremos enviarlos. En esta práctica todo se calcula en el navegador.

El objetivo principal es el criterio **e)** del [RA5](ra5.md), conocer las posibilidades de JavaScript para gestionar formularios. También aplicarás los eventos de [5.1](modelo-eventos.md) y [5.2](tipos-eventos.md) y documentarás tus pruebas (**d** y **h**). La validación detallada se estudia en [5.5](validacion.md).

!!! tip "Cómo utilizar los ejemplos"
    Los apartados 5.3.1 y 5.3.2 muestran fragmentos independientes. En 5.3.3 crearás un archivo completo, `alta.html`, y en 5.3.4 probarás varias versiones de su script. El caso resuelto y el ejercicio utilizan archivos distintos.

## 5.3.1. La etiqueta `<form>`

En los ejemplos colocamos dentro de `<form>` los controles que pertenecen al mismo formulario. Al enviarlo, el navegador prepara pares de **nombre y valor**. El atributo `action` indica el destino y `method` indica cómo se envían.

```html
<form id="alta" action="alta.html" method="get">
  <label for="alumno">Nombre</label>
  <input id="alumno" name="nombre" type="text" value="Alex">
  <button type="submit">Enviar</button>
</form>
```

| Dato del ejemplo | Para qué sirve |
| --- | --- |
| `id="alta"` | Identifica el formulario en la página. Podemos obtenerlo con `document.getElementById("alta")`. |
| `id="alumno"` | Identifica el campo. Su `id` debe ser único en el documento. |
| `for="alumno"` | Asocia la etiqueta al control cuyo `id` es `alumno`. |
| `name="nombre"` | Es la clave con la que viaja el dato. Puede ser diferente del `id`. |
| `value="Alex"` | Es el valor inicial del cuadro de texto. Si el usuario lo modifica, se utilizará el valor actual. |

Si pulsas «Enviar» sin editar, se obtiene `alta.html?nombre=Alex`. Observa que viaja `nombre`, aunque el campo se localice con `alumno`. El identificador del formulario tampoco se añade a los datos.

### GET y POST

| Método | Dónde viajan los datos del formulario | Ejemplo de uso |
| --- | --- | --- |
| `get` | En la parte de consulta de la URL, después de `?`. Los pares se separan con `&`. | Una búsqueda que quieras guardar en favoritos. |
| `post` | En el cuerpo de la petición a la URL de destino. | Un alta o la subida de un archivo a un servidor que lo procese. |

Si se omite `action` se usa la dirección del documento actual. Si se omite `method` se utiliza `get`. Con GET, los datos quedan visibles en la dirección. Usa datos ficticios en las pruebas. **POST por sí solo no cifra los datos**. Para protegerlos durante el transporte se usa HTTPS.

GitHub Pages sirve los archivos de los apuntes. Si escribes `action="guardar.php"`, necesitarás además un servidor que ejecute ese programa. En esta unidad puedes comprobar qué datos estás recogiendo sin disponer de ese servidor.

Otros atributos del `<form>`:

| Atributo | Cuándo se usa |
| --- | --- |
| `enctype` | En un envío HTML con `post`, `multipart/form-data` permite enviar el contenido de los archivos seleccionados |
| `novalidate` | El navegador no aplica las comprobaciones HTML5. Se usa cuando las haces tú, en el apartado 5.5 |
| `autocomplete` | `on` u `off`. Pide al navegador que recuerde, o no, lo que la persona escribió |

## 5.3.2. Cada control

El control más usado es `<input>`. `type` decide qué se ve y qué dato guarda. El texto que lo nombra es un `<label>`. Hay dos formas válidas. En un campo de texto, pulsar la etiqueta le da el foco. En una casilla, pulsarla cambia su estado.

Con una asociación explícita mediante `for` e `id`:

```html
<label for="nombre">Nombre</label>
<input id="nombre" name="nombre" type="text">
```

`for` y `id` tienen que ser la misma cadena. Envolviendo el control, cuando el texto va al lado:

```html
<label><input name="modulos" type="checkbox" value="dwec"> DWEC</label>
```

### Atributos que cambian el dato

| Atributo | Qué hace |
| --- | --- |
| `name` | Nombre con el que el dato viaja. Un control sin `name` se ve en la página y **no se envía** |
| `value` | En un cuadro de texto indica el valor inicial. En casillas y radios indica el dato que se envía al marcarlos |
| `checked` | La casilla o el radio empiezan marcados |
| `maxlength` / `minlength` | Longitudes máxima y mínima para los controles de texto que las admiten. `minlength` por sí solo permite dejar el campo vacío |
| `size` | Anchura aproximada del cuadro, en caracteres. No limita lo que se puede escribir |
| `placeholder` | Texto gris de ayuda. Desaparece al escribir. No sustituye al `<label>` |
| `required` | Exige un valor en los controles compatibles. En una casilla exige que esté marcada |
| `disabled` | No se puede usar y **no se envía** |
| `readonly` | Impide editar el texto en campos compatibles. El campo con `name` sigue participando en el envío |
| `src` / `alt` | Solo en `type="image"`: la imagen del botón y su texto alternativo |

`disabled` y `readonly` se parecen en la pantalla y no se parecen en el envío. Un campo desactivado no aparece entre los datos. Uno de solo lectura con `name` sí se incluye. Ambos pueden seguir leyéndose desde JavaScript. `readonly` no sirve para bloquear una casilla, un radio o un `select`.

### Tipos del temario

| `type` | Qué ve la persona | Qué se envía |
| --- | --- | --- |
| `text` | Un cuadro de texto | El texto |
| `password` | Caracteres enmascarados | El valor escrito. La máscara solo cambia su presentación |
| `checkbox` | Una casilla | Solo aporta su valor si está marcada. Otras casillas con el mismo `name` pueden aportar el suyo |
| `radio` | Una opción de un grupo | El `value` de la opción marcada. En el mismo formulario se agrupan por un `name` común |
| `submit` | Un botón que envía | El par del propio botón solo si activa el envío y tiene `name` |
| `reset` | Un botón que restaura | No envía datos: devuelve cada control a su valor inicial |
| `file` | Un selector de fichero | El archivo, si el `method` es `post` y el `enctype` es `multipart/form-data` |
| `hidden` | Nada | El `value`. Se puede inspeccionar y cambiar, así que no guardes secretos aquí |
| `image` | Una imagen que envía | Además, las coordenadas del clic |
| `button` | Un botón que no envía | Ningún dato propio. Puede ejecutar un manejador de `click` |

En los formularios de esta unidad, un `<button>` sin `type` actúa como botón de envío. Conviene indicar siempre el tipo. Para un botón que solo hace un `click` (apartado 5.1) hay que escribir `type="button"`.

Cada casilla es independiente. En este ejemplo puedes marcar los dos módulos. En cambio, al elegir «Tarde» se desmarca «Mañana» porque los dos radios del formulario comparten `name="turno"`.

```html
<p>Módulos</p>
<label><input name="modulos" type="checkbox" value="dwec"> DWEC</label>
<label><input name="modulos" type="checkbox" value="daw"> DAW</label>

<p>Turno</p>
<label><input type="radio" name="turno" value="manana" checked> Mañana</label>
<label><input type="radio" name="turno" value="tarde"> Tarde</label>
```

`<fieldset>` agrupa controles y `<legend>` pone el título del grupo. El aspecto y el `disabled` de todo el grupo se ven en el [apartado 5.4](apariencia-comportamiento.md). Para leer el dato no hace falta: lo que importa es el `name`.

### Tipos HTML5

El tipo puede influir en el teclado que aparece en el móvil y en las comprobaciones del navegador. Los patrones para formatos concretos se estudian en el [apartado 5.6](expresiones-regulares.md).

| `type` | Qué aporta | Cómo queda `value` en JavaScript |
| --- | --- | --- |
| `email` | Puede facilitar el teclado de correo y comprueba la sintaxis básica, sin verificar que la cuenta exista | El texto del campo |
| `tel` | Teclado de teléfono. No comprueba el número | El texto |
| `number` | Flechas y, si los pones, `min`, `max` y `step` | El número, leído como texto: `"2"` |
| `date`, `time`, `datetime-local` | Un calendario o un reloj | Cadenas como `"2026-10-01"`, `"09:30"` y `"2026-10-01T09:30"`, respectivamente |
| `url` | Comprueba que parezca una URL | El texto |
| `search` | Un cuadro de búsqueda | El texto |
| `range` | Un deslizador | El número, otra vez como texto |
| `color` | Un selector de color | Un color en hexadecimal: `"#ff0000"` |

```html
<label for="edad">Edad</label>
<input id="edad" name="edad" type="number" min="16" max="80" step="1">

<label for="fecha">Fecha de la prueba</label>
<input id="fecha" name="fecha" type="date">
```

`min` y `max` delimitan el intervalo permitido. `step="1"` indica saltos de una unidad. El navegador puede permitir escribir un valor fuera del intervalo y advertirlo al intentar enviar.

### Un número escrito en un campo sigue siendo texto

Si escribes `18`, la propiedad `edad.value` devuelve `"18"`. Añade este script justo después del fragmento anterior. Introduce una edad y sal del campo con Tab. Después borra la edad y vuelve a salir.

```html
<script>
  const edad = document.getElementById("edad");

  edad.addEventListener("change", function () {
    if (edad.value === "") {
      console.log("Edad sin indicar");
      return;
    }
    console.log("Como texto:", edad.value + 1);
    console.log("Como número:", Number(edad.value) + 1);
  });
</script>
```

Con `18`, la primera expresión concatena y produce `"181"`. La segunda suma y obtiene `19`. Comprobamos antes la cadena vacía porque `Number("")` produce `0`. Una fecha también se lee como texto. Para mostrar `"2026-10-01"` basta con leer `value`.

### Lista, texto largo y botones

Un `<select>` ofrece opciones fijas. Si la `<option>` elegida tiene `value`, viaja ese valor. Cuando se omite, se usa el texto de la opción. `selected` marca la opción inicial.

```html
<label for="curso">Curso</label>
<select id="curso" name="curso">
  <option value="">Elige</option>
  <option value="daw1">1º DAW</option>
  <option value="daw2">2º DAW</option>
</select>
```

Si la persona deja «Elige», `value` es `""`. Si elige 2º DAW, `value` es `"daw2"`.

`<textarea>` es un texto de varias líneas. No usa `value` en el HTML: el texto inicial va entre la etiqueta de apertura y la de cierre. En JavaScript se lee igual que un campo, con `.value`.

```html
<label for="comentarios">Comentarios</label>
<textarea id="comentarios" name="comentarios"></textarea>
```

En `<input type="submit" value="Enviar">`, `value` da el texto visible. En `<button>` el texto visible va entre las etiquetas y puede ser diferente del valor enviado.

```html
<button type="submit" name="operacion" value="alta">Guardar ficha</button>
<button type="reset">Restablecer</button>
<button type="button">Ver ayuda</button>
```

El primer botón puede aportar `operacion=alta` al envío. El segundo restaura los valores iniciales, incluidos los que estaban marcados o seleccionados al abrir la página. El tercero permite programar una acción independiente.

## 5.3.3. Un formulario para abrir

Guarda el siguiente documento como `alta.html`. Ábrelo en el navegador. Primero trabajaremos sin JavaScript para observar el comportamiento normal de GET. Después interceptaremos el envío para examinar los mismos datos en la consola.

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <title>Alta</title>
  </head>
  <body>
    <form id="alta" method="get">
      <p>
        <label for="alumno">Nombre</label>
        <input id="alumno" name="nombre" type="text" maxlength="30" required>
      </p>

      <p>
        <label for="curso">Curso</label>
        <select id="curso" name="curso">
          <option value="">Elige</option>
          <option value="daw1">1º DAW</option>
          <option value="daw2">2º DAW</option>
        </select>
      </p>

      <p>Módulos</p>
      <label><input id="dwec" name="modulos" type="checkbox" value="dwec"> DWEC</label>
      <label><input id="daw" name="modulos" type="checkbox" value="daw"> DAW</label>

      <p>Turno</p>
      <label><input type="radio" name="turno" value="manana" checked> Mañana</label>
      <label><input type="radio" name="turno" value="tarde"> Tarde</label>

      <p>
        <label for="comentarios">Comentarios</label>
        <textarea id="comentarios" name="comentarios"></textarea>
      </p>

      <p>
        <label for="aula">Aula</label>
        <input id="aula" name="aula" value="B12" readonly>
        <label for="grupo">Grupo</label>
        <input id="grupo" name="grupo" value="G2" disabled>
      </p>
      <button type="submit">Enviar</button>
      <button type="reset">Restablecer</button>
    </form>
  </body>
</html>
```

### Primera prueba sin JavaScript

1. Pulsa «Enviar» sin nombre. El navegador muestra su aviso de campo obligatorio.
2. Escribe `Alex`, elige «2º DAW», marca los dos módulos y selecciona «Tarde». Deja los comentarios vacíos.
3. Pulsa «Enviar» y lee la parte de la dirección que empieza por `?`.

```text
?nombre=Alex&curso=daw2&modulos=dwec&modulos=daw&turno=tarde&comentarios=&aula=B12
```

| Lo que aparece | Por qué |
| --- | --- |
| `nombre=Alex` | La clave procede de `name="nombre"`, aunque el `id` sea `alumno`. |
| `modulos=dwec&modulos=daw` | Las dos casillas marcadas aportan dos valores con la misma clave, en el orden del formulario. |
| `turno=tarde` | Solo aporta valor el radio seleccionado. |
| `comentarios=` | Un campo de texto con nombre puede aportar una cadena vacía. |
| `aula=B12` | El campo de solo lectura conserva su dato. |
| No aparece `grupo` | El campo está desactivado aunque veas `G2` en la pantalla. |

Abre otra vez el archivo original, desmarca las dos casillas si están marcadas y repite. Ahora no habrá ninguna entrada `modulos`. Si dejas «Elige», aparecerá `curso=`. Un campo vacío y un dato ausente representan situaciones distintas.

### ¿Y si quiero enviar una fotografía?

Este fragmento ilustra la configuración de una subida de archivos. No lo añadas a `alta.html`. El destino `guardar.php` es ficticio y no se necesita para las actividades.

```html
<form action="guardar.php" method="post" enctype="multipart/form-data">
  <label for="foto">Foto</label>
  <input id="foto" name="foto" type="file" accept="image/*">
  <button type="submit">Subir</button>
</form>
```

`accept="image/*"` filtra el selector hacia imágenes. Sigue siendo una ayuda: el servidor tiene que comprobar el fichero. Desde JavaScript no se puede hacer `foto.value = "C:\foto.png"`: el navegador lo impide, para que una página no lea el disco a escondidas.

## 5.3.4. Leer y escribir desde JavaScript

Vuelve a `alta.html` sin parámetros en la dirección. Inserta un único `<script>` entre `</form>` y `</body>`. Para cada prueba de este apartado **sustituye todo el contenido del script** por el bloque correspondiente. Guarda y recarga. Así no se repiten las constantes ni se acumulan manejadores.

### Localizar el formulario y sus controles

```javascript
const ficha = document.getElementById("alta");
const alumno = document.getElementById("alumno");

console.log(ficha.elements.nombre === alumno);
console.log(ficha.elements.grupo.value);
console.log(ficha.elements.turno.value);
```

En una página recién abierta se obtiene `true`, `G2` y `manana`, en líneas distintas.

- `ficha.elements` reúne los controles asociados al formulario. Podemos consultar un control por su `name` o su `id`. Aquí `ficha.elements.nombre` y `alumno` apuntan al mismo cuadro de texto.
- El grupo desactivado se puede consultar desde el programa aunque se omita en el envío.
- Como los radios comparten `name="turno"`, `ficha.elements.turno.value` permite consultar el valor marcado. Si no hay ninguno seleccionado devuelve `""`.

Puede que encuentres `document.forms.alta` en otros programas. La colección `document.forms` admite tanto el `id` como el `name` del formulario. En este ejemplo basta el `id`. Para mantener claro qué se busca usaremos `document.getElementById`. Evita dar a los controles nombres como `submit`, `reset` o `action`, que coinciden con miembros del formulario.

### Escribir datos y observar el resultado

```javascript
const ficha = document.getElementById("alta");
const modulo = document.getElementById("dwec");

ficha.elements.nombre.value = "Alex";
ficha.elements.curso.value = "daw2";
ficha.elements.turno.value = "tarde";
ficha.elements.comentarios.value = "Sin incidencias";
modulo.checked = true;

console.log(modulo.value, modulo.checked);
```

La casilla aparece marcada y la consola muestra `dwec true`. Cambia la asignación a `false` y recarga. La consola muestra `dwec false`. El código `dwec` sigue siendo el mismo, pero ahora no se incluirá en el envío.

Pulsa «Restablecer». Los campos vuelven a los valores iniciales del HTML, entre ellos el turno de mañana. Cambiar `value` o `checked` desde el programa modifica el estado actual y no provoca por sí solo los eventos `input` y `change`.

### Leer al enviar, sin salir de la página

Sustituye el bloque anterior por este. Prueba primero «Enviar» y después pulsa Intro en el campo del nombre.

```javascript
const ficha = document.getElementById("alta");

ficha.addEventListener("submit", function (event) {
  event.preventDefault();
  console.log("Nombre:", ficha.elements.nombre.value);
  console.log("Curso:", ficha.elements.curso.value);
  console.log("Turno:", ficha.elements.turno.value);
  console.log("Comentarios:", ficha.elements.comentarios.value);
});
```

El manejador está en el **formulario**. Así atiende las dos formas de solicitar el envío. `event.preventDefault()` evita la navegación y permite consultar la consola sin recargar. Si dejas el nombre vacío, el navegador detiene antes el intento por `required` y el manejador de `submit` no llega a ejecutarse.

### `FormData`

`new FormData(ficha)` prepara una copia de los datos que aportan los controles en ese instante. No envía una petición. En la práctica crearemos esa copia dentro del manejador para recoger los valores más recientes cada vez que se pulse «Enviar».

```javascript
const ficha = document.getElementById("alta");

ficha.addEventListener("submit", function (event) {
  event.preventDefault();
  const datos = new FormData(ficha);

  console.log(datos.get("nombre"));
  console.log(datos.get("turno"));
  console.log(datos.get("modulos"));
  console.log(datos.getAll("modulos"));
  console.log(datos.get("comentarios") === "");
  console.log(datos.get("aula"));
  console.log(datos.get("grupo"));
});
```

Repite la primera prueba con Alex, turno de tarde, ambos módulos y los comentarios en blanco.

| Consulta | Resultado | Interpretación |
| --- | --- | --- |
| `datos.get("nombre")` | `"Alex"` | Se consulta la clave `name`. Buscar `"alumno"` daría `null`. |
| `datos.get("turno")` | `"tarde"` | Solo hay un radio marcado. |
| `datos.get("modulos")` | `"dwec"` | `get` devuelve el primer valor asociado a la clave. |
| `datos.getAll("modulos")` | `["dwec", "daw"]` | `getAll` recoge todos los valores en un array, como los de la UT4. |
| `datos.get("comentarios") === ""` | `true` | La clave existe y su texto está vacío. |
| `datos.get("aula")` | `"B12"` | El campo de solo lectura participa. |
| `datos.get("grupo")` | `null` | No existe una entrada con esa clave. |

Desmarca ambas casillas y vuelve a enviar. `get("modulos")` devuelve `null` y `getAll("modulos")` devuelve `[]`. Esta última consulta permite contar las opciones marcadas con `.length`, incluso cuando no hay ninguna.

!!! note "¿Y los botones?"
    `new FormData(ficha)` no incluye el par del botón de envío. En un envío normal, un botón de envío con nombre puede aportar su propio valor cuando se usa para enviar. En `alta.html` los botones no tienen `name`.

## Errores frecuentes

| Qué observas | Qué revisar |
| --- | --- |
| `getElementById` devuelve `null` | Comprueba el `id` y la posición del script. No antepongas `#`. |
| Un dato visible no aparece en `FormData` | Revisa el `name`, si está desactivado y, en casillas y radios, si está marcado. |
| El programa siempre cuenta una casilla | Comprueba `checked`. Su `value` puede contener texto incluso desmarcada. |
| Solo aparece un módulo | Usa `getAll("modulos")` para recoger todos los valores. |
| Al sumar uno a dos plazas sale `21` | `value` devuelve texto. Comprueba el vacío y usa `Number` antes de sumar. |
| El resumen se ve un instante y desaparece | Revisa que el manejador de `submit` llame a `event.preventDefault()`. |
| El botón de ayuda intenta enviar | Indica `type="button"`. |
| Al restablecer quedan mensajes antiguos | El navegador restaura los controles. El texto que escribiste en un párrafo debes actualizarlo tú. |

## Caso práctico resuelto: entradas para el cine del centro

El centro organiza una sesión de cine. Antes de anotar una reserva queremos **preparar un resumen local** con el nombre del grupo, la película, la sesión, las entradas y los complementos. Cada entrada cuesta 3 €. El programa de mano y el coloquio son gratuitos. La sala es fija y el código interno está desactivado.

Guarda el archivo como `cine.html`. No necesitas conexión ni un servidor. El botón «Preparar resumen» no guarda una reserva real.

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Cine del centro</title>
</head>
<body>
  <h1>Cine del centro</h1>
  <form id="cine">
    <p>
      <label for="grupo">Grupo</label>
      <input id="grupo" name="equipo" required>
    </p>
    <p>
      <label for="pelicula">Película</label>
      <select id="pelicula" name="pelicula">
        <option value="Mar abierto">Mar abierto</option>
        <option value="Ruta norte">Ruta norte</option>
      </select>
    </p>
    <p>Sesión</p>
    <label><input type="radio" name="sesion" value="10:00" checked> 10:00</label>
    <label><input type="radio" name="sesion" value="12:00"> 12:00</label>

    <p>
      <label for="cantidad">Entradas</label>
      <input id="cantidad" name="entradas" type="number"
             min="1" max="6" step="1" value="1" required>
    </p>
    <p>Complementos gratuitos</p>
    <label><input type="checkbox" name="extra" value="programa"> Programa de mano</label>
    <label><input type="checkbox" name="extra" value="coloquio"> Coloquio</label>

    <p>
      <label for="sala">Sala</label>
      <input id="sala" name="sala" value="A2" readonly>
      <label for="interno">Código interno</label>
      <input id="interno" name="interno" value="C7" disabled>
    </p>
    <button type="submit">Preparar resumen</button>
    <button type="reset">Restablecer</button>
  </form>
  <p id="resumen">Sin resumen.</p>

  <script>
    const cine = document.getElementById("cine");
    const resumen = document.getElementById("resumen");
    const precio = 3;

    function preparar(event) {
      event.preventDefault();
      // Leemos de nuevo los controles en cada envío.
      const datos = new FormData(cine);
      const entradas = Number(datos.get("entradas"));
      const extras = datos.getAll("extra");
      let detalle = "ninguno";

      if (extras.length > 0) {
        detalle = extras.join(", ");
      }

      resumen.textContent = datos.get("equipo") + " - " + datos.get("pelicula")
        + " - Sesión: " + datos.get("sesion") + " - Sala: " + datos.get("sala")
        + " - Entradas: " + entradas + " - Extras: " + detalle
        + " - Total: " + entradas * precio + " €";

      console.log("Código interno:", datos.get("interno"));
    }

    function limpiar() {
      // El párrafo no es un control del formulario.
      resumen.textContent = "Sin resumen.";
    }

    cine.addEventListener("submit", preparar);
    cine.addEventListener("reset", limpiar);
  </script>
</body>
</html>
```

### Lectura del resultado

Escribe `2DAW` en «Grupo», elige «Ruta norte», marca la sesión de las 12:00, pide tres entradas y activa ambos complementos. Al pulsar «Preparar resumen» verás este texto.

```text
2DAW - Ruta norte - Sesión: 12:00 - Sala: A2 - Entradas: 3 - Extras: programa, coloquio - Total: 9 €
```

1. **El formulario avisa.** El evento `submit` llega a `cine`. El manejador evita la navegación. Los datos se leen en ese momento.
2. **El nombre del campo importa.** Para el grupo se busca `"equipo"` porque ese es su `name`. El `id="grupo"` sirve para asociar la etiqueta.
3. **Hay una sesión y dos complementos.** `get` recupera la sesión elegida. `getAll` devuelve las casillas marcadas. El método `join(", ")` de la UT4 une sus valores en una cadena.
4. **El precio se calcula por entrada.** `Number` convierte `"3"` en `3`. Tres entradas a 3 € suman 9 €. Los complementos no modifican el precio.
5. **La sala viaja y el código interno queda fuera.** La consola muestra `Código interno: null` aunque en la página se vea `C7`.

Continúa sin recargar. Cada nuevo envío sustituye el resumen anterior. Mientras editas, el párrafo conserva el último resumen que preparaste.

| Acción | Resultado esperado |
| --- | --- |
| Desmarcar ambos complementos y preparar | Extras «ninguno» y total de 9 €. |
| Seleccionar solo «Coloquio», poner 6 entradas y preparar | Extras «coloquio» y total de 18 €. |
| Escribir 7 entradas e intentar preparar | El navegador impide el envío. Se mantiene el resumen de 18 €. |
| Pulsar «Restablecer» | Grupo vacío, «Mar abierto», 10:00, una entrada, sin extras y «Sin resumen.». |
| Escribir solo `1DAW` y pulsar Intro en ese campo | Se prepara el resumen con los valores iniciales y un total de 3 €. |

## Ejercicio propuesto: presupuesto de reprografía

### Contexto

La asociación de estudiantes imprime carteles para las actividades del centro. Necesita calcular el importe de un encargo antes de aceptarlo. El presupuesto debe poder consultarse y modificarse tantas veces como se quiera sin salir de la página.

### Datos de partida

Crea `carteles.html` y `carteles.js` en la misma carpeta. El HTML debe incluir un formulario con `id="pedido"`, un párrafo de salida con `id="resumen"` y el script al final del `body`. No necesitas un servidor ni una base de datos.

| Dato | Control y nombre | Estado inicial o valores |
| --- | --- | --- |
| Actividad | Texto obligatorio con `id="titulo"` y `name="actividad"` | Vacío |
| Tamaño | `select` con `name="tamano"` | `A4` seleccionado o `A3` |
| Copias | Número obligatorio con `name="copias"` | 1 inicialmente. De 1 a 10, de una en una |
| Impresión | Dos radios con `name="tinta"` | `negro` marcado o `color` |
| Acabados | Dos casillas con `name="acabado"` | Primero `corte` y después `funda`. Ambas sin marcar |
| Recogida | Texto con `name="recogida"` y `readonly` | `Conserjería` |
| Referencia interna | Texto con `name="referencia"` y `disabled` | `R15` |
| Observaciones | `textarea` con `name="notas"` | Vacío y opcional |

Añade «Calcular presupuesto» como botón de envío y «Restablecer» como botón de reinicio. El párrafo mostrará al inicio «Sin presupuesto.».

| Concepto | Tarifa |
| --- | --- |
| A4 | 1 € por copia |
| A3 | 2 € por copia |
| Impresión en negro | Sin suplemento |
| Impresión en color | 1 € adicional por copia |
| Corte | 2 € por encargo |
| Funda | 2 € por encargo |

**Ejemplo de cálculo.** Tres copias A3 en color con ambos acabados cuestan `3 × (2 + 1) + 2 + 2 = 13 €`. El corte y la funda se cobran una sola vez por encargo, independientemente de las copias.

### Requisitos obligatorios

1. **Construir el formulario (RA5.e).** Utiliza las claves y los valores de la tabla. Asocia una etiqueta a cada control de entrada. Los identificadores deben ser únicos, incluso cuando varios controles compartan `name`.
2. **Atender el envío (RA5.d).** Localiza el formulario y el párrafo con `document.getElementById`. Registra el manejador de `submit` en el formulario y evita la navegación. Debe funcionar también al pulsar Intro en el campo de actividad.
3. **Recoger los valores (RA5.e).** Construye un `FormData` nuevo en cada envío. Usa `get` para los datos individuales y `getAll` para los acabados. Convierte el número de copias antes de operar.
4. **Calcular y presentar (RA5.e).** Muestra con `textContent` la actividad, el tamaño, las copias, la tinta, los acabados, la recogida, las observaciones y el total en euros. Escribe «ninguno» cuando no haya acabados y «sin observaciones» si las notas están vacías. Cada cálculo sustituye al anterior.
5. **Comprobar el envío (RA5.e).** Obtén el lugar de recogida a partir de los datos del formulario. Muestra en consola el resultado de consultar `referencia`. Deja esa referencia fuera del presupuesto.
6. **Restablecer (RA5.d).** Aprovecha el comportamiento normal del botón de reinicio. Escucha `reset` para devolver el párrafo a «Sin presupuesto.». No recargues la página.
7. **Documentar (RA5.h).** Comenta la diferencia entre el coste por copia y el coste por encargo. Explica por qué utilizas `getAll` para los acabados.

### Pistas de diseño

- Calcula primero el precio de una copia según tamaño y tinta. Decide después qué importe multiplicar por la cantidad y qué importe sumar una sola vez.
- Los dos acabados tienen el mismo precio. ¿Qué propiedad del array obtenido con `getAll` indica cuántos has elegido?
- Compara la consulta de `notas` cuando el área está vacía con la de `referencia`. Una clave está presente y la otra se ha omitido.

### Casos que debes probar

Empieza con el formulario recién abierto y sigue el orden sin recargar. Cuando se indica una modificación, conserva el resto de datos. Pulsa «Calcular presupuesto» tras cada cambio salvo en las filas de reinicio e Intro.

| Prueba | Resultado esperado |
| --- | --- |
| 1. Intentar calcular sin actividad | El navegador solicita la actividad. Sigue «Sin presupuesto.». |
| 2. Escribir `Teatro` y conservar los valores iniciales | A4, 1 copia, negro, ningún acabado, sin observaciones. **1 €**. |
| 3. Cambiar a 3 copias A3 | Negro, sin acabados. **6 €**. |
| 4. Elegir color y marcar solo corte | Tres copias a 3 € y un suplemento de 2 €. **11 €**. |
| 5. Marcar también funda y escribir `Entregar el lunes` en notas | Aparecen corte, funda y la nota. **13 €**. |
| 6. Quitar el corte y cambiar a 10 copias | Solo funda. Se conserva la nota. **32 €**. |
| 7. Intentar calcular con 11 copias | El navegador impide el envío. El último presupuesto sigue mostrando 10 copias y **32 €**. |
| 8. Pulsar «Restablecer» | Se recuperan los valores iniciales, se borran las notas y aparece «Sin presupuesto.». |
| 9. Escribir `Ajedrez` y pulsar Intro en ese campo | Presupuesto para Ajedrez con los valores iniciales. **1 €**. |

En cada cálculo aceptado debe aparecer `Conserjería` en el resumen y `null` al consultar la referencia en consola. Compara los casos 4 y 5. Añadir la funda incrementa el precio en 2 €, aunque el encargo tenga tres copias.

### Entrega

Entrega `carteles.html` y `carteles.js` comentado. Adjunta la tabla con tus resultados y una captura de la prueba 5 en la que se vean el formulario, el presupuesto y la consola. Explica en dos o tres frases por qué la recogida y la referencia interna se ven en pantalla, pero solo una está en `FormData`.
