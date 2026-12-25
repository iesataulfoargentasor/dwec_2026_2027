---
title: 5.5 Validación y envío
tags:
  - JavaScript
  - DWEC
  - RA5
---

# 5.5. Validación y envío

Un alumno pulsa «Enviar» y la página no cambia. ¿Ha fallado el botón? Puede que el navegador haya detectado un dato obligatorio vacío, que JavaScript haya cancelado el envío o que el programa solo quisiera mostrar un resumen. En este apartado aprenderás a distinguir las tres situaciones.

**Validar** consiste en comprobar que los datos cumplen las reglas de la actividad. **Enviar** consiste en dirigirlos al destino del formulario. Es posible validar sin enviar. También es posible que dos campos válidos por separado sean incompatibles entre sí.

El objetivo principal del [RA5](ra5.md) es aquí el criterio **f)**, validar formularios mediante eventos. Aplicarás también el manejo de eventos (**d**), la lectura de controles (**e**) y las pruebas documentadas (**h**). Las expresiones regulares se reservan para el [apartado 5.6](expresiones-regulares.md).

!!! tip "Archivos para trabajar sin conexión"
    [Descarga los ejemplos y la plantilla del ejercicio](../assets/ut5/5-5-validacion.zip). Descomprime el ZIP y abre el archivo HTML de cada carpeta. Si prefieres escribir el código, cada ejemplo funciona por separado. Utiliza datos ficticios. El envío GET deja los valores visibles en la dirección del navegador.

La validación en el navegador ayuda a la persona que rellena el formulario. En una aplicación real el servidor debe volver a comprobar los datos antes de utilizarlos, porque una petición puede llegar sin haber pasado por esta página.

## 5.5.1. El evento `submit` decide si se envía

Recupera el [formulario del 5.4](apariencia-comportamiento.md). Al pulsar «Enviar», el navegador puede revisar los controles **antes** de llamar a tu manejador. Esta es la secuencia de un envío normal con la validación automática activada.

```text
Botón de envío, Intro en un campo que permite enviar o requestSubmit()
    ↓
¿Se cumplen las restricciones HTML?
    No → el navegador señala el error y no se dispara submit.
    Sí → se dispara submit en el formulario.
             ↓
         ¿El manejador llama a event.preventDefault()?
             Sí → la página permanece abierta.
             No → el navegador continúa con el envío.
```

El manejador se registra en el formulario. Así puede responder tanto al botón como al envío con Intro desde un cuadro de texto. Pulsar Intro dentro de un `textarea` normalmente introduce una línea nueva.

| Forma de iniciar el envío | ¿Comprueba las restricciones automáticamente? | ¿Se ejecuta el manejador de `submit`? |
| --- | --- | --- |
| Botón de envío o `requestSubmit()` en un formulario normal | Sí | Solo si se superan las comprobaciones. |
| Los mismos métodos con `novalidate` en el formulario | No | Sí. El programa decide qué comprobar. |
| `form.submit()` | No | No. Omite también el aviso a los manejadores. |

### Qué hacen `return` y `preventDefault()`

En páginas antiguas puedes encontrar `onsubmit="return validar()"`. En ese atributo HTML, devolver `false` cancela el envío. Si se escribe `onsubmit="validar()"` falta el `return` que comunica el resultado al navegador.

Con `addEventListener` el navegador no utiliza el valor devuelto por el manejador para cancelar el envío. Estas tres instrucciones tienen cometidos diferentes:

| Instrucción | Efecto |
| --- | --- |
| `return false;` dentro de una función de comprobación | Devuelve un resultado lógico a quien la llamó. |
| `event.preventDefault();` dentro del manejador | Cancela el envío de ese intento. El resto del código puede continuar. |
| `return;` dentro del manejador | Termina la ejecución de esa función. Por sí solo no cancela el envío. |

En el ejemplo siguiente, `validar()` responde a una pregunta y el manejador de `submit` utiliza esa respuesta para tomar la decisión. Si todo es correcto basta con dejar que continúe el envío. No hay que llamar otra vez a `requestSubmit()` dentro del manejador.

## 5.5.2. Las comprobaciones del temario

### Validación manual de un alta

