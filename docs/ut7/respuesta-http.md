---
title: 7.4 Propiedades y métodos HTTP
tags:
  - JavaScript
  - DWEC
  - RA7
---

# 7.4 Propiedades y métodos HTTP

**[RA7.d](ra7.md)** · Se han identificado sus propiedades y sus métodos.

En el tablón de la biblioteca debería aparecer «Aviso de biblioteca». Sin embargo, un alumno ve un mensaje de error y otro encuentra el espacio en blanco. **¿Qué mirarías antes de cambiar el código?**

En [7.3](objetos.md) seguimos las dos promesas de una consulta. Ahora vamos a inspeccionar los objetos que intervienen. Nos interesa averiguar qué pidió el navegador, qué contestó el servidor y cómo decidió el programa qué mostrar.

## 7.4.1. Leer una respuesta

### Tres significados que conviene distinguir

Fíjate en estas tres expresiones. Aunque contienen palabras parecidas, cada una cumple una función diferente.

| Expresión | Qué es | Cómo se interpreta |
| --- | --- | --- |
| `GET` | Método HTTP | Indica al servidor que queremos obtener una representación de un recurso. |
| `peticion.method` | Propiedad de un objeto JavaScript | Permite consultar el nombre del método HTTP elegido. En esta práctica devuelve la cadena `"GET"`. |
| `r.text()` | Método de un objeto JavaScript | Inicia la lectura del cuerpo como texto y devuelve una promesa. |

Recuerda la distinción de la UT4. Para consultar una **propiedad**, como `r.status`, escribimos su nombre. Para **ejecutar un método**, como `r.text()`, añadimos los paréntesis. Escribir `r.text` sin paréntesis obtiene la función sin ejecutarla.

### Qué sale del navegador y qué vuelve

Supón que el navegador consulta el aviso. Esta es una representación simplificada del intercambio. Se han omitido cabeceras para destacar las que vamos a estudiar.

**Petición del navegador**

```http
GET /avisos/aviso.txt HTTP/1.1
Host: ejemplo.test
Accept: text/plain
```

El navegador pide un archivo con `GET`. La cabecera `Accept` expresa que prefiere recibir texto sencillo. La dirección del ejemplo es ficticia. En los experimentos usaremos el archivo real del centro.

**Respuesta del servidor**

```http
HTTP/1.1 200 OK
Content-Type: text/plain; charset=utf-8

Aviso de biblioteca
```

- **Estado.** El código 200 indica que esta consulta ha tenido éxito.
- **Cabeceras.** `Content-Type` indica el tipo de contenido. En este ejemplo también se declara la codificación UTF-8.
- **Cuerpo.** La línea en blanco separa las cabeceras del texto que nos interesa mostrar.

`Accept` expresa una preferencia del cliente. `Content-Type`, en esta respuesta, describe lo que ha enviado el servidor. Conviene comprobar qué se ha recibido antes de elegir cómo leerlo.

### ¿Qué objeto consulto?

| Expresión | Qué devuelve | Cuándo resulta útil |
| --- | --- | --- |
| `peticion.url` | La dirección completa solicitada. | Detectar un error de carpeta o de nombre. |
| `peticion.method` | El método HTTP de la petición. | Comprobar si se ha preparado un GET o un POST. |
| `r.url` | La URL de la respuesta obtenida mediante Fetch. | Comparar el destino final con el solicitado si hubo una redirección. |
| `r.status` | El código numérico de estado. | Distinguir, por ejemplo, 200, 404 y 500. |
| `r.ok` | Un booleano que vale `true` desde 200 hasta 299, ambos incluidos. | Decidir si se continúa por el camino de éxito. |
| `r.headers` | Un objeto `Headers`. | Consultar las cabeceras disponibles. |
| `r.headers.get("content-type")` | El valor de la cabecera o `null` si no está disponible. | Saber qué tipo de contenido anuncia el servidor. |
| `r.bodyUsed` | Un booleano que indica si se ha empezado a consumir el cuerpo. | Investigar por qué falla una segunda lectura. |

