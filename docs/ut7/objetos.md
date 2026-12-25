---
title: 7.3 Objetos y promesas
tags:
  - JavaScript
  - DWEC
  - RA7
---

# 7.3 Objetos y promesas

**[RA7.c](ra7.md)** · Se han utilizado los objetos relacionados.

El centro publica el nombre de la ruta del autobús en `ruta.txt`. Quieres mostrarlo en la página y contar sus caracteres. Un compañero escribe estas dos líneas dentro de una función `async` que ya ha recibido la respuesta.

```javascript
const texto = respuesta.text();
console.log(texto.length); // undefined
```

El archivo contiene «Ruta 1». ¿Por qué no sale 6? La pista está en el **tipo de valor** que hemos guardado. Llamar a la variable `texto` no convierte su contenido en una cadena.

En [7.2](mecanismos.md) comparamos dos formas de consultar un archivo. Ahora seguiremos un único `GET` con Fetch, desde que se prepara la petición hasta que se puede utilizar el texto.

## 7.3.1. Qué guarda cada variable

Imagina que en secretaría rellenas una solicitud y recibes un resguardo. Puedes conservarlo mientras se tramita la solicitud. Presentar el resguardo como si fuera el documento solicitado no te permitiría leer el nombre de la ruta.

En JavaScript, una **promesa** (`Promise`) representa el resultado de una operación que puede terminar más adelante. Permite indicar qué hacer si obtenemos un valor o si ocurre un error. El resultado puede ser una cadena, un objeto o incluso un número.

| Variable | Cómo se obtiene | Qué representa en este ejemplo |
| --- | --- | --- |
| `peticion` | `new Request("ruta.txt")` | Un objeto `Request` que describe la consulta. Aún no se ha enviado. |
| `pendiente` | `fetch(peticion)` | La promesa que devolverá un objeto `Response` si se recibe una respuesta accesible. |
| `respuesta` | `await pendiente` | El objeto `Response` con el estado, las cabeceras y acceso al cuerpo. |
| `lectura` | `respuesta.text()` | La promesa de lectura del cuerpo como texto. |
| `texto` | `await lectura` | La cadena `"Ruta 1"`, si la lectura tiene éxito. |

En la UT4 aprendiste a reconocer objetos, propiedades y métodos. Aplícalo aquí. `respuesta.status` es una **propiedad** que puedes consultar. `respuesta.text()` es una **llamada a un método**. Su resultado es otra promesa.

### Experimento 1. Preparar una consulta sin enviarla

Abre [la práctica del autobús](../assets/ut7/7.3/index.html) y pulsa F12. En **Red** limpia el registro y filtra por `ruta.txt`. Sin pulsar el botón de la página, ejecuta en la **Consola** el siguiente bloque.

```javascript
const solicitud = new Request("ruta.txt");
console.log(solicitud.method); // GET
console.log(solicitud.url);    // Dirección completa del archivo
```

Comprueba que la dirección termina en `/7.3/ruta.txt`. Conoces la dirección y el método, pero todavía no hay una solicitud nueva en Red. El constructor `new Request` ha preparado un objeto. Para iniciar el intercambio necesitamos llamar a `fetch`.

También es válido escribir `fetch("ruta.txt")` directamente, como hicimos en 7.2. Aquí separamos la preparación del envío para poder inspeccionar los dos pasos.

## 7.3.2. ¿Por qué hay dos esperas?

En la primera espera queremos saber **qué ha contestado el servidor**. En la segunda queremos disponer de **todo el texto**. Un servidor puede haber enviado el estado y las cabeceras cuando todavía falta parte del cuerpo. Incluso para un archivo muy pequeño, el programa debe respetar esos dos pasos.

### Esquema animado. El viaje de las dos promesas

Elige **200** y avanza con **Paso a paso**. Detente en la tercera parada. ¿Ya conoces el estado? ¿Podrías contar los caracteres del texto? Avanza hasta la quinta y compara los valores.

<iframe src="../../assets/ut7/viaje-promesas/index.html" title="Simulación del viaje de dos promesas desde Request hasta el texto del autobús" loading="lazy" style="display:block;width:100%;height:650px;border:0"></iframe>

[Ampliar la figura en su propia página](../assets/ut7/viaje-promesas/index.html)

