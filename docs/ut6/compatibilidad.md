---
title: 6.7 Compatibilidad entre navegadores
tags:
  - JavaScript
  - DWEC
  - RA6
---

# 6.7. Programar para distintas implementaciones

En el [apartado 6.6](diferencias-navegadores.md) comprobaste que un campo de tipo `week` puede funcionar como un campo de texto. En ese caso, escribir «viernes» basta para superar la restricción `required`. **¿Cómo puede el centro ofrecer las mismas semanas de reserva a todo el alumnado?**

El [criterio RA6.g](ra6.md) pide programar aplicaciones que funcionen en navegadores con diferentes implementaciones del modelo. El objetivo es que dos personas puedan completar la misma tarea, aunque utilicen controles con distinto aspecto.

| En el 6.6 identificabas una diferencia | En el 6.7 tomas una decisión y la compruebas |
| --- | --- |
| El tipo pedido es `week`, pero la propiedad `type` devuelve `text`. | Ofreces una lista de semanas válidas. |
| Un método no está disponible en el objeto. | Utilizas otra operación del DOM que produce el resultado necesario. |
| El aspecto del selector cambia según el equipo. | Comparas el valor obtenido y la respuesta del programa con las mismas entradas. |

!!! tip "Material para practicar sin conexión"
    [Descarga los ejemplos y la plantilla del ejercicio](../assets/ut6/6-7-compatibilidad.zip). Descomprime todo el ZIP y abre `index.html` en el navegador. Consulta `apuntes.md` y `pruebas.txt` en el editor. No necesitas instalar bibliotecas ni iniciar un servidor.

## Qué no copies como plantilla

El material de 2013 incluía código para elegir entre `XMLHttpRequest` y `ActiveXObject` al realizar peticiones en versiones antiguas de Internet Explorer. El interés de ese ejemplo está en el razonamiento. Antes de llamar a una función que podría faltar, el programa comprobaba si estaba disponible y elegía una alternativa.

En esta práctica trabajaremos con el DOM de la página. Podemos aplicar la misma idea sin realizar peticiones de red ni instalar software antiguo.

| Práctica que puede dar problemas | Por qué | Qué hacer en esta unidad |
| --- | --- | --- |
| Elegir la solución buscando «Chrome» o «Firefox» en `navigator.userAgent`. | El nombre no indica por sí solo si esa versión implementa la operación. | Comprueba la característica concreta que necesitas. |
| Ocultar el único control disponible antes de comprobar el sustituto. | Si falla el script, el usuario puede quedarse sin ninguna opción. | Prepara una opción básica en HTML y activa la mejora cuando sea utilizable. |
| Repetir todas las reglas de validación en cada alternativa. | Si las reglas cambian, resulta fácil actualizar solo una versión. | Obtén un valor común y pásalo por la misma validación. |
| Ver que la página se abre y darla por probada. | El fallo puede aparecer al pulsar un botón o al introducir un dato límite. | Prueba el proceso completo y documenta el resultado. |

## Detección de características

### Qué se comprueba en cada caso

La **detección de características** consiste en preguntar al objeto por la operación que vas a utilizar. Antes de elegir la comprobación, decide si necesitas una propiedad, un método o un comportamiento concreto.

| Pregunta | Comprobación | Qué permite afirmar |
| --- | --- | --- |
| ¿El documento ofrece un método para registrar eventos? | `typeof document.addEventListener === "function"` | Se puede llamar a ese método en `document`. |
| ¿El elemento dispone de la propiedad `classList`? | `"classList" in elemento` | La propiedad existe en el objeto o se hereda. |
| ¿La lista ofrece `replaceChildren` como función? | `typeof lista.replaceChildren === "function"` | Podemos utilizar ese método en la lista. |
| ¿El campo reconoce el tipo semana? | `campo.type === "week"` después de solicitar ese tipo | El navegador reconoce ese estado del control. El aspecto del selector puede variar. |

Los nombres `elemento`, `lista` y `campo` de la tabla representan objetos que hay que localizar o crear antes de consultarlos. Si `document.getElementById` devuelve `null`, revisa el identificador y el momento de carga. El hecho de que falte un elemento del HTML no demuestra que falte una función del navegador.

