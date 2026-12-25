---
title: 5.2 Tipos de eventos
tags:
  - JavaScript
  - DWEC
  - RA5
---

# 5.2. Tipos de eventos

En el [apartado 5.1](modelo-eventos.md) aprendiste a registrar manejadores. Ahora toca decidir **qué suceso interesa escuchar**. Imagina que escribes «Sol» en un campo, mueves el cursor con una flecha y pegas « de mayo». Has pulsado una flecha sin cambiar el texto y has añadido varias letras con un solo pegado. ¿Qué evento usarías para mantener actualizada una vista previa?

Este apartado trabaja especialmente el criterio **c)** del [RA5](ra5.md), distinguir los tipos de eventos. También practicarás cómo elegir y registrar manejadores (**b** y **d**) y cómo probar y documentar el resultado (**h**).

| Qué quieres detectar | Dónde escuchar | Tipo de evento | Dato útil |
| --- | --- | --- | --- |
| Alguien activa un botón | En el botón | `click` | `event.currentTarget.id` |
| El puntero se mueve sobre una zona | En la zona | `mousemove` | `event.clientX` y `event.clientY` |
| Alguien pulsa Intro | En el campo que tiene el foco | `keydown` | `event.key` |
| El usuario modifica el texto | En el campo | `input` | `campo.value` |
| El usuario confirma un cambio | En el control | `change` | El valor del control |
| Termina la lectura del HTML | En `document` | `DOMContentLoaded` | `event.type` |

`event.type` indica el nombre del aviso. Para escuchar un clic escribimos `"click"` en JavaScript. El atributo HTML equivalente es `onclick`. En todos los ejemplos usaremos `addEventListener` y localizaremos los elementos con `document.getElementById`.

!!! tip "Cómo probar los ejemplos"
    Cada bloque HTML de teoría es independiente. Pégalo dentro del `body` de una página vacía y sitúa el script después de los elementos que utiliza. Abre la consola con ++f12++ y recarga antes de cada prueba. Para el caso resuelto tienes un documento HTML completo.

## 5.2.1. Eventos del ratón

Para elegir un evento conviene distinguir entre **activar** un control, **pulsar** un botón del ratón y **desplazar** el puntero. Los tres gestos pueden ocurrir en el mismo sitio y producir avisos diferentes.

| Evento | Atributo HTML | Cuándo ocurre |
| --- | --- | --- |
| `mousedown` | `onmousedown` | Se presiona un botón del ratón. |
| `mouseup` | `onmouseup` | Se suelta un botón del ratón. |
| `click` | `onclick` | Se activa el elemento. En un botón también puede proceder del teclado o de un toque. |
| `dblclick` | `ondblclick` | Se reconoce un doble clic, después de los dos avisos `click`. |
| `mouseenter` | `onmouseenter` | El puntero entra en la zona del elemento. |
| `mouseleave` | `onmouseleave` | El puntero sale de la zona del elemento. |
| `mouseover` | `onmouseover` | El puntero entra en un elemento. El aviso puede subir a sus antepasados. |
| `mouseout` | `onmouseout` | El puntero sale de un elemento. El aviso puede subir a sus antepasados. |
| `mousemove` | `onmousemove` | El puntero se desplaza sobre el elemento. |

### Una acción puede producir varios avisos

Prueba este botón con el ratón. Después dale el foco con el tabulador y actívalo con Intro o con la barra espaciadora.

```html
<button type="button" id="aviso">Dar aviso</button>
<p id="ultimo">Todavía no hay avisos.</p>

<script>
  const boton = document.getElementById("aviso");
  const ultimo = document.getElementById("ultimo");

  function mostrar(event) {
    console.log(event.type);
    ultimo.textContent = "Último evento: " + event.type;
  }

  boton.addEventListener("mousedown", mostrar);
  boton.addEventListener("mouseup", mostrar);
  boton.addEventListener("click", mostrar);
  boton.addEventListener("dblclick", mostrar);
</script>
```