*Figura 1. Una petición HTTP y dos promesas.* El autobús señala el paso de la consulta. La animación simula los resultados sin usar la red. Cada fila conserva el valor obtenido en los pasos anteriores. En **Lectura interrumpida** observa cuál de las promesas cambia al final y cuál conserva su resultado.

### Lo mismo escrito de dos maneras

Estas instrucciones pertenecen al interior de una función `async`. Suponemos que `peticion` ya está creada y que la función que llama se encarga de tratar los posibles errores.

**Versión desglosada**, la que utiliza la figura para que puedas inspeccionar cada objeto.

```javascript
const pendiente = fetch(peticion);
const respuesta = await pendiente;
if (!respuesta.ok) throw new Error("Ruta no disponible");

const lectura = respuesta.text();
const texto = await lectura;
console.log(texto.length); // 6
```

**Versión abreviada**, útil cuando no necesitas guardar las promesas en variables separadas.

```javascript
const respuesta = await fetch(peticion);
if (!respuesta.ok) throw new Error("Ruta no disponible");

const texto = await respuesta.text();
console.log(texto.length); // 6
```

Usa una versión u otra. Cada una hace una única petición. `text()` lee el cuerpo de la respuesta recibida y no vuelve a solicitar el archivo. Ahora ya puedes corregir el ejemplo inicial. La variable que admite `.length` es la que contiene la cadena tras la segunda espera.

## 7.3.3. Los tres estados de una promesa

| Estado | Qué significa | Ejemplo |
| --- | --- | --- |
| Pendiente (`pending`) | Todavía no hay resultado definitivo. | El navegador está esperando la respuesta. |
| Cumplida (`fulfilled`) | La operación ha proporcionado un valor. | La primera promesa proporciona un objeto `Response`. |
| Rechazada (`rejected`) | La operación ha fallado y proporciona un motivo. | Se ha perdido la conexión antes de recibir respuesta. |

Una promesa pendiente puede pasar a cumplida o a rechazada. Una vez en uno de esos dos estados finales, permanece en él. **Reintentar** una consulta requiere llamar de nuevo a `fetch` para obtener otra promesa.

La variable `pendiente` del ejemplo sigue apuntando a la misma promesa cuando esta se cumple. `await` permite obtener su valor y guardarlo en `respuesta`. No sustituye el contenido de `pendiente`.

### Cuatro recorridos posibles

Repite la simulación con las otras opciones. En todos los casos se aplica la comprobación de `respuesta.ok` del programa.

| Situación | Promesa de `fetch` | Promesa de `text()` | ¿Qué recibe el programa? |
| --- | --- | --- | --- |
| Ruta disponible | Cumplida | Cumplida | HTTP 200 y `"Ruta 1"`. |
| Archivo ausente | Cumplida | No se crea | HTTP 404. El programa lanza un error antes de leer el cuerpo. |
| Sin conexión inicial y sin caché | Rechazada | No se crea | El primer `await` lanza un error. No hay respuesta HTTP accesible. |
| Conexión interrumpida durante la lectura | Cumplida | Rechazada | Ya se recibió el estado 200, pero falla la lectura del cuerpo. |

!!! question "¿Por qué un 404 puede cumplir una promesa?"
    La primera operación consiste en obtener una respuesta HTTP. El servidor ha contestado que no encuentra el archivo. Esa respuesta es un objeto válido que podemos inspeccionar. Nuestro programa decide que no sirve para mostrar la ruta y ejecuta `throw new Error(...)`. En [7.4](respuesta-http.md) profundizaremos en la comprobación del estado.

## 7.3.4. Cómo utilizar el resultado de una promesa

### Experimento 2. Una función async sin red

Para entender qué aporta `async`, elimina por un momento el servidor. Prueba este ejemplo en la consola. Antes de ejecutarlo, predice en qué orden saldrán las letras.

```javascript
async function plazasLibres() {
  return 3;
}

async function mostrarPlazas() {
  console.log("A. Consultando");
  const plazas = await plazasLibres();
  console.log("B. Plazas", plazas);
}

mostrarPlazas();
console.log("C. Continúa la página");
```

**Salida esperada**

```text
A. Consultando
C. Continúa la página
B. Plazas 3
```

1. `mostrarPlazas()` empieza inmediatamente y escribe A.
2. Como `plazasLibres` es `async`, la llamada devuelve una promesa cumplida con el número 3.
3. Incluso con ese resultado ya disponible, `await` suspende la continuación de `mostrarPlazas`. El código exterior escribe C.
4. Al terminar el bloque actual, se reanuda la función. La variable `plazas` recibe 3 y se escribe B.

