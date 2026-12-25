---
title: 5.1 Modelo de gestión de eventos
tags:
  - JavaScript
  - DWEC
  - RA5
---

# 5.1. Modelo de gestión de eventos

Imagina un botón para pedir turno. Al abrir la página, el contador debe quedarse en cero. ¿Cómo conseguimos que aumente solo cuando alguien pulse el botón? En la UT4 aprendiste a definir y llamar a funciones. Aquí vas a **registrar una función** para que el navegador la llame cuando se produzca un suceso.

Un **evento** es un aviso de que ha ocurrido algo, por ejemplo, un clic. La función que reacciona al aviso es el **manejador**. Un mismo clic puede activar varios manejadores. Otra cosa distinta es lo que hace el navegador por su cuenta, como seguir un enlace.

En este apartado del [RA5](ra5.md) aprenderás a reconocer el manejo de eventos en HTML (**a**), explicar cómo los gestiona JavaScript (**b**), programar las reacciones (**d**) y comprobar y documentar el resultado (**h**). El criterio a) habla de captar sucesos desde el lenguaje de marcas. La *fase de captura* del apartado 5.1.6 se refiere al recorrido de un evento.

Hay tres formas de asociar código a un clic. Las dos primeras comparten el mismo espacio para `onclick`.

| Forma | Dónde se escribe | Cuántos manejadores caben |
| --- | --- | --- |
| Atributo HTML | `onclick="…"` en la etiqueta | Uno |
| Propiedad del elemento | `boton.onclick = función` en el script | Uno. Una asignación nueva sustituye a la anterior |
| `addEventListener` | En el script, sobre el elemento | Varios, y se pueden quitar |

## Las palabras de este apartado

| Palabra | Qué es |
| --- | --- |
| Evento | El aviso que recibe el programa cuando ocurre un suceso. |
| Tipo | El nombre del aviso, en una cadena: `"click"`, `"submit"`. Sin el prefijo `on`. |
| Destino (*target*) | El elemento en el que ocurrió. Puede ser un elemento dentro del botón, por ejemplo un icono. |
| Manejador | La función tuya que se ejecuta. |
| Registrar | Decirle al elemento: «cuando veas este tipo, llama a esta función». |

Los tipos concretos (ratón, teclado, carga, formulario) están en el [apartado 5.2](tipos-eventos.md). Aquí el tipo de trabajo es `"click"`, porque basta para ver el modelo.

## El script va detrás del elemento

Usaremos `document.getElementById("aviso")`, como en la UT3. Escribe el valor exacto del `id`, sin `#`. Puedes repasar [cómo localizar un elemento](localizar-dom.md).

Un script normal se ejecuta cuando el navegador llega a él. Si busca el botón antes de que se haya leído su etiqueta, obtiene `null`. Intentar llamar entonces a `addEventListener` provoca un `TypeError`. Por eso colocamos el script después de los elementos que utiliza.

Guarda este archivo como `eventos.html`. El botón está dentro de una caja que también tiene una zona de texto donde puedes pulsar. El enlace apunta a un lugar de esta misma página.

```html
<!DOCTYPE html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <title>Eventos</title>
  </head>
  <body>
    <div id="caja">
      Zona de la caja
      <button type="button" id="aviso">Avisar</button>
    </div>
    <a id="enlace" href="#salida">Ir al resultado</a>
    <p id="salida"></p>

    <script>
      const boton = document.getElementById("aviso");
      const salida = document.getElementById("salida");
      const caja = document.getElementById("caja");
      const enlace = document.getElementById("enlace");

      // Sustituye solo esta línea por la prueba que quieras hacer.
      console.log(boton);
    </script>
  </body>
</html>
```

Abre la página y pulsa ++f12++ para ver la consola. Al cargar verás el botón en la consola. Al pulsarlo aún no ocurre nada visible, porque falta registrar un manejador. `type="button"` evita que el botón envíe un formulario si más adelante lo usas dentro de uno.

