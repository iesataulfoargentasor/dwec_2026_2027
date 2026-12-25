---
title: 7.7 Compatibilidad entre navegadores
tags:
  - JavaScript
  - DWEC
  - RA7
---

# 7.7 Compatibilidad entre navegadores

**[RA7.g](ra7.md)** · Se han programado aplicaciones web asíncronas de forma que funcionen en diferentes navegadores.

El centro publica el parte del recreo en `patio.txt`. En el ordenador del aula aparece «Patio cubierto». En el móvil de una compañera aparece «HTTP 404». Alguien propone cambiar de navegador. **¿Qué comprobarías antes de hacerlo?**

En [6.7](../ut6/compatibilidad.md) aprendiste a detectar si un navegador ofrece una determinada función. Ahora intervienen también la dirección del recurso, la conexión y la respuesta del servidor. Vamos a separar esas causas y a diseñar una página que permita seguir leyendo el parte cuando la mejora con JavaScript no esté disponible.

## 7.7.1. Comprobar capacidades

### ¿Qué significa que la aplicación sea compatible?

Empieza por formular una tarea que puedas comprobar. En el caso del patio, cualquier alumno debería poder leer el mismo parte desde un navegador de escritorio o desde el móvil. Si la página puede hacerlo, también nos interesa poder consultarlo sin salir del documento.

| Qué queremos comprobar | Prueba concreta |
| --- | --- |
| Acceso al contenido | El enlace abre el archivo y se lee «Patio cubierto». |
| Actualización dinámica | Al pulsar **Consultar**, el texto aparece en el párrafo de la página sin recargarla. |
| Comportamiento durante la espera | Se muestra «Consultando…» y el botón evita un segundo envío. |
| Tratamiento del fallo | Un archivo inexistente produce «HTTP 404». Al recuperar el archivo se puede reintentar. |
| Alternativa disponible | Si falta Fetch y existe XHR, la consulta sigue actualizando el párrafo. |

Los botones pueden tener un aspecto algo diferente en cada navegador. Para evaluar el **RA7.g** nos interesa comprobar si se completa la tarea y si el programa responde de forma comprensible cuando algo falla.

### ¿Por qué preguntar por la función y no por la marca?

Imagina una condición que solo permita consultar el parte si el nombre del navegador contiene «Chrome». Un navegador distinto que también admita Fetch quedaría excluido sin necesidad. Además, el nombre de un navegador no garantiza que el código se haya cargado ni que el servidor esté accesible.

La pregunta que necesitamos responder es más concreta. **¿Está disponible la función que voy a llamar en esta página?**

### Experimento 1. Inspeccionar el navegador que estás utilizando

Abre [la práctica del patio](../assets/ut7/7.7/index.html), entra en la **Consola** y ejecuta el siguiente bloque. En un ordenador puedes abrir las herramientas de desarrollo con F12.

```javascript
console.log("Fetch", typeof window.fetch);
console.log("XHR", typeof window.XMLHttpRequest);
console.log("Origen", location.origin);
```

Si las dos primeras líneas muestran `function`, el entorno expone ambas herramientas. La tercera línea te permite anotar desde dónde estás haciendo la prueba. Todavía no has solicitado `patio.txt`.

Veamos cómo se convierte esa información en una decisión.

```javascript
const tieneFetch = typeof window.fetch === "function";
const tieneXHR = typeof window.XMLHttpRequest === "function";

if (tieneFetch) {
  console.log("Usaremos Fetch");
} else if (tieneXHR) {
  console.log("Usaremos XHR");
} else {
  console.log("Usaremos el enlace");
}
```

El orden importa. Cuando ambas condiciones son verdaderas, se entra en la primera rama y se omite la segunda. Así se elige un único mecanismo. La prueba de `typeof` demuestra que podemos intentar usar la función. Aún falta comprobar el resultado de una consulta real.

!!! note "Una limitación importante"
    El ejemplo utiliza sintaxis moderna como `const`, `async` y `await`. Un navegador que no entienda esa sintaxis puede detenerse al analizar el archivo, antes de llegar al `if`. Por eso mantenemos el enlace en el HTML original. La alternativa con XHR presupone que el programa se puede ejecutar.