### Otra forma de leerlo. then y catch

Si reconoces los manejadores de eventos de la UT5, puedes pensar en una función que se ejecutará cuando haya un resultado. Ejecuta este bloque después de definir `plazasLibres`.

```javascript
plazasLibres()
  .then(function (plazas) {
    console.log("Plazas libres", plazas);
  })
  .catch(function (error) {
    console.log("Problema", error.message);
  });
```

- `then` recibe aquí una función que utilizará el valor cuando la promesa se cumpla.
- `catch` permite tratar un rechazo de la cadena, incluido un error lanzado dentro de la función de `then`.
- Con `await` y `try...catch` podemos expresar esa misma decisión dentro de una función `async`. En las prácticas de la unidad seguiremos utilizando esta forma.

Para probar el camino de error, cambia `return 3;` por `throw new Error("Sin datos");` en la definición de `plazasLibres`. Ejecuta solo la definición modificada y repite el bloque de `then` y `catch`. Verás «Problema Sin datos». Después restaura la definición inicial.

### Experimento 3. Esperar dos veces y leer dos veces

Abre de nuevo [la práctica del autobús](../assets/ut7/7.3/index.html). Pega el bloque completo en la consola de esa página y cuenta en Red cuántas veces se solicita `ruta.txt`.

```javascript
async function comprobarLectura() {
  try {
    const pendiente = fetch("ruta.txt");
    const a = await pendiente;
    const b = await pendiente;
    console.log("Misma respuesta", a === b);

    if (!a.ok) throw new Error("Ruta no disponible");

    const lectura = a.text();
    const primera = await lectura;
    const segunda = await lectura;
    console.log(primera, segunda);

    // Error intencionado para comprobar qué ocurre.
    await b.text();
  } catch (error) {
    console.log("Error al consultar o leer", error.name);
  }
}

comprobarLectura();
```

| Resultado con el archivo disponible | Explicación |
| --- | --- |
| `Misma respuesta true` | Se ha esperado dos veces la misma promesa. `a` y `b` apuntan al mismo objeto. |
| `Ruta 1 Ruta 1` | La lectura se ha iniciado una sola vez. Las dos esperas recuperan la misma cadena. |
| `Error al consultar o leer TypeError` | `b.text()` intenta consumir otra vez el cuerpo que ya leyó `a.text()`. |

**Regla práctica.** Si quieres mostrar el nombre de la ruta, pasarlo a mayúsculas y contar su longitud, guarda el texto una vez. Después utiliza `texto`, `texto.toUpperCase()` y `texto.length` sin volver a leer el cuerpo.

## Caso práctico resuelto: la ruta del autobús

[Probar el ejemplo en el navegador](../assets/ut7/7.3/index.html) · [Descargar las nueve prácticas y el servidor local](../assets/practicas-ut7.zip)

Abre la carpeta `7.3` del paquete. El HTML enlaza la hoja de estilos común a las prácticas. El JavaScript se ejecuta una vez leído el documento.

### ruta.txt

```text
Ruta 1
```

### index.html

```html
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>7.3 Objetos y promesas</title>
  <link rel="stylesheet" href="estilos.css">
  <script defer src="app.js"></script>
</head>
<body>
<h1>7.3 Objetos y promesas</h1>
<main>
<p id="detalle"></p>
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

async function consultar() {
  const detalle = document.getElementById("detalle");
  const peticion = new Request("ruta.txt");
  boton.disabled = true;
  detalle.textContent = "";
  estado.textContent = "Consultando…";
  try {
    console.log("1. Inicio");
    const pendiente = fetch(peticion);
    console.log("2. Petición iniciada");
    const respuesta = await pendiente;
    console.log("3. Estado", respuesta.status);
    if (!respuesta.ok) throw new Error("Ruta no disponible");
    const texto = await respuesta.text();
    estado.textContent = texto;
    detalle.textContent = "Caracteres: " + texto.length;
    console.log("4. Texto leído");
  } catch (error) {
    estado.textContent = "No se pudo consultar la ruta.";
  } finally {
    boton.disabled = false;
  }
}
boton.addEventListener("click", consultar);
```

### Lectura del resultado