En el [6.5](eventos-dom.md) delegaste clics en una lista. Comprobar que existe `addEventListener` no basta para decidir si puedes delegar un evento por burbujeo. También debes saber si ese evento llega hasta el contenedor. Por ejemplo, `click` burbujea y `mouseenter` no.

### Una prueba sin modificar la página

Ejecuta estas líneas una a una en la consola de `laboratorio.html`. El campo se crea en memoria y no se inserta en el documento.

```javascript
const prueba = document.createElement("input");
prueba.type = "week";
console.log(prueba.getAttribute("type")); // Tipo solicitado
console.log(prueba.type);                 // Tipo reconocido

prueba.value = "2026-W12";
console.log(prueba.value);
prueba.value = "2026-W54";
console.log(prueba.value);
```

El atributo permite saber qué se pidió. La propiedad indica el tipo que utiliza el navegador. Al asignar `"2026-W54"`, un campo de semana que aplica las reglas de HTML descarta esa semana imposible y conserva `""`. Un campo de texto puede conservar la cadena completa.

**¿Por qué probar también una semana válida?** Si mirases únicamente el resultado vacío, podrías confundir un control que descarta todas las entradas con uno que sabe reconocer una semana. La prueba válida y la inválida aportan información complementaria. Puedes consultar la [definición del tipo semana en HTML](https://html.spec.whatwg.org/multipage/input.html#week-state-(type=week)).

### Elegir una alternativa

Una alternativa, también llamada *fallback*, es el segundo camino que permite terminar la tarea si falta la operación preferida.

```text
Objetivo: vaciar una lista sin eliminar el propio elemento ul
                         │
              ¿Existe replaceChildren?
                 ┌───────┴───────┐
                 Sí              No
                 ↓               ↓
        replaceChildren()   Retirar el primer hijo
                            hasta que no quede ninguno
                 └───────┬───────┘
                         ↓
           ¿Sigue existiendo la misma lista?
           ¿Se han eliminado todos sus hijos?
```

No hace falta comprobar todas las operaciones del DOM en cada línea. En clase tomamos como base los métodos ya utilizados en los apartados anteriores. Añadimos una alternativa concreta cuando queremos cubrir una diferencia identificada o practicar cómo se resolvería.

## Laboratorio. Vaciar una lista por dos caminos

En el [6.4](crear-modificar.md) aprendiste a vaciar un contenedor. Ahora vas a comprobar que dos soluciones producen el mismo árbol final. La casilla «Probar la alternativa» permite ejecutar el segundo camino incluso cuando el método moderno existe.

**Archivo `laboratorio.html`**

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Dos maneras de vaciar una lista</title>
  <link rel="stylesheet" href="aula.css">
  <script src="laboratorio.js" defer></script>
</head>
<body>
  <h1>Material del aula</h1>
  <ul id="lista">
    <li>Proyector</li>
    <li>Altavoces</li>
    <li>Cámara</li>
  </ul>
  <label><input id="forzar" type="checkbox"> Probar la alternativa</label>
  <button type="button" id="vaciar">Vaciar lista</button>
  <button type="button" id="recargar">Reiniciar prueba</button>
  <pre id="informe" role="status">Pulsa Vaciar lista.</pre>
</body>
</html>
```

**Archivo `aula.css`**. Se comparte con el caso resuelto y el ejercicio.

```css
body {
  max-width: 42rem;
  margin: 2rem auto;
  padding: 0 1rem;
  font-family: system-ui, sans-serif;
  color: #172f46;
}

label {
  display: block;
  margin: 0.8rem 0;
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
  margin: 0.25rem 0;
}

pre, .panel {
  background: #edf7f5;
  border-left: 0.35rem solid #14695e;
  padding: 1rem;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
```

**Archivo `laboratorio.js`**

```javascript
const lista = document.getElementById("lista");
const forzar = document.getElementById("forzar");
const vaciar = document.getElementById("vaciar");
const recargar = document.getElementById("recargar");
const informe = document.getElementById("informe");

vaciar.addEventListener("click", function () {
  const disponible = typeof lista.replaceChildren === "function";
  const antes = lista.children.length;
  let camino;

  if (disponible && !forzar.checked) {
    lista.replaceChildren();
    camino = "replaceChildren";
  } else {
    while (lista.firstChild !== null) {
      lista.removeChild(lista.firstChild);
    }
    camino = "removeChild";
  }

  const misma = document.getElementById("lista") === lista;
  const lineas = [
    "Método disponible: " + disponible,
    "Camino utilizado: " + camino,
    "Elementos antes: " + antes,
    "Nodos restantes: " + lista.childNodes.length,
    "Misma lista: " + misma
  ];
  informe.textContent = lineas.join("\n");
});

recargar.addEventListener("click", function () {
  forzar.checked = false;
  window.location.reload();
});
```

### Cómo interpretar la prueba

1. **Con la casilla desmarcada**, pulsa «Vaciar lista». El programa utiliza `replaceChildren` si está disponible.
2. Pulsa «Vaciar lista» otra vez. El programa debe terminar también cuando la lista ya está vacía.
3. Pulsa «Reiniciar prueba». Tras la recarga, marca «Probar la alternativa» y vuelve a vaciar la lista.
4. Compara los informes. En la primera ejecución de cada camino debe haber tres elementos iniciales, cero nodos restantes y la misma lista `ul`.

**¿Por qué se utiliza `firstChild` y no `firstElementChild`?** Además de los tres `li`, el archivo contiene textos de sangría. Si solo quitas los elementos, la lista parece vacía, pero quedan nodos de texto. Por eso la verificación final utiliza `childNodes.length`. El bucle vuelve a consultar el primer hijo en cada vuelta y termina cuando obtiene `null`.

La casilla cambia nuestra decisión, no las capacidades del navegador. Si el informe indica «Método disponible: true» y «Camino utilizado: removeChild», has probado voluntariamente la alternativa. Registra esa diferencia en la ficha.

## Mejora progresiva

La **mejora progresiva** parte de una página útil y añade capacidades cuando están disponibles. Para el formulario de reserva seguiremos este orden.

1. Escribe en HTML una lista de semanas que el centro admite. El usuario puede consultarla aunque no se ejecute JavaScript.
2. Comprueba si el navegador reconoce un control de semana y cómo responde ante entradas de prueba.
3. Habilita el control adecuado. El otro queda oculto y desactivado.
4. Aplica la misma regla de reserva al valor obtenido, con independencia del control utilizado.

| Situación | Qué debería poder hacer la persona |
| --- | --- |
| JavaScript está desactivado. | Consultar las semanas ofrecidas. La página indicará que la comprobación interactiva necesita JavaScript. |
| JavaScript funciona y el tipo de campo no está disponible. | Elegir una semana de la lista y comprobarla. |
| JavaScript funciona y el tipo está disponible. | Usar el control de semana o elegir la lista. |

**Ocultar y desactivar son operaciones diferentes.** `hidden` en el contenedor oculta su contenido. `disabled` en el control evita que participe en la validación del formulario y en `FormData`. Si solo ocultas un campo obligatorio, podría seguir bloqueando el envío o aportando datos. Repasa el [apartado 5.4](../ut5/apariencia-comportamiento.md).

## Librerías de terceros (temario 2.6)

El material histórico menciona bibliotecas como jQuery, que permitían utilizar una interfaz común frente a diferencias entre implementaciones. En nuestras prácticas puedes resolver la selección, los eventos y la creación de nodos con JavaScript y la API estándar del navegador.

| Idea del material original | Aplicación en esta práctica |
| --- | --- |
| Usar una biblioteca para unificar las operaciones. | Resolver primero la tarea con las herramientas del DOM que ya conoces. |
| Comparar capturas de distintos navegadores. | Añadir a la captura el tipo de control, el valor obtenido y la acción que se ha podido completar. |
| Instalar navegadores históricos o varias versiones de Internet Explorer. | Probar en navegadores disponibles del aula y documentar las versiones. |
| Incorporar un *polyfill*. | Un *polyfill* proporciona una implementación de una API ausente. En los ejemplos conservamos una alternativa local sin modificar objetos globales. |

Si encuentras `$("#lista").append(...)` en un proyecto antiguo, recuerda que `$` suele ser una función de una biblioteca. En nuestro laboratorio `document.getElementById("lista")` obtiene el elemento. Para incorporar texto literal puedes utilizar `lista.append("Texto")`. Las cadenas con marcado HTML pueden interpretarse de forma distinta según la API.

## Errores frecuentes

| Síntoma | Qué revisar |
| --- | --- |
| La función falla antes de elegir la alternativa. | Comprueba que has localizado el objeto antes de consultar sus propiedades. |
| Se ejecuta un método mientras intentas averiguar si existe. | Escribe `typeof lista.replaceChildren` sin invocar el método. |
| La alternativa funciona en teoría, pero nunca la has visto. | Añade un control de prueba o ejecuta el mismo ejemplo donde falte la característica. |
| Hay dos valores con el mismo nombre en `FormData`. | Revisa que solo el campo activo esté habilitado. |
| El navegador admite el tipo, pero la aplicación acepta fechas fuera de plazo. | Comprueba también las reglas específicas de la actividad. |
| La página muestra un resultado anterior tras cambiar de control. | Limpia el mensaje y decide qué valor debe conservarse al cambiar de modo. |

## Caso práctico resuelto: reserva semanal compatible

El centro abre el aula de informática durante las semanas 12, 13 y 15 de 2026. La semana 14 está cerrada por mantenimiento. Una persona debe poder comprobar una solicitud tanto si su navegador reconoce `week` como si utiliza un campo de texto en su lugar.

El programa no guarda ni envía reservas. Muestra una confirmación local que permite comprobar la decisión. Las opciones de la lista HTML son la referencia para saber qué semanas ofrece el centro.

### Diseño de la solución

```text
                Lista HTML con las semanas ofrecidas
                               │
                 ¿Funciona el control week?
                  ┌────────────┴────────────┐
                  Sí                        No
                  ↓                         ↓
           Campo de semana         Lista de semanas
           o lista a elección      como alternativa
                  └────────────┬────────────┘
                               ↓
                 Un único campo activo "periodo"
                               ↓
                 ¿Figura en la lista del centro?
                               ↓
                    Mensaje de comprobación
```

Conviene distinguir dos preguntas. ¿Existe la semana 14 de 2026? Sí. ¿Se puede reservar en este centro? No. El control de semana comprueba el formato. El programa comprueba además la disponibilidad.

### Archivos de partida

Utiliza `reserva.html`, `reserva.js` y el archivo `aula.css` del laboratorio.

**Archivo `reserva.html`**

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Reserva del aula de informática</title>
  <link rel="stylesheet" href="aula.css">
  <script src="reserva.js" defer></script>
</head>
<body>
  <h1>Reserva del aula de informática</h1>
  <p>Semanas abiertas de 2026: 12, 13 y 15. La semana 14 está cerrada.</p>
  <noscript>Puedes consultar la lista. Activa JavaScript para comprobar la solicitud.</noscript>
  <p id="modo">Semanas disponibles en el centro.</p>

  <div id="opciones" hidden>
    <label><input id="usarLista" type="checkbox"> Usar la lista de semanas</label>
  </div>

  <form id="reserva" novalidate>
    <div id="zonaLista">
      <label for="lista">Semana ofrecida</label>
      <select id="lista" name="periodo" required>
        <option value="">Elige una semana</option>
        <option value="2026-W12">Semana 12 de 2026</option>
        <option value="2026-W13">Semana 13 de 2026</option>
        <option value="2026-W15">Semana 15 de 2026</option>
      </select>
    </div>

    <div id="zonaSemana" hidden>
      <label for="semana">Semana de reserva</label>
      <input id="semana" name="periodo" type="week" required disabled>
    </div>

    <button id="comprobar" type="submit" disabled>Comprobar solicitud</button>
  </form>
  <p id="resultado" class="panel" role="status">Sin solicitud.</p>
</body>
</html>
```

**Archivo `reserva.js`**

```javascript
const reserva = document.getElementById("reserva");
const lista = document.getElementById("lista");
const semana = document.getElementById("semana");
const zonaLista = document.getElementById("zonaLista");
const zonaSemana = document.getElementById("zonaSemana");
const opciones = document.getElementById("opciones");
const usarLista = document.getElementById("usarLista");
const modo = document.getElementById("modo");
const comprobar = document.getElementById("comprobar");
const resultado = document.getElementById("resultado");

function admiteSemana() {
  // El campo de prueba está separado del que utilizará el usuario.
  const prueba = document.createElement("input");
  prueba.type = "week";
  if (prueba.type !== "week") {
    return false;
  }

  prueba.value = "2026-W12";
  if (prueba.value !== "2026-W12") {
    return false;
  }

  prueba.value = "2026-W54";
  return prueba.value === "";
}

const compatible = admiteSemana();

function limpiarResultado() {
  resultado.textContent = "Sin solicitud.";
}

function configurarModo() {
  const usarSemana = compatible && !usarLista.checked;

  zonaSemana.hidden = !usarSemana;
  semana.disabled = !usarSemana;
  zonaLista.hidden = usarSemana;
  lista.disabled = usarSemana;

  // Al cambiar de modo se empieza una solicitud nueva.
  semana.value = "";
  lista.value = "";
  limpiarResultado();

  if (usarSemana) {
    modo.textContent = "Modo activo: campo de semana.";
  } else if (compatible) {
    modo.textContent = "Modo activo: lista elegida por el usuario.";
  } else {
    modo.textContent = "Modo activo: lista alternativa.";
  }
}

function estaOfrecida(valor) {
  // Las opciones del HTML son la referencia también para el campo week.
  for (const opcion of lista.options) {
    if (opcion.value !== "" && opcion.value === valor) {
      return true;
    }
  }
  return false;
}

usarLista.addEventListener("change", configurarModo);
reserva.addEventListener("input", limpiarResultado);
reserva.addEventListener("change", limpiarResultado);

reserva.addEventListener("submit", function (evento) {
  evento.preventDefault();

  // El control desactivado no aporta ninguna entrada a FormData.
  const datos = new FormData(reserva);
  const periodo = datos.get("periodo");
  const activo = semana.disabled ? lista : semana;

  if (!periodo) {
    resultado.textContent = "Elige una semana válida.";
    activo.focus();
    return;
  }
  if (!estaOfrecida(periodo)) {
    resultado.textContent = "El centro no ofrece esa semana.";
    activo.focus();
    return;
  }

  resultado.textContent = "Solicitud válida para " + periodo + ". Sin enviar.";
});

// Solo se ofrece elegir entre controles si ambos funcionan.
opciones.hidden = !compatible;
usarLista.checked = false;
configurarModo();
comprobar.disabled = false;
```

### Lectura del resultado

1. **Al cargar**, `admiteSemana()` comprueba el tipo y dos asignaciones en un campo temporal. Conservamos el resultado en `compatible`. Esta prueba evalúa lo necesario para la actividad. No garantiza una interfaz gráfica concreta.
2. **Al elegir el modo**, la expresión `compatible && !usarLista.checked` exige que el control funcione y que la persona no haya pedido la lista. Si el tipo falta, la lista permanece activa.
3. **Al cambiar de modo**, se vacían ambos controles y se retira la confirmación previa. Es una decisión de diseño para evitar que parezca confirmada una solicitud de otro modo.
4. **Al pulsar el botón**, `new FormData(reserva)` recoge el valor del único control habilitado con `name="periodo"`. `novalidate` permite que el manejador muestre sus propios mensajes, incluso cuando falta la semana.
5. **Al comprobar el plazo**, la función `estaOfrecida` recorre las opciones de la lista aunque esté desactivada. Desactivar un control impide que aporte datos al envío, pero JavaScript puede seguir leyendo sus opciones.

Selecciona la semana 12 de 2026, pulsa «Comprobar solicitud» y ejecuta estas instrucciones en la consola.

```javascript
console.log(semana.getAttribute("type"), semana.type);
console.log(semana.disabled, lista.disabled);
console.log(new FormData(reserva).getAll("periodo"));
```

| Situación | `semana.disabled` | `lista.disabled` | Datos para la semana 12 |
| --- | --- | --- | --- |
| Campo de semana activo | `false` | `true` | `["2026-W12"]` |
| Lista elegida con la casilla | `true` | `false` | `["2026-W12"]` |
| Lista alternativa por falta de soporte | `true` | `false` | `["2026-W12"]` |

Si activas la lista después de la primera prueba, vuelve a elegir la semana 12. Ambas vías deben mostrar «Solicitud válida para 2026-W12. Sin enviar.». Si apareciesen dos valores en el array, revisa qué control sigue habilitado.

### Comprobaciones del caso resuelto

| Paso | Acción | Qué se espera |
| --- | --- | --- |
| 1 | Abre la página y anota el modo inicial. | Un control de reserva visible y habilitado. Si solo funciona la lista, la casilla de elección permanece oculta. |
| 2 | Intenta comprobar sin elegir nada. | Aparece un aviso y el foco pasa al control activo. |
| 3 | Elige la semana 12 de 2026 y comprueba. | Aparece el código `2026-W12` y la consola devuelve un único valor. |
| 4 | En modo semana, introduce la semana 14 de 2026. | La fecha existe, pero el centro no la ofrece. En la lista no debe figurar. |
| 5 | En un navegador que ofrezca la casilla, márcala después de una solicitud válida. | Se vacía la selección y desaparece el resultado anterior. |
| 6 | Elige la semana 15 en la lista y comprueba. | Se acepta `2026-W15`. Repite con el campo de semana si está disponible. |
| 7 | Abre el HTML sin ejecutar el script, por ejemplo quitando su etiqueta en una copia. | La lista básica se puede consultar y el botón está desactivado. |

En las pruebas de escritorio con Edge y Chrome se utilizó el campo de semana y también la lista mediante la casilla. En Firefox de pruebas se activó la lista directamente. Si tu versión reconoce el control, registra lo que observes. La casilla permite probar la alternativa sin alterar la identidad del navegador.

## Ejercicio propuesto: calendario de tutorías de prácticas

### Contexto

En el [ejercicio del 6.6](diferencias-navegadores.md#ejercicio-propuesto-calendario-de-practicas-en-empresa) investigaste cómo interpretan los navegadores los campos de mes y de fecha. Ahora el centro necesita comprobar solicitudes de tutoría de marzo, abril y junio de 2027. Mayo está reservado para evaluaciones.

El formulario debe ofrecer un campo de tipo `month` cuando sea adecuado. En los demás casos se utilizará un campo de texto con el formato `AAAA-MM`. El resultado debe ser el mismo para el mismo mes válido. Esta vez el camino alternativo permite que el usuario escriba datos incorrectos.

### Datos de partida

Utiliza `tutorias.html`, `aula.css` y `tutorias.js`. El ZIP incluye la plantilla, el CSS compartido y una ficha para documentar las pruebas. Completa únicamente el JavaScript y la ficha.

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <title>Tutorías de prácticas</title>
  <link rel="stylesheet" href="aula.css">
  <script src="tutorias.js" defer></script>
</head>
<body>
  <h1>Tutorías de prácticas</h1>
  <p>Meses disponibles de 2027: marzo, abril y junio.</p>
  <noscript>Activa JavaScript para comprobar tu solicitud.</noscript>
  <p id="modo">Formato del mes: AAAA-MM.</p>
  <div id="opciones" hidden>
    <label><input id="manual" type="checkbox"> Escribir el mes a mano</label>
  </div>

  <form id="tutorias" novalidate>
    <div id="zonaTexto">
      <label for="texto">Mes en formato AAAA-MM, por ejemplo 2027-03</label>
      <input id="texto" type="text" name="mes" required>
    </div>
    <div id="zonaMes" hidden>
      <label for="mes">Mes de la tutoría</label>
      <input id="mes" type="month" name="mes" required disabled>
    </div>
    <button id="comprobar" type="submit" disabled>Comprobar</button>
  </form>
  <p id="salida" class="panel" role="status">Sin comprobar.</p>
</body>
</html>
```

| Código admitido | Mensaje al aceptar |
| --- | --- |
| `2027-03` | Tutoría disponible en marzo de 2027. |
| `2027-04` | Tutoría disponible en abril de 2027. |
| `2027-06` | Tutoría disponible en junio de 2027. |

### Requisitos obligatorios

1. **RA6.g. Detección.** Crea un campo temporal, solicita el tipo `month` y comprueba la propiedad `type`. Asegúrate de que conserva `"2027-03"` y descarta `"2027-13"`. No decidas por el nombre o la versión del navegador.
2. **RA6.g. Alternativa.** Si supera las pruebas, muestra inicialmente el campo de mes y permite elegir el modo manual. Si falla alguna prueba, deja disponible solo el campo de texto y oculta la casilla. Explica en `modo` qué camino está activo. Habilita el botón al terminar la preparación.
3. **RA6.d y RA6.e. Cambio de modo.** Mantén un solo campo de mes visible y habilitado. Al cambiar de modo, vacía los dos valores y recupera «Sin comprobar.». Al editar un valor, borra también el resultado anterior.
4. **RA6.g. Datos comunes.** Gestiona `submit` sin navegar. Recupera el único valor activo mediante `FormData`. Quita los espacios exteriores. Utiliza una misma función para decidir si el mes está disponible en ambos caminos.
5. **Repaso de la UT5.** Distingue entrada vacía, formato incorrecto y mes no ofrecido. Para esta práctica el formato exige cuatro cifras para el año, un guion y dos cifras para el mes, entre 01 y 12. Un valor como `2027-05` tiene formato correcto, pero no está disponible. Si el control nativo descarta la entrada antes de leerla, trata la cadena vacía como dato ausente.
6. **RA6.e. Respuesta.** Muestra los mensajes con `textContent`. En caso de error lleva el foco al campo activo. Si se acepta el dato, utiliza el mensaje de la tabla. No se envía ni se guarda ninguna tutoría.
7. **RA6.f y RA6.g. Verificación.** Comprueba la aplicación en dos navegadores. Anota sus versiones, el modo elegido automáticamente y el resultado de cada prueba. Distingue la alternativa activada por el navegador de la seleccionada a mano.

### Pistas de diseño

- Antes de programar dibuja los dos caminos de entrada y señala dónde deben unirse.
- Comprueba en la consola cuántos valores aparecen en `new FormData(document.getElementById("tutorias")).getAll("mes")`.
- En el modo manual puedes recuperar las expresiones regulares del [apartado 5.6](../ut5/expresiones-regulares.md). Prueba por separado la forma del texto y el intervalo del mes.
- Si un navegador no permite escribir una palabra en un campo de mes, utiliza el camino manual para las entradas incorrectas. No des por superada una prueba que no has podido ejecutar.

### Casos que debes probar

| Paso | Entrada o acción | Resultado esperado |
| --- | --- | --- |
| 1 | Abre la aplicación. | Se informa del modo inicial y hay un único control de mes activo. |
| 2 | Pulsa Comprobar sin indicar mes. | Aviso de dato ausente y foco en el campo. |
| 3 | Prueba `2027-03` en cada modo disponible. | Mismo mensaje de marzo y un solo valor de formulario en cada intento. |
| 4 | Prueba `2027-04` con Intro desde el campo de texto. | Se acepta abril sin recargar la página. |
| 5 | Prueba `2027-05` y `2028-03`. | Formato válido, pero mes no ofrecido en ambos intentos. |
| 6 | En modo manual prueba `2027-00`, `2027-13`, `2027-3` y `marzo`. | Cuatro avisos de formato incorrecto. |
| 7 | Escribe `2027-06` con espacios exteriores en modo manual. | Se acepta junio. |
| 8 | Tras una respuesta correcta, cambia el dato sin enviar. | La confirmación anterior desaparece. |
| 9 | Alterna los dos modos varias veces si el navegador lo permite. | Se limpian los datos, se mantiene un solo campo activo y un envío produce una respuesta. |
| 10 | Prueba únicamente espacios en modo manual. | Se informa de que falta el dato. |

Si no existe el control nativo en tu equipo, anota «No disponible» en las comprobaciones que requieran ese modo. Si ambos navegadores ofrecen el tipo `month`, utiliza la casilla para comprobar el camino manual y anota que fue una elección voluntaria.

### Entrega

Entrega un ZIP con `tutorias.html`, `aula.css`, `tutorias.js` y `pruebas.txt`. Incluye los resultados observados, las versiones de los navegadores y una explicación breve de cómo evitas procesar dos valores. Indica qué parte del programa permite aplicar la misma regla de disponibilidad a los dos controles.

En el [apartado 6.8](tres-capas.md) profundizarás en la separación de contenido, aspecto y comportamiento que ya has aplicado al trabajar con estos archivos.