| Prueba | Qué verás en la consola con estos cuatro registros |
| --- | --- |
| Pulsar y soltar el botón principal sobre «Dar aviso» | `mousedown`, `mouseup`, `click`. |
| Hacer doble clic sin desplazar el ratón | Dos secuencias como la anterior y, al final, `dblclick`. |
| Activar el botón enfocado con el teclado | `click`, sin necesidad de pulsar el ratón. |

El párrafo conserva solo el último mensaje porque cada asignación sustituye el texto anterior. La consola permite reconstruir la secuencia completa.

Si presionas sobre un elemento y sueltas sobre otro, el clic puede dirigirse a un antepasado común. Para contar activaciones de un botón registra una vez `click` en ese botón. Si sumaras también en `mousedown`, una pulsación normal con el ratón contaría dos veces.

### Dónde está el puntero

| Propiedad | Interpretación |
| --- | --- |
| `clientX`, `clientY` | Posición horizontal y vertical en píxeles respecto a la esquina superior izquierda del área visible de la página. |
| `button` | En `mousedown` o `mouseup` identifica el botón que cambió de estado. Los valores habituales son `0` para el principal, `1` para el central y `2` para el secundario. |

```html
<div id="zona">Mueve el ratón por aquí y pasa sobre <strong>esta palabra</strong>.</div>
<p id="posicion">Fuera de la zona</p>

<script>
  const zona = document.getElementById("zona");
  const posicion = document.getElementById("posicion");

  zona.addEventListener("mouseenter", function () {
    console.log("Entrada en la zona");
  });

  zona.addEventListener("mousemove", function (event) {
    posicion.textContent = "X: " + event.clientX + ", Y: " + event.clientY;
  });

  zona.addEventListener("mousedown", function (event) {
    console.log("Botón:", event.button);
  });

  zona.addEventListener("mouseleave", function () {
    posicion.textContent = "Fuera de la zona";
  });
</script>
```

Entra por el texto normal y desplázate hasta la palabra en negrita sin salir del `div`. `mouseenter` se ejecuta una sola vez. Sustituye `mouseenter` por `mouseover`, recarga y repite. Ahora el mensaje puede aparecer de nuevo porque el `strong` recibe su propio `mouseover` y este sube hasta la zona. La misma distinción se aplica a `mouseleave` y `mouseout`.

`mousemove` se produce con mucha frecuencia. Por eso actualizamos un único párrafo y evitamos llenar la consola de coordenadas.

!!! info "Ratón, teclado y móvil"
    Un dedo sobre la pantalla no permite contar con el mismo paso del puntero que un ratón. Para acciones importantes utiliza un botón visible y escucha `click`. Así también podrá activarse desde el teclado.

## 5.2.2. Eventos del teclado

El **foco** indica qué elemento está preparado para recibir la entrada del teclado. Pulsa dentro de un campo o llega a él con Tab. Mueve luego el ratón fuera del campo sin hacer clic. ¿Dónde sigue apareciendo lo que escribes?

| Evento | Atributo HTML | Cuándo ocurre |
| --- | --- | --- |
| `keydown` | `onkeydown` | Al presionar una tecla. Algunas teclas generan repeticiones si las mantienes pulsadas. |
| `keyup` | `onkeyup` | Al soltar la tecla. Si el foco ha cambiado, puede recibirlo otro elemento. |
| `keypress` | `onkeypress` | Aparece en ejemplos antiguos. Está obsoleto. |

`event.key` es una cadena. Respeta las mayúsculas de nombres como `"Enter"`, `"Escape"` y `"ArrowLeft"`. Para las letras, el resultado depende de la distribución del teclado y de modificadores como Mayús. Evita las propiedades obsoletas `keyCode` y `which`.

```html
<label for="busqueda">Buscar</label>
<input id="busqueda" type="text">
<p id="eco">Pulsa Intro para mostrar la búsqueda.</p>

<script>
  const campo = document.getElementById("busqueda");
  const eco = document.getElementById("eco");

  function observarTecla(event) {
    console.log(event.type, event.key, campo.value);
  }

  campo.addEventListener("keydown", observarTecla);
  campo.addEventListener("keyup", observarTecla);

  campo.addEventListener("keydown", function (event) {
    if (event.key === "Enter" && !event.repeat) {
      eco.textContent = "Buscar: " + campo.value;
    }
  });
</script>
```

