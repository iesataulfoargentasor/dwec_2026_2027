---
title: 7.6 Envío y recepción de datos
tags:
  - JavaScript
  - DWEC
  - RA7
---

# 7.6 Envío y recepción de datos

**[RA7.f](ra7.md)** · Se han utilizado distintos formatos en el envío y recepción de información.

Dos compañeros solicitan dos plazas para el taller de Radio y vídeo. El primero envía JSON y el segundo utiliza un formulario. Al recuperar la respuesta, ambos ven un 2 en pantalla. Cuando intentan añadir una plaza con `plazas + 1`, uno obtiene `3` y el otro `"21"`. **¿En qué momento se ha convertido el número en texto?**

En [7.5](actualizacion-dom.md) recibimos un array y lo utilizamos para construir una lista. Ahora vamos a recorrer el camino completo. Prepararemos los datos, los enviaremos y comprobaremos qué devuelve el servidor antes de utilizar el resultado.

## 7.6.1. Elegir un formato

### El objeto que tenemos y el cuerpo que enviamos

En JavaScript podemos representar la solicitud mediante un objeto.

```javascript
const datos = { taller: "Radio y vídeo", plazas: 2 };
console.log(datos.taller);        // Radio y vídeo
console.log(typeof datos.plazas); // number
```

El navegador y el servidor trabajan en memorias distintas. Para intercambiar información tienen que acordar qué campos se envían, cómo se representan y qué significa cada uno.

- **Serializar** es obtener una representación que se pueda transmitir. Por ejemplo, `JSON.stringify(datos)` produce una cadena de texto JSON.
- **Interpretar** o **deserializar** es recuperar valores a partir de esa representación. Por ejemplo, `JSON.parse(cadena)` interpreta una cadena JSON.
- **Validar** es comprobar que esos valores sirven para la tarea. Un JSON puede estar bien escrito y contener una cantidad de plazas negativa.

### Una solicitud, varias representaciones

| Formato | Ejemplo simplificado | Cuándo resulta útil |
| --- | --- | --- |
| Texto plano | `Radio y vídeo` | Un aviso que solo hay que mostrar. |
| JSON | `{"taller":"Radio","plazas":2}` | Objetos, listas y valores de diferentes tipos. |
| Formulario codificado | `taller=Radio&plazas=2` | Pares de nombres y valores de texto. |
| Formulario multipart | Una parte para el nombre y otra para un archivo. | Subir una imagen junto a los campos de un formulario. |
| XML | `<reserva><plazas>2</plazas></reserva>` | Intercambiar documentos con un servicio que utilice etiquetas XML. |

El servidor de la práctica acepta **JSON y formulario codificado** en la ruta `/eco`. Envía los datos de vuelta para que podamos estudiarlos. No registra inscripciones ni descuenta plazas.

### Experimento 1. ¿Dónde están las comillas?

Ejecuta este bloque en la consola del navegador. Antes de mirar el resultado, predice qué tipo tendrá la propiedad `plazas` en cada objeto recuperado.

```javascript
function compararTipos() {
  const a = { plazas: 2 };
  const b = { plazas: "2" };

  const cuerpoA = JSON.stringify(a);
  const cuerpoB = JSON.stringify(b);
  console.log(cuerpoA); // {"plazas":2}
  console.log(cuerpoB); // {"plazas":"2"}

  const primero = JSON.parse(cuerpoA);
  const segundo = JSON.parse(cuerpoB);
  console.log(typeof primero.plazas, primero.plazas + 1);
  console.log(typeof segundo.plazas, segundo.plazas + 1);
}

compararTipos();
```

| Valor inicial | Valor tras interpretar el JSON | Resultado de sumar 1 |
| --- | --- | --- |
| `2` | Número | `3` |
| `"2"` | Cadena | `"21"` |

