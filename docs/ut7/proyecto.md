---
title: 7.9 Proyecto, pruebas y documentación
tags:
  - JavaScript
  - DWEC
  - RA7
---

# 7.9 Proyecto, pruebas y documentación

**[RA7.i](ra7.md)** · Se han creado y probado y documentado aplicaciones web que utilicen estas librerías y frameworks.

El panel del centro muestra «Plazas libres: 2». El archivo contiene Radio con dos plazas y Cine con cero. **¿Demuestra esa prueba que el programa sabe sumar?** Un programa que se quede solo con el último taller disponible también mostraría 2.

En [7.8](librerias.md) vimos cómo Axios obtiene los datos y Vue actualiza la pantalla. En este proyecto vamos a crear una aplicación, buscar pruebas que puedan descubrir fallos y dejar instrucciones para que otra persona pueda repetirlas.

## 7.9.1. Antes de escribir el programa

### Convertir una petición en requisitos comprobables

El centro quiere que el alumnado pueda **consultar** las plazas libres antes de inscribirse. El panel lee una copia de los datos. No realiza reservas ni modifica el archivo del servidor.

Un requisito describe qué debe hacer el programa. Un **criterio de aceptación** concreta qué tendremos que observar para darlo por cumplido. «La página funciona bien» es difícil de comprobar. «Al consultar dos veces se mantienen las mismas filas y el mismo total» se puede poner a prueba.

| Requisito | Cómo comprobarlo | Prueba |
| --- | --- | --- |
| Mostrar solo talleres con plazas. | Radio aparece y Cine, con cero plazas, queda fuera. | P01 |
| Sumar las plazas disponibles. | Con cantidades 2, 0 y 3 aparecen dos filas y el total es 5. | P02 |
| Explicar una lista sin resultados. | Se distingue entre talleres completos y ausencia de talleres. | P03 y P04 |
| Rechazar datos incorrectos. | Con plazas negativas o identificadores repetidos no se muestra ninguna fila. | P05 y P06 |
| Permitir recuperarse del fallo. | Tras un 404 se puede volver a consultar sin recargar la página. | P07 y P08 |

### El contrato de datos

El **contrato de datos** es el acuerdo sobre la estructura y los valores que espera la aplicación. En este proyecto la respuesta debe contener un array. Cada elemento representa un taller con estas reglas.

| Campo | Regla | Válido | Inválido |
| --- | --- | --- | --- |
| `id` | Número entero que no se repite en el array. | `1` | `"1"` o un segundo `1` |
| `nombre` | Cadena con algún carácter distinto de un espacio en blanco. | `"Radio"` | `""` o `"   "` |
| `plazas` | Número entero mayor o igual que cero. | `0`, `2` | `-1`, `1.5` o `"2"` |

Recuerda [7.6](formatos.md). La cadena `"2"` y el número `2` no tienen el mismo tipo. Aquí rechazamos la cadena porque el contrato exige un número. En otro proyecto se podría acordar una conversión explícita.

**Validar y filtrar son pasos distintos.** Primero se comprueba la colección completa. Después se eligen los talleres con plazas. Si una fila tiene un número negativo, ocultarla como si el taller estuviera completo produciría un total engañoso. Por eso se rechaza el conjunto antes de sumar.

### Repartir el trabajo entre las piezas del proyecto

| Pieza | Responsabilidad | Pregunta que permite responder |
| --- | --- | --- |
| Archivos JSON | Proporcionar entradas conocidas y repetibles. | ¿Con qué datos se hizo la prueba? |
| Axios | Solicitar el archivo y entregar la respuesta o el error. | ¿Llegó una respuesta HTTP? |
| `validar(filas)` | Comprobar el contrato y detectar duplicados con `Set`. | ¿Podemos confiar en los datos para calcular el total? |
| `resumir(filas)` | Seleccionar talleres disponibles y sumar plazas. | ¿Qué filas y qué cantidad deberían aparecer? |
| Vue y la plantilla | Mostrar el resultado y controlar la espera. | ¿Qué ve el usuario y qué puede pulsar? |
| README y registro de pruebas | Explicar cómo arrancar, probar y reproducir los resultados. | ¿Puede otra persona comprobar el proyecto? |

Separar las dos funciones de la petición permite probar el cálculo incluso antes de tener un servidor disponible.

