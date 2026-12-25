---
title: 7.1 Comunicación asíncrona
tags:
  - JavaScript
  - DWEC
  - RA7
---

# 7.1 Comunicación asíncrona

**[RA7.a](ra7.md)** · Se han evaluado las ventajas e inconvenientes de utilizar mecanismos de comunicación asíncrona entre cliente y servidor web.

Estás escribiendo «¿Puedo reservar la sala para cuatro personas?» en la web de la biblioteca. Antes de terminar, pulsas **Consultar** para saber si la sala está libre. El servidor tarda tres segundos en responder.

**¿Qué debería esperar esos tres segundos, la lectura del aviso o también tu teclado?** La lectura necesita que lleguen los datos. Seguir escribiendo es una tarea independiente. La comunicación asíncrona permite separar ambas tareas.

## 7.1.1. Del clic a la respuesta

En la [UT6](../ut6/index.md) ya podías cambiar el contenido de un párrafo. La novedad es que ahora parte de la información está fuera de la página y desconocemos cuándo llegará.

| Concepto | Qué significa en la biblioteca |
| --- | --- |
| **Cliente** | El navegador que ejecuta tu JavaScript y solicita el aviso. |
| **Servidor** | El programa que recibe la solicitud y devuelve una respuesta. Puede estar en otro equipo o en el tuyo. |
| **Recurso y URL** | El recurso es el aviso. La dirección relativa `aviso.txt` indica dónde buscarlo con respecto a la página del ejemplo. |
| **Petición HTTP** | El navegador usa el método `GET` para pedir una representación del recurso. |
| **Respuesta HTTP** | El servidor devuelve un estado, unas cabeceras que describen la respuesta y, cuando corresponde, un cuerpo con los datos. |
| **DOM** | El árbol de la página que JavaScript modifica para mostrar el resultado. |

### Sigue el recorrido del aviso

Primero escribe una palabra en el borrador. Elige **200** y pulsa **Iniciar**. Durante el paso 2, termina la frase. Después elige **404** y repite. ¿Qué cambia en la página? ¿Qué se conserva?

<iframe src="../../assets/ut7/flujo-http/index.html" title="Simulación interactiva de la consulta del aviso de biblioteca en cuatro pasos" loading="lazy" style="display:block;width:100%;height:565px;border:0"></iframe>

[Ampliar la figura en su propia página](../assets/ut7/flujo-http/index.html)

*Figura 1. Simulación de una petición y su respuesta.* Los tiempos se han alargado para observar cada paso. No se envía el borrador ni se realiza una petición real en la figura. **Pausar** detiene la explicación y **Reiniciar** conserva lo que has escrito.

| Paso | Qué ocurre | Qué puedes comprobar |
| --- | --- | --- |
| 1. Petición → | JavaScript cambia el mensaje y el navegador pide el archivo. | Aparece «Consultando…». |
| 2. Espera | La función ha llegado a `await`. El navegador puede atender otros eventos. | Puedes escribir en el campo. |
| 3. Respuesta ← | El servidor indica si dispone del archivo. | 200 indica éxito en esta consulta. 404 indica que no encontró el recurso. |
| 4. Actualización | El programa muestra el aviso o explica el fallo. | Se conserva el borrador y se puede volver a consultar. |

!!! question "¿Ha enviado el navegador lo que has escrito?"
    En el caso resuelto, el código pide `aviso.txt`. En ningún momento lee el valor del campo para incluirlo en la petición. El borrador permanece en el navegador. Si recargas la página, el programa no dispone de un mecanismo propio para recuperarlo.

## 7.1.2. Dos decisiones distintas

### ¿Cuándo puede continuar el programa?

Piensa en una cafetería. Pides un bocadillo y te dan un número. Mientras lo preparan puedes ir a por agua. Para comer el bocadillo tendrás que esperar a que te lo entreguen. La clave es distinguir qué acciones dependen del resultado y cuáles puedes adelantar.

En una operación **síncrona**, quien la llama espera a que termine antes de ejecutar la instrucción siguiente. Para calcular un importe con datos que ya están en memoria, esto resulta sencillo y adecuado.