!!! tip "Cómo probar los fragmentos"
    Los ejemplos HTML de 5.1.1 se prueban por separado. Desde 5.1.2 conserva las cuatro constantes y sustituye `console.log(boton);` por **un único bloque de JavaScript cada vez**. Guarda y recarga antes de probar el siguiente. Así evitas repetir declaraciones y acumular manejadores de otras pruebas.

    `textContent` escribe en el párrafo. `console.log` permite ver varios mensajes en orden.

!!! tip "Otras formas de esperar al HTML"
    El atributo `defer` en `<script src="…">` también espera a tener el HTML. Esperar al evento `DOMContentLoaded` se ve en el [apartado 5.2](tipos-eventos.md#eventos-de-documento-y-ventana). Mientras tanto, el script al final del `body` evita el `null`.

## 5.1.1. El atributo en el HTML

El atributo se llama con el prefijo `on` y el tipo: `onclick`, `onchange`, `onsubmit`, `onload`. Su valor es **código JavaScript**, escrito entre comillas, que el navegador ejecuta cuando ocurre el evento.

```html
<button type="button" onclick="alert('Clic en el botón');">Avisar</button>
```

Al pulsar, sale el cuadro de `alert`. El código está en la etiqueta, no en el `<script>`.

Si el manejador tiene varias líneas, o lo vas a reutilizar, la etiqueta solo **llama** a una función. La función se declara en el script, como en la UT4:

```html
<button type="button" onclick="saludar()">Saludar</button>

<script>
  function saludar() {
    alert("Clic en el botón");
  }
</script>
```

`onclick="saludar()"` llama a la función. `onclick="saludar"`, sin paréntesis, nombra la función y no la ejecuta: el clic no hace nada visible.

Las comillas se reparten. El atributo HTML va entre comillas dobles y el texto de JavaScript, entre simples:

```html
<button type="button" onclick="alert('hola')">Hola</button>
```

`onclick="alert("hola")"` se rompe: la segunda comilla doble cierra el atributo y el HTML deja de ser válido.

Otros atributos del mismo modelo, para reconocerlos cuando aparezcan. El detalle de cada tipo está en el apartado 5.2:

| Atributo | Se dispara cuando… |
| --- | --- |
| `onclick` | Se pulsa el elemento |
| `onchange` | Se confirma un cambio. En un campo de texto suele ocurrir al salir tras editarlo. En una casilla, al marcarla o desmarcarla |
| `onsubmit` | Se solicita el envío de un formulario que ha superado las comprobaciones del navegador, si las hay |
| `onload` | Termina de cargar la página o una imagen |

Un elemento tiene un solo `onclick`. No se acumulan dos atributos iguales.

!!! warning "Para el criterio a), no para el código nuevo"
    El atributo mezcla HTML y JavaScript, solo admite un manejador y las comillas estorban en cuanto el código crece. Sirve para leer páginas antiguas y para reconocer la captura desde el lenguaje de marcas. En los ejercicios de esta unidad el manejador va en el script, con `addEventListener`.

## 5.1.2. La propiedad `onclick`

La misma idea, escrita en JavaScript. El elemento tiene una propiedad por cada atributo `on…`. Le asignas la función:

```javascript
boton.onclick = () => {
  console.log("A");
};
```

La flecha es la de la UT4. Al pulsar se escribe `A` en la consola.

La propiedad guarda **una** función. Una segunda asignación sustituye a la primera:

```javascript
boton.onclick = () => {
  console.log("A");
};

boton.onclick = () => {
  console.log("B");
};
```

Al pulsar solo sale `B`. `A` ya no está enganchado. Para vaciar esa propiedad escribe `boton.onclick = null`.

Si el botón tenía `onclick="saludar()"` en el HTML y después asignas `boton.onclick` en JavaScript, sustituyes el manejador del atributo. En cambio, los manejadores registrados con `addEventListener` son independientes y seguirían activos al asignar `null` a `onclick`.

## 5.1.3. `addEventListener`

`elemento.addEventListener(tipo, manejador)` registra el manejador.

- El **tipo** es la cadena `"click"`, `"submit"`, etc. Sin `on`. Si escribes `"onclick"`, estarás escuchando un nombre distinto de `"click"` y el clic normal no ejecutará la función.
- El **manejador** es la función. Puede ser una flecha o una función con nombre.

Con la página del principio:

```javascript
boton.addEventListener("click", () => {
  salida.textContent = "Has pulsado el botón";
});
```

Al pulsar, el párrafo pasa a mostrar esa frase. El HTML del botón no lleva `onclick`.

### Varios manejadores en el mismo elemento

En un mismo elemento, para el mismo tipo y en la misma fase, los manejadores distintos se ejecutan en el orden de registro. Para comprobarlo, prueba este bloque por separado.

```javascript
boton.addEventListener("click", () => {
  console.log("primero");
});

boton.addEventListener("click", () => {
  console.log("segundo");
});
```

Un clic escribe `primero` y después `segundo`. Con la propiedad `onclick`, el segundo habría borrado al primero.

### ¿Por qué se escribe `saludar` sin paréntesis?

```javascript
function saludar() {
  salida.textContent = "Hola";
}

boton.addEventListener("click", saludar);
boton.addEventListener("click", saludar);
```

Aquí entregas una referencia a la función. El navegador la llamará al pulsar. Las dos líneas registran **una sola vez** la misma función para el mismo tipo, elemento y modo de captura. Para comprobarlo añade `console.log("Saludo");` dentro de la función y cuenta los mensajes de un clic.

Si escribieras `boton.addEventListener("click", saludar())`, ejecutarías `saludar` al cargar la página. Como esa función no devuelve otra función, el botón quedaría sin ese manejador. En el atributo HTML, en cambio, `onclick="saludar()"` contiene código que se ejecuta al pulsar.

### Quitar un manejador

`removeEventListener(tipo, manejador)` quita el registro. El segundo argumento tiene que ser **la misma función** que se pasó a `addEventListener`, no una función nueva con el mismo texto.

```javascript
function avisar() {
  console.log("Clic");
}

boton.addEventListener("click", avisar);
boton.removeEventListener("click", avisar);
```

El registro se añade y se retira durante la carga. Al pulsar después, no aparece `Clic`. Deben coincidir el elemento, el tipo, la referencia a la función y el modo de captura. Si usaste `true` como tercer argumento, úsalo también al retirar el registro.

Una flecha escrita otra vez es otra función. Este par **no** desregistra nada: el `removeEventListener` no encuentra el manejador que se añadió.

```javascript
boton.addEventListener("click", () => {
  console.log("Clic");
});

boton.removeEventListener("click", () => {
  console.log("Clic");
});
```

Si más adelante vas a quitar el manejador, declara la función con nombre y pasa ese nombre a los dos métodos.

## 5.1.4. El objeto `event`

Al llamar al manejador, el navegador le pasa un argumento: el objeto del evento. El nombre del parámetro lo eliges tú. El habitual es `event`.

```javascript
boton.addEventListener("click", (event) => {
  console.log(event.type); // "click"
});
```

Si la función no declara el parámetro, el aviso existe igual: simplemente no lo usas. Hace falta declararlo cuando vas a leer el tipo, el destino o a cancelar la acción por defecto.

| Propiedad / método | Qué aporta en este apartado |
| --- | --- |
| `type` | La cadena del tipo: `"click"` |
| `target` | El elemento donde ocurrió el suceso |
| `currentTarget` | El elemento que tiene **este** manejador |
| `preventDefault()` | Cancela la acción predeterminada si el evento admite cancelación |
| `stopPropagation()` | Corta el recorrido que le falta al evento por el árbol |

Un clic de ratón aporta también la posición del puntero. Un evento de teclado indica qué tecla se ha pulsado. Esos datos van con el tipo de evento, en el apartado 5.2. Aquí bastan las cinco filas de la tabla.

### `target` y `currentTarget`

No siempre coinciden. El manejador puede estar en un padre, y el clic en un hijo.

Conserva el HTML de `eventos.html`. Prueba primero el botón y después el texto «Zona de la caja».

```javascript
caja.addEventListener("click", (event) => {
  console.log("target", event.target);
  console.log("currentTarget", event.currentTarget);
});
```

- Clic en el **botón**: `target` es el botón (ahí ocurrió) y `currentTarget` es `#caja` (ahí está el manejador).
- Clic en el **hueco del `div`**, fuera del botón: los dos son `#caja`.

`currentTarget` es el elemento sobre el que llamaste a `addEventListener`. `target` es el elemento de más adentro que recibió el clic.

## 5.1.5. La acción por defecto: `preventDefault`

Algunos eventos traen una acción del propio navegador, además de tu manejador:

- un enlace abre la URL de `href`;
- el envío de un formulario puede llevarte a la página de destino (apartado 5.5).

`preventDefault()` permite cancelar la acción predeterminada de un evento cancelable. El evento sigue su recorrido. Prueba el enlace que ya está en `eventos.html`.

```javascript
enlace.addEventListener("click", (event) => {
  event.preventDefault();
  console.log("Clic en el enlace");
});
```

Pulsa «Ir al resultado». El mensaje aparece y la dirección no cambia. Ahora comenta solo `event.preventDefault();`, abre de nuevo `eventos.html` sin fragmento y pulsa el enlace. El mensaje vuelve a aparecer y la dirección termina en `#salida`. Aunque el párrafo ya estuviera a la vista, el cambio de dirección permite comprobar la acción del navegador.

En un formulario se usa igual, sobre el evento `submit`, para revisar los datos sin recargar. El ejemplo completo está en el [apartado 5.5](validacion.md).

## 5.1.6. El recorrido por el árbol

Piensa en el botón de `eventos.html`. Aunque hay un único clic, la caja que lo contiene puede recibir el aviso en dos momentos. En este esquema se muestran solo los dos elementos que vamos a observar.

```text
1. Captura     caja     ↓   hacia el botón
2. Destino       botón  ●   donde se hizo clic
3. Burbuja     caja     ↑   regreso por los antepasados
```

1. **Captura.** El evento recorre los antepasados hacia el destino. En la caja se ejecutan los manejadores registrados con el tercer argumento `true`.
2. **Destino.** Se ejecutan los manejadores del elemento pulsado. Si los hay de ambos tipos, primero se atienden los de captura y luego los demás.
3. **Burbuja.** El clic vuelve por los antepasados. En la caja se ejecutan los manejadores registrados sin tercer argumento o con `false`. No todos los tipos de evento burbujean.

En el propio botón, un manejador sin tercer argumento se ejecuta en el destino. En la caja, para ese mismo clic, se ejecuta en la burbuja.

### Burbuja

```javascript
caja.addEventListener("click", () => {
  console.log("caja");
});

boton.addEventListener("click", () => {
  console.log("boton");
});
```

Clic en el botón. La consola muestra:

```text
boton
caja
```

Primero el manejador del destino, después el del padre. El clic «sube». Clic en el hueco de `#caja`, sin tocar el botón: solo sale `caja`. El manejador del botón no se ejecuta, porque el suceso no ocurrió en el botón.

Por eso un manejador en el padre ve los clics de sus hijos. `event.target` dice cuál fue el hijo. `event.currentTarget` sigue siendo el padre.

### Captura

El tercer argumento `true` registra el manejador en la bajada:

```javascript
caja.addEventListener("click", () => {
  console.log("1. caja, bajando");
}, true);

boton.addEventListener("click", () => {
  console.log("2. boton");
});

caja.addEventListener("click", () => {
  console.log("3. caja, subiendo");
});
```

Clic en el botón. El orden es el de los números: primero la caja, de camino hacia abajo; luego el botón; luego la caja, de camino hacia arriba. El mismo `div` puede tener un manejador en cada fase.

Antes de probar, predice qué pasará si quitas el `true` del primer registro. Los dos manejadores de la caja esperarán a la burbuja. Verás primero el mensaje 2 y después el 1 y el 3. El texto «bajando» habrá quedado desactualizado, pues es solo una etiqueta escrita por nosotros.

### `stopPropagation`

Detiene la propagación hacia otros elementos. No deshace lo ya ejecutado ni impide que terminen los demás manejadores de esa misma fase en ese elemento. Tampoco cancela por sí solo la acción predeterminada.

```javascript
boton.addEventListener("click", (event) => {
  console.log("boton");
  event.stopPropagation();
});

caja.addEventListener("click", () => {
  console.log("caja");
});
```

Clic en el botón: solo sale `boton`. La burbuja no llega a `#caja`.

`preventDefault()` y `stopPropagation()` hacen cosas distintas. Conviene no cambiar uno por el otro:

| Método | Qué corta |
| --- | --- |
| `preventDefault()` | La acción del navegador (abrir el enlace, enviar el formulario) |
| `stopPropagation()` | El paso a otros elementos del recorrido, tanto en captura como en burbuja |

## Las tres formas, juntas

| Forma | Ejemplo | Qué recordar |
| --- | --- | --- |
| Atributo HTML | `onclick="saludar()"` | Criterio **a)**. Un solo manejador, código dentro de la etiqueta |
| Propiedad | `boton.onclick = saludar` | Un solo manejador. La segunda asignación sustituye a la primera |
| `addEventListener` | `boton.addEventListener("click", saludar)` | Forma de trabajo. Varios manejadores. El tipo va sin `on` |