## 7.7.2. Qué revisar antes de cambiar de herramienta

### Separar la elección del mecanismo del resultado de la petición

En [7.2](mecanismos.md) comprobaste que Fetch y XHR pueden pedir el mismo archivo. Conviene distinguir dos momentos.

1. **Antes de enviar.** El programa determina qué herramientas están disponibles. Si falta Fetch, puede utilizar XHR.
2. **Después de enviar.** El programa interpreta el resultado. Si Fetch recibe un 404, el navegador ha podido hacer la consulta. Conviene revisar la dirección y el archivo.

| Síntoma | Qué comprobar primero | Decisión razonada |
| --- | --- | --- |
| `typeof window.fetch` devuelve `"undefined"` | ¿Existe `XMLHttpRequest`? | Usar XHR si está disponible. |
| Solo aparece el enlace | ¿Se cargó `app.js`? ¿Hay errores en Consola? ¿Se ejecuta JavaScript? | Comprobar el script y probar el enlace. |
| Se obtiene HTTP 404 | URL completa, carpeta, nombre y mayúsculas. | Corregir la ruta o publicar el archivo que falta. |
| Se obtiene HTTP 500 | Estado y cuerpo de la respuesta en Red. | Registrar el fallo del servidor. |
| No hay respuesta accesible | Conexión, dirección y mensajes de Consola. | Averiguar si falló la red o si el navegador bloqueó la lectura. |
| Dos equipos muestran textos diferentes | Dirección solicitada, contenido recibido y caché. | Repetir con la misma versión del recurso. |

Cambiar automáticamente a XHR tras cualquier fallo de Fetch puede duplicar solicitudes sin solucionar el problema. En un POST como los de [7.6](formatos.md) incluso podríamos repetir una operación que el servidor ya procesó si se perdió la respuesta.

### Qué es el origen de una página

El **origen** de una dirección HTTP o HTTPS se determina por el protocolo, el nombre del host y el puerto efectivo. La carpeta y el nombre del archivo no forman parte del origen.

Supón que has abierto `http://127.0.0.1:8787/7.7/index.html`.

| Dirección del recurso | ¿Mismo origen? | Motivo |
| --- | --- | --- |
| `http://127.0.0.1:8787/7.7/patio.txt` | Sí | Solo cambia el archivo. |
| `http://127.0.0.1:8787/7.6/aviso.txt` | Sí | Cambian la carpeta y el archivo. |
| `http://localhost:8787/7.7/patio.txt` | No | Cambia el host, aunque ambos nombres puedan llevar al mismo equipo. |
| `http://127.0.0.1:8000/7.7/patio.txt` | No | Cambia el puerto. |
| `https://127.0.0.1:8787/7.7/patio.txt` | No | Cambia el protocolo. |

### Experimento 2. Comparar direcciones sin conectarse

Ejecuta este bloque en la consola. Solo construye objetos `URL`. No necesitas tener abiertos los servidores del ejemplo.

```javascript
function compararOrigenes() {
  const pagina = new URL("http://127.0.0.1:8787/7.7/index.html");
  const rutas = [
    "patio.txt",
    "../7.6/aviso.txt",
    "http://localhost:8787/7.7/patio.txt",
    "http://127.0.0.1:8000/7.7/patio.txt"
  ];

  for (const ruta of rutas) {
    const destino = new URL(ruta, pagina);
    console.log(destino.href, destino.origin === pagina.origin);
  }
}

compararOrigenes();
```

El resultado es `true`, `true`, `false` y `false`. Cambia la primera ruta por `"ausente.txt"`. La comparación seguirá dando `true` porque tener el mismo origen y existir en el servidor son comprobaciones distintas.

### ¿Qué tiene que ver CORS con la compatibilidad?

Imagina que la página del centro quiere leer el parte desde un servicio alojado en otro origen. El navegador aplica reglas que limitan el acceso de JavaScript a las respuestas de otros orígenes. **CORS** es el mecanismo mediante el que un servidor puede autorizar esa lectura.