```javascript
const precio = 3;
const cantidad = 2;
const importe = precio * cantidad;
console.log(importe); // 6
```

El cálculo termina enseguida. En cambio, desconocemos cuánto tardará la red. Una espera que bloquee el hilo principal, donde se ejecutan los manejadores de la página, impediría atender a tiempo otros clics y pulsaciones.

En una operación **asíncrona** se inicia el trabajo y se prepara la continuación para cuando esté disponible el resultado. Mientras tanto, el navegador puede atender otras tareas si el hilo principal está libre.

### ¿Qué parte del documento hay que cambiar?

Al seguir un enlace puedes abrir otro documento. Con una petición desde JavaScript puedes actualizar solo el aviso. Esta decisión es independiente de cómo se espera el resultado. **Ver una recarga no demuestra que la comunicación sea síncrona.**

| Necesidad | Elección razonada | Coste que debes prever |
| --- | --- | --- |
| Leer el reglamento completo | Enlace a un documento con URL propia. | Se abandona la vista actual si se abre en la misma pestaña. |
| Consultar plazas mientras se rellena una ficha | Actualizar el dato en la misma página. | Indicar espera, fallo y cómo reintentar. |
| Mostrar un horario que nunca cambia durante el curso | Incluirlo en el HTML inicial. | Hay que actualizar el archivo cuando cambie. |

## 7.1.3. Cómo seguir el primer ejemplo

### Experimento 1. Predice el orden en la consola

Copia el bloque completo en la consola del navegador. Antes de ejecutarlo, anota en qué orden esperas ver las letras.

```javascript
console.log("A. Pido el aviso");

setTimeout(function () {
  console.log("B. El aviso está listo");
}, 2000);

console.log("C. Sigo escribiendo");
```

**Resultado esperado**

```text
A. Pido el aviso
C. Sigo escribiendo
B. El aviso está listo
```

1. El primer `console.log` escribe A.
2. `setTimeout` registra una función para ejecutarla una vez transcurridos al menos 2000 milisegundos. Vuelve enseguida.
3. El bloque actual continúa y escribe C.
4. Cuando ha pasado el plazo y el navegador puede atender la tarea, ejecuta la función y escribe B.

Cambia `2000` por `0`. Seguirás viendo A, C, B. Aunque el plazo sea cero, la función programada tiene que esperar a que termine el código actual. El navegador organiza estos turnos mediante el **bucle de eventos**.

!!! note "Temporizador y red"
    Este experimento funciona sin servidor. El temporizador ayuda a entender el orden de ejecución. En una consulta real, los datos pueden tardar más o menos, o no llegar. Esperar dos segundos a ciegas no garantiza que el archivo esté listo.

### Experimento 2. ¿A quién detiene await?

Abre [la práctica de biblioteca](../assets/ut7/7.1/index.html) y ejecuta el bloque en la consola **de esa página**. Así la ruta relativa apunta al archivo correcto.

```javascript
async function leerAviso() {
  console.log("1. Inicio la consulta");
  try {
    const respuesta = await fetch("aviso.txt");
    console.log("3. Estado HTTP", respuesta.status);
    if (!respuesta.ok) {
      console.log("No hay aviso disponible");
      return;
    }
    const texto = await respuesta.text();
    console.log("4. Aviso", texto);
  } catch (error) {
    console.log("No se pudo recibir o leer el aviso");
  }
}

leerAviso();
console.log("2. Sigo fuera de la función");
```

| Mensaje | Por qué aparece en ese momento |
| --- | --- |
| 1. Inicio la consulta | Al llamar a `leerAviso()`, la función empieza a ejecutarse inmediatamente. |
| 2. Sigo fuera de la función | El primer `await` suspende `leerAviso`. El código que la llamó puede continuar. |
| 3. Estado HTTP 200 | La respuesta ya está disponible para consultar su estado y sus cabeceras. |
| 4. Aviso Sala 2 disponible hasta las 18:00. | El segundo `await` espera a que se termine de leer el cuerpo como texto. |

