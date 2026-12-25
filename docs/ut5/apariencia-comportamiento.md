---
title: 5.4 Apariencia y comportamiento
tags:
  - JavaScript
  - DWEC
  - RA5
---

# 5.4. Modificación de apariencia y comportamiento

En una página de gestión puedes solicitar un alta o una baja. Si eliges «Baja», ¿basta con poner en gris los campos del alta? Haz esta prueba mental. Has escrito un nombre, cambias de opción y pulsas «Enviar». ¿Debería viajar ese nombre? ¿A qué página debería llegar la petición?

En el [apartado 5.3](formularios.md) aprendiste a leer los controles. Ahora vas a **coordinar lo que se ve, lo que se puede editar y lo que se envía**. Trabajarás especialmente el criterio **e)** del [RA5](ra5.md) y practicarás la programación de manejadores y la documentación de pruebas (**d** y **h**).

| Decisión | Herramienta | Qué cambia |
| --- | --- | --- |
| ¿Qué opción está elegida? | `checked` en una casilla o `value` en una lista | El dato que consulta el programa para decidir. |
| ¿Cómo indicamos el modo? | `classList` y `textContent` | El estilo y el mensaje visible. |
| ¿Qué campos se pueden usar? | `disabled` en un `fieldset` | La edición y la participación del grupo en el envío. |
| ¿Adónde irán los datos? | `action` y `method` del formulario | El destino y la forma de envío. |

!!! tip "Material para practicar sin conexión"
    [Descarga los ejemplos y la plantilla del ejercicio](../assets/ut5/5-4-formularios.zip). Descomprime el ZIP antes de abrir los archivos. También puedes escribirlos siguiendo los ejemplos de esta página. Utiliza datos ficticios en las pruebas.

## 5.4.1. Apariencia: agrupar y marcar el modo

`<fieldset>` reúne controles relacionados. Su primer `<legend>` da nombre al grupo y ayuda a entender qué tienen en común sus campos. El navegador suele dibujar un recuadro, pero la agrupación sigue teniendo sentido aunque cambiemos el borde con CSS.

### Archivos de la primera prueba

En una carpeta nueva llamada `gestion` prepara tres archivos. Si conservas el `alta.html` del 5.3, déjalo en su propia carpeta. Aquí ese nombre identifica una página de destino distinta.

**Archivo `alta.html`**

```html
<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8"><title>Alta</title></head>
<body>
  <h1>Página de alta</h1>
  <p>Comprueba en la dirección qué datos han llegado.</p>
  <a href="gestion.html">Volver a gestión</a>
</body>
</html>
```

**Archivo `baja.html`**

```html
<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8"><title>Baja</title></head>
<body>
  <h1>Página de baja</h1>
  <p>Comprueba que el nombre del alta no aparece en la dirección.</p>
  <a href="gestion.html">Volver a gestión</a>
</body>
</html>
```

Estas páginas son destinos de prueba. Permiten observar la navegación y los datos de GET. No crean ni eliminan registros. En esta simulación la baja únicamente sirve para comprobar que se omiten los datos del alta.

**Archivo `gestion.html`**