- Si una respuesta incluye `Access-Control-Allow-Origin: https://iesataulfoargentasor.github.io`, indica el origen autorizado por esa cabecera. La ruta del repositorio no forma parte del origen.
- En algunas solicitudes el navegador envía primero una petición `OPTIONS` para comprobar los permisos. Es la comprobación previa o *preflight*. No implica que el usuario haya pulsado dos veces.
- Abrir una dirección en otra pestaña es una navegación. Que puedas ver allí el texto no garantiza que un script de otro origen pueda leerlo.
- Tanto Fetch como XHR están sujetos a estas reglas. Una respuesta opaca obtenida con `mode: "no-cors"` impide a JavaScript leer el contenido que necesita esta aplicación.

En el caso del patio servimos la página y el archivo desde el mismo origen. Evita abrir `index.html` mediante doble clic con `file://`. Utiliza el enlace de Pages o el [servidor local de la unidad](index.md). Si aparece un fallo, revisa **Consola** y **Red** antes de atribuirlo a CORS. El mensaje de `catch` por sí solo no permite identificar la causa.

## 7.7.3. Esquema animado. ¿Qué camino sigue la consulta?

Empieza con **Ambas API disponibles** y pulsa **Paso a paso**. Después compara **Forzar XHR** y **Sin Fetch**. Si los dos recorridos pasan por XHR, ¿cómo puedes saber por qué se ha elegido?

<iframe src="../../assets/ut7/rutas-compatibles/index.html" title="Simulación de la elección entre Fetch, XMLHttpRequest y el enlace HTML" loading="lazy" style="display:block;width:100%;height:660px;border:0"></iframe>

[Ampliar la figura en su propia página](../assets/ut7/rutas-compatibles/index.html)

*Figura 1. Una misma tarea con tres caminos posibles.* Las etiquetas superiores indican las capacidades simuladas. El recorrido destacado muestra la decisión del programa y el último paso muestra el resultado. La figura no cambia la configuración de tu navegador ni realiza solicitudes de red.

| Situación simulada | Camino | Qué demuestra |
| --- | --- | --- |
| Ambas API disponibles | Fetch | La aplicación da prioridad a Fetch. |
| Forzar XHR | XHR | Se prueba la alternativa aunque Fetch esté disponible. |
| Sin Fetch | XHR | Se elige automáticamente la herramienta que queda disponible. |
| Solo Fetch | Fetch | No se ofrece la casilla de prueba de XHR. |
| Sin Fetch ni XHR | Enlace | El programa se ejecuta y mantiene ocultos los controles de consulta. |
| JavaScript desactivado | Enlace | El navegador utiliza el HTML inicial. No se ejecutan las comprobaciones. |
| Archivo inexistente | Fetch → HTTP 404 | La herramienta funciona, pero el recurso no está disponible en esa ruta. |
| Sin conexión | Fetch → error | No se obtiene una respuesta HTTP accesible. |

El enlace directo también necesita que el archivo esté disponible. Es una alternativa a la ejecución del script, no una copia sin conexión.

## 7.7.4. Diseñar una mejora progresiva

### Empezar por una página que ya resuelve la tarea

La **mejora progresiva** consiste en ofrecer primero una función básica y añadir mejoras cuando el entorno lo permite. En la [práctica de ayuda de la UT6](../ut6/tres-capas.md) utilizamos controles propios del HTML. Aquí partimos de un enlace.

```html
<a id="directo" href="patio.txt">Leer el parte directamente</a>
```

Con esta línea el usuario puede abrir el archivo y volver con el botón Atrás. Si JavaScript funciona y tenemos una herramienta de consulta, podemos mostrar ese mismo texto en la página, como aprendimos en [7.5](actualizacion-dom.md).

1. El enlace se deja visible desde el principio. El contenedor del botón lleva el atributo `hidden`.
2. El script comprueba qué mecanismos tiene disponibles.
3. Si puede consultar el archivo, registra el manejador del clic y muestra el contenedor. La casilla de prueba solo tiene sentido cuando existen las dos API.
4. Si el script no se carga o JavaScript está desactivado, el enlace sigue formando parte del documento. No queda un botón que invite a pulsar sin producir ningún efecto.

### Experimento 3. Probar decisiones sin modificar el navegador

La siguiente función recibe tres valores booleanos. Permite ensayar la decisión antes de trabajar con la red. Intenta predecir la salida de cada llamada.