Observa `r.headers.get("content-type")` de izquierda a derecha. Primero accedemos a la propiedad `headers` de la respuesta. A continuación llamamos al método `get` de ese objeto. Este `get` busca un dato en las cabeceras que ya tenemos. **No inicia otra petición HTTP.**

## 7.4.2. Tres fallos distintos

Imagina que llamas a secretaría para consultar un horario. Puede que nadie conteste, que te digan que el horario no existe o que recibas una hoja imposible de interpretar. Cada situación requiere una comprobación distinta.

| Pregunta de diagnóstico | Ejemplo | Cómo lo detectamos |
| --- | --- | --- |
| ¿Se pudo obtener una respuesta? | Se perdió la conexión antes de recibirla y no había una copia en caché. | `await fetch(...)` lanza un error. No hay un objeto de respuesta disponible. |
| ¿La operación HTTP tuvo éxito? | El servidor devuelve 404 o 500. | Hay respuesta y `r.ok` vale `false`. Consultamos `r.status`. |
| ¿Podemos interpretar lo recibido? | Se obtiene un 200, pero se intenta leer «Aviso de biblioteca» como JSON. | `await r.json()` falla al interpretar el contenido. |

La instrucción `throw new Error(...)` permite que nuestro código envíe un problema detectado al bloque `catch`. En el caso resuelto usaremos otra opción para los errores HTTP. Escribiremos el mensaje y saldremos con `return`. El bloque `finally` se ejecuta también al salir así.

### Qué nos dicen los códigos de estado

| Familia | Significado general | Ejemplo |
| --- | --- | --- |
| 1xx | Información provisional | 100 permite continuar una operación. Normalmente no lo verás como respuesta final de Fetch. |
| 2xx | Operación correcta | 200 con el aviso, 201 al crear un recurso o 204 sin contenido. |
| 3xx | Redirección o uso de una copia previa | 301 indica que el recurso se ha movido. Fetch suele seguir la redirección automáticamente. |
| 4xx | Problema relacionado con la solicitud | 403 indica acceso denegado y 404 que el recurso no se ha encontrado. |
| 5xx | Fallo del servidor al atender la petición | 500 indica un error interno y 503 que el servicio no está disponible en ese momento. |

!!! question "¿Por qué no basta con comprobar si el estado es 200?"
    Un servidor puede confirmar que una operación ha tenido éxito mediante 204. Entonces `r.ok` vale `true` y no hay contenido que interpretar. Si el programa espera datos JSON, debe contemplar ese caso antes de llamar a `r.json()`.

## 7.4.3. Esquema animado. El inspector HTTP

Elige **200 · Aviso en texto** y pulsa **Iniciar**. Detente cuando conozcas el estado. ¿Qué valor tiene `bodyUsed`? Avanza hasta mostrar el mensaje. Después selecciona **200 · Aviso en JSON**. ¿Qué cambia en el código si el texto final es idéntico?

<iframe src="../../assets/ut7/inspector-http/index.html" title="Simulación del inspector HTTP con seis situaciones de petición y respuesta" loading="lazy" style="display:block;width:100%;height:650px;border:0"></iframe>

[Ampliar la figura en su propia página](../assets/ut7/inspector-http/index.html)

*Figura 1. De la petición al mensaje visible.* Esta simulación permite avanzar paso a paso sin enviar datos. La raya indica que el valor aún no se ha obtenido. `null` indica que la consulta de esa cabecera no ha devuelto ningún valor.

| Elige en la figura | Fíjate en este detalle |
| --- | --- |
| 200 · Texto | Se lee `Aviso de biblioteca` mediante `text()`. |
| 200 · JSON | El cuerpo simulado es `{"aviso":"Aviso de biblioteca"}`. Se utiliza `json()` y después `datos.aviso`. |
| 204 | La operación ha tenido éxito y el programa escribe «Sin avisos» por decisión propia. |
| 404 y 500 | Los dos devuelven `false` en `ok`. El número de estado ayuda a distinguir las causas. |
| Sin conexión | El proceso se detiene antes de poder consultar el estado. No se asigna un 404 ficticio. |

El [inspector real de la práctica](../assets/ut7/7.4/index.html) pide un archivo de texto o una ruta inexistente. Los demás escenarios de la figura sirven para ensayar decisiones que requieren otras respuestas del servidor.