Abre la **Consola**, pulsa **Consultar** una vez y compara los mensajes con la figura. En la práctica, la creación de la segunda promesa y la espera de su resultado están reunidas en `const texto = await respuesta.text();`.

| Mensaje | Qué se ha conseguido | Qué queda por hacer |
| --- | --- | --- |
| `1. Inicio` | Se ha creado `peticion` y se ha preparado la interfaz. | Iniciar la petición. |
| `2. Petición iniciada` | `pendiente` guarda la promesa devuelta por Fetch. | Esperar a que llegue la respuesta. |
| `3. Estado 200` | `respuesta` identifica la respuesta del servidor. | Comprobar el estado y leer el cuerpo. |
| `4. Texto leído` | Se ha mostrado «Ruta 1» y «Caracteres: 6». | `finally` vuelve a habilitar el botón. |

**¿Dónde se detiene cada recorrido?** En una copia local, cambia `ruta.txt` por `ausente.txt` y recarga. Verás el mensaje 3 con el código 404. La comprobación de `ok` provoca el salto a `catch` antes del mensaje 4. Si el navegador está sin conexión y no puede usar la caché, la petición puede fallar antes del mensaje 3. En ambos casos se limpia el recuento anterior y podrás volver a pulsar el botón.

La cadena `"Ruta 1"` tiene cuatro letras, un espacio y un dígito. Si tu copia muestra otro recuento, comprueba si el editor añadió un salto de línea al final. Para ver esos caracteres ocultos, prueba a escribir `console.log(JSON.stringify(texto));` justo después de leer el cuerpo.

### Comprueba lo que has aprendido

1. Si creas dos objetos `Request` y solo llamas a `fetch` con uno de ellos, ¿cuántas consultas inicias?
2. Si el primer `await` devuelve una respuesta con estado 200, ¿tienes ya una cadena para mostrar?
3. ¿Cuándo puede estar cumplida la primera promesa y rechazada la segunda?
4. ¿Qué ocurre si olvidas `await` en `const texto = respuesta.text();` y consultas `texto.length`?
5. ¿Por qué se limpia el elemento `detalle` al empezar y se reactiva el botón en `finally`?

??? success "Contrasta tus respuestas"
    1. Inicias una consulta. Crear un objeto describe una petición y llamar a Fetch inicia el intercambio.
    2. Tienes un objeto `Response`. Para disponer de la cadena debes esperar la lectura del cuerpo.
    3. Puede haberse recibido el estado y haberse interrumpido la descarga antes de completar la lectura.
    4. La variable contiene una promesa. Su propiedad `length` vale `undefined` en este ejemplo.
    5. Así evitas conservar una longitud antigua si la nueva consulta falla. El botón vuelve a estar disponible tanto en caso de éxito como de error.

## Ejercicio propuesto: la contraseña literaria del día

### Contexto

La biblioteca publica una palabra para un concurso de lectura.

### Datos de partida

`palabra.txt` contiene «Faro» sin salto final. Prepara dos salidas.

### Requisitos obligatorios

1. Construye un `Request`, conserva la promesa de Fetch, espera la respuesta y comprueba su estado antes de leer el cuerpo una sola vez.
2. Muestra la palabra en mayúsculas y su longitud.
3. Registra en consola cuándo se inicia la petición, cuándo se conoce el estado y cuándo se dispone de la palabra.
4. Muestra un mensaje durante la espera. Evita las consultas simultáneas y permite reintentar después de un error.

### Pistas de diseño

Dibuja una fila para cada variable como en la figura. ¿En qué momento se puede aplicar `toUpperCase()`? ¿Qué salidas hay que limpiar antes de comenzar otra consulta?

### Casos que debes probar

- Faro → FARO y 4.
- Archivo vacío → longitud 0.
- Recurso ausente → HTTP 404 en consola y error sin mostrar la longitud anterior.
- Sin conexión inicial ni caché → error sin estado HTTP y botón disponible.
- Tras recuperar la conexión y restaurar el archivo → FARO y 4 con una única petición nueva.

### Entrega

Entrega la carpeta del ejercicio con HTML, CSS, JavaScript y datos de prueba. Añade un README con los pasos de ejecución, una tabla de resultados esperados y observados y una breve justificación de tus decisiones para el criterio **RA7.c**.

[Continúa con 7.4. Propiedades y métodos HTTP](respuesta-http.md) · [Volver al índice de la UT7](index.md)