```javascript
function elegirMecanismo(hayFetch, hayXHR, pedirXHR) {
  const forzar = hayFetch && hayXHR && pedirXHR;
  if (hayFetch && !forzar) return "Fetch";
  if (hayXHR) return "XHR";
  return "Enlace";
}

console.log(elegirMecanismo(true, true, false));
console.log(elegirMecanismo(true, true, true));
console.log(elegirMecanismo(false, true, false));
console.log(elegirMecanismo(true, false, true));
console.log(elegirMecanismo(false, false, false));
```

La secuencia esperada es `Fetch`, `XHR`, `XHR`, `Fetch` y `Enlace`. La cuarta llamada comprueba un caso límite. Aunque se solicite forzar XHR, el programa no debe intentar usar una herramienta inexistente. En la interfaz real, esa casilla ni siquiera aparece si falta XHR.

Esta prueba comprueba la lógica de selección. Para evaluar la compatibilidad real todavía debes ejecutar la aplicación en más de un navegador y comparar los resultados.

## Caso práctico resuelto: el parte del patio

[Probar el ejemplo en el navegador](../assets/ut7/7.7/index.html) · [Descargar las nueve prácticas y el servidor local](../assets/practicas-ut7.zip)

Abre la carpeta `7.7` del paquete. El HTML enlaza la hoja de estilos común a las prácticas. El JavaScript se ejecuta una vez leído el documento.

### patio.txt

```text
Patio cubierto
```

### index.html

```html
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>7.7 Compatibilidad entre navegadores</title>
  <link rel="stylesheet" href="estilos.css">
  <script defer src="app.js"></script>
</head>
<body>
  <h1>7.7 Compatibilidad entre navegadores</h1>
  <main>
    <a id="directo" href="patio.txt">Leer el parte directamente</a>
    <div id="controles" hidden>
      <div id="prueba" hidden>
        <label><input id="alternativa" type="checkbox"> Forzar XHR</label>
      </div>
      <button type="button" id="consultar">Consultar</button>
      <p id="mecanismo"></p>
    </div>
    <p id="estado" role="status">Usa el enlace para leer el parte.</p>
  </main>
</body>
</html>
```

### app.js

```javascript
const boton = document.getElementById("consultar");
const alternativa = document.getElementById("alternativa");
const mecanismo = document.getElementById("mecanismo");
const estado = document.getElementById("estado");
const ruta = document.getElementById("directo").href;

// Comprobamos capacidades, sin consultar la marca del navegador.
const hayFetch = typeof window.fetch === "function";
const hayXHR = typeof window.XMLHttpRequest === "function";

function finalizar(mensaje) {
  estado.textContent = mensaje;
  boton.disabled = false;
  alternativa.disabled = false;
}

async function conFetch() {
  try {
    const r = await fetch(ruta);
    if (r.ok) finalizar(await r.text());
    else finalizar("HTTP " + r.status);
  } catch (error) {
    finalizar("No se pudo leer el parte");
  }
}

function conXHR() {
  const x = new XMLHttpRequest();
  x.open("GET", ruta, true);
  x.onload = function () {
    if (x.status >= 200 && x.status < 300) finalizar(x.responseText);
    else finalizar("HTTP " + x.status);
  };
  x.onerror = function () {
    finalizar("No se pudo leer el parte");
  };
  x.send();
}

function consultar() {
  boton.disabled = true;
  alternativa.disabled = true;
  estado.textContent = "Consultando…";

  // Solo se puede forzar XHR si las dos opciones existen.
  const forzar = hayFetch && hayXHR && alternativa.checked;
  const usarFetch = hayFetch && !forzar;
  if (usarFetch) {
    mecanismo.textContent = "Mecanismo: Fetch";
    conFetch();
  } else {
    mecanismo.textContent = forzar ? "Mecanismo: XHR forzado" : "Mecanismo: XHR";
    conXHR();
  }
}

// Activamos la mejora cuando el manejador ya está preparado.
if (hayFetch || hayXHR) {
  boton.addEventListener("click", consultar);
  document.getElementById("prueba").hidden = !(hayFetch && hayXHR);
  document.getElementById("controles").hidden = false;
  estado.textContent = "Pulsa Consultar para leer el parte aquí.";
}
```