Crea una carpeta nueva llamada `alta` y guarda en ella `alta.html` y `alta.js`. No necesitas el archivo de alta de los apartados anteriores. Vamos a comprobar los campos en este orden.

| Campo | Regla de esta práctica |
| --- | --- |
| Nombre | Debe quedar algún carácter después de quitar los espacios de los extremos. |
| Edad | Número entero de 1 a 120, escrito solo con cifras. |
| Fecha de la actividad | Día, mes y año escritos con cifras. Debe ser una fecha real entre los años 2000 y 2099, ambos incluidos. |
| Condiciones | La casilla tiene que estar marcada. |

La fecha corresponde a la actividad, no al nacimiento. Los límites de edad y año son decisiones de este ejemplo. Hemos elegido campos de texto para poder probar también entradas como `veinte` o `2.5`.

**Archivo `alta.html`**

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Alta en una actividad</title>
</head>
<body>
  <h1>Alta en una actividad</h1>
  <form id="alta" method="get" novalidate>
    <p>
      <label for="nombre">Nombre</label>
      <input id="nombre" name="nombre" required>
    </p>
    <p>
      <label for="edad">Edad (1 a 120)</label>
      <input id="edad" name="edad" type="text" required>
    </p>
    <fieldset>
      <legend>Fecha de la actividad (2000 a 2099)</legend>
      <label for="dia">Día</label>
      <input id="dia" name="dia" size="2" required>
      <label for="mes">Mes</label>
      <input id="mes" name="mes" size="2" required>
      <label for="ano">Año</label>
      <input id="ano" name="ano" size="4" required>
    </fieldset>
    <p>
      <label>
        <input id="condiciones" name="condiciones" type="checkbox" value="si" required>
        Acepto las condiciones de la actividad
      </label>
    </p>
    <p id="errores" role="alert"></p>
    <button type="submit">Enviar</button>
    <button type="reset">Restablecer</button>
  </form>
  <script src="alta.js"></script>
</body>
</html>
```

El atributo `novalidate` desactiva la comprobación automática durante el envío. Seguimos indicando qué campos son obligatorios con `required`, pero aquí será JavaScript quien elija el mensaje y el campo al que devolver el foco. `role="alert"` ayuda a que los lectores de pantalla anuncien el aviso cuando cambie.

**Archivo `alta.js`**

```javascript
const form = document.getElementById("alta");
const nombre = document.getElementById("nombre");
const edad = document.getElementById("edad");
const dia = document.getElementById("dia");
const mes = document.getElementById("mes");
const ano = document.getElementById("ano");
const condiciones = document.getElementById("condiciones");
const errores = document.getElementById("errores");

function mostrarError(campo, mensaje) {
  errores.textContent = mensaje;
  campo.focus();
  return false;
}

function soloCifras(texto) {
  if (texto === "") {
    return false;
  }
  for (let i = 0; i < texto.length; i++) {
    if (texto[i] < "0" || texto[i] > "9") {
      return false;
    }
  }
  return true;
}

function validaFecha() {
  const d = dia.value.trim();
  const m = mes.value.trim();
  const a = ano.value.trim();

  if (!soloCifras(d) || Number(d) < 1 || Number(d) > 31) {
    return mostrarError(dia, "Escribe un día entre 1 y 31.");
  }
  if (!soloCifras(m) || Number(m) < 1 || Number(m) > 12) {
    return mostrarError(mes, "Escribe un mes entre 1 y 12.");
  }
  if (!soloCifras(a) || a.length !== 4 || Number(a) < 2000 || Number(a) > 2099) {
    return mostrarError(ano, "Escribe cuatro cifras para el año, de 2000 a 2099.");
  }

  // Date cuenta los meses desde cero. Comparamos la fecha con lo escrito.
  const fecha = new Date(Number(a), Number(m) - 1, Number(d));
  if (fecha.getFullYear() !== Number(a) ||
      fecha.getMonth() !== Number(m) - 1 ||
      fecha.getDate() !== Number(d)) {
    return mostrarError(dia, "La fecha indicada no existe.");
  }
  return true;
}