```javascript
function saludar() {
  console.log("hola");
}

boton.addEventListener("click", saludar);
```

## Errores frecuentes

| Qué se ve | Qué ha pasado |
| --- | --- |
| `TypeError: Cannot read properties of null` | `getElementById` no encontró el elemento. El script está antes del botón, o el `id` no coincide |
| El clic no hace nada y no hay error | El tipo se escribió `"onclick"` en `addEventListener`, o el atributo dice `onclick="saludar"` sin `()` |
| Solo se ejecuta el último manejador | Se usó `boton.onclick = …` dos veces. Hay que usar `addEventListener` |
| `removeEventListener` no quita nada | Se pasó otra función, aunque el texto sea igual. Revisa la referencia a la función y el modo de captura |
| Sale el mensaje del hijo y también el del padre | Si el padre escucha en burbuja, es el comportamiento esperado. Usa `stopPropagation()` en el hijo solo si necesitas detener la subida |
| El enlace sigue su destino después del `console.log` | Falta `event.preventDefault()` |

## Caso práctico resuelto: turno de preguntas del aula

Durante una exposición hay tiempo para **tres preguntas**. Cada clic en «Pedir turno» reserva una plaza. Al completar las tres, el botón debe dejar de reservar. «Nueva ronda» vuelve a abrir el turno. Queremos distinguir los clics que se producen en la zona de preguntas de las reservas que realmente se aceptan.