### Cómo seguir el código

1. **Una sola dirección.** La propiedad `href` del enlace proporciona la dirección completa del parte. Si cambiamos el archivo en el HTML, Fetch y XHR utilizarán la misma ruta al volver a cargar la página.
2. **Preparación.** Las constantes `hayFetch` y `hayXHR` guardan el resultado de las comprobaciones. El último `if` permite activar el botón cuando existe al menos una herramienta.
3. **Selección.** Al pulsar el botón, `consultar()` guarda el criterio de prueba en `forzar`. Mientras se obtiene la respuesta, el botón y la casilla quedan desactivados.
4. **Petición.** `conFetch()` comprueba `r.ok`. `conXHR()` utiliza `x.onload` y comprueba que `x.status` esté entre 200 y 299. El evento `load` también puede producirse con un 404.
5. **Salida común.** Tanto si se obtiene el texto como si hay un error, `finalizar()` escribe el mensaje y recupera los controles. El párrafo `mecanismo` conserva la herramienta utilizada en la última consulta.

El texto «Mecanismo: XHR forzado» identifica una decisión de prueba. «Mecanismo: XHR» aparece cuando la aplicación ha elegido XHR automáticamente porque no encontró Fetch. En el primer caso sabemos que Fetch sí estaba disponible.

### Lectura del resultado

1. Abre el [parte del patio](../assets/ut7/7.7/index.html). En las herramientas de desarrollo entra en **Red**, limpia el registro y filtra por `patio.txt`.
2. Pulsa **Consultar** sin marcar la casilla. Anota el mecanismo indicado en pantalla, el método y el estado de la respuesta.
3. Si aparece **Forzar XHR**, marca la casilla y repite. Comprueba que se pide una sola vez la misma URL por cada clic y se obtiene «Patio cubierto».
4. Utiliza **Leer el parte directamente**. Observa que ahora se abre el archivo completo. Vuelve atrás y compara esta navegación con la actualización del párrafo.
5. Si el navegador ofrece un modo sin conexión, actívalo con la página ya cargada y la caché desactivada. Repite la consulta. Restablece la conexión y comprueba que el botón permite reintentar.

Para provocar un **404** de forma controlada, trabaja en una copia del paquete descargable. Cambia en `7.7/index.html` únicamente `href="patio.txt"` por `href="ausente.txt"` y recarga la práctica desde el servidor local. Prueba los dos mecanismos y restaura la ruta original al terminar.

Para comprobar el acceso **sin JavaScript**, abre una copia local de la práctica con la línea `<script defer src="app.js"></script>` retirada y recarga. Esto reproduce la ausencia de ese script sin tocar la configuración del navegador. Debe quedar visible el enlace. Comprueba que funciona y restaura después la línea.

## 7.7.5. Cómo documentar una prueba entre navegadores

### Mantener las mismas condiciones

Abre la misma dirección en dos navegadores. Si dispones de Firefox y de Chrome o Edge, puedes comparar dos motores de navegador distintos. En el móvil utiliza el enlace de GitHub Pages. La dirección `127.0.0.1` se refiere al dispositivo donde se abre la página, de modo que usarla en el teléfono no conecta con el servidor del ordenador.

- Anota el nombre, la versión y el dispositivo de cada navegador.
- Mantén la misma versión de los archivos, la misma URL y el mismo filtro durante cada comparación.
- Si hay diferencias, repite sin caché y examina el cuerpo de la respuesta antes de modificar el programa.
- Si una prueba no se puede realizar en un dispositivo, escribe «No probado» y explica el motivo. Anota solo lo que hayas observado.

### Plantilla para la memoria de pruebas

Completa las dos últimas columnas. En cada celda registra el mecanismo, el estado HTTP cuando sea accesible y el mensaje visible.

| Prueba | Resultado esperado | Navegador A | Navegador B |
| --- | --- | --- | --- |
| Modo automático | Parte visible con la herramienta disponible. | — | — |
| Forzar XHR si aparece la casilla | Mismo parte y una sola consulta. | — | — |
| Archivo inexistente | HTTP 404. Botón recuperado. | — | — |
| Sin conexión y sin caché | Aviso de fallo sin inventar un código HTTP. | — | — |
| Recuperación | La consulta vuelve a mostrar el parte. | — | — |
| Sin ejecutar el script | El enlace permite leer el archivo. | — | — |

