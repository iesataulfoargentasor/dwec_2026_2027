---
title: 7.2 Mecanismos de comunicación
tags:
  - JavaScript
  - DWEC
  - RA7
---

# 7.2 Mecanismos de comunicación

**[RA7.b](ra7.md)** · Se han analizado los mecanismos disponibles para el establecimiento de la comunicación asíncrona.

La cafetería publica el menú del día en `menu.txt`. Una web antigua del centro lo consulta con **XMLHttpRequest** y la nueva usa **Fetch**. Si ambas piden el mismo archivo, ¿por qué el código se parece tan poco? Y si el menú cambia a media mañana, ¿cómo se entera una página que ya estaba abierta?

En [7.1](comunicacion-asincrona.md) vimos qué puede hacer el navegador mientras espera. Aquí vamos a tomar dos decisiones distintas.

- **Cómo pedir un dato** desde JavaScript. Compararemos XMLHttpRequest y Fetch.
- **Cuándo obtener novedades**. Elegiremos entre una consulta manual, consultas periódicas o una conexión que permita recibir mensajes.

## 7.2.1. Qué significa AJAX

**AJAX** procede de *Asynchronous JavaScript and XML*. Es un nombre para un conjunto de técnicas con las que una página puede intercambiar datos con el servidor y actualizar parte de su contenido. Aunque el nombre mencione XML, el menú del ejemplo se recibe como texto sencillo.

### ¿Quién se encarga de cada tarea?

| Pregunta | Respuesta en el ejemplo |
| --- | --- |
| ¿Qué acción inicia el usuario? | Pulsa el botón **Consultar**. Es un evento `click` de la página. |
| ¿Qué herramienta usa JavaScript? | La API XMLHttpRequest, abreviada **XHR**, o la API **Fetch**, ambas disponibles en el navegador. |
| ¿Qué operación se solicita? | Una petición HTTP con el método `GET` para leer `menu.txt`. |
| ¿Qué datos devuelve el servidor? | Si todo va bien, una respuesta HTTP 200 cuyo cuerpo contiene «Lentejas y fruta». |
| ¿Quién escribe el resultado en pantalla? | Nuestro código JavaScript, mediante `textContent` sobre un elemento del DOM. |

Una **API** es el conjunto de operaciones que una herramienta pone a disposición de nuestro programa. Por ejemplo, XHR ofrece `open()` y `send()`. **HTTP** define las reglas del intercambio entre el navegador y el servidor. **Texto, JSON o XML** son formas de representar la información que se transmite.

!!! example "El mismo menú en dos formatos"
    Un archivo de texto podría contener `Lentejas y fruta`. Un archivo JSON podría contener `{"plato":"Lentejas","postre":"Fruta"}`. Las dos herramientas pueden recibir ambos formatos. Si quieres mostrar el postre por separado, la segunda representación facilita localizarlo.

## 7.2.2. Elegir cómo llegan las novedades

Una petición GET para leer un archivo entrega una copia del contenido en ese momento. Si la cafetería modifica después el archivo en el servidor, el párrafo de la página ya abierta seguirá mostrando el texto anterior hasta que el programa obtenga y muestre información nueva.

| Mecanismo | ¿Quién inicia el intercambio? | Ejemplo del centro | Qué debemos prever |
| --- | --- | --- | --- |
| Consulta manual | El navegador pide el dato cuando el usuario pulsa un botón. | Menú del día. | El usuario debe volver a consultar para descubrir cambios. |
| Sondeo periódico (*polling*) | El navegador repite la petición a intervalos. | Panel de aulas libres que se revisa cada minuto. | Puede haber consultas sin cambios y cierto retraso hasta la siguiente lectura. |
| Eventos enviados por el servidor (SSE) | El navegador abre una conexión con `EventSource` y el servidor puede enviar sucesivos avisos. | Pantalla de turnos de secretaría. | Se necesita un servidor que emita este flujo de eventos. |
| WebSocket | El cliente inicia la conexión. Una vez abierta, ambos extremos pueden enviar mensajes. | Chat de un grupo de trabajo. | Hay que gestionar la conexión, los mensajes y las desconexiones. |

**Consulta manual y sondeo pueden programarse tanto con XHR como con Fetch.** Lo que cambia es si la llamada se hace al pulsar el botón o al cumplirse un plazo. Para practicar con los archivos estáticos de GitHub Pages utilizaremos peticiones HTTP. Los dos últimos mecanismos requieren un servicio que mantenga la conexión.

### Experimento 1. ¿Cuánto cuesta consultar por si acaso?