Guarda este ejemplo completo en un archivo nuevo llamado `turnos.html`. No necesitas conexión a Internet. Antes de ejecutarlo, piensa qué debería pasar en el cuarto clic y qué ocurriría si pulsaras dos veces seguidas «Nueva ronda».

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Turno de preguntas</title>
</head>
<body>
  <h1>Turno de preguntas</h1>
  <div id="zona">
    Zona de preguntas
    <button id="pedir" type="button">Pedir turno</button>
  </div>
  <button id="reiniciar" type="button">Nueva ronda</button>
  <p id="estado">Reservas: 0 de 3</p>

  <script>
    const zona = document.getElementById("zona");
    const pedir = document.getElementById("pedir");
    const reiniciar = document.getElementById("reiniciar");
    const estado = document.getElementById("estado");
    const limite = 3;
    let reservas = 0;

    function reservar() {
      reservas++;
      estado.textContent = "Reservas: " + reservas + " de " + limite;
      console.log("Reserva " + reservas);

      if (reservas === limite) {
        estado.textContent += ". Turno completo";
        // Dejamos de admitir reservas, pero la zona sigue escuchando.
        pedir.removeEventListener("click", reservar);
      }
    }

    function nuevaRonda() {
      reservas = 0;
      estado.textContent = "Reservas: 0 de " + limite;
      // Usamos la misma función para evitar registros duplicados.
      pedir.addEventListener("click", reservar);
    }

    function registrarClic(event) {
      console.log(event.type, event.target.id, event.currentTarget.id);
    }

    pedir.addEventListener("click", reservar);
    reiniciar.addEventListener("click", nuevaRonda);
    zona.addEventListener("click", registrarClic);
  </script>