function validar() {
  errores.textContent = "";
  nombre.value = nombre.value.trim();
  edad.value = edad.value.trim();

  if (nombre.value === "") {
    return mostrarError(nombre, "Escribe un nombre.");
  }
  if (!soloCifras(edad.value) || Number(edad.value) < 1 || Number(edad.value) > 120) {
    return mostrarError(edad, "Escribe una edad entera de 1 a 120.");
  }
  if (!validaFecha()) {
    return false;
  }
  if (!condiciones.checked) {
    return mostrarError(condiciones, "Debes aceptar las condiciones.");
  }
  return true;
}

form.addEventListener("submit", function (event) {
  if (!validar()) {
    event.preventDefault();
  }
});

form.addEventListener("reset", function () {
  errores.textContent = "";
});
```

### Cómo se decide dónde parar

1. **Nombre.** `trim()` devuelve una copia del texto sin espacios en los extremos. La asignación a `nombre.value` conserva el resultado para el envío. Un nombre formado por tres espacios se convierte en `""`.
2. **Edad.** `Number("")` produce `0`. Además, expresiones como `"2.5"` y `"1e2"` se pueden convertir en números, pero no cumplen la regla de escribir solo cifras. El bucle revisa los caracteres antes de comprobar los límites. Con `||` basta con que falle una condición para entrar en el bloque de error.
3. **Fecha.** El 31 de abril supera la prueba de día entre 1 y 31. Sin embargo, `new Date(2027, 3, 31)` ajusta la fecha al 1 de mayo. Por eso comparamos el año, el mes y el día resultantes con los introducidos. Si utilizas un único `input type="date"`, el navegador ya controla el calendario.
4. **Condiciones.** `checked` indica si se ha marcado la casilla. `value` contiene `"si"` aunque la casilla esté desmarcada.

Si hay varios errores, `mostrarError` escribe el primero y usa `focus()` para dirigir al usuario al campo. La línea `return mostrarError(...)` devuelve `false` y detiene la función actual. En el caso de la fecha, `validar` también debe devolver `false` al recibir ese resultado. Finalmente, el manejador cancela el envío.

### Prueba de escritorio y comprobación en el navegador

Parte de `Alex`, edad `18`, fecha `28/2/2026` y condiciones aceptadas. Modifica solo el dato de cada fila y recupera el resto de valores antes del siguiente intento.

| Dato que cambias | Qué debe ocurrir |
| --- | --- |
| Nombre con tres espacios | Aviso de nombre y foco en el nombre. |
| Edad vacía, `0`, `-2`, `2.5`, `1e2`, `veinte` o `121` | Aviso de edad y foco en la edad. |
| Mes `13` o año `2100` | Aviso en el mes o en el año, respectivamente. |
| `31/4/2027` o `29/2/2026` | Fecha inexistente. El foco vuelve al día. |
| Desmarcar la casilla | Aviso de condiciones y foco en la casilla. |
| `29/2/2028` | Envío permitido. El año 2028 es bisiesto. |
| Edad `1` o `120` con los demás datos correctos | Ambos extremos están permitidos. |

Sin `action`, el envío GET vuelve a la misma página. Si usas los datos de partida, la dirección terminará así:

```text
alta.html?nombre=Alex&edad=18&dia=28&mes=2&ano=2026&condiciones=si
```

El resultado visible es la dirección. Ninguna aplicación está guardando el alta. Un intento fallido después de uno correcto no borra los parámetros antiguos de la URL. Para comprobarlo, observa si la dirección **cambia**.

## 5.5.3. Lo que el navegador comprueba solo

Guarda este segundo ejemplo como `nativa.html`. Aquí el formulario no lleva `novalidate`. Abre la consola con ++f12++ y pulsa «Continuar» con los dos campos vacíos.

```html
<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8"><title>Validación HTML</title></head>
<body>
  <h1>Solicitud de plazas</h1>
  <form id="plazas">
    <label for="correo">Correo</label>
    <input id="correo" name="correo" type="email" required>
    <label for="cantidad">Plazas (1 a 4)</label>
    <input id="cantidad" name="cantidad" type="number" min="1" max="4" step="1" required>
    <button type="submit">Continuar</button>
  </form>
  <p id="resultado"></p>

  <script>
    const plazas = document.getElementById("plazas");
    const resultado = document.getElementById("resultado");

    plazas.addEventListener("input", function () {
      resultado.textContent = "";
    });

    plazas.addEventListener("submit", function (event) {
      // En esta demostración solo queremos observar cuándo llega submit.
      event.preventDefault();
      console.log("Se ha ejecutado submit");
      resultado.textContent = "Datos válidos. Solicitud de prueba sin enviar.";
    });
  </script>