**Ejemplo de conclusión.** Si un navegador obtiene 200 y otro 404, comprueba primero las dos direcciones completas. Si uno pidió `patio.txt` y el otro `Patio.txt`, corrige esa diferencia y repite. Con dos direcciones distintas todavía no puedes atribuir el resultado al navegador.

### Comprueba lo que has aprendido

1. Si la casilla **Forzar XHR** funciona, ¿significa que el navegador carece de Fetch?
2. ¿Por qué no se lanza una segunda consulta con XHR al recibir un 404 con Fetch?
3. ¿Comparten origen dos páginas que solo difieren en el número de puerto efectivo?
4. Si el enlace abre el documento, ¿puedes asegurar que una página de otro origen podrá leerlo mediante Fetch?
5. ¿Por qué el atributo `hidden` aparece en el HTML original del contenedor de controles?

??? success "Contrasta tus respuestas"
    1. No. En esta práctica la casilla solo se ofrece cuando existen las dos API.
    2. El servidor ha contestado. Cambiar la herramienta no corrige la dirección ni crea el archivo ausente.
    3. No. El puerto efectivo forma parte del origen.
    4. No. Una navegación y la lectura de la respuesta desde JavaScript están sujetas a condiciones distintas.
    5. Si el script no se ejecuta, los controles de consulta quedan ocultos y se conserva la opción que funciona con HTML.

## Ejercicio propuesto: el aviso de transporte

### Contexto

La parada de vuelta debe poder consultarse desde el aula y desde el móvil. La persona responsable quiere un informe que permita reproducir cualquier diferencia entre navegadores.

### Datos de partida

- Un archivo `parada.txt` con el texto «Puerta norte».
- Un enlace al archivo, un botón de consulta, una casilla de prueba y una zona para los mensajes.
- Una copia del servidor de la unidad. Si lo utilizas, trabaja dentro de la carpeta `7.7` de esa copia para conservar una ruta admitida por el servidor.

### Requisitos obligatorios

1. Permite consultar la parada mediante HTML aunque no se ejecute el script.
2. Detecta las herramientas disponibles y da prioridad a Fetch. Utiliza XHR cuando falte Fetch y exista esa alternativa.
3. Ofrece la casilla de prueba solo si existen las dos API. Muestra qué mecanismo ha realizado la consulta.
4. Evita solicitudes simultáneas. Distingue el error HTTP de un fallo de comunicación y permite reintentar.
5. Prueba la aplicación en dos navegadores y completa la tabla de resultados. Explica qué parte de las pruebas verifica la lógica y cuál verifica el comportamiento real.

### Pistas de diseño

Empieza por comprobar el enlace antes de programar. ¿De qué elemento puedes obtener la dirección para evitar escribirla tres veces? ¿Qué operaciones se repiten al terminar con éxito y al fallar?

### Casos que debes probar

- Modo habitual y modo forzado cuando esté disponible → mismo texto «Puerta norte».
- Dos clics rápidos con red lenta → una sola consulta pendiente.
- Ruta incorrecta → mismo código HTTP con las dos herramientas.
- Sin conexión y sin caché → mensaje de fallo y posibilidad de reintento.
- Archivo y conexión recuperados → se vuelve a leer la parada.
- Sin ejecutar el script → enlace utilizable y controles de consulta ocultos.

### Entrega

Entrega la carpeta del ejercicio con HTML, CSS, JavaScript y datos de prueba. Añade un README con los pasos de ejecución, la tabla de resultados esperados y observados, una evidencia de la pestaña Red y una breve conclusión razonada sobre el criterio **RA7.g**.

## Para ampliar

- [El origen de un documento en el estándar HTML](https://html.spec.whatwg.org/multipage/browsers.html#concept-origin)
- [El protocolo CORS en el estándar Fetch](https://fetch.spec.whatwg.org/#http-cors-protocol)

[Continúa con 7.8. Librerías y frameworks](librerias.md) · [Volver al índice de la UT7](index.md)