La palabra `async` permite usar `await` dentro de la función. Cada llamada devuelve una **promesa**, que representa un resultado futuro. En [7.3](objetos.md) verás cómo guardarla y cómo distinguirla de los datos.

**Prueba una variación.** Cambia únicamente `aviso.txt` por `ausente.txt` y vuelve a ejecutar el bloque. Si el servidor responde con 404, verás 1, 2, 3 y el mensaje de aviso no disponible. El `return` impide llegar al mensaje 4.

## 7.1.4. ¿Qué ganamos y qué tenemos que controlar?

### Tiempo de espera y capacidad de respuesta

Imagina que en dos diseños el servidor tarda tres segundos. En el primero la interfaz permanece bloqueada. En el segundo puedes terminar una frase mientras esperas. En ambos recibes el aviso a los tres segundos. Lo que mejora en el segundo es **lo que puedes hacer durante la espera**.

Actualizar solo el aviso también puede ahorrar transferencia. Si recargar la vista supone transferir 100 kB y pedir el aviso supone 2 kB, en ese ejemplo se transfieren 98 kB menos. En una página real influyen la caché, las cabeceras y el número de peticiones. Mide los datos en **Red** antes de concluir qué diseño resulta más eficiente.

### El último clic y la última respuesta

Un alumno pulsa «Sala 1» y enseguida cambia a «Sala 2». Si ambas consultas escriben en el mismo párrafo, ¿qué terminará viendo?

| Tiempo desde el inicio | Suceso | Contenido del párrafo |
| --- | --- | --- |
| 0 s | Se solicita Sala 1. | Consultando Sala 1… |
| 1 s | Se solicita Sala 2. | Consultando Sala 2… |
| 2 s | Llega el aviso de Sala 2. | Sala 2 libre. |
| 4 s | Llega el aviso de Sala 1. | Sala 1 ocupada. |

El último mensaje corresponde a una selección antigua. Para la biblioteca, donde solo hay una consulta, basta con desactivar **Consultar** hasta terminar. Si la interfaz permite cambiar de sala durante la espera, conviene comprobar que la respuesta corresponde a la selección vigente antes de mostrarla.

### Preparar las salidas posibles

| Situación | Qué recibe JavaScript | Qué conviene mostrar |
| --- | --- | --- |
| Espera | Aún no dispone del aviso. | «Consultando…» y el campo de texto disponible. |
| Éxito | HTTP 200 con el aviso. | El contenido recibido. |
| Archivo ausente | HTTP 404. El servidor sí ha respondido. | Un aviso de recurso no disponible. |
| Fallo de conexión antes de recibir respuesta | La operación falla sin una respuesta HTTP accesible. | Un mensaje de fallo y la posibilidad de reintentar. |

En el programa siguiente se usa un único mensaje de fallo para simplificar la interfaz. En [7.4](respuesta-http.md) aprenderás a distinguir las causas en pantalla.

## Caso práctico resuelto: el aviso de la biblioteca

[Probar el ejemplo en el navegador](../assets/ut7/7.1/index.html) · [Descargar las nueve prácticas y el servidor local](../assets/practicas-ut7.zip)

Abre la carpeta `7.1` del paquete. El HTML enlaza la hoja de estilos común a las prácticas. El JavaScript se ejecuta una vez leído el documento.

### aviso.txt

```text
Sala 2 disponible hasta las 18:00.
```

### index.html

```html
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>7.1 Comunicación asíncrona</title>
  <link rel="stylesheet" href="estilos.css">
  <script defer src="app.js"></script>
</head>
<body>
<h1>7.1 Comunicación asíncrona</h1>
<main>
<label>Tu pregunta <input id="borrador"></label>
<a href="aviso.txt">Abrir el aviso completo</a>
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
  boton.disabled = true;
  estado.textContent = "Consultando…";
  try {
    const respuesta = await fetch("aviso.txt");
    if (!respuesta.ok) throw new Error("Aviso no disponible");
    estado.textContent = await respuesta.text();
  } catch (error) {
    estado.textContent = "No se pudo leer el aviso. Vuelve a intentarlo.";
  } finally {
    boton.disabled = false;
  }
}
boton.addEventListener("click", consultar);
```