</body>
</html>
```

Con los campos vacíos verás el aviso del navegador y no habrá mensaje en consola. Escribe `alex@example.org` y prueba primero con 5 plazas y luego con 4. Solo con 4 se alcanza el manejador. El texto exacto del aviso automático depende del navegador y del idioma.

### Restricciones y propiedades de `validity`

El objeto `campo.validity` permite consultar qué regla falla. Son propiedades booleanas. En las siguientes filas, `true` indica que existe el problema descrito.

| Propiedad | Cuándo vale `true` | Ejemplo |
| --- | --- | --- |
| `valueMissing` | Falta un dato obligatorio. | `required` en un texto vacío o en una casilla sin marcar. |
| `typeMismatch` | El texto no encaja en el formato de correo o URL. | `alex` en `type="email"`. |
| `badInput` | El navegador no puede convertir la entrada al tipo esperado. | Un número incompleto si el navegador permite introducirlo. |
| `rangeUnderflow` / `rangeOverflow` | Se incumple `min` o `max`. | 0 o 5 cuando se admiten de 1 a 4 plazas. |
| `stepMismatch` | Se incumple el salto establecido. | 2,5 plazas cuando el mínimo es 1 y `step="1"`. |
| `tooShort` / `tooLong` | La edición del usuario incumple `minlength` o `maxlength`. | Dos caracteres cuando se piden al menos tres. El navegador suele impedir superar el máximo. |
| `customError` | Sigue activo un mensaje de error personalizado. | Se llamó a `setCustomValidity` con texto. |

`campo.validity.valid` funciona al revés. Vale `true` si no se incumple ninguna restricción. Un campo opcional puede quedar vacío aunque tenga `minlength`. Por otra parte, en un campo de texto `required` por sí solo no descarta una cadena de espacios.

### Consultar el resultado o mostrar el aviso

En `nativa.html` escribe 5 en «Plazas» y ejecuta estas instrucciones en la consola, una cada vez.

```javascript
const cantidad = document.getElementById("cantidad");
console.log(cantidad.validity.rangeOverflow);
console.log(cantidad.checkValidity());
cantidad.reportValidity();
```

La primera consulta muestra `true` y la segunda `false`. La última devuelve `false` y solicita al navegador que presente el problema. Cambia el valor a 4 y repite las últimas tres líneas.

| Herramienta | Para qué sirve |
| --- | --- |
| `campo.validity` | Consultar las restricciones sin solicitar un aviso. |
| `campo.checkValidity()` | Comprobar un control y obtener un booleano sin mostrar el aviso automático. |
| `form.checkValidity()` | Comprobar el conjunto de controles sujetos a validación. |
| `campo.reportValidity()` o `form.reportValidity()` | Comprobar y pedir al navegador que muestre los problemas. |

Tanto `checkValidity()` como `reportValidity()` pueden disparar el evento `invalid` en los controles que fallan. No hace falta llamar a ambos seguidos si lo que quieres es comprobar y mostrar el aviso. Basta con `reportValidity()`.

## 5.5.4. Un mensaje propio en el globo

`campo.setCustomValidity("mensaje")` deja el campo en estado de error. Ese mensaje continúa activo aunque se modifique el valor. Para retirarlo hay que llamar a `campo.setCustomValidity("")`. Limpiar el mensaje personalizado no elimina las demás restricciones, como `required`.

Guarda este ejemplo independiente como `longitud.html`. Usamos un DNI **ficticio** para comprobar solo la longitud. El formulario no envía datos. La estructura de ocho cifras y una letra y el cálculo de la letra correcta se trabajarán en el [5.6](expresiones-regulares.md#dni).

```html
<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8"><title>Comprobar la longitud</title></head>
<body>
  <h1>Prueba de longitud con datos ficticios</h1>
  <form id="prueba" novalidate>
    <label for="dni">DNI ficticio (9 caracteres)</label>
    <input id="dni" name="dni" required>
    <button type="submit">Comprobar</button>
    <button type="reset">Restablecer</button>
  </form>
  <p id="resultado"></p>

  <script>
    const prueba = document.getElementById("prueba");
    const dni = document.getElementById("dni");
    const resultado = document.getElementById("resultado");

    function limpiar() {
      dni.setCustomValidity("");
      resultado.textContent = "";
    }

    dni.addEventListener("input", limpiar);
    prueba.addEventListener("reset", limpiar);

    prueba.addEventListener("submit", function (event) {
      event.preventDefault();
      limpiar();
      const texto = dni.value.trim();

      if (texto === "") {
        dni.setCustomValidity("Escribe un dato de prueba.");
      } else if (texto.length !== 9) {
        dni.setCustomValidity("Escribe exactamente 9 caracteres.");
      }

      if (prueba.reportValidity()) {
        resultado.textContent = "Longitud correcta. Falta comprobar el formato y la letra.";
      }
    });
  </script>