Los dos cuerpos enviados son texto. Dentro de ese texto, JSON distingue entre números y cadenas. Al interpretar la segunda representación, se recupera una cadena y el operador `+` concatena.

!!! tip "Conexión con los formularios de la UT5"
    Si lees `campo.value`, obtienes una cadena incluso en un `input` de tipo `number`. Para un campo numérico puedes consultar `campo.valueAsNumber` y comprobar si es un entero positivo con `Number.isInteger(valor) && valor > 0`. Si el campo está vacío, `valueAsNumber` devuelve `NaN`. Haz la comprobación antes de preparar el envío.

## 7.6.2. Qué viaja en cada dirección

### ¿Los datos van en la URL o en el cuerpo?

Si queremos **consultar** talleres de un turno, podemos construir una URL con parámetros. Si queremos **enviar** una solicitud de plazas para que un servidor la procese, podemos utilizar POST con un cuerpo. El servicio que recibe la petición determina qué operaciones admite.

```javascript
const filtros = new URLSearchParams({ turno: "mañana", libres: "si" });
console.log("talleres?" + filtros.toString());
// talleres?turno=ma%C3%B1ana&libres=si
```

El ejemplo solo construye una dirección. El signo `?` marca el comienzo de los parámetros. En cambio, cuando usamos esa misma codificación en el cuerpo de un POST, escribimos `turno=ma%C3%B1ana&libres=si` sin el signo inicial. En [7.4](respuesta-http.md) puedes repasar los métodos HTTP.

### La petición y la respuesta pueden tener formatos distintos

Supón que el cliente envía un formulario y quiere recibir JSON. Esta es una representación simplificada de la conversación con el servidor local.

**Del navegador al servidor**

```http
POST /eco HTTP/1.1
Content-Type: application/x-www-form-urlencoded
Accept: application/json

taller=Radio+y+v%C3%ADdeo&plazas=2
```

**Del servidor al navegador**

```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"taller":"Radio y vídeo","plazas":"2"}
```

| Dato | Pregunta que responde |
| --- | --- |
| `method: "POST"` | ¿Qué operación solicita el cliente? |
| `Content-Type` de la petición | ¿En qué formato está escrito el cuerpo que envío? |
| `Accept` de la petición | ¿Qué formato prefiero recibir? |
| `body` | ¿Qué contenido envío realmente? |
| `Content-Type` de la respuesta | ¿Qué formato anuncia el servidor para su respuesta? |

Escribir `"Content-Type": "application/json"` no convierte automáticamente un objeto en JSON. La cabecera describe el contenido. Para preparar el cuerpo JSON se necesita `JSON.stringify`. Del mismo modo, `Accept` expresa una preferencia. Antes de leer una respuesta conviene comprobar su estado y el formato que ofrece el servicio.

### Experimento 2. Espacios, tildes y símbolos

¿Cómo distinguir un signo `&` que pertenece al nombre de una actividad del que separa dos campos? Prueba este ejemplo en la consola.

```javascript
function codificarTaller() {
  const datos = { taller: "Café & C++", plazas: 2 };
  const cuerpo = new URLSearchParams(datos).toString();
  console.log(cuerpo);

  const recibidos = new URLSearchParams(cuerpo);
  console.log(recibidos.get("taller"));
  console.log(typeof recibidos.get("plazas"));
}

codificarTaller();
```

**Salida esperada**

```text
taller=Caf%C3%A9+%26+C%2B%2B&plazas=2
Café & C++
string
```

- Cada espacio se representa con `+` y la letra `é` se representa con `%C3%A9`.
- El signo `&` del nombre se representa con `%26`. El `&` situado antes de `plazas` separa los campos.
- Los signos `+` de C++ se representan con `%2B` para distinguirlos de los espacios.
- Al recuperar `plazas`, el resultado es una cadena. El servidor de clase conserva esa cadena en su respuesta.

La codificación permite reconstruir los valores originales de texto. Evita construir el cuerpo concatenando a mano los nombres y los valores, especialmente si vienen de campos de un formulario.