Un panel consulta al cabo de cada 10 segundos durante un minuto, sin petición inicial. Otro solo consulta cuando alguien pulsa el botón dos veces. Antes de ejecutar este cálculo en la consola, predice cuántas solicitudes harían 30 ordenadores.

```javascript
const equipos = 30;
const consultasPorMinuto = 60 / 10;
const clicsPorEquipo = 2;

console.log(equipos * consultasPorMinuto); // 180
console.log(equipos * clicsPorEquipo);     // 60
```

El cálculo estima consultas iniciadas por el programa. No envía peticiones. El sondeo se realiza en los segundos 10, 20, 30, 40, 50 y 60. Si el aula cambia de estado en el segundo 21, la siguiente consulta se inicia en el 30. A esos **9 segundos** habrá que sumar lo que tarde la respuesta.

Cambia el divisor 10 por 30 para usar un intervalo de 30 segundos. Ahora coinciden los totales, pero si el dato cambia en el segundo 31, el panel puede tardar otros 29 segundos en pedirlo. ¿Aceptarías esa espera para un menú? ¿Y para un marcador deportivo?

## 7.2.3. Dos caminos para pedir el mismo archivo

### Esquema animado de XHR y Fetch

Elige **200** y pulsa **Iniciar**. La fila resaltada indica qué está haciendo cada alternativa. Después selecciona **404** y avanza con **Paso a paso**. Antes del tercer paso, intenta predecir si XHR disparará `load` o `error`.

<iframe src="../../assets/ut7/comparar-xhr-fetch/index.html" title="Simulación de XMLHttpRequest y Fetch para comparar respuestas HTTP y fallos de red" loading="lazy" style="display:block;width:100%;height:580px;border:0"></iframe>

[Ampliar la figura en su propia página](../assets/ut7/comparar-xhr-fetch/index.html)

*Figura 1. Dos implementaciones alternativas de la consulta del menú.* La animación simula los intercambios sin realizar peticiones. Cada columna representa una ejecución independiente. Las filas comparan tareas equivalentes, aunque los datos puedan estar disponibles en momentos distintos. En la práctica real, cada clic utiliza solo la herramienta elegida.

### Antes de ejecutar los ejemplos

Abre [la práctica del menú](../assets/ut7/7.2/index.html) y entra en la **Consola** de esa página con F12. Copia allí los dos ejemplos siguientes, uno cada vez. Si los ejecutas en la página de los apuntes, el navegador buscará `menu.txt` en otra carpeta.

### Experimento 2. XMLHttpRequest y los eventos

En la UT5 asociaste una función al clic de un botón. Con XHR se utiliza la misma idea, pero ahora el objeto que avisa de lo sucedido es la petición.

```javascript
function pedirConXHR(archivo) {
  const x = new XMLHttpRequest();
  x.open("GET", archivo, true);

  x.addEventListener("load", function () {
    console.log("Evento load", x.status);
    if (x.status >= 200 && x.status < 300) {
      console.log(x.responseText);
    }
  });

  x.addEventListener("error", function () {
    console.log("Fallo de red");
  });

  x.send();
  console.log("Petición iniciada");
}

pedirConXHR("menu.txt");
```

1. `new XMLHttpRequest()` crea un objeto para gestionar esta consulta.
2. `open("GET", archivo, true)` configura el método, la dirección y el modo asíncrono. Todavía no solicita el archivo.
3. `addEventListener` registra qué hacer al completar la descarga y qué hacer si falla la comunicación.
4. `send()` inicia el envío. El programa puede escribir «Petición iniciada» sin esperar el menú.
5. Cuando llega `load`, comprobamos el código. En este ejemplo, `responseText` contiene el texto descargado.

**Prueba a cambiar una sola cosa.** Ejecuta `pedirConXHR("ausente.txt")`. Si el servidor devuelve un 404, se imprime «Evento load 404». La transferencia ha terminado y el estado indica que falta el archivo. No aparece «Fallo de red».

### Experimento 3. Fetch y la espera del resultado

Con Fetch se inicia la solicitud al llamar a `fetch(archivo)`. La función devuelve una **promesa**, que representa un resultado futuro. Podemos guardarla en una variable y esperar su resultado con `await`.

```javascript
async function pedirConFetch(archivo) {
  try {
    const pendiente = fetch(archivo);
    console.log("Petición iniciada");
    const r = await pendiente;
    console.log("Estado HTTP", r.status);
    if (r.ok) {
      const texto = await r.text();
      console.log(texto);
    }
  } catch (error) {
    console.log("Fallo de comunicación o lectura");
  }
}

pedirConFetch("menu.txt");
```