</body>
</html>
```

1. Envía el campo vacío. Con `novalidate` se alcanza el manejador y aparece el mensaje propio al llamar a `reportValidity()`.
2. Escribe `ABC`. Al editar se limpia el error anterior. Al comprobar aparece el mensaje de longitud.
3. Escribe `ABCDEFGHI`. Tiene nueve caracteres y supera esta comprobación, aunque evidentemente no es un DNI válido. Esto demuestra el límite de la regla.
4. Pulsa «Restablecer». Se borra el resultado y se retira cualquier error personalizado. El campo vacío sigue siendo obligatorio.

También se pueden preparar mensajes personalizados durante `input` sin usar `novalidate`. En tal caso deben estar actualizados **antes** de la comprobación automática. Si dejas un error antiguo y solo intentas borrarlo en `submit`, el navegador puede impedir que llegues a ese manejador.

## Errores frecuentes

| Qué observas | Qué revisar |
| --- | --- |
| `validar()` devuelve `false` y la página cambia. | Con `addEventListener` debes cancelar el envío con `event.preventDefault()`. |
| No aparece el primer mensaje de consola de `submit`. | Una restricción HTML puede haber impedido el envío. Comprueba también que el botón sea de envío. |
| El programa acepta un nombre de tres espacios. | Usa `trim()` antes de comprobar el texto. |
| Una edad vacía acaba convertida en cero. | Comprueba el vacío antes de llamar a `Number`. |
| El 31 de abril se convierte en mayo. | Compara los componentes del objeto `Date` con la entrada original. |
| Siempre aparece el último error. | Detén la función con `return` después de comunicar el primer fallo. |
| La corrección de un dato no elimina el globo anterior. | Limpia el error con `setCustomValidity("")` y vuelve a comprobar la regla. |
| Se ha usado `form.submit()` y se omiten los avisos. | Para solicitar el envío normal desde JavaScript utiliza `requestSubmit()`. |

## Caso práctico resuelto: reserva de ordenadores

El aula dispone de 12 ordenadores. Un grupo puede compartir equipos, pero no puede reservar más ordenadores que participantes. ¿Qué pasará si tres personas piden cuatro ordenadores? Ambos números están entre 1 y 12. Para detectar el problema hay que **comparar los dos campos**.

Guarda el siguiente archivo como `reserva.html`. El objetivo es revisar la petición y mostrar un resumen. No se guarda ninguna reserva.

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Reserva de ordenadores</title>
</head>
<body>
  <h1>Reserva de ordenadores</h1>
  <p>Todos los campos son obligatorios. Se puede compartir ordenador.</p>
  <form id="reserva" novalidate>
    <p>
      <label for="grupo">Nombre del grupo</label>
      <input id="grupo" required>
    </p>
    <p>
      <label for="personas">Participantes (1 a 12)</label>
      <input id="personas" type="number" min="1" max="12" step="1" required>
    </p>
    <p>
      <label for="equipos">Ordenadores (1 a 12)</label>
      <input id="equipos" type="number" min="1" max="12" step="1" required>
    </p>
    <label><input id="acepto" type="checkbox" required> Acepto las normas</label>
    <p>
      <button type="submit">Revisar reserva</button>
      <button type="reset">Restablecer</button>
    </p>
  </form>
  <p id="resumen" role="status"></p>

  <script>
    const reserva = document.getElementById("reserva");
    const grupo = document.getElementById("grupo");
    const personas = document.getElementById("personas");
    const equipos = document.getElementById("equipos");
    const resumen = document.getElementById("resumen");

    function limpiar() {
      grupo.setCustomValidity("");
      equipos.setCustomValidity("");
      resumen.textContent = "";
    }

    reserva.addEventListener("input", limpiar);
    reserva.addEventListener("reset", limpiar);

    reserva.addEventListener("submit", function (evento) {
      evento.preventDefault(); // Esta página solo muestra una vista previa.
      limpiar();

      const nombre = grupo.value.trim();
      if (grupo.value !== "" && nombre === "") {
        grupo.setCustomValidity("Escribe un nombre que no sean solo espacios.");
      }

      // Compara los números solo si ambos cumplen las reglas del HTML.
      if (personas.validity.valid && equipos.validity.valid) {
        if (Number(equipos.value) > Number(personas.value)) {
          equipos.setCustomValidity("Pide como máximo un equipo por participante.");
        }
      }

      if (!reserva.reportValidity()) {
        return;
      }

      resumen.textContent = "Grupo " + nombre + ". Participantes " +
        personas.value + ". Ordenadores " + equipos.value + ". Reserva sin enviar.";
    });
  </script>
</body>
</html>
```