Empieza con el campo vacío. Pulsa y suelta la letra `a`. En un teclado físico habitual, `keydown` muestra la tecla cuando el campo aún está vacío y `keyup` muestra el campo con `a`. Pulsa la flecha izquierda. Verás `ArrowLeft`, pero el texto seguirá siendo `a`.

Pulsa Intro. El párrafo mostrará `Buscar: a`. `event.repeat` vale `true` en los avisos de repetición de una tecla mantenida. La condición `!event.repeat` permite atender solo la pulsación inicial.

**Elegir el evento.** Para detectar una tecla concreta, consulta `event.key`. Para conocer el texto después de cada edición del usuario, escucha `input`. Un pegado desde el menú contextual también puede cambiar el campo sin que se pulse ninguna tecla.

## 5.2.3. Eventos de documento, ventana y controles {: #eventos-de-documento-y-ventana }

Una misma acción puede producir eventos de grupos distintos. Al escribir una letra en un campo pueden llegar avisos de teclado y un aviso de edición. Otras acciones, como terminar de cargar un recurso, ocurren sin intervención del usuario.

| Evento | Dónde escucharlo | Qué indica |
| --- | --- | --- |
| `DOMContentLoaded` | `document` | Se ha analizado el HTML y han terminado los scripts diferidos que debe esperar. |
| `load` | `window` o una imagen | Finaliza la carga de la página o se carga esa imagen concreta. |
| `error` | En una imagen, por ejemplo | Ha fallado la carga del recurso. |
| `resize` | `window` | Ha cambiado el tamaño de la ventana. |
| `scroll` | `document` o un elemento con desplazamiento | Ha cambiado la posición de desplazamiento. |
| `focus` y `blur` | En el control | Recibe o pierde el foco. |
| `input` | En el campo | El usuario ha cambiado el valor al escribir, borrar, pegar o dictar. |
| `change` | En el control | El usuario confirma un cambio. El momento depende del tipo de control. |
| `select` | En un campo de texto | Se selecciona parte de su texto. |
| `submit` y `reset` | En el formulario | Se solicita su envío o el restablecimiento de los valores iniciales. |
| `abort` | Por ejemplo, en un elemento de vídeo | La carga se interrumpe antes de terminar. |

Los eventos `resize` y `scroll` pueden repetirse muchas veces durante un gesto. Para observarlos basta con mostrar información breve. Los avisos de salida de la página, como `beforeunload`, tienen restricciones y quedan fuera de estas prácticas.

### `DOMContentLoaded` y `load`

Coloca este bloque al final del `body` y recarga con la consola abierta.

```html
<script>
  document.addEventListener("DOMContentLoaded", function () {
    console.log("1. HTML listo");
  });

  window.addEventListener("load", function () {
    console.log("2. Carga de la página terminada");
  });

  window.addEventListener("resize", function () {
    console.log("Ancho visible:", window.innerWidth);
  });
</script>
```

Primero se muestra el mensaje 1 y después el 2. `DOMContentLoaded` no espera por sí mismo a las imágenes. El evento `load` de la ventana espera a que termine la carga de recursos como las imágenes de carga normal, incluso si alguno falla. No garantiza que todas se hayan descargado correctamente. Cambia ahora el ancho de la ventana para obtener el tercer mensaje.

Un script situado después de un botón ya puede localizarlo. Si utilizas un archivo externo en el `head`, puedes cargarlo con `defer`. Registrar un manejador de `DOMContentLoaded` después de que ese aviso se haya producido no lo vuelve a ejecutar.

### `input` y `change`

El siguiente ejemplo permite comparar cuatro avisos sin cambiar de campo. El botón «Continuar» sirve como siguiente destino al pulsar Tab.

```html
<label for="nombre">Nombre</label>
<input id="nombre" type="text">
<button type="button">Continuar</button>

<script>
  const nombre = document.getElementById("nombre");

  function registrar(event) {
    console.log(event.type, "[" + nombre.value + "]");
  }

  nombre.addEventListener("focus", registrar);
  nombre.addEventListener("input", registrar);
  nombre.addEventListener("change", registrar);
  nombre.addEventListener("blur", registrar);
</script>
```