## 7.9.2. Diseñar pruebas que se puedan repetir

### Qué debe incluir un caso de prueba

1. **Identificador y objetivo.** Por ejemplo, P02 comprueba la suma de varios talleres.
2. **Situación inicial y datos.** Utiliza `varios.json` con 2, 0 y 3 plazas.
3. **Pasos.** Selecciona el archivo y pulsa **Consultar** una vez.
4. **Resultado esperado.** Escríbelo antes de ejecutar. Radio y Teatro, dos filas y cinco plazas. El botón debe quedar activo.
5. **Resultado observado.** Anota el texto y las filas que aparecieron realmente. Registra el navegador y la versión.
6. **Conclusión.** Marca «Pasa» si coinciden todas las condiciones, «Falla» si alguna difiere o «Pendiente» si todavía no has ejecutado la prueba.

!!! tip "El resultado esperado se calcula aparte"
    Para P02 basta sumar a mano 2 + 3. Si obtienes el valor esperado llamando a la misma función que estás probando, podrías repetir su error sin detectarlo.

### Qué tipos de prueba utilizaremos

| Tipo | Qué se comprueba | Ejemplo de esta unidad |
| --- | --- | --- |
| Unitaria | Una función aislada con una entrada conocida. | `validar` devuelve `false` ante un ID repetido. |
| Integración | La colaboración entre varias partes. | Axios recibe el archivo, el programa lo valida y Vue presenta el resumen. |
| Funcional | La tarea desde el punto de vista del usuario. | Pulsar Consultar dos veces y comprobar que las filas no se duplican. |
| Regresión | Que una modificación no haya estropeado un comportamiento anterior. | Después de corregir la suma, volver a probar una lista vacía y un 404. |
| Compatibilidad | El mismo comportamiento en entornos distintos. | Ejecutar P02 y P08 en dos navegadores, como en [7.7](compatibilidad.md). |

Una misma ejecución puede comprobar varias cosas. Por ejemplo, repetir P02 en dos navegadores después de corregir la suma sirve para comprobar tanto la regresión como la compatibilidad.

### Valores límite y situaciones de error

Si la regla es `plazas >= 0`, prueba el valor inmediatamente inferior, el límite y el inmediatamente superior. Los tres casos dan información distinta.

| Plazas | ¿Dato válido? | ¿Se muestra el taller? | Motivo |
| ---: | --- | --- | --- |
| -1 | No | No | Se rechaza todo el conjunto. |
| 0 | Sí | No | El taller está completo. |
| 1 | Sí | Sí | Queda una plaza y debe contarse. |

También conviene probar una colección vacía, un solo elemento, varios elementos válidos y un registro defectuoso después de uno correcto. Este último caso descubre si se muestran filas parciales antes de terminar la validación.

### Esquema animado. Del requisito al registro de la prueba

Selecciona **Suma incorrecta** y pulsa **Paso a paso**. Antes de ver el resultado observado, calcula el total. Después selecciona **Suma corregida** y repite con los mismos datos. ¿Por qué tener las dos filas correctas no basta para aprobar P02?

<iframe src="../../assets/ut7/prueba-proyecto/index.html" title="Simulación del diseño, ejecución y documentación de una prueba de la agenda" loading="lazy" style="display:block;width:100%;height:710px;border:0"></iframe>

[Ampliar la figura en su propia página](../assets/ut7/prueba-proyecto/index.html)

*Figura 1. Comparación de resultados esperados y observados.* La figura utiliza ejemplos simulados y no realiza peticiones. El fallo de suma se ha introducido únicamente en la simulación. El proyecto descargable utiliza la suma corregida.

| Escenario | Qué debes observar |
| --- | --- |
| Suma incorrecta y suma corregida | La entrada es idéntica. El total pasa de 3 a 5 cuando acumulamos las cantidades. |
| Taller completo y lista vacía | En ambos casos hay cero filas visibles, pero los mensajes explican causas distintas. |
| ID repetido | El programa debe rechazar los datos aunque el servidor haya respondido con 200. |
| Archivo ausente | Un 404 previsto puede dar lugar a una prueba satisfactoria si se trata correctamente. |
| Recuperación tras 404 | El botón vuelve a funcionar sin necesidad de recargar la página. |

## 7.9.3. Tres experimentos para detectar errores