## 7.4.4. Métodos HTTP y métodos de JavaScript

### Elegir la operación HTTP

La biblioteca quiere ofrecer un tablón de avisos. Leer un aviso y publicar uno nuevo son acciones diferentes. El servidor debe admitir la operación elegida para esa dirección.

| Método HTTP | Intención habitual | Ejemplo en el tablón |
| --- | --- | --- |
| `GET` | Obtener información. | Leer el aviso 8. |
| `HEAD` | Consultar los metadatos de una respuesta sin recibir el cuerpo. | Comprobar el tipo de un archivo sin descargar su contenido. |
| `POST` | Enviar información para que se procese. | Proponer un nuevo aviso. |
| `PUT` | Crear o sustituir la representación de un recurso en una dirección conocida. | Reemplazar la ficha completa del aviso 8. |
| `PATCH` | Aplicar cambios parciales. | Modificar solo el título del aviso 8. |
| `DELETE` | Solicitar la eliminación de un recurso. | Retirar el aviso 8. |

En este apartado solo vamos a consultar datos. En [7.6](formatos.md) podrás realizar un POST con el servidor local de prácticas. Los archivos estáticos de GitHub Pages no proporcionan un servicio para editar el tablón.

### Elegir cómo leer el cuerpo

| Método de `Response` | Resultado al usar `await` | Ejemplo |
| --- | --- | --- |
| `r.text()` | Una cadena. | Mostrar el aviso completo. |
| `r.json()` | El valor JavaScript obtenido al interpretar JSON. | Consultar la propiedad `aviso` de un objeto. |
| `r.blob()` | Un objeto `Blob` con los datos binarios. | Trabajar con los datos de una imagen. |

**Elige una lectura para cada cuerpo.** Si necesitas mostrar un texto y contar sus caracteres, reutiliza la cadena obtenida. Si el contenido es JSON, `r.text()` conserva la representación escrita mientras que `r.json()` la interpreta. Una cabecera correcta sirve de guía, pero el contenido puede estar mal formado.

## 7.4.5. Tres experimentos en la consola

### Experimento 1. ¿Preparar o enviar?

Abre [la práctica del inspector](../assets/ut7/7.4/index.html). Pulsa F12, limpia el registro de **Red** y ejecuta el bloque en la **Consola** de esa página. Así la ruta relativa apunta al archivo correcto.

```javascript
const consulta = new Request("aviso.txt", {
  method: "GET",
  headers: { "Accept": "text/plain" }
});

console.log(consulta.method);
console.log(consulta.url);
console.log(consulta.headers.get("accept"));
console.log(consulta.headers.has("Accept"));
```

La consola muestra `GET`, la URL completa, `text/plain` y `true`. El método `has()` comprueba si existe la cabecera y `get()` recupera su valor. El nombre de la cabecera se puede consultar con mayúsculas o minúsculas. Hasta aquí no se ha iniciado ninguna solicitud del aviso.

### Experimento 2. ¿Qué cambia después de leer?

En la misma consola, sin recargar la página, utiliza el objeto `consulta` que acabas de crear.

```javascript
async function inspeccionar(peticion) {
  try {
    const r = await fetch(peticion);
    console.log("Estado", r.status, r.ok);
    console.log("Tipo", r.headers.get("content-type"));
    console.log("Antes", r.bodyUsed);

    if (!r.ok || r.status === 204) return;

    const texto = await r.text();
    console.log("Contenido", texto);
    console.log("Después", r.bodyUsed);
  } catch (error) {
    console.log("No se pudo obtener o leer la respuesta");
  }
}

inspeccionar(consulta);
```

Con el archivo disponible verás `Estado 200 true`, el tipo de contenido, `Antes false`, `Contenido Aviso de biblioteca` y `Después true`. Las cabeceras se han consultado sin consumir el cuerpo. Solo se ha pedido un archivo.

Ejecuta ahora `inspeccionar(new Request("ausente.txt"))`. Si el servidor devuelve un 404, se mostrarán el estado, el tipo y `Antes false`. El `return` impide que se imprima el contenido del error como si fuera el aviso.

### Experimento 3. Mismo estado, distinta lectura