### ¿Y si tenemos que enviar archivos?

Con `new FormData(formulario)` puedes recoger controles del formulario con atributo `name`, incluidos archivos seleccionados. Si pasas ese objeto como `body` a Fetch, deja que el navegador genere la cabecera `Content-Type` de tipo `multipart/form-data` con el separador de las partes. La ruta `/eco` del laboratorio no admite ese formato.

## 7.6.3. Cómo hacer un envío real

### Esquema animado. El viaje de una solicitud

Selecciona **JSON · número 2** y pulsa **Paso a paso**. En el cuarto paso compara el cuerpo de la petición con el de la respuesta. Antes de avanzar, predice el resultado de `plazas + 1`. Repite con **Formulario · número 2** y con **JSON · cadena "2"**.

<iframe src="../../assets/ut7/viaje-datos/index.html" title="Simulación del envío y recepción de plazas con JSON y formulario" loading="lazy" style="display:block;width:100%;height:760px;border:0"></iframe>

[Ampliar la figura en su propia página](../assets/ut7/viaje-datos/index.html)

*Figura 1. El recorrido de una solicitud de plazas.* La simulación realiza las conversiones en el navegador y reproduce el comportamiento del servidor local sin enviar datos por la red. Muestra un cálculo adicional con `+ 1` para comprobar el tipo recibido.

| Situación | Qué devuelve el servidor de prácticas | Qué debes observar |
| --- | --- | --- |
| JSON con número | HTTP 200 y `"plazas":2` | Se recupera un número. |
| Formulario codificado | HTTP 200 y `"plazas":"2"` | Los campos del formulario se recuperan como texto. |
| JSON con cadena | HTTP 200 y `"plazas":"2"` | El valor ya era una cadena antes del envío. |
| JSON mal formado | HTTP 400 y un mensaje de texto | El formato está admitido, pero falta la llave final. |
| XML | HTTP 415 y un mensaje de texto | La ruta no está preparada para procesar ese tipo de contenido. |

### Dos formas de trabajar con la práctica