Empieza con el campo vacío. Entra en él, escribe `Sol` letra a letra y pulsa Tab. Esta es la secuencia habitual en Edge con un teclado físico.

```text
focus []
input [S]
input [So]
input [Sol]
change [Sol]
blur [Sol]
```

- Si vuelves a entrar y sales sin editar, verás `focus` y `blur`. El valor se mantiene y no hay otro `change`.
- Si pegas una palabra completa de una vez, la edición puede generar un único `input`. Contar avisos `input` no sirve para contar letras.
- En una casilla, `change` se produce al marcarla o desmarcarla. En una lista desplegable, cuando se confirma una opción distinta. Los controles se estudian en el [apartado 5.3](formularios.md).
- Si el programa ejecuta `nombre.value = "Sol"`, esa asignación por sí sola no dispara `input` ni `change`. Si necesitas actualizar también la pantalla, llama a la función que la dibuja.

### Foco

Pasar el puntero sobre un campo y situar en él el foco son acciones diferentes. Prueba a entrar con Tab sin mover el ratón. Después pasa el puntero por encima del botón sin pulsarlo. Mientras el campo conserve el foco, seguirá recibiendo el teclado.

`focus` y `blur` no suben por burbuja. En estas prácticas registra cada manejador directamente en el campo. Los eventos `submit` y `reset` se escuchan en el formulario. La gestión del envío y la validación se trabajan en los [apartados 5.4](apariencia-comportamiento.md) y [5.5](validacion.md).

## 5.2.4. Cambios en el DOM

¿Qué ocurre cuando un manejador escribe en un párrafo? En el ejemplo de búsqueda, `keydown` es el aviso que dispara la función. La asignación a `eco.textContent` es una **consecuencia** de esa función. Para mostrar el resultado basta con esa asignación.

Si encuentras `DOMSubtreeModified`, `DOMNodeInserted` o `DOMNodeRemoved` en materiales antiguos, recuerda que son eventos obsoletos. El mecanismo actual para observar modificaciones de la estructura del documento se llama `MutationObserver`. Es un observador que se configura para vigilar ciertos cambios, no un tipo de evento que se pase a `addEventListener`.

En esta unidad basta con reconocer la diferencia. Para seguir lo que escribe el usuario en un campo se utiliza `input`. La creación, inserción y eliminación de elementos se estudian en la [UT6](../ut6/index.md).

## Cómo clasificarlos

| Si necesitas… | Elige… | Evita esta confusión |
| --- | --- | --- |
| Activar una acción con ratón o teclado | `click` en un botón | Escuchar también `mousedown` puede duplicar la acción. |
| Saber si se ha pulsado Intro | `keydown` y `event.key` | `input` no indica qué tecla se ha pulsado. |
| Actualizar una vista previa al pegar | `input` | El usuario puede pegar sin emplear el teclado. |
| Detectar que se ha abandonado un campo | `blur` | `change` requiere un cambio confirmado. |
| Detectar que se ha confirmado un valor distinto | `change` | El momento depende del control. |
| Preparar la página tras leer el HTML | `DOMContentLoaded` | No hace falta esperar la carga de todas las imágenes. |

## Caso práctico resuelto: rótulo de la radio escolar

El equipo de radio del instituto quiere ensayar los títulos de sus programas. Mientras una persona escribe o pega el título, debe verlo en una **vista previa**. El rótulo que ve la audiencia solo cambia al pulsar Intro dentro del campo o al activar «Mostrar en antena».

La simulación funciona en una sola página. No envía datos a Internet. Un título vacío o formado solo por espacios debe conservar el rótulo anterior. Un contador nos permitirá detectar si una misma acción se ha ejecutado dos veces.