Abre [el panel de inscripciones](../assets/ut7/7.9/index.html), pulsa F12 y entra en **Consola**. Los dos primeros experimentos llaman a funciones de esa página y utilizan datos locales. El tercero crea una función de ejemplo para reproducir un fallo sin modificar el proyecto.

### Experimento 1. ¿Es correcto el contrato?

```javascript
function probarContrato() {
  const radio = { id: 1, nombre: "Radio", plazas: 2 };
  const cine = { id: 1, nombre: "Cine", plazas: 0 };

  console.log("Vacío", validar([]));
  console.log("Una fila", validar([radio]));
  console.log("ID repetido", validar([radio, cine]));
  console.log("Solo espacios", validar([{ id: 2, nombre: "  ", plazas: 1 }]));
  console.log("Número como texto", validar([{ id: 2, nombre: "Cine", plazas: "2" }]));
}

probarContrato();
```

El resultado es `true`, `true`, `false`, `false` y `false`. El array vacío es válido porque no contiene registros defectuosos. Cambia el identificador de Cine a 2 y vuelve a ejecutar el bloque. Solo debe cambiar el resultado de la tercera comprobación.

### Experimento 2. Comprobar el cálculo con console.assert

`console.assert(condicion, mensaje)` escribe un aviso de error cuando la condición es falsa. Si se cumple, la comprobación no muestra ese aviso. Es una forma sencilla de automatizar comparaciones desde la consola.

```javascript
function probarResumen() {
  const datos = [
    { id: 1, nombre: "Radio", plazas: 2 },
    { id: 2, nombre: "Cine", plazas: 0 },
    { id: 3, nombre: "Teatro", plazas: 3 }
  ];
  const resultado = resumir(datos);

  console.assert(resultado.total === 5, "P02: el total debe ser 5");
  console.assert(resultado.disponibles.length === 2, "P02: deben quedar dos filas");
  console.log(resultado.total);
  console.table(resultado.disponibles);
}

probarResumen();
```

Verás 5 y una tabla con Radio y Teatro. Para comprobar que la prueba detecta una diferencia, cambia provisionalmente `=== 5` por `=== 6` y repite. Aparecerá el aviso de la primera comprobación. Restaura el 5. El mensaje de una aserción fallida indica una discrepancia. Hay que revisar tanto el programa como la expectativa escrita en la prueba.

### Experimento 3. Reproducir un fallo y comprobar la corrección

```javascript
function sumaConFallo(cantidades) {
  let total = 0;
  for (const cantidad of cantidades) {
    if (cantidad > 0) total = cantidad;
  }
  return total;
}

console.log(sumaConFallo([2, 0]));    // 2
console.log(sumaConFallo([2, 0, 3])); // 3
```

| Vuelta | Cantidad | Con `total = cantidad` | Con `total += cantidad` |
| --- | ---: | ---: | ---: |
| 1 | 2 | 2 | 2 |
| 2 | 0 | 2 | 2 |
| 3 | 3 | 3 | 5 |

Sustituye `total = cantidad` por `total += cantidad` dentro del bucle y vuelve a ejecutar el bloque. La primera llamada sigue devolviendo 2 y la segunda devuelve 5. Conserva las dos pruebas. Una protege el caso sencillo y la otra detecta el error de acumulación.

## 7.9.4. Documentar para que otra persona pueda repetirlo

### Qué escribir en cada sitio

| Documento | Para qué sirve | Ejemplo |
| --- | --- | --- |
| Comentario de código | Explicar una decisión que no se deduce fácilmente de las instrucciones. | Validamos todas las filas antes de mostrar la primera para evitar un total parcial. |
| `README.md` | Explicar objetivo, dependencias, arranque, reglas de datos, uso y limitaciones. | Qué carpeta conservar, qué comando ejecutar y qué dirección abrir. |
| Registro de pruebas | Dejar constancia de lo que se ha comprobado en una versión concreta. | P02, navegador, versión, entrada, resultado esperado, observado y conclusión. |
| Informe de incidencia | Facilitar que otra persona reproduzca y corrija un fallo. | Tras consultar varios talleres el panel muestra 3 plazas cuando deberían ser 5. |

### Ejemplo de incidencia documentada

Este ejemplo corresponde a la versión defectuosa de la figura. En un informe real, añade el entorno y la versión que has ejecutado.