</body>
</html>
```

### Lectura del resultado

Al cargar el archivo se preparan las variables y los tres registros. Ninguna plaza está ocupada. Abre la consola y realiza estas acciones en orden. Cada mensaje de consola aparece en una línea independiente.

| Acción | Texto de la página | Mensajes nuevos en la consola, en orden |
| --- | --- | --- |
| Pulsar «Pedir turno» | `Reservas: 1 de 3` | `Reserva 1` y `click pedir zona` |
| Pulsarlo de nuevo | `Reservas: 2 de 3` | `Reserva 2` y `click pedir zona` |
| Pulsarlo por tercera vez | `Reservas: 3 de 3. Turno completo` | `Reserva 3` y `click pedir zona` |
| Pulsarlo por cuarta vez | `Reservas: 3 de 3. Turno completo` | Solo `click pedir zona` |
| Pulsar el texto «Zona de preguntas» | `Reservas: 3 de 3. Turno completo` | Solo `click zona zona` |
| Pulsar dos veces «Nueva ronda» | `Reservas: 0 de 3` | Ninguno |
| Volver a pedir turno | `Reservas: 1 de 3` | `Reserva 1` y `click pedir zona` |

**¿Por qué aparece `click pedir zona`?** El manejador de la caja recibe un evento de tipo `click`. Su destino es `pedir` y el elemento cuyo manejador se ejecuta en ese momento es `zona`. Si pulsas el texto directamente dentro del `div`, ambos identificadores son `zona`.

**¿Por qué queda un mensaje en el cuarto clic?** En el tercero se retiró `reservar` del botón. El botón sigue recibiendo clics y el evento sigue subiendo hasta la caja. Quitar el registro del botón no retira el de la caja.

**¿Por qué el reinicio no genera ese mensaje?** El botón «Nueva ronda» está fuera de `zona`. Además, registrar otra vez la misma función `reservar` con las mismas condiciones no crea una segunda reserva por clic.

!!! example "Cambia una sola línea"
    En el último registro añade `true` como tercer argumento, recarga y pide turno. Ahora verás `click pedir zona` antes de `Reserva 1`. La caja escucha durante la captura. El contador sigue aumentando una sola vez.

## Ejercicio propuesto: votación para el próximo taller

### Contexto

El grupo elige entre un taller de fotografía y otro de robótica. Una persona recoge las preferencias pulsando el botón correspondiente por cada voto. Al cerrar la votación, los resultados deben quedar fijos hasta que se abra otra ronda. La consola ayudará a comprobar si un clic ha llegado a la urna aunque la votación esté cerrada.

### Datos de partida

Crea `votacion.html` con esta estructura dentro del `body`. Guarda el código JavaScript en `votacion.js`, en la misma carpeta. El texto «Urna» pertenece directamente al `div` y también se puede pulsar.

```html
<div id="urna">
  Urna
  <button type="button" id="foto">Fotografía</button>
  <button type="button" id="robot">Robótica</button>