Para aislar el problema, vamos a construir una respuesta en memoria con `new Response`. No necesitas conexión ni modificar el servidor. Antes de ejecutar el bloque, predice qué ocurrirá con el tercer ejemplo.

```javascript
async function probarJSON(cuerpo, codigo) {
  const r = new Response(cuerpo, {
    status: codigo,
    headers: { "Content-Type": "application/json" }
  });

  console.log("Estado", r.status, r.ok);
  if (!r.ok) return;
  if (r.status === 204) {
    console.log("Sin contenido");
    return;
  }

  try {
    const datos = await r.json();
    console.log(datos.aviso);
  } catch (error) {
    console.log("JSON inválido", error.name);
  }
}

async function comparar() {
  await probarJSON('{"aviso":"Biblioteca abierta"}', 200);
  await probarJSON(null, 204);
  await probarJSON("Biblioteca abierta", 200);
}

comparar();
```

| Prueba | Resultado | Por qué |
| --- | --- | --- |
| Objeto escrito en JSON | `Biblioteca abierta` | `json()` obtiene un objeto y se lee su propiedad `aviso`. |
| Estado 204 y cuerpo nulo | `Sin contenido` | El programa sale antes de intentar interpretar un cuerpo ausente. |
| Texto ordinario con estado 200 | `JSON inválido SyntaxError` | La cabecera anuncia JSON, pero el texto no tiene una sintaxis JSON válida. |

La tercera respuesta se ha preparado mal a propósito. `r.ok` solo informa sobre el intervalo del código HTTP. No valida el formato ni comprueba que exista la propiedad `aviso`.

## Caso práctico resuelto: el inspector de avisos

[Probar el ejemplo en el navegador](../assets/ut7/7.4/index.html) · [Descargar las nueve prácticas y el servidor local](../assets/practicas-ut7.zip)

Abre la carpeta `7.4` del paquete. El HTML enlaza la hoja de estilos común a las prácticas. El JavaScript se ejecuta una vez leído el documento.

### aviso.txt

```text
Aviso de biblioteca
```

### index.html

```html
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>7.4 Propiedades y métodos HTTP</title>
  <link rel="stylesheet" href="estilos.css">
  <script defer src="app.js"></script>
</head>
<body>
<h1>7.4 Propiedades y métodos HTTP</h1>
<main>
<label><input id="fallo" type="checkbox"> Pedir un archivo inexistente</label>
<p id="datos"></p>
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

boton.addEventListener("click", async function () {
  const fallo = document.getElementById("fallo").checked;
  const datos = document.getElementById("datos");
  datos.textContent = "";
  estado.textContent = "Consultando…";
  boton.disabled = true;
  try {
    const r = await fetch(fallo ? "ausente.txt" : "aviso.txt");
    const tipo = r.headers.get("content-type") || "sin tipo";
    datos.textContent = "HTTP " + r.status + " · " + tipo;
    if (!r.ok) {
      estado.textContent = "Aviso no disponible";
      return;
    }
    console.log(r.bodyUsed);
    estado.textContent = await r.text();
    console.log(r.bodyUsed);
  } catch (error) {
    estado.textContent = "Error de conexión o lectura";
  } finally {
    boton.disabled = false;
  }
});
```

### Cómo seguir el código

1. `checked` permite saber qué ruta hay que pedir. La expresión `fallo ? "ausente.txt" : "aviso.txt"` elige la primera cuando la casilla está marcada y la segunda en caso contrario.
2. El programa limpia el diagnóstico anterior y desactiva el botón para que no se solapen dos consultas.
3. Una vez recibida la respuesta, guarda el tipo de contenido. Si no hay un valor disponible, `|| "sin tipo"` proporciona un texto alternativo.
4. El diagnóstico se escribe **antes** de comprobar `r.ok`. Así podemos ver el estado y el tipo incluso si el servidor responde con un error.
5. Con un 404 se sale mediante `return`. Con un 200 se observa `bodyUsed` antes y después de leer el texto. En ambos caminos `finally` vuelve a habilitar el botón.

### Lectura del resultado