| Dónde la abres | Qué hace el botón «Preparar y probar» |
| --- | --- |
| [GitHub Pages](../assets/ut7/7.6/index.html) | Muestra la cabecera y el cuerpo que se enviarían. Realiza una lectura GET de un archivo independiente para practicar la recepción. |
| [Servidor local](http://127.0.0.1:8787/7.6/) | Envía un POST real a `/eco` y muestra el tipo de `plazas` recuperado de la respuesta. |

**Para hacer el POST en tu equipo**

1. [Descarga las prácticas de la UT7](../assets/practicas-ut7.zip) y descomprime el ZIP.
2. Abre una terminal en la carpeta que contiene `servidor.cjs`. Con Node.js 22 instalado, ejecuta `node servidor.cjs`. No necesitas instalar paquetes.
3. Deja abierta la terminal y visita `http://127.0.0.1:8787/7.6/`. Utiliza esa dirección exacta. La aplicación comprueba el origen y el servidor de prácticas espera ese host y ese puerto.
4. Abre las herramientas de desarrollo con F12 y selecciona **Red**. Pulsa **Preparar y probar** con cada formato.
5. Busca las dos peticiones a `eco`. Compara las cabeceras, el cuerpo de la petición y la respuesta. Si el navegador muestra el formulario ya decodificado, utiliza la vista de origen de la carga útil para localizar los códigos `%`.
6. Mantén el servidor en funcionamiento para el experimento siguiente. Al terminar la práctica, detén el proceso con Ctrl+C.

### Experimento 3. Enviar y comprobar la respuesta

Ejecuta este bloque en la consola de la **página local** de la práctica. Los dos envíos utilizan el mismo objeto. Solo cambian la forma de preparar el cuerpo y el tipo declarado.

```javascript
async function enviarPrueba(tipo, cuerpo) {
  const r = await fetch("/eco", {
    method: "POST",
    headers: {
      "Content-Type": tipo,
      "Accept": "application/json"
    },
    body: cuerpo
  });

  if (!r.ok) {
    console.log("HTTP", r.status, await r.text());
    return;
  }

  const eco = await r.json();
  console.log(eco.taller, typeof eco.plazas);
  console.log("Sin convertir", eco.plazas + 1);
  console.log("Como número", Number(eco.plazas) + 1);
}

async function probarEnvios() {
  const solicitud = { taller: "Radio y vídeo", plazas: 2 };
  try {
    await enviarPrueba("application/json", JSON.stringify(solicitud));
    await enviarPrueba("application/x-www-form-urlencoded",
      new URLSearchParams(solicitud).toString());
  } catch (error) {
    console.log("No se pudo enviar o leer la respuesta");
  }
}

probarEnvios();
```

| Envío | `typeof eco.plazas` | `eco.plazas + 1` | `Number(eco.plazas) + 1` |
| --- | --- | --- | --- |
| JSON | `number` | `3` | `3` |
| Formulario | `string` | `"21"` | `3` |

En la consola, el texto `"21"` puede mostrarse sin comillas. Comprueba el tipo para salir de dudas. En este experimento conocemos el valor inicial. Si se permite introducir cantidades libremente, comprueba también que sean enteros positivos.

**Dos fallos controlados.** Con el servidor encendido, ejecuta estas llamadas de una en una después de definir `enviarPrueba`.

```javascript
enviarPrueba("application/json", '{"plazas":2');
enviarPrueba("application/xml", "<plazas>2</plazas>");
```

La primera devuelve `HTTP 400 Petición inválida` y la segunda `HTTP 415 Formato desconocido`. Este servidor devuelve los errores como texto. Por eso el experimento utiliza `r.text()` si la petición falla y `r.json()` cuando tiene éxito. En cada camino se lee el cuerpo una sola vez.

## 7.6.4. Elegir cómo leer los datos

| Qué recibes | Qué haces en JavaScript |
| --- | --- |
| Texto sencillo | `const aviso = await r.text();` |
| JSON | `const datos = await r.json();` |
| Una cadena que **ya** contiene JSON | `const datos = JSON.parse(cadena);` |
| XML | Lee la cadena con `r.text()` e interprétala con `DOMParser`. |

**Ejemplo breve con XML.** Para practicar con etiquetas sin instalar otro servidor puedes utilizar esta cadena en la consola.

```javascript
const xml = "<reserva><taller>Radio</taller><plazas>2</plazas></reserva>";
const documento = new DOMParser().parseFromString(xml, "application/xml");
const nodo = documento.querySelector("plazas");
console.log(nodo.textContent);             // 2
console.log(typeof nodo.textContent);      // string
console.log(Number(nodo.textContent) + 1); // 3
```

Aquí recuperamos un elemento como en la UT6, pero dentro del documento XML creado en memoria. Si el XML procede de una fuente externa, comprueba que se ha interpretado correctamente y que el elemento existe antes de leerlo.

!!! warning "Evita interpretar dos veces el mismo dato"
    `await r.json()` ya interpreta el cuerpo. Si la respuesta de `/eco` es un objeto, puedes utilizar `eco.taller` directamente. Aplicar después `JSON.parse(eco)` intentaría interpretar como texto algo que ya es un objeto.

## Caso práctico resuelto: la solicitud de plazas para un taller

[Probar el ejemplo en el navegador](../assets/ut7/7.6/index.html) · [Descargar las nueve prácticas y el servidor local](../assets/practicas-ut7.zip)

Abre la carpeta `7.6` del paquete. El HTML enlaza la hoja de estilos común a las prácticas. El JavaScript se ejecuta una vez leído el documento.

### talleres.json

```json
[
  {"id":1,"nombre":"Radio","plazas":2},
  {"id":2,"nombre":"Cine","plazas":0}
]
```

### aviso.txt

```text
Solicitud de plazas para un taller
```

### index.html

```html
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>7.6 Envío y recepción de datos</title>
  <link rel="stylesheet" href="estilos.css">
  <script defer src="app.js"></script>
</head>
<body>
<h1>7.6 Envío y recepción de datos</h1>
<main>
<label>Formato <select id="formato"><option>JSON</option><option>Formulario</option></select></label>
<pre id="cuerpo"></pre>
<button type="button" id="consultar">Preparar y probar</button>
<p id="estado" role="status">Pulsa el botón para empezar.</p>
</main>
</body>
</html>
```

### app.js

```javascript
const boton = document.getElementById("consultar");
const estado = document.getElementById("estado");

boton.addEventListener("click", async function () {
  const datos = { taller: "Radio y vídeo", plazas: 2 };
  const json = document.getElementById("formato").value === "JSON";
  const tipo = json ? "application/json" : "application/x-www-form-urlencoded";
  const cuerpo = json ? JSON.stringify(datos) : new URLSearchParams(datos).toString();
  document.getElementById("cuerpo").textContent = tipo + "\n" + cuerpo;
  boton.disabled = true;
  estado.textContent = "Preparando…";
  try {
    if (location.origin === "http://127.0.0.1:8787") {
      const r = await fetch("/eco", {
        method: "POST",
        headers: { "Content-Type": tipo, "Accept": "application/json" },
        body: cuerpo
      });
      if (!r.ok) throw new Error("HTTP " + r.status);
      const eco = await r.json();
      estado.textContent = eco.taller + " · Tipo de plazas: " + typeof eco.plazas;
    } else {
      const r = await fetch(json ? "talleres.json" : "aviso.txt");
      if (!r.ok) throw new Error("HTTP " + r.status);
      const muestra = json ? (await r.json())[0].nombre : await r.text();
      estado.textContent = "Vista previa sin POST. Ejemplo GET: " + muestra;
    }
  } catch (error) {
    estado.textContent = "No se pudo completar la operación.";
  } finally {
    boton.disabled = false;
  }
});
```

### Cómo se conectan los archivos

1. **El HTML** proporciona el selector de formato, el botón, el bloque `pre` donde se ve el cuerpo preparado y el párrafo de resultado.
2. **El manejador del clic** crea el objeto `datos` y consulta el selector. La variable `json` vale `true` si se ha elegido JSON. Las dos expresiones condicionales siguientes eligen juntos el tipo y el cuerpo.
3. **La vista previa** utiliza `textContent` para mostrar el tipo y el contenido. Verlos en pantalla confirma que se han preparado. Para saber si se han enviado, revisa la pestaña Red.
4. **La comprobación de `location.origin`** separa la vista pública y la prueba local. En el origen local se realiza el POST. En Pages se solicita un archivo estático mediante GET.
5. **La respuesta** se comprueba con `r.ok`. El botón de la práctica presenta un mensaje de fallo común. El experimento 3 permite examinar el detalle de los errores.
6. **La recuperación** se realiza en `finally`. El botón queda disponible para cambiar el formato y repetir la prueba.

### ¿Qué hace el servidor con el cuerpo?

No necesitas modificar `servidor.cjs`. Localiza estas instrucciones dentro del tratamiento de `/eco` para entender por qué la respuesta cambia.

```javascript
let datos;
if (tipo === "application/json") datos = JSON.parse(cuerpo);
else if (tipo === "application/x-www-form-urlencoded") datos = Object.fromEntries(new URLSearchParams(cuerpo));
else return enviar(415,"text/plain","Formato desconocido");
return enviar(200,"application/json",JSON.stringify(datos));
```

En el primer camino, `JSON.parse` recupera los tipos expresados en el documento JSON. En el segundo, `URLSearchParams` recupera pares de nombres y valores de texto. `Object.fromEntries` convierte esos pares en propiedades de un objeto. En ambos caminos, el servidor utiliza `JSON.stringify` para generar la respuesta de éxito. Si el JSON está incompleto, el bloque `catch` del servidor devuelve el error 400.

### Lectura del resultado

| Entorno y selección | Solicitud que verás en Red | Resultado visible |
| --- | --- | --- |
| Pages, JSON | GET de `talleres.json` | Vista previa sin POST. Ejemplo GET: Radio |
| Pages, formulario | GET de `aviso.txt` | Vista previa sin POST. Ejemplo GET: Solicitud de plazas para un taller |
| Local, JSON | POST a `/eco` | Radio y vídeo · Tipo de plazas: number |
| Local, formulario | POST a `/eco` | Radio y vídeo · Tipo de plazas: string |

En Pages, «Radio» procede del primer objeto del archivo de talleres. Es independiente del nombre «Radio y vídeo» escrito en el cuerpo preparado. Solo en local se lee la respuesta a los datos que acabamos de enviar.

### Comprueba lo que has aprendido

1. Si envías `{ plazas: "2" }` mediante `JSON.stringify`, ¿qué tipo de dato recuperará `/eco` para las plazas?
2. ¿Por qué aparece `%26` al codificar un título que contiene el signo `&`?
3. ¿Qué cabecera describe el cuerpo enviado y cuál indica la respuesta que te gustaría recibir?
4. ¿Por qué en un mismo POST se puede enviar un formulario y recibir JSON?
5. ¿Cómo compruebas que se ha enviado la solicitud si ya ves el cuerpo preparado en pantalla?

??? success "Contrasta tus respuestas"
    1. Recuperará una cadena. El valor inicial estaba entre comillas.
    2. El signo forma parte del título. La codificación permite distinguirlo del separador entre campos.
    3. `Content-Type` describe el cuerpo de la petición. `Accept` expresa la preferencia del cliente para la respuesta.
    4. Cada dirección puede emplear su propia representación. El servidor interpreta el formulario y genera una respuesta JSON.
    5. En Red debes encontrar el método POST, la ruta `/eco` y el cuerpo de la petición. La lectura GET de la vista pública no envía esos datos.

## Ejercicio propuesto: la reserva de entradas

### Contexto

El teatro necesita comparar la recepción de una misma reserva en dos formatos.

### Datos de partida

Servidor local incluido y objeto `{ obra: "Mar & Sol", entradas: 3 }`.

### Requisitos obligatorios

1. En una copia de la práctica local, permite elegir entre JSON y formulario codificado. Envía la misma reserva a `/eco` con el tipo de contenido adecuado.
2. Muestra la obra, el tipo de entradas y el total a 4 € por entrada tras convertir a número.
3. Explica cómo se transmite el signo `&` y comprueba que se recupera el título completo.
4. Avisa si falla la consulta y permite reintentar sin recargar la página.

### Pistas de diseño

En Red compara la carga útil con la respuesta. ¿Qué ocurre si sumas 1 al valor recibido sin convertirlo?

### Casos que debes probar

- JSON → número.
- Formulario → cadena y %26 dentro del título.
- Ambos → título «Mar & Sol» y total de 12 €.
- Cambia la cantidad a 5 → ambos formatos deben producir un total de 20 €.
- Servidor detenido tras abrir la página → error recuperable. Reinícialo y repite la consulta.

### Entrega

Entrega la carpeta del ejercicio con HTML, CSS, JavaScript y datos de prueba. Añade un README con los pasos de ejecución, una tabla que compare las cabeceras, los cuerpos enviados y los tipos recibidos en ambas pruebas y una breve justificación de tus decisiones para el criterio **RA7.f**.

[Continúa con 7.7. Compatibilidad entre navegadores](compatibilidad.md) · [Volver al índice de la UT7](index.md)