Guarda el archivo como `radio.html` y ábrelo en el navegador.

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Radio escolar</title>
</head>
<body>
  <h1>Radio escolar</h1>
  <label for="titulo">Título del programa</label>
  <input id="titulo" type="text">
  <button id="emitir" type="button">Mostrar en antena</button>
  <p id="previa">Vista previa: sin título</p>
  <p id="antena">En antena: música</p>
  <p id="total">Emisiones: 0</p>
  <p id="aviso"></p>

  <script>
    const titulo = document.getElementById("titulo");
    const emitir = document.getElementById("emitir");
    const previa = document.getElementById("previa");
    const antena = document.getElementById("antena");
    const total = document.getElementById("total");
    const aviso = document.getElementById("aviso");
    let emisiones = 0;

    function mostrarVista() {
      const texto = titulo.value.trim();
      if (texto === "") {
        previa.textContent = "Vista previa: sin título";
      } else {
        previa.textContent = "Vista previa: " + texto;
      }
      aviso.textContent = "";
    }

    function ponerEnAntena() {
      const texto = titulo.value.trim();
      if (texto === "") {
        aviso.textContent = "Escribe un título.";
        return;
      }

      emisiones++;
      antena.textContent = "En antena: " + texto;
      total.textContent = "Emisiones: " + emisiones;
      aviso.textContent = "Rótulo actualizado.";
    }

    function comprobarTecla(event) {
      // Intro actúa solo en el campo y una vez por pulsación.
      if (event.key === "Enter" && !event.repeat) {
        ponerEnAntena();
      }
    }

    titulo.addEventListener("input", mostrarVista);
    titulo.addEventListener("keydown", comprobarTecla);
    emitir.addEventListener("click", ponerEnAntena);
  </script>