### Lectura del resultado

1. `novalidate` permite que el manejador de `submit` empiece incluso con campos vacíos. `preventDefault()` mantiene la vista previa en pantalla.
2. `limpiar()` borra los avisos propios y el resumen anterior. Si corriges el número de participantes, puede desaparecer el error de ordenadores aunque no hayas tocado ese campo. Por eso escuchamos `input` en el formulario completo.
3. Un nombre vacío ya incumple `required`. Si únicamente contiene espacios, `trim()` permite detectarlo. El nombre recortado se usa también en el resumen.
4. Si pides 4 equipos para 3 personas, JavaScript asocia el error a `equipos`. Convertimos los valores con `Number` porque, como texto, `"4" > "10"` da `true`.
5. `reportValidity()` comprueba todos los controles, incluida la casilla de las normas. Si encuentra un error, el `return` impide escribir el resumen.

Prueba estas acciones **en orden** y conserva los datos entre intentos. Pulsa «Revisar reserva» después de cada cambio salvo en las dos últimas filas.

| Paso | Acción | Qué debes observar |
| --- | --- | --- |
| 1 | Escribe tres espacios, 3 participantes, 4 equipos y acepta las normas. | El primer aviso aparece en el nombre. |
| 2 | Escribe Aula Norte. | Se indica que sobran equipos. |
| 3 | Cambia solo los participantes a 10. | Aparece el resumen de 10 participantes y 4 equipos. |
| 4 | Desmarca las normas. | El navegador pide marcar la casilla. |
| 5 | Acepta las normas y escribe 12 en ambos números. | El límite está incluido y aparece el resumen. |
| 6 | Cambia los equipos a 13 sin pulsar el botón. | El resumen desaparece al editar. |
| 7 | Pulsa «Restablecer». | Se vacían los campos y el resumen. La casilla queda desmarcada. |

## Ejercicio propuesto: inscripción en una visita

### Contexto

Una visita al museo admite grupos de hasta 12 personas, contando al alumnado y al profesorado acompañante. Debes impedir que se envíen inscripciones incorrectas. Cuando la solicitud sea válida, deja que el navegador abra la página de confirmación.

### Datos de partida

Utiliza la carpeta `visita` del ZIP o crea estos archivos en la misma carpeta. El HTML de partida lleva `novalidate` para que puedas gestionar los avisos desde JavaScript. **Antes de programar**, prueba el envío vacío. ¿Por qué llegas a la página de confirmación a pesar de los atributos `required`?

**Archivo `visita.html`**

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Visita al museo</title>
</head>
<body>
  <h1>Visita al museo</h1>
  <p>Todos los campos son obligatorios. Máximo 12 personas en total.</p>
  <form id="visita" action="confirmacion.html" method="get" novalidate>
    <p>
      <label for="clase">Grupo</label>
      <input id="clase" name="clase" required>
    </p>
    <p>
      <label for="alumnos">Alumnado (1 a 11)</label>
      <input id="alumnos" name="alumnos" required>
    </p>
    <p>
      <label for="docentes">Docentes (1 a 3)</label>
      <input id="docentes" name="docentes" required>
    </p>
    <label>
      <input id="permiso" name="permiso" type="checkbox" value="si" required>
      Confirmo que tenemos autorización
    </label>
    <p id="errores" role="alert"></p>
    <button type="submit">Enviar inscripción</button>
    <button type="reset">Restablecer</button>
  </form>
  <script src="visita.js"></script>