Abre la pestaña **Red**, desactiva la caché mientras estén abiertas las herramientas de desarrollo y pulsa **Consultar**. Repite con la casilla marcada. Selecciona cada solicitud y compara los datos de las cabeceras con el párrafo de diagnóstico de la página.

| Prueba | Qué buscar en Red | Qué aparece en la página |
| --- | --- | --- |
| Casilla desmarcada | `GET`, `aviso.txt`, estado 200 y tipo del archivo. | HTTP 200, el tipo y «Aviso de biblioteca». En la consola se imprimen `false` y `true`. |
| Casilla marcada | `GET`, `ausente.txt` y estado 404. | HTTP 404, el tipo recibido y «Aviso no disponible». No se ejecutan los dos mensajes de consola. |
| Sin conexión, sin caché y con la página ya abierta | La petición falla antes de recibir respuesta. | «Error de conexión o lectura». El diagnóstico HTTP anterior desaparece. |

En Pages, el 404 puede incluir una página de error HTML. El servidor local del paquete devuelve texto sencillo para el mismo fallo. **Ambos pueden devolver 404 con cuerpos diferentes.** Restablece la conexión, desmarca la casilla y repite la prueba para comprobar que la aplicación se recupera.

### Comprueba lo que has aprendido

1. ¿Por qué `r.status()` produce un error y `r.status` permite ver 200?
2. Si llamas a `r.headers.get("content-type")` tres veces, ¿cuántas peticiones adicionales se envían?
3. ¿Puede `r.ok` valer `true` sin que exista un cuerpo JSON para leer?
4. ¿Qué diferencia hay entre un 500 y perder la conexión antes de recibir respuesta?
5. ¿Por qué vuelve a funcionar el botón si se ejecuta `return` dentro del bloque `try`?

??? success "Contrasta tus respuestas"
    1. `status` es una propiedad numérica. Los paréntesis intentarían llamar a ese número como si fuese una función.
    2. Ninguna. Las tres consultas se hacen sobre el mismo objeto `Headers`.
    3. Sí. Una respuesta 204 es correcta y carece de cuerpo. Una respuesta 200 también puede contener texto ordinario.
    4. Con un 500 hay una respuesta con su propio estado. Sin respuesta, el programa no dispone de ese código.
    5. Al salir del bloque se ejecuta `finally` y se asigna `false` a `boton.disabled`.

## Ejercicio propuesto: el diagnóstico de un horario

### Contexto

Un enlace roto muestra una página de error en el espacio del horario.

### Datos de partida

`horario.txt` con «Lunes 8:30» y la ruta inexistente `viernes.txt`.

### Requisitos obligatorios

1. Selecciona la ruta con una casilla y prepara un objeto `Request` antes de llamar a `fetch`.
2. Muestra el método y la dirección solicitada. Si obtienes respuesta, añade el estado y el tipo de contenido.
3. Lee el horario una sola vez cuando la respuesta sea correcta. Registra en consola el valor de `bodyUsed` antes y después de esa lectura.
4. Diferencia una ruta inexistente de la pérdida de conexión. Evita conservar el horario anterior si falla la consulta y permite reintentar.

### Pistas de diseño

Prepara dos zonas, una para el diagnóstico y otra para el horario. ¿Qué datos conoces antes de recibir la respuesta? ¿Qué propiedades solo puedes consultar cuando se ha completado el primer `await`?

### Casos que debes probar

- 200 → horario y transición de `false` a `true` en la consola.
- 404 → código y aviso sin HTML del error.
- Sin red ni caché → no inventes un estado HTTP.
- Después del fallo, restaura la conexión y pide el archivo válido → se recupera el horario.

### Entrega

Entrega la carpeta del ejercicio con HTML, CSS, JavaScript y datos de prueba. Añade un README con los pasos de ejecución, una tabla de resultados esperados y observados y una breve justificación de tus decisiones para el criterio **RA7.d**.

## Para ampliar

- [Métodos y códigos de estado en la especificación HTTP](https://www.rfc-editor.org/rfc/rfc9110.html)
- [Objetos Request, Response y Headers en el estándar Fetch](https://fetch.spec.whatwg.org/)

[Continúa con 7.5. Actualización dinámica del DOM](actualizacion-dom.md) · [Volver al índice de la UT7](index.md)