</body>
</html>
```

### Lectura del resultado

Realiza las pruebas en orden sin recargar. La tabla recoge el contenido que sigue a los rótulos «Vista previa» y «En antena».

| Acción | Vista previa | En antena | Emisiones |
| --- | --- | --- | ---: |
| Abrir el archivo | sin título | música | 0 |
| Escribir `Recreo` | Recreo | música | 0 |
| Pulsar la flecha izquierda | Recreo | música | 0 |
| Pulsar Intro en el campo | Recreo | Recreo | 1 |
| Seleccionar todo el texto del campo y pegar `Noticias` | Noticias | Recreo | 1 |
| Pulsar Tab para ir al botón | Noticias | Recreo | 1 |
| Activar el botón con la barra espaciadora | Noticias | Noticias | 2 |
| Sustituir el texto por tres espacios y hacer clic en el botón | sin título | Noticias | 2 |

**¿Por qué la flecha no cambia la vista previa?** El campo recibe `keydown`, pero la flecha solo mueve el cursor. No modifica el valor y, por tanto, no hay una edición que mostrar.

**¿Por qué no se emite al salir del campo?** El cambio de foco no es una orden de emisión. Si también registrásemos `ponerEnAntena` para `change`, al editar y pulsar el botón podríamos ejecutar la acción al confirmar el cambio y otra vez al hacer clic.

**¿Cómo se evita duplicar el código?** El manejador de teclado llama a `ponerEnAntena()` cuando se cumple la condición. El botón registra esa misma función por su nombre. Al estar el manejador de teclado en el campo, al activar el botón con el teclado se utiliza solamente el `click` del botón.

**¿Qué ocurre en la última prueba?** `trim()` devuelve una cadena sin los espacios de los extremos. Cuando queda vacía, aparece «Escribe un título.» y `return` termina la función antes de incrementar el contador o cambiar la emisión.

## Ejercicio propuesto: marcador de nombres para el torneo del centro

### Contexto

Antes de empezar un partido, la persona encargada del marcador escribe el nombre de un equipo. Necesita ver el borrador mientras escribe, confirmar el nombre al abandonar el campo y poder descartar una edición con Escape. El marcador debe distinguir entre **lo que se está editando** y **el último nombre confirmado**.

### Datos de partida

Crea `torneo.html`. Coloca este fragmento dentro del `body` y guarda el programa en `torneo.js`, en la misma carpeta.

```html
<h1>Torneo del centro</h1>
<label for="equipo">Nombre del equipo</label>
<input id="equipo" type="text" value="Azul">
<button id="reiniciar" type="button">Restablecer</button>
<p id="borrador">Borrador: Azul</p>
<p id="marcador">Marcador: Azul</p>
<p id="foco">Fuera del campo</p>
<script src="torneo.js"></script>
```

El nombre inicial y el último confirmado son `Azul`. En este ejercicio se admiten nombres vacíos para poder observar lo que pasa al borrar. Copia el texto tal como se ha escrito, sin recortar espacios. El párrafo del foco representa exclusivamente si el campo de texto tiene el foco.

### Requisitos obligatorios

1. **Preparar la página (RA5.b).** Utiliza `document.getElementById` para localizar los elementos y `addEventListener` para registrar los manejadores. Conserva el último nombre confirmado en una variable. Escribe en los párrafos con `textContent`.
2. **Indicar el foco (RA5.c y RA5.d).** Muestra «Editando» en `foco` al entrar en el campo y «Fuera del campo» al salir, aunque el nombre no haya cambiado.
3. **Mostrar el borrador (RA5.c y RA5.d).** Actualiza `borrador` al escribir, borrar o pegar. Mover el cursor no debe alterar el marcador. Conserva los prefijos «Borrador: » y «Marcador: ».
4. **Confirmar la edición (RA5.c y RA5.d).** Usa `change` para guardar el nuevo nombre y actualizar `marcador`. Al salir del campo sin cambios no hace falta volver a guardarlo.
5. **Descartar una edición (RA5.d).** Detecta Escape con `keydown` y `event.key` dentro del campo. Recupera el último nombre confirmado tanto en el campo como en el borrador. Mantén el foco en el campo y deja el marcador como estaba.
6. **Restablecer (RA5.d).** Al activar el botón con `click`, devuelve el campo, el borrador, el marcador y el nombre guardado a `Azul`. El botón también debe funcionar si se activa con el teclado. Si al pulsarlo con el ratón se confirma primero una edición pendiente, el resultado final debe seguir siendo `Azul`.
7. **Comprobar y explicar (RA5.h).** Registra en consola `event.type` y `event.currentTarget.id` cada vez que se ejecute un manejador. Añade un comentario que explique por qué cambiar `value` desde JavaScript obliga a actualizar también el borrador.

### Pistas de diseño

- Antes de programar, decide qué dato debes conservar para que Escape funcione después de varias ediciones.
- Puedes reutilizar una función que copie el valor del campo al párrafo del borrador. Piensa en qué momentos la tendrás que llamar directamente.
- Si registras un manejador de teclado en toda la página, también podría recibir teclas pulsadas fuera del campo. Elige el elemento más concreto para cada registro.

### Casos que debes probar

Sigue el orden de la tabla sin recargar. En las columnas de texto se omiten los prefijos. Para el pegado puedes usar el menú contextual. Para observar los eventos con más claridad, mira la consola después de cada prueba.

| Acción | Campo y borrador | Marcador | Texto del foco |
| --- | --- | --- | --- |
| Abrir la página | Azul | Azul | Fuera del campo |
| Entrar en el campo con Tab | Azul | Azul | Editando |
| Sustituir `Azul` por `Rojo` | Rojo | Azul | Editando |
| Pulsar la flecha izquierda | Rojo | Azul | Editando |
| Pulsar Escape | Azul | Azul | Editando |
| Seleccionar todo y pegar `Verde` | Verde | Azul | Editando |
| Pulsar Tab para pasar al botón | Verde | Verde | Fuera del campo |
| Volver al campo y salir sin editar | Verde | Verde | Fuera del campo |
| Volver al campo y borrar todo | Vacíos | Verde | Editando |
| Pulsar Escape | Verde | Verde | Editando |
| Pulsar Tab y activar el botón con Intro | Azul | Azul | Fuera del campo |
| Volver al campo, escribir `Oro` en lugar de `Azul` y pulsar Escape | Azul | Azul | Editando |

Como comprobación adicional, escribe otro nombre y pulsa directamente «Restablecer» con el ratón. Compara los mensajes de consola con los de la activación por teclado. Explica por qué el marcador termina en `Azul` en ambos casos.

### Entrega

Entrega `torneo.html` y `torneo.js` comentado. Adjunta la tabla con tus resultados y una captura de la consola en la que se aprecie la diferencia entre salir después de editar y salir sin cambios. En dos o tres frases explica qué evento has elegido para el borrador, cuál para el marcador y por qué las flechas no cuentan como una edición.