</body>
</html>
```

**Archivo `confirmacion.html`**

```html
<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8"><title>Confirmación</title></head>
<body>
  <h1>Has llegado a la página de confirmación</h1>
  <p>Comprueba los datos en la dirección del navegador. No se ha guardado la inscripción.</p>
  <a href="visita.html">Volver a la inscripción</a>
</body>
</html>
```

**Archivo `visita.js`**. Escribe aquí tu solución. Mantén los campos numéricos como entradas de texto para practicar la comprobación manual de cifras del apartado 5.5.2.

### Requisitos obligatorios

1. **RA5.d y RA5.e**. Localiza los elementos con `document.getElementById` y escucha `submit` en el formulario. La validación debe funcionar tanto con el botón como con Intro desde un campo de texto.
2. **RA5.f**. Comprueba por orden el grupo, el alumnado, los docentes, el total y la autorización. El grupo no puede quedar vacío al quitar los espacios de los extremos. Para ambas cantidades admite solo cifras del 0 al 9 tras quitar los espacios exteriores. Aplica los límites indicados en el HTML.
3. **RA5.f**. Si la suma supera 12, indica cuántas personas sobran y sitúa el foco en el campo del alumnado. En los demás errores dirige el foco al control correspondiente.
4. **RA5.f**. Ante el primer fallo cancela el envío, muestra un único mensaje orientativo en `errores` y conserva los datos. Si todo es correcto, permite el envío GET normal a `confirmacion.html`.
5. **RA5.d**. Al restablecer, borra el aviso y deja que el navegador recupere los valores iniciales.
6. **RA5.h**. Documenta las pruebas e indica qué has corregido si algún resultado no coincide.

### Pistas de diseño

- Puedes reutilizar `soloCifras`. Comprueba el texto antes de convertirlo. Piensa qué ocurriría con `Number("1e1")`.
- Antes de sumar, recuerda la diferencia entre `"9" + "2"` y `9 + 2`.
- El caso resuelto detenía todos los envíos para mostrar una vista previa. Aquí necesitas decidir en qué momento llamar a `preventDefault()`.
- Usa `checked` para la autorización. La propiedad `value` contiene el texto que se enviaría si se marca la casilla.

### Casos que debes probar

Parte en cada fila de **DAW2, 10 alumnos, 2 docentes y autorización marcada**. Cambia únicamente lo indicado.

| Prueba | Cambio | Resultado esperado |
| --- | --- | --- |
| 1 | Ninguno. Envía con Intro. | Se abre `confirmacion.html?clase=DAW2&alumnos=10&docentes=2&permiso=si`. |
| 2 | Grupo con espacios y alumnado vacío. | Primero se señala el grupo. Al corregirlo y reenviar, se señala el alumnado. |
| 3 | Alumnado igual a `0`, `12`, `2.5` o `1e1`, en intentos separados. | Se rechazan los cuatro valores en el campo del alumnado. |
| 4 | Docentes igual a `0`, `4` o `dos`. | Se señala el campo de docentes en los tres intentos. |
| 5 | 11 alumnos y 3 docentes. | Sobran 2 personas. El foco vuelve al alumnado. |
| 6 | 9 alumnos y 3 docentes. | Se acepta el total de 12. |
| 7 | 1 alumno y 1 docente. | Se aceptan ambos mínimos. |
| 8 | Desmarca la autorización. | Se impide el envío y se señala la casilla. |
| 9 | Provoca un error y pulsa «Restablecer». | Desaparecen el mensaje y los datos. La casilla queda desmarcada. |

### Entrega

Entrega la carpeta `visita` comprimida con los dos HTML, `visita.js` y un archivo `pruebas.txt`. Para cada prueba anota los datos, el resultado esperado y el observado. Incluye la dirección obtenida en un envío correcto y explica en una frase por qué la página de confirmación por sí sola no demuestra que se hayan validado los datos.