- **Título.** El total conserva solo las plazas del último taller disponible.
- **Cómo reproducirlo.** Seleccionar `varios.json` y pulsar Consultar.
- **Resultado esperado.** Radio y Teatro. Total de cinco plazas.
- **Resultado observado.** Aparecen ambos talleres y el total es tres.
- **Localización.** La pestaña Red muestra las tres filas esperadas. Al probar la suma por separado también se obtiene tres. Conviene revisar el acumulador.
- **Corrección y comprobación.** Cambiar la asignación por una suma acumulada y repetir P01 y P02. Registrar por separado el resultado anterior y el de la nueva ejecución.

!!! tip "Una captura útil"
    Incluye el archivo seleccionado, el estado HTTP y el resultado del panel. Si investigas una discrepancia de datos, añade la respuesta de la pestaña Red. Una captura sin pasos ni resultado esperado dificulta repetir la prueba.

## Caso práctico resuelto: el panel de inscripciones

[Probar el ejemplo en el navegador](../assets/ut7/7.9/index.html) · [Descargar las nueve prácticas y el servidor local](../assets/practicas-ut7.zip)

Abre la carpeta `7.9` del paquete. El HTML enlaza la hoja de estilos común a las prácticas. El JavaScript se ejecuta una vez leído el documento. Conserva la carpeta `vendor` junto a las carpetas numeradas.

### talleres.json

```json
[
  {"id":1,"nombre":"Radio","plazas":2},
  {"id":2,"nombre":"Cine","plazas":0}
]
```

### lleno.json

```json
[{"id":2,"nombre":"Cine","plazas":0}]
```

### incorrecto.json

```json
[{"id":3,"nombre":"Teatro","plazas":-1}]
```

### varios.json

```json
[
  {"id":1,"nombre":"Radio","plazas":2},
  {"id":2,"nombre":"Cine","plazas":0},
  {"id":3,"nombre":"Teatro","plazas":3}
]
```

### vacio.json

```json
[]
```

### repetido.json

```json
[
  {"id":1,"nombre":"Radio","plazas":2},
  {"id":1,"nombre":"Teatro","plazas":3}
]
```

### index.html

```html
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>7.9 Proyecto, pruebas y documentación</title>
  <link rel="stylesheet" href="estilos.css">
  <script defer src="../vendor/axios.min.js"></script>
  <script defer src="../vendor/vue.global.prod.js"></script>
  <script defer src="app.js"></script>
</head>
<body>
  <h1>7.9 Proyecto, pruebas y documentación</h1>
  <main id="app">
    <label>Archivo de prueba
      <select v-model="archivo" :disabled="ocupado">
        <option>talleres.json</option>
        <option>varios.json</option>
        <option>lleno.json</option>
        <option>vacio.json</option>
        <option>incorrecto.json</option>
        <option>repetido.json</option>
        <option>ausente.json</option>
      </select>
    </label>
    <button type="button" @click="cargar" :disabled="ocupado">Consultar</button>
    <p v-if="ultima">Última consulta: {{ ultima }} · {{ diagnostico }}</p>
    <p role="status">{{ mensaje }}</p>
    <ul>
      <li v-for="t in disponibles" :key="t.id">
        {{ t.nombre }} · Plazas: {{ t.plazas }}
      </li>
    </ul>
  </main>
</body>
</html>
```

### app.js