**¿Por qué hay dos esperas?** Con la primera obtenemos la respuesta y podemos consultar su estado. Con la segunda esperamos a que termine de leerse el cuerpo como texto. En XHR, cuando recibimos `load`, esa descarga ya ha terminado.

Ejecuta `pedirConFetch("ausente.txt")`. Con un 404 verás «Estado HTTP 404». La condición `r.ok` vale `false` y el programa omite la lectura del menú. El 404 por sí solo no hace que Fetch rechace la promesa.

!!! question "¿Por qué en 7.1 un 404 acababa en catch?"
    En el aviso de la biblioteca escribimos `if (!respuesta.ok) throw new Error(...)`. Era nuestro programa el que lanzaba el error. Aquí comprobamos el estado y decidimos directamente qué mostrar. Ambas soluciones permiten gestionar un 404.

## 7.2.4. Cómo interpretar los resultados

| Situación | XMLHttpRequest | Fetch con el código anterior |
| --- | --- | --- |
| Menú disponible | `load`, estado 200 y `responseText`. | `r.ok` vale `true` y `await r.text()` entrega el texto. |
| Archivo ausente | `load`, estado 404. | `r.status` vale 404 y `r.ok` vale `false`. |
| Sin conexión antes de recibir respuesta y sin caché | Se dispara `error`. | La promesa se rechaza y se ejecuta `catch`. |
| Archivo existente y vacío con estado 200 | `responseText` es una cadena vacía. | `await r.text()` devuelve una cadena vacía. |

Un archivo vacío y uno inexistente requieren decisiones distintas. Para el primero podríamos indicar «Menú pendiente de publicar». Para el segundo conviene revisar la ruta. Si no hubo respuesta, no tenemos un estado HTTP del servidor que permita afirmar que falta el archivo.

### ¿Qué herramienta elegirías?

- Si ya mantienes una aplicación basada en eventos de XHR, puedes aprovechar sus manejadores. XHR también permite observar el progreso de una subida mediante `xhr.upload`.
- Si estás empezando una consulta HTTP sencilla, Fetch con `async` y `await` permite leer en orden la solicitud, la comprobación y el tratamiento del cuerpo.
- Si el requisito es recibir avisos continuos, analiza antes la frecuencia y el sentido de los mensajes. Cambiar XHR por Fetch, por sí solo, no hace que el servidor envíe novedades.

## Caso práctico resuelto: dos formas de pedir el menú

[Probar el ejemplo en el navegador](../assets/ut7/7.2/index.html) · [Descargar las nueve prácticas y el servidor local](../assets/practicas-ut7.zip)

Abre la carpeta `7.2` del paquete. El HTML enlaza la hoja de estilos común a las prácticas. El JavaScript se ejecuta una vez leído el documento.

### menu.txt

```text
Lentejas y fruta
```

### index.html

```html
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>7.2 Mecanismos de comunicación</title>
  <link rel="stylesheet" href="estilos.css">
  <script defer src="app.js"></script>
</head>
<body>
<h1>7.2 Mecanismos de comunicación</h1>
<main>
<label>Herramienta <select id="modo"><option>XHR</option><option>Fetch</option></select></label>
<button type="button" id="consultar">Consultar</button>
<p id="estado" role="status">Pulsa el botón para empezar.</p>
</main>
</body>
</html>
```

### app.js

```javascript
const boton = document.getElementById("consultar");
const estado = document.getElementById("estado");

function terminar(texto) {
  estado.textContent = texto;
  boton.disabled = false;
}

function conXHR() {
  const peticion = new XMLHttpRequest();
  peticion.open("GET", "menu.txt", true);
  peticion.addEventListener("load", function () {
    if (peticion.status >= 200 && peticion.status < 300) {
      terminar(peticion.responseText);
    } else {
      terminar("HTTP " + peticion.status);
    }
  });
  peticion.addEventListener("error", function () {
    terminar("Fallo de red");
  });
  peticion.send();
}

async function conFetch() {
  try {
    const r = await fetch("menu.txt");
    if (r.ok) terminar(await r.text());
    else terminar("HTTP " + r.status);
  } catch (error) {
    terminar("Fallo de comunicación o lectura");
  }
}

boton.addEventListener("click", function () {
  boton.disabled = true;
  estado.textContent = "Consultando…";
  if (document.getElementById("modo").value === "XHR") conXHR();
  else conFetch();
});
```

### Cómo se conectan las funciones

Al leer el código, empieza por el último bloque. El orden en que están escritas las funciones en el archivo no determina el orden en que se ejecutan.