### Cómo leer el código paso a paso

| Instrucción | Para qué sirve en esta página |
| --- | --- |
| `addEventListener("click", consultar)` | Registra la función. El navegador la llamará al pulsar el botón. |
| `boton.disabled = true` | Impide repetir la misma consulta durante la espera. El campo del borrador sigue activo. |
| `estado.textContent = "Consultando…"` | Informa al usuario antes de esperar los datos. |
| `try` y `await fetch("aviso.txt")` | Se intenta obtener la respuesta y se deja libre el navegador durante la espera. |
| `if (!respuesta.ok) throw new Error(...)` | Si el estado HTTP indica un fallo, el programa genera un error para entrar en `catch`. |
| `await respuesta.text()` | Lee el cuerpo y permite mostrarlo como texto en el párrafo. |
| `catch` | Muestra un mensaje si falla la petición, el estado no es correcto o falla la lectura. |
| `finally` | Vuelve a activar el botón en los dos caminos, éxito y error. |

### Lectura del resultado

Escribe «¿Puedo reservar?» y pulsa Consultar. Se lee «Sala 2 disponible hasta las 18:00.» y el borrador se conserva. El botón queda disponible para otra consulta.

1. Abre las herramientas de desarrollo y entra en **Red**. Desactiva la caché mientras estén abiertas y elige una conexión lenta.
2. Pulsa Consultar y sigue escribiendo durante la espera. Busca `aviso.txt` y revisa método, estado y respuesta.
3. En una copia local cambia la ruta a `ausente.txt`. Comprueba que se conserva la pregunta y puedes reintentar.
4. Abre el enlace al archivo y compara qué documento ves ahora. Volver atrás puede restaurar el formulario según el navegador.

### Comprueba lo que has aprendido

1. Si quitas `finally` sin cambiar el resto, ¿podrás realizar una segunda consulta?
2. Si el servidor devuelve un 404 y quitas solo la comprobación de `respuesta.ok`, ¿qué podría aparecer en el párrafo?
3. Si la consulta dura cinco segundos, ¿significa que JavaScript está ejecutando instrucciones durante esos cinco segundos?

??? success "Contrasta tus respuestas"
    1. El botón queda desactivado porque nadie vuelve a asignar `false` a `disabled`.
    2. Se podría mostrar el cuerpo del error, incluso las etiquetas de una página HTML como texto literal. Un 404 por sí solo no hace que `fetch` rechace la promesa.
    3. La función pasa parte de ese tiempo suspendida. El navegador puede atender otros eventos mientras llega la respuesta.

## Ejercicio propuesto: la salida de una excursión

### Contexto

La persona encargada redacta una nota mientras consulta el punto de encuentro.

### Datos de partida

Un campo para la nota, un enlace al archivo y un botón. Crea `salida.txt` con «Andén 3, 08:15».

### Requisitos obligatorios

1. Consulta el aviso sin perder la nota.
2. Muestra espera y error, evita consultas simultáneas y permite reintentar.
3. Compara esta solución con abrir el enlace.
4. Justifica dos ventajas y un inconveniente.

### Pistas de diseño

Separa las instrucciones en tres grupos. ¿Cuáles deben ejecutarse antes de pedir el archivo? ¿Cuáles necesitan el texto recibido? ¿Qué debes recuperar tanto en caso de éxito como de error?

### Casos que debes probar

- Red lenta → puedes escribir durante la espera.
- Archivo disponible → aparece el andén y se conserva la nota.
- Ruta incorrecta → aviso de fallo y botón activo.
- Dos clics rápidos con red lenta → una sola petición pendiente. Compruébalo en Red.
- Tras recuperar el archivo → se puede consultar de nuevo sin perder la nota.

### Entrega

Entrega la carpeta del ejercicio con HTML, CSS, JavaScript y datos de prueba. Añade un README con los pasos de ejecución, una tabla de resultados esperados y observados y una breve justificación de tus decisiones para el criterio **RA7.a**.

[Continúa con 7.2. Mecanismos de comunicación](mecanismos.md) · [Volver al índice de la UT7](index.md)