</div>
<button type="button" id="cerrar">Cerrar votación</button>
<button type="button" id="abrir">Nueva votación</button>
<p id="resultado">Fotografía: 0. Robótica: 0. Abierta.</p>
<script src="votacion.js"></script>
```

### Requisitos obligatorios

1. **Reconocer el modelo (RA5.a).** Explica en un comentario cuándo se ejecutaría `onclick="votarFoto()"` y qué diferencia hay entre pasar `votarFoto` y escribir `votarFoto()` al registrar la función. Mantén el HTML de partida sin atributos de evento.
2. **Registrar los votos (RA5.d).** Localiza los elementos con `document.getElementById`. Crea un contador por opción y una función con nombre para cada botón de voto. Usa `addEventListener` con `"click"`. Cada pulsación válida suma exactamente un voto a la opción elegida.
3. **Mostrar el estado (RA5.d).** Actualiza `resultado` con `textContent`. Muestra siempre ambos recuentos y la palabra «Abierta» o «Cerrada». No hace falta calcular el ganador.
4. **Cerrar y reabrir (RA5.b y RA5.d).** Al cerrar, retira con `removeEventListener` los dos manejadores de voto y conserva los recuentos. «Nueva votación» debe ponerlos a cero y volver a registrar las mismas funciones, incluso si la votación ya estaba abierta. Los botones seguirán habilitados para poder observar los clics.
5. **Observar la propagación (RA5.b).** Registra en `urna` un manejador que escriba en consola `event.type`, `event.target.id` y `event.currentTarget.id`, en ese orden. Debe permanecer activo en ambas situaciones. Pulsar el texto «Urna» no suma votos.
6. **Probar y documentar (RA5.h).** Comenta por qué reutilizas las mismas funciones al cerrar y reabrir. Comprueba los casos de la tabla y explica por qué un clic puede aparecer en consola sin cambiar el recuento.

### Pistas de diseño

Separa la tarea de contar de la de mostrar el resultado. Puedes reutilizar una función para escribir el párrafo después de cada cambio. Antes de programar, dibuja el `div` y coloca dentro o fuera cada botón. ¿Qué clics pasarán por la urna? ¿Qué ocurriría si detuvieras la propagación en cada botón de voto?

### Casos que debes probar

Haz las pruebas en orden, sin recargar la página. Las columnas numéricas indican los votos acumulados. La última columna recoge solo los mensajes nuevos de la urna.

| Acción | Fotografía | Robótica | Estado | Consola de la urna |
| --- | ---: | ---: | --- | --- |
| Abrir el archivo | 0 | 0 | Abierta | Ninguno |
| Pulsar «Fotografía» dos veces | 2 | 0 | Abierta | `click foto urna` dos veces |
| Pulsar «Robótica» | 2 | 1 | Abierta | `click robot urna` |
| Pulsar el texto «Urna» | 2 | 1 | Abierta | `click urna urna` |
| Cerrar dos veces | 2 | 1 | Cerrada | Ninguno |
| Pulsar «Robótica» y luego «Fotografía» | 2 | 1 | Cerrada | `click robot urna` y `click foto urna` |
| Pulsar «Nueva votación» dos veces | 0 | 0 | Abierta | Ninguno |
| Pulsar «Robótica» una vez | 0 | 1 | Abierta | `click robot urna` |
| Pulsar «Nueva votación» sin cerrar | 0 | 0 | Abierta | Ninguno |

### Entrega

Entrega `votacion.html` y `votacion.js` comentado. Adjunta la tabla con tus resultados y una captura donde se vean la votación cerrada, los recuentos y los mensajes de los clics posteriores al cierre. Indica en dos o tres frases qué has comprobado sobre el destino y la propagación.