Guarda el documento completo. Los apartados siguientes explican fragmentos de este archivo. No vuelvas a pegarlos dentro del script.

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Gestión de altas y bajas</title>
  <style>
    form { padding: 1em; }
    .modo-alta { background-color: #e7f6ec; }
    .modo-baja { background-color: #fdecec; }
  </style>
</head>
<body>
  <h1>Gestión de altas y bajas</h1>
  <form id="gestion" action="baja.html" method="get">
    <label>
      <input type="checkbox" id="es-alta" name="alta" value="si">
      Es un alta
    </label>
    <p id="modo">Modo baja</p>

    <fieldset id="datos-alta" disabled>
      <legend>Datos del alta</legend>
      <label for="nombre">Nombre</label>
      <input id="nombre" name="nombre" required>
    </fieldset>

    <button type="submit">Enviar</button>
    <button type="button" id="otro">Enviar desde JavaScript</button>
    <button type="button" id="limpiar">Restablecer</button>
  </form>

  <script>
    const form = document.getElementById("gestion");
    const alta = document.getElementById("es-alta");
    const datos = document.getElementById("datos-alta");
    const modo = document.getElementById("modo");
    const otro = document.getElementById("otro");
    const limpiar = document.getElementById("limpiar");

    function refrescar() {
      if (alta.checked) {
        form.classList.remove("modo-baja");
        form.classList.add("modo-alta");
        modo.textContent = "Modo alta";
        datos.disabled = false;
        form.action = "alta.html";
      } else {
        form.classList.remove("modo-alta");
        form.classList.add("modo-baja");
        modo.textContent = "Modo baja";
        datos.disabled = true;
        form.action = "baja.html";
      }
    }

    alta.addEventListener("change", refrescar);

    otro.addEventListener("click", function () {
      form.requestSubmit();
    });

    limpiar.addEventListener("click", function () {
      form.reset();
      refrescar();
    });

    // Preparar el formulario antes del primer clic.
    refrescar();
  </script>
</body>
</html>
```

### El grupo desactivado

Abre `gestion.html`. Intenta escribir en «Nombre» y llegar al campo con Tab. Después marca «Es un alta» y repite. La casilla está **fuera del grupo** para que siempre puedas cambiar de modo.

- `datos.disabled = true` desactiva los controles del grupo. No se pueden editar, quedan fuera de la navegación con Tab y se omiten al recoger los datos. El campo obligatorio desactivado tampoco bloquea el envío.
- `datos.disabled = false` retira el bloqueo del grupo. Un control que tenga su propio atributo `disabled` seguirá desactivado.
- Desactivar un grupo conserva lo que ya se había escrito. Escribe «Alex», desmarca la casilla y vuelve a marcarla **sin enviar**. El nombre reaparece disponible para editarlo.

Hay una excepción al bloqueo del grupo. Los controles que estén dentro del primer `legend` del `fieldset` quedan fuera de ese bloqueo. En los ejemplos usaremos el `legend` solo como título.

!!! example "Distingue lo que ves de lo que se envía"
    Escribe «Alex» en modo alta y cambia a baja. Aunque sigas viendo «Alex», el nombre queda excluido. Si solo hubieras cambiado el fondo con CSS, el campo seguiría activo. Un campo de texto `readonly` con nombre, en cambio, sí aportaría su valor, como viste en el 5.3.

### El color

El script cambia las clases con `classList.add` y `classList.remove`, operaciones que puedes repasar en [la UT3](../ut3/document.md). El CSS asigna un color a cada clase. Al añadir una clase no se elimina automáticamente la anterior, por eso quitamos la del otro modo. En JavaScript escribimos `"modo-alta"` sin el punto del selector CSS.

El párrafo indica el modo con palabras. Si alguien no distingue los colores o imprime la página en blanco y negro, seguirá sabiendo qué operación está seleccionada.

### Una función para mantener el formulario coherente

| Momento | Qué ejecuta el programa | Motivo |
| --- | --- | --- |
| Al abrir la página | `refrescar()` | La página necesita un estado inicial antes de cualquier interacción. |
| Al marcar o desmarcar | `alta.addEventListener("change", refrescar)` registra la reacción. El navegador llama a `refrescar` en cada cambio. | La apariencia, el grupo y el destino deben cambiar juntos. |
| Después de restablecer | `form.reset()` y después `refrescar()` | Primero se recuperan los valores iniciales y luego se vuelve a leer la casilla. |

Recuerda la diferencia del [5.1](modelo-eventos.md). En `addEventListener` pasas la referencia `refrescar`. Al final del script escribes `refrescar()` porque quieres ejecutar la función en ese momento.

Si cambias la casilla mediante código, `change` no se dispara por esa asignación. Con `gestion.html` abierto, prueba estas dos líneas en la consola, una cada vez.

```javascript
alta.checked = true;
refrescar();
```

La primera marca la casilla. Solo después de la segunda coinciden también el texto, el color, el estado del grupo y el destino.

## 5.4.2. A dónde se envía

`form.action` indica la dirección de destino y `form.method` indica el método. En el ejemplo solo cambia el destino. Conservamos GET para leer los datos en la barra de direcciones. Cambiar a POST no permitiría guardar datos en estas páginas HTML estáticas.

Para comprobar qué destino está preparado, marca o desmarca la casilla y ejecuta en la consola de `gestion.html`:

```javascript
console.log(form.action);
console.log(form.method);
console.log(datos.disabled);
```

Aunque hayas asignado `"alta.html"`, al leer `form.action` obtendrás la dirección completa. Si has abierto el archivo en tu equipo comenzará por `file:///`. Fíjate en el nombre del archivo al final.

### Qué llega a cada página

Tras cada navegación usa «Volver a gestión» y comprueba la casilla antes de la prueba siguiente.

| Estado al pulsar «Enviar» | Resultado esperado |
| --- | --- |
| Baja, casilla sin marcar | Se abre `baja.html` sin datos de alta. Algunos navegadores muestran un `?` final vacío. |
| Alta, nombre vacío | El navegador solicita el nombre y permaneces en `gestion.html`. |
| Alta, nombre `Alex` | La dirección termina en `alta.html?alta=si&nombre=Alex`. |
| Alta, escribir `Alex`, cambiar a baja y enviar | Se abre `baja.html` sin `alta` ni `nombre`, aunque el nombre se viera antes de enviar. |

En modo alta, `alta=si` procede de `name="alta"` y `value="si"`. Si omites el atributo `value` de esa casilla marcada, obtendrás `alta=on`. Sin marcar no aporta ningún par.

**¿Por qué actualizamos en `change` y no esperamos a `submit`?** El navegador comprueba los controles antes de disparar `submit` en un envío normal. Si un campo obligatorio vacío sigue activo por error, podría impedir que se ejecutara el manejador que intentaba desactivarlo. Por eso preparamos el grupo cuando se elige el modo.

Aquí dejamos que el navegador cambie de página. En el caso resuelto usaremos `event.preventDefault()` para examinar los datos sin navegar.

## 5.4.3. Enviar y borrar desde el script

### Solicitar el envío

En `gestion.html` hay dos formas de solicitar un envío normal. Una utiliza el botón de tipo `submit`. La otra utiliza el botón de tipo `button` cuyo manejador ejecuta `form.requestSubmit()`.

La tabla supone que la validación del navegador está activa y que nadie cancela el envío. El nombre solo es obligatorio cuando su grupo está habilitado.

| Acción | Alta con nombre vacío | Alta con nombre válido |
| --- | --- | --- |
| Pulsar «Enviar» | Se bloquea antes del evento `submit`. | Se dispara `submit` y se navega. |
| Llamar a `form.requestSubmit()` | También se bloquea antes de `submit`. | Se dispara `submit` y se navega. |
| Llamar a `form.submit()` | Omite las comprobaciones y el evento `submit`. | También envía directamente sin disparar `submit`. |

`requestSubmit()` solicita el envío del formulario. No simula el clic en un botón concreto. Si quieres que la misma lógica atienda el botón normal, Intro en un campo y la petición desde JavaScript, colócala en el evento `submit` del formulario.

!!! warning "Dos métodos con nombres parecidos"
    `form.submit()` se salta los manejadores de `submit`. Por tanto, un `preventDefault()` dentro de esos manejadores nunca llega a ejecutarse. En las prácticas usa `requestSubmit()` cuando necesites pedir un envío normal desde JavaScript. No lo llames desde el propio manejador de `submit` porque volverías a solicitar el envío.

### Restablecer valores y recuperar el modo

«Restablecer» es de tipo `button`. El programa decide en qué orden realiza las dos operaciones.

```javascript
form.reset();
refrescar();
```

1. `form.reset()` dispara el evento `reset` **antes** de restaurar los valores. Si nadie cancela el evento, se recuperan los valores iniciales de los controles. En esta página se desmarca la casilla y se vacía el nombre.
2. Cuando termina el método, `refrescar()` lee la casilla ya restaurada. Actualiza el mensaje, las clases, el bloqueo del grupo y la dirección.

Un botón `type="reset"` sirve para restablecer los controles por sí solo. Esa operación no dispara `change` en la casilla ni deshace los cambios que hicimos en `action`, las clases o el párrafo. En el [5.3](formularios.md) bastaba con escribir un mensaje fijo en el evento `reset`. Aquí necesitamos leer el valor **después** de restablecerlo.

## Errores frecuentes

| Qué observas | Qué comprobar |
| --- | --- |
| La página empieza sin modo hasta el primer clic. | Llama a `refrescar()` una vez al final del script. |
| No puedes volver a activar el grupo. | Comprueba que el control que decide el modo no quede bloqueado dentro del grupo. |
| El fondo cambia, pero los datos siguen viajando. | El CSS solo ha cambiado la presentación. Comprueba `disabled`. |
| La casilla se marca desde JavaScript y la página sigue igual. | Llama a la función de actualización después de cambiar `checked`. |
| El navegador no sale de la página. | Comprueba los campos obligatorios, el tipo del botón y si algún manejador cancela el envío. |
| `form.requestSubmit` o `form.reset` no funciona como método. | Evita dar a un control el mismo `name` o `id` que a un método del formulario. |
| Al restablecer se conserva el modo anterior. | Lee los valores después de `form.reset()`, no durante el evento `reset`. |

## Caso práctico resuelto: inscripción en un taller de fotografía

El instituto ofrece un taller en dos modalidades. Para asistir al centro hay que elegir un **aula**. Para participar a distancia hay que elegir una **franja de conexión**. El nombre del equipo se utiliza en ambos casos.

Queremos que el formulario indique la modalidad con texto y color, que se pueda editar solo el grupo correspondiente y que la vista previa permita comprobar qué datos se enviarían. Al cambiar de modalidad conservaremos las elecciones anteriores por si el equipo cambia de opinión.

Guarda el documento como `taller.html`. El botón «Preparar ficha» muestra una simulación local. Como cancelamos la navegación, no hacen falta páginas de destino ni un servidor.

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Taller de fotografía</title>
  <style>
    form { padding: 1em; }
    .presencial { background-color: #e7f6ec; }
    .distancia { background-color: #e8efff; }
  </style>
</head>
<body>
  <h1>Taller de fotografía</h1>
  <form id="taller">
    <p>
      <label for="equipo">Equipo</label>
      <input id="equipo" name="equipo" required>
    </p>
    <label for="modalidad">Modalidad</label>
    <select id="modalidad" name="modalidad">
      <option value="centro" selected>Presencial</option>
      <option value="online">A distancia</option>
    </select>
    <p id="aviso"></p>

    <fieldset id="grupoAula">
      <legend>Asistencia al centro</legend>
      <label for="aula">Aula</label>
      <select id="aula" name="aula">
        <option value="A1">A1</option>
        <option value="B2">B2</option>
      </select>
    </fieldset>

    <fieldset id="grupoConexion" disabled>
      <legend>Conexión a distancia</legend>
      <label for="hora">Hora de conexión</label>
      <select id="hora" name="hora">
        <option value="16:00">16:00</option>
        <option value="18:00">18:00</option>
      </select>
    </fieldset>

    <button type="submit">Preparar ficha</button>
    <button type="button" id="inicio">Restablecer</button>
  </form>
  <p id="resultado">Sin ficha.</p>

  <script>
    const taller = document.getElementById("taller");
    const modalidad = document.getElementById("modalidad");
    const grupoAula = document.getElementById("grupoAula");
    const grupoConexion = document.getElementById("grupoConexion");
    const aviso = document.getElementById("aviso");
    const resultado = document.getElementById("resultado");
    const inicio = document.getElementById("inicio");

    function ajustarModalidad() {
      if (modalidad.value === "centro") {
        taller.classList.remove("distancia");
        taller.classList.add("presencial");
        grupoAula.disabled = false;
        grupoConexion.disabled = true;
        aviso.textContent = "Presencial. Elige un aula.";
      } else {
        taller.classList.remove("presencial");
        taller.classList.add("distancia");
        grupoAula.disabled = true;
        grupoConexion.disabled = false;
        aviso.textContent = "A distancia. Elige una hora.";
      }
    }

    function prepararFicha(event) {
      event.preventDefault();
      // FormData solo recoge el grupo activo y los datos comunes.
      const datos = new FormData(taller);
      const equipo = datos.get("equipo");

      if (datos.get("modalidad") === "centro") {
        resultado.textContent = equipo + " - Presencial - Aula " + datos.get("aula");
      } else {
        resultado.textContent = equipo + " - A distancia - " + datos.get("hora");
      }

      console.log("Aula:", datos.get("aula"));
      console.log("Hora:", datos.get("hora"));
    }

    function volverAlInicio() {
      taller.reset();
      ajustarModalidad();
      resultado.textContent = "Sin ficha.";
    }

    modalidad.addEventListener("change", ajustarModalidad);
    taller.addEventListener("submit", prepararFicha);
    inicio.addEventListener("click", volverAlInicio);

    // Si se edita algún dato, la ficha anterior ya no es válida.
    taller.addEventListener("input", function () {
      resultado.textContent = "Sin ficha.";
    });

    ajustarModalidad();
  </script>
</body>
</html>
```

### Lectura del resultado

Abre la consola con ++f12++. Ejecuta estas pruebas **en orden y sin recargar**. La última columna recoge solo los mensajes nuevos de cada paso.

| Acción | Estado o resultado visible | Consola |
| --- | --- | --- |
| 1. Abrir la página | Fondo verde, aula A1 disponible, hora bloqueada y «Sin ficha.». | Sin mensajes |
| 2. Pulsar «Preparar ficha» sin equipo | El navegador solicita el equipo. | Sin mensajes |
| 3. Escribir `Faro`, elegir B2 y preparar la ficha | `Faro - Presencial - Aula B2` | `Aula: B2` y `Hora: null` |
| 4. Cambiar a «A distancia» | Fondo azul, aula bloqueada, hora disponible y «Sin ficha.». | Sin mensajes |
| 5. Elegir 18:00 y preparar la ficha | `Faro - A distancia - 18:00` | `Aula: null` y `Hora: 18:00` |
| 6. Volver a «Presencial» y preparar la ficha | `Faro - Presencial - Aula B2` | `Aula: B2` y `Hora: null` |
| 7. Cambiar a «A distancia» y pulsar «Restablecer» | Equipo vacío, modalidad presencial, aula A1, hora 16:00 bloqueada y «Sin ficha.». | Sin mensajes |

**¿Por qué aparece `null` en lugar de la hora inicial?** La hora sigue seleccionada en el control, pero el grupo está desactivado. Al construir `FormData` no se crea la entrada `hora`. Puedes comparar el valor visible del control con el resultado de `datos.get("hora")`.

**¿Por qué vuelve a aparecer B2 en el paso 6?** Cambiar de modalidad bloquea un grupo y habilita el otro. Solo en el último paso llamamos a `reset()`, que devuelve ambas listas a sus opciones iniciales.

**¿Por qué el manejador de `input` está en el formulario?** El aviso de edición de un campo sube hasta el formulario por burbuja, como en el [5.1](modelo-eventos.md). Podemos retirar la ficha anterior con un único manejador. La acción de preparar una nueva ficha se reserva para `submit`.

!!! example "Comprueba una predicción"
    En una copia del archivo comenta solo la línea `grupoAula.disabled = true;`. Recarga, escribe «Faro», pasa a distancia y prepara la ficha. ¿Qué valor registra ahora la consola para el aula? El color puede ser correcto aunque estén entrando datos de ambos grupos. Recupera la línea al terminar.

## Ejercicio propuesto: recogida o reparto de material

### Contexto

El centro presta material para las actividades de clase. El equipo puede recogerlo en conserjería o pedir que se lo lleven a su aula. El envío debe abrir una página distinta en cada modalidad. El nombre del equipo y el material viajan siempre. El aula y la planta solo tienen sentido cuando hay reparto.

En esta práctica **sí habrá navegación**. Utiliza GET con datos inventados para comprobar las decisiones del programa en la dirección del navegador.

### Datos de partida

Crea una carpeta `material` con estos cuatro archivos o utiliza la plantilla del ZIP. El fichero `material.js` queda para que lo completes tú.

| Archivo | Contenido |
| --- | --- |
| `material.html` | Formulario, estilos de los dos modos y enlace al script al final del `body`. |
| `material.js` | Funciones y registros de eventos. |
| `recogida.html` | Título «Recogida en conserjería» y enlace a `material.html`. |
| `reparto.html` | Título «Reparto en el aula» y enlace a `material.html`. |

Este es el contenido de partida de `material.html`. Observa qué controles están fuera del grupo y qué opciones aparecen seleccionadas al abrir.

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Préstamo de material</title>
  <style>
    form { padding: 1em; }
    .recogida { background-color: #fff3d4; }
    .reparto { background-color: #e8efff; }
  </style>
</head>
<body>
  <h1>Préstamo de material</h1>
  <form id="pedido" method="get" action="recogida.html">
    <p>
      <label for="equipo">Equipo</label>
      <input id="equipo" name="equipo" required>
    </p>
    <label for="material">Material</label>
    <select id="material" name="material">
      <option value="cable">Cable</option>
      <option value="camara">Cámara</option>
    </select>
    <p>
      <label>
        <input type="checkbox" id="llevar" name="reparto" value="si">
        Llevar al aula
      </label>
    </p>
    <p id="mensaje"></p>
    <fieldset id="destino" disabled>
      <legend>Datos del reparto</legend>
      <label for="aula">Aula</label>
      <input id="aula" name="aula" required>
      <label for="planta">Planta</label>
      <select id="planta" name="planta">
        <option value="0">Baja</option>
        <option value="1">Primera</option>
      </select>
    </fieldset>
    <button type="submit">Enviar</button>
    <button type="button" id="alternativo">Enviar desde JavaScript</button>
    <button type="button" id="restablecer">Restablecer</button>
  </form>
  <script src="material.js"></script>
</body>
</html>
```

### Requisitos obligatorios

1. **Preparar los elementos (RA5.e).** Utiliza `document.getElementById` para obtener los elementos que necesitas. Mantén los nombres y los valores del HTML de partida.
2. **Aplicar el modo (RA5.e).** Crea una función que consulte `checked` y ajuste en conjunto la clase del formulario, el texto de `mensaje`, la propiedad `disabled` del grupo y la dirección `action`. Debe quedar una sola clase de modo activa.
3. **Recogida.** Con la casilla desmarcada se aplica `recogida`, aparece «Recogida en conserjería», se desactiva el grupo y el destino es `recogida.html`.
4. **Reparto.** Con la casilla marcada se aplica `reparto`, aparece «Reparto en el aula», se habilita el grupo y el destino es `reparto.html`. No borres el aula ni la planta al cambiar de modo.
5. **Reaccionar y enviar (RA5.d).** Ejecuta la función al inicio y cada vez que cambie la casilla. Conserva el envío normal del primer botón. El segundo debe solicitarlo mediante `requestSubmit()`. Ambos deben respetar `required` y abrir la página correcta.
6. **Restablecer (RA5.d y RA5.e).** Recupera los valores iniciales con `reset()` y sincroniza el modo después. El reinicio debe mantenerte en `material.html`.
7. **Documentar (RA5.h).** Comenta por qué la casilla está fuera del grupo y por qué el botón alternativo no utiliza `submit()`. Registra el resultado de cada prueba.

### Pistas de diseño

- Empieza por el modo de recogida. Comprueba con Tab qué campos reciben el foco. Cambiar el fondo no basta para desactivar un grupo.
- Antes de navegar, compara el valor de `action` con el texto de `mensaje`. ¿Se refieren a la misma modalidad?
- Vuelve a leer la diferencia entre el evento `submit` y el método `submit()`. En el caso del taller se quería permanecer en la página. Aquí interesa comprobar la URL de destino.

### Casos que debes probar

Empieza cada fila abriendo de nuevo `material.html` con sus valores iniciales. Puedes pulsar «Restablecer» antes de cada prueba salvo la primera. Cuando se indica un envío, comprueba también el título de la página de destino.

| Prueba | Acciones | Resultado esperado |
| --- | --- | --- |
| 1 | Abrir sin tocar nada. | Recogida, fondo amarillo claro, grupo desactivado y material «Cable». |
| 2 | Pulsar «Enviar» sin escribir el equipo. | El navegador solicita el equipo. No se navega. |
| 3 | Escribir `Faro` y pulsar «Enviar». | `recogida.html?equipo=Faro&material=cable` |
| 4 | Escribir `Faro`, marcar «Llevar al aula» y pulsar «Enviar desde JavaScript» sin aula. | Fondo azul y grupo activo. El navegador solicita el aula. No se navega. |
| 5 | Escribir `Faro`, elegir «Cámara», activar el reparto, escribir `B2`, seleccionar «Primera» y pulsar «Enviar desde JavaScript». | `reparto.html?equipo=Faro&material=camara&reparto=si&aula=B2&planta=1` |
| 6 | Escribir `Faro`, activar el reparto, escribir `B2`, desmarcar la casilla y enviar con el botón alternativo. | `recogida.html?equipo=Faro&material=cable`. No aparecen `reparto`, `aula` ni `planta`. |
| 7 | Escribir `Faro`, activar el reparto, escribir `B2`, desmarcar y volver a marcar antes de pulsar «Enviar». | Se conserva B2. La dirección termina en `reparto.html?equipo=Faro&material=cable&reparto=si&aula=B2&planta=0`. |
| 8 | Elegir «Cámara», escribir `Faro`, activar el reparto, escribir `B2`, elegir «Primera» y restablecer. | Equipo y aula vacíos, cable, planta baja, casilla desmarcada, grupo bloqueado, modo de recogida y destino `recogida.html`. |
| 9 | Alternar varias veces la casilla, dejarla desmarcada, escribir `Sol` y pulsar Intro en el campo del equipo. | `recogida.html?equipo=Sol&material=cable`. Solo hay una navegación. |

### Entrega

Entrega los cuatro archivos de la carpeta `material` y una copia de la tabla con tus resultados. Añade capturas de las pruebas 5 y 6 donde se vean las direcciones. Explica por qué el aula puede conservar el valor `B2` en la pantalla y, sin embargo, quedar fuera del envío.