1. El evento `click` desactiva el botón y escribe «Consultando…». Se evita enviar dos peticiones por un doble clic.
2. El valor del desplegable decide si se llama a `conXHR()` o a `conFetch()`. Solo se ejecuta una de ellas.
3. En XHR, la función termina después de `send()` y el manejador registrado se ejecuta más adelante. En Fetch, la función queda suspendida en cada `await` hasta que el resultado está disponible o se produce un error.
4. Los dos caminos llaman a `terminar(texto)`. Esta función reúne las dos tareas comunes, mostrar el resultado y reactivar el botón. Así, si cambiamos dónde se escribe el mensaje, basta modificar una función.

### Lectura del resultado

1. Abre el [ejemplo del menú](../assets/ut7/7.2/index.html). En las herramientas de desarrollo, entra en **Red**, desactiva la caché mientras estén abiertas y limpia el registro.
2. Selecciona **XHR** y pulsa **Consultar**. Cuando aparezca el menú, elige **Fetch** y vuelve a pulsar.
3. Filtra por `menu.txt`. Abre las dos solicitudes y compara el método, la ruta, el estado y el cuerpo de la respuesta. Según el navegador, la columna **Tipo** o **Iniciador** puede ayudarte a distinguirlas.
4. Con la práctica abierta, activa el modo **Sin conexión** en las herramientas de red si está disponible. Selecciona cada herramienta y pulsa **Consultar** una vez con cada una. Restablece la conexión y comprueba que puedes reintentar.

| Dato observado | Primera consulta | Segunda consulta |
| --- | --- | --- |
| Herramienta seleccionada | XHR | Fetch |
| Método y recurso | `GET menu.txt` | `GET menu.txt` |
| Estado esperado con conexión | 200 | 200 |
| Texto visible | Lentejas y fruta | Lentejas y fruta |
| Mensaje al fallar la conexión | Fallo de red | Fallo de comunicación o lectura |

Para probar un **404** sin editar la práctica, utiliza las dos funciones de los experimentos en la consola con `"ausente.txt"`. Si prefieres comprobar la interfaz, cambia temporalmente las dos rutas en tu copia local de `app.js` y recarga. Debes ver «HTTP 404» en las dos consultas.

### Comprueba lo que has aprendido

1. Si en XHR ejecutas `open()` y registras los eventos, pero olvidas `send()`, ¿qué verás en Red al pulsar el botón?
2. ¿Por qué sería incorrecto mostrar «Menú recibido» al entrar en `load` sin mirar `status`?
3. Si sustituyes XHR por Fetch y el menú cambia a las 11:00, ¿se actualizará solo el párrafo?
4. ¿Qué ocurriría si la rama de error solo escribiese en consola y nunca llamase a `terminar`?

??? success "Contrasta tus respuestas"
    1. No aparecerá una nueva petición del menú. El programa habrá dejado el botón desactivado sin iniciar el envío.
    2. Puede haber finalizado la descarga de una respuesta de error, por ejemplo un 404.
    3. La sustitución cambia cómo se solicita el archivo. Hace falta otra consulta o un mecanismo que reciba las novedades.
    4. La página seguiría mostrando «Consultando…» y el botón permanecería desactivado. La recuperación de la interfaz también forma parte del tratamiento del error.

## Ejercicio propuesto: el aviso de secretaría

### Contexto

El centro está migrando una consulta antigua de XHR a Fetch.

### Datos de partida

`secretaria.txt` con «Atención de 9 a 13 h» y dos botones identificados por herramienta.

### Requisitos obligatorios

1. Programa una consulta con XHR y otra con Fetch. Usa el mismo archivo y el método GET en ambas.
2. Comparte la salida y distingue el estado HTTP del fallo de red.
3. Desactiva los dos botones mientras haya una consulta pendiente y vuelve a activarlos también si hay error.
4. Justifica si para un aviso diario elegirías una consulta manual o un sondeo cada segundo. Calcula cuántas consultas iniciaría el sondeo durante diez minutos en un solo ordenador, sin petición inicial.

### Pistas de diseño

Mantén la misma URL y cambia solo el mecanismo. Separa el inicio de la petición de la función que pinta la respuesta.

### Casos que debes probar

- Ambos botones → mismo texto.
- Nombre de archivo equivocado → HTTP 404.
- Sin red y sin caché → mensaje de comunicación.
- Conexión recuperada → ambos botones permiten consultar de nuevo.
- Clics rápidos con red lenta → una sola consulta pendiente.

### Entrega

Entrega la carpeta del ejercicio con HTML, CSS, JavaScript y datos de prueba. Añade un README con los pasos de ejecución, una tabla de resultados esperados y observados y una breve justificación de tus decisiones para el criterio **RA7.b**.

[Continúa con 7.3. Objetos y promesas](objetos.md) · [Volver al índice de la UT7](index.md)