```javascript
// Se valida el conjunto completo antes de mostrar la primera fila.
function validar(filas) {
  if (!Array.isArray(filas)) return false;
  const ids = new Set();

  for (const t of filas) {
    if (!t || !Number.isInteger(t.id) || ids.has(t.id)) return false;
    if (typeof t.nombre !== "string" || !t.nombre.trim()) return false;
    if (!Number.isInteger(t.plazas) || t.plazas < 0) return false;
    ids.add(t.id);
  }
  return true;
}

// Esta función se puede probar sin Axios, Vue ni conexión.
function resumir(filas) {
  const disponibles = [];
  let total = 0;
  for (const t of filas) {
    if (t.plazas > 0) {
      disponibles.push(t);
      total += t.plazas;
    }
  }
  return { disponibles, total };
}

Vue.createApp({
  data() {
    return {
      archivo: "talleres.json",
      ultima: "",
      diagnostico: "",
      disponibles: [],
      ocupado: false,
      mensaje: "Elige una prueba"
    };
  },
  methods: {
    async cargar() {
      this.ocupado = true;
      this.ultima = this.archivo;
      this.diagnostico = "En curso";
      this.disponibles = [];
      this.mensaje = "Consultando…";

      try {
        const r = await axios.get(this.ultima);
        this.diagnostico = "HTTP " + r.status;
        if (!validar(r.data)) {
          this.mensaje = "Datos inválidos";
          return;
        }
        if (r.data.length === 0) {
          this.mensaje = "Sin talleres";
          return;
        }

        const resumen = resumir(r.data);
        this.disponibles = resumen.disponibles;
        this.mensaje = resumen.total > 0
          ? "Plazas libres: " + resumen.total
          : "Sin plazas";
      } catch (error) {
        if (error.response) {
          this.diagnostico = "HTTP " + error.response.status;
          this.mensaje = this.diagnostico;
        } else {
          this.diagnostico = "Sin respuesta accesible";
          this.mensaje = "Fallo de comunicación";
        }
      } finally {
        // También se ejecuta al salir con return.
        this.ocupado = false;
      }
    }
  }
}).mount("#app");
```

### Lectura del resultado

1. Consulta `varios.json`. En **Red** busca la petición y compara sus tres registros con las dos filas visibles. Cine tiene cero plazas. El número de talleres disponibles es 2 y la suma de plazas es 5.
2. Cambia la selección a `repetido.json` sin pulsar el botón. **Última consulta** sigue identificando el archivo anterior. Así puedes saber a qué petición pertenece el resultado.
3. Pulsa **Consultar**. La respuesta llega con 200, pero `validar` detecta el segundo identificador repetido. No se conserva ni siquiera la primera fila, porque el resultado parcial podría inducir a error.
4. Prueba `ausente.json`. Se ha omitido a propósito. Axios rechaza la petición con un 404 y `catch` muestra el estado. Vuelve a elegir `talleres.json` y consulta sin recargar.
5. Observa que puedes volver a usar los controles en todos los casos. Incluso si un `return` sale del bloque `try`, se ejecuta `finally` y Vue refleja el cambio de `ocupado`.

### Ejemplo de documentación para el README

En el ZIP encontrarás `7.9/README.md` y `7.9/PRUEBAS.md`. Este fragmento muestra qué necesita saber un compañero para ejecutar la primera prueba.

```markdown
# Panel de inscripciones
Necesitas Node.js y el paquete completo descomprimido.
Desde la carpeta que contiene servidor.cjs ejecuta node servidor.cjs.
Abre http://127.0.0.1:8787/7.9/ y consulta varios.json.
Deben aparecer Radio y Teatro con cinco plazas en total.
El panel solo consulta datos de ejemplo. No guarda inscripciones.
```

### Plan de pruebas del panel

Anota fecha, versión del proyecto, sistema y navegador con su versión. Duplica la tabla por entorno. Selecciona cada archivo y pulsa **Consultar**. Anota el estado HTTP, las filas y el mensaje reales antes de decidir si pasa o falla.

| ID | Entrada | Resultado esperado | Observado | Veredicto |
| --- | --- | --- | --- | --- |
| P01 | talleres.json | 200 · Solo Radio · Plazas libres: 2 | — | Pendiente |
| P02 | varios.json | 200 · Radio y Teatro · Plazas libres: 5 | — | Pendiente |
| P03 | lleno.json | 200 · Sin plazas · Sin filas | — | Pendiente |
| P04 | vacio.json | 200 · Sin talleres · Sin filas | — | Pendiente |
| P05 | incorrecto.json | 200 · Datos inválidos · Sin filas | — | Pendiente |
| P06 | repetido.json | 200 · Datos inválidos · Sin filas | — | Pendiente |
| P07 | ausente.json después de P02 | HTTP 404 · Sin filas · Botón activo | — | Pendiente |
| P08 | talleres.json tras P07 sin recargar | 200 · Solo Radio · Plazas libres: 2 | — | Pendiente |
| P09 | talleres.json sin conexión | Sin respuesta accesible · Fallo de comunicación · Sin filas | — | Pendiente |

Para P09 abre el panel Red con la página ya cargada, desactiva la caché y simula que estás sin conexión. Después restaura la conexión y repite P01. Si no puedes simular el fallo, anótalo como pendiente.

En cada caso comprueba que al terminar puedes volver a consultar. Para cada fallo añade los pasos, una evidencia y el resultado de repetir la prueba tras corregirlo. Conserva la ejecución original.

## Ejercicio propuesto: el inventario de la radio

### Contexto

Antes de grabar un programa, el equipo necesita saber qué material puede pedir prestado y cuántas unidades quedan. Otro grupo probará tu aplicación siguiendo únicamente tu documentación.

### Datos de partida

Crea `material.json` y guarda cada variante de prueba con un nombre distinto.

```json
[
  {"id":1,"nombre":"Micro","stock":3},
  {"id":2,"nombre":"Mesa","stock":0}
]
```

### Requisitos obligatorios

1. Usa Axios y Vue para consultar el archivo elegido al pulsar un botón. Indica cuándo se está consultando y evita consultas simultáneas.
2. Exige un array de objetos con `id` entero único, `nombre` de texto que no esté en blanco y `stock` entero mayor o igual que cero. Si falla una fila, rechaza todo el lote.
3. Muestra los nombres y cantidades de los artículos disponibles y la suma de unidades. Distingue un inventario vacío de un inventario con todas las unidades prestadas.
4. Retira los resultados anteriores al iniciar cada consulta. Distingue los errores de datos, los errores HTTP y la falta de respuesta. Permite reintentar sin recargar.
5. Documenta el contrato, las decisiones, los pasos de ejecución y las limitaciones. Registra las pruebas en dos navegadores.

### Pistas de diseño

Separa la validación del cálculo. Antes de programar, predice qué ocurrirá con dos artículos disponibles y siete unidades en total. ¿Qué valor obtendrías si contaras las filas en lugar de sumar las unidades?

### Casos que debes probar

Parte del archivo original en cada variante, salvo en la prueba de recuperación.

| Prueba | Cambio o acción | Resultado esperado |
| --- | --- | --- |
| I01 | Ninguno | Solo Micro, total 3. |
| I02 | Añade Cascos con ID 3 y cuatro unidades | Micro y Cascos, total 7. |
| I03 | Cambia las unidades de Micro a cero | Sin existencias, sin filas. |
| I04 | Usa `[]` | Inventario vacío, sin filas. |
| I05 | Asigna a Mesa el ID de Micro | Datos inválidos, sin filas. |
| I06 | Pon −1 en el stock de Mesa | Datos inválidos, sin filas. |
| I07 | Tras I02 consulta un archivo inexistente | HTTP 404, sin filas y botón activo. |
| I08 | Tras I07 vuelve a I01 sin recargar | Solo Micro, total 3, sin mensajes de error. |
| I09 | Simula falta de conexión como en P09 | Aviso de comunicación, sin filas y posibilidad de reintentar. |

### Entrega

Entrega HTML, CSS, JavaScript, archivos de prueba, dependencias locales con sus licencias y versiones, `README.md` y `PRUEBAS.md`. Anota lo observado en cada navegador y justifica un caso que podría descubrir un fallo aunque I01 pasara. Con ello demostrarás cómo has creado, probado y documentado la aplicación (**RA7.i**).

## Comprueba lo aprendido

1. ¿Por qué un 200 puede acabar en «Datos inválidos»?
2. ¿Qué distingue las pruebas P03 y P04?
3. ¿Por qué P02 descubre un error que P01 podría ocultar?
4. ¿Qué se pierde si recargamos entre P07 y P08?
5. ¿Qué debe escribir quien aún no ha ejecutado una prueba?

??? success "Contrasta tus respuestas"
    1. El servidor entregó el archivo, pero su contenido puede incumplir el contrato.
    2. En P03 hay talleres completos. En P04 el array está vacío.
    3. Con una sola cantidad positiva, quedarse con ella y sumar dan el mismo resultado. Con dos cantidades positivas, la diferencia se hace visible.
    4. Al recargar se reinicia la aplicación y se pierde la oportunidad de comprobar si se recupera por sí misma.
    5. Debe indicar el resultado esperado y dejar la prueba pendiente hasta observar el resultado real.

[Autoevaluación de la UT7](autoevaluacion.md) · [Volver al índice de la UT7](index.md)
