---
title: 7.8 Librerías y frameworks
tags:
  - JavaScript
  - DWEC
  - RA7
---

# 7.8 Librerías y frameworks

**[RA7.h](ra7.md)** · Se han clasificado, analizado y utilizado librerías y frameworks que faciliten la incorporación de las tecnologías de actualización dinámica a la programación de páginas web.

En [7.5](actualizacion-dom.md) consultaste los talleres del centro con Fetch y creaste una fila por taller. Hoy el centro pide un cambio. Quiere que al marcar **Solo con plazas** la lista se filtre al instante, sin descargar el archivo otra vez.

Vamos a resolverlo con dos herramientas. **Axios** pedirá los datos y **Vue** mantendrá la pantalla sincronizada con los valores que cambian. Antes de combinarlas, probaremos cada una por separado.

## 7.8.1. Qué tarea delegamos

### API del navegador, librería y framework

Una **API** es el conjunto de operaciones que una herramienta ofrece a un programa. Por ejemplo, el navegador proporciona `fetch` para realizar peticiones y `document.createElement` para crear elementos. Las librerías y los frameworks también ofrecen sus propias API.

Una **librería** o biblioteca reúne código reutilizable para resolver determinadas tareas. Nosotros decidimos cuándo llamar a sus funciones. En la agenda, nuestro método `cargar` invoca `axios.get` cuando el usuario pulsa un botón.

Un **framework** proporciona una estructura para organizar parte de la aplicación. En Vue declaramos los datos iniciales, las acciones y la plantilla. Vue se encarga de conectar esas piezas y actualizar la vista cuando cambian los datos que utiliza.

| Herramienta | Clasificación | Qué hace en la agenda | Qué debemos decidir |
| --- | --- | --- | --- |
| Fetch | API integrada en el navegador | Permite solicitar el archivo sin cargar una librería. | Cómo comprobar el estado y leer el cuerpo. |
| Axios | Librería de comunicación HTTP | Realiza el GET y facilita el acceso a la respuesta mediante `r.data`. | Qué pedir, cuándo hacerlo y cómo tratar los fallos. |
| Vue | Framework de interfaz | Relaciona los datos de la agenda con los mensajes, el botón y las filas. | Qué datos conservar, qué condiciones aplicar y cómo representar cada taller. |

**¿Son inseparables Axios y Vue?** Puedes usar Axios y crear las filas con `createElement`. También puedes usar Fetch dentro de una aplicación Vue. La elección de la herramienta de comunicación y la de la presentación son decisiones independientes.

### Una misma tarea con dos formas de organizar el código

| Acción | JavaScript de 7.5 | Agenda de 7.8 |
| --- | --- | --- |
| Iniciar la consulta | `addEventListener("click", ...)` | `@click="cargar"` |
| Solicitar los datos | `await fetch("talleres.json")` | `await axios.get("talleres.json")` |
| Obtener el array | `await r.json()` | `r.data` cuando Axios ya ha interpretado el JSON |
| Desactivar el botón | `boton.disabled = true` | `this.ocupado = true` y `:disabled="ocupado"` |
| Construir la lista | Crear los `li` y añadirlos al DOM. | Describir una fila con `v-for` y dejar que Vue actualice el DOM. |
| Cambiar el filtro | Volver a consultar y reconstruir la lista en aquella práctica. | Calcular las filas visibles a partir del array que guardamos. |

La diferencia del filtro se debe al diseño de esta agenda. También podríamos conservar el array y filtrarlo con JavaScript sin dependencias.

## 7.8.2. Del resultado a la plantilla

### Cuatro conceptos para leer el ejemplo

- **Estado.** Son los valores que describen la aplicación en un momento determinado. Aquí guardamos los talleres recibidos, la selección de la casilla, el mensaje y si hay una consulta en curso.
- **Plantilla.** Es el HTML que describe cómo presentar esos valores. Por ejemplo, `{{ mensaje }}` indica dónde debe aparecer el texto del estado.
- **Reactividad.** Vue detecta cambios en los datos que utiliza la vista y programa las actualizaciones necesarias del DOM. Si cambia el mensaje, no tenemos que localizar el párrafo para escribirlo de nuevo.
- **Propiedad calculada.** Es un dato que se obtiene a partir de otros. La lista `visibles` depende de `talleres` y `soloLibres`. No necesitamos guardar y mantener manualmente una segunda lista.

### Esquema animado. Del clic a las filas visibles

Selecciona **Consultar y filtrar**. Pulsa **Paso a paso** y detente cuando aparezcan Radio y Cine. Anota el número de peticiones y de talleres guardados. Avanza una vez más. ¿Qué cifra ha cambiado?

<iframe src="../../assets/ut7/axios-vue/index.html" title="Simulación de una consulta con Axios y la actualización de la vista con Vue" loading="lazy" style="display:block;width:100%;height:710px;border:0"></iframe>

[Ampliar la figura en su propia página](../assets/ut7/axios-vue/index.html)

*Figura 1. Petición, estado y vista.* La figura simula los resultados sin realizar solicitudes de red. Separa en pasos los cambios de estado y la actualización de la pantalla para que puedas observarlos. Vue puede agrupar varias modificaciones antes de actualizar el DOM.

| Situación | Qué observar |
| --- | --- |
| Consultar y filtrar | Con una sola petición se pasa de dos filas a una. Se conservan los dos objetos recibidos. |
| Todos los talleres | Cada objeto se representa mediante una fila. Cine aparece aunque tenga cero plazas. |
| Array vacío | La respuesta es válida y se muestra «Sin talleres». |
| Datos inesperados | Se recibe un objeto suelto donde se esperaba un array. Se muestra «Formato inesperado». |
| Archivo ausente | Axios rechaza la promesa por el estado HTTP 404. El programa obtiene el código de `error.response.status`. |
| Sin conexión | En esta simulación no se recibe respuesta. Se permite reintentar sin inventar un estado HTTP. |

## 7.8.3. Preparar el entorno y utilizar Axios

### ¿De dónde salen axios y Vue?

En esta práctica utilizamos JavaScript directamente en el navegador. El paquete contiene copias locales de Axios 1.23.0 y Vue 3.5.48. Puedes trabajar sin conexión con el [servidor local de la unidad](index.md). No necesitas instalar las dos herramientas en cada práctica.

```text
carpeta de prácticas/
├── servidor.cjs
├── vendor/
│   ├── axios.min.js
│   ├── vue.global.prod.js
│   └── archivos de licencia
└── 7.8/
    ├── index.html
    ├── estilos.css
    ├── app.js
    └── talleres.json
```

El documento carga primero los dos archivos externos y después nuestro código.

```html
<script defer src="../vendor/axios.min.js"></script>
<script defer src="../vendor/vue.global.prod.js"></script>
<script defer src="app.js"></script>
```

- `../` sube un nivel desde la carpeta `7.8`. Después se entra en `vendor`.
- `defer` permite descargar los scripts mientras se analiza el HTML. Estos tres scripts clásicos externos se ejecutan en el orden indicado una vez leído el documento.
- Las versiones utilizadas crean los nombres globales `axios` y `Vue`. Si aparece `Vue is not defined` o `axios is not defined`, comprueba en **Red** las rutas de los archivos y revisa el orden de los scripts.

### Experimento 1. Obtener datos sin cambiar la pantalla

Abre [la agenda de talleres](../assets/ut7/7.8/index.html). Pulsa F12 y ejecuta los experimentos en la consola **de esa página**. Así estarán disponibles las dos herramientas y la ruta relativa al JSON será correcta.

```javascript
async function inspeccionarAgenda() {
  try {
    const r = await axios.get("talleres.json");
    console.log("Estado", r.status);
    console.log("¿Es un array?", Array.isArray(r.data));
    console.table(r.data);
  } catch (error) {
    console.log("No se pudo consultar la agenda");
  }
}

inspeccionarAgenda();
```

Con los archivos de la práctica se obtiene `Estado 200`, `¿Es un array? true` y una tabla con Radio y Cine. Si todavía no has pulsado **Consultar**, la lista de la página sigue vacía. La función solo ha mostrado los datos en consola.

!!! question "¿Por qué no escribimos await r.json()?"
    En Fetch, `r` es un objeto `Response` y tenemos que elegir cómo leer el cuerpo. En este ejemplo, Axios ya ha interpretado el JSON y lo ha situado en `r.data`. Antes de recorrer ese valor debemos comprobar que tiene la estructura esperada.

### Experimento 2. El mismo 404 con Fetch y Axios

Ejecuta este bloque. Se piden dos veces los mismos datos inexistentes para comparar cómo nos informa cada herramienta. Si la consola indica que no encontró el archivo, es el fallo buscado.

```javascript
async function compararErrores() {
  try {
    const respuesta = await fetch("ausente.json");
    console.log("Fetch", respuesta.status, respuesta.ok);
  } catch (error) {
    console.log("Fetch sin respuesta accesible");
  }

  try {
    await axios.get("ausente.json");
  } catch (error) {
    if (error.response) {
      console.log("Axios", error.response.status);
    } else {
      console.log("Axios sin respuesta accesible");
    }
  }
}

compararErrores();
```

| Resultado del servidor | Fetch | Axios con su configuración predeterminada |
| --- | --- | --- |
| HTTP 200 | La promesa se cumple. `respuesta.ok` vale `true`. | La promesa se cumple y podemos examinar `r.data`. |
| HTTP 404 | Se obtiene la respuesta y se imprime `Fetch 404 false`. | La promesa se rechaza y se imprime `Axios 404` desde `catch`. |
| Conexión perdida antes de recibir respuesta y sin caché | La promesa se rechaza. | La promesa se rechaza y no disponemos de `error.response`. |

Los dos mecanismos han recibido el mismo 404. Lo que cambia es el camino que sigue el programa. Como vimos en [7.7](compatibilidad.md), cambiar de herramienta tampoco elimina las restricciones de origen del navegador.

## 7.8.4. Entender Vue con un contador

### Experimento 3. Modificar el DOM sin hacer peticiones

En la misma consola, ejecuta el bloque completo una vez. Se añade una pequeña demostración debajo de la agenda. Recarga la página para retirarla.

```javascript
const zona = document.createElement("section");
document.body.append(zona);

Vue.createApp({
  data() {
    return { plazas: 2 };
  },
  methods: {
    sumar() {
      this.plazas++;
    }
  },
  template: '<button @click="sumar">Añadir plaza</button> <span>Plazas: {{ plazas }}</span>'
}).mount(zona);
```

1. Creamos un contenedor fuera de la agenda para que las dos aplicaciones tengan espacios separados.
2. `Vue.createApp` configura la demostración. `data()` devuelve un objeto con el valor inicial de `plazas`.
3. `methods` agrupa acciones. En `sumar()` usamos `this.plazas` para acceder al estado de esta aplicación.
4. `template` indica cómo representar el botón y el contador. `mount(zona)` conecta la aplicación con el elemento que acabamos de crear.
5. Cada clic suma una plaza. Después de dos clics se lee «Plazas: 4». Filtra por `talleres.json` en Red y comprueba que el contador no solicita ese archivo.

En esta demostración la plantilla está dentro de JavaScript para poder probarla en la consola. En el caso resuelto encontrarás la plantilla dentro de `index.html` y la configuración en `app.js`.

### Cómo leer las expresiones de la plantilla

| Expresión | Explicación sencilla |
| --- | --- |
| `{{ mensaje }}` | Muestra el valor como texto y se actualiza cuando cambia. |
| `@click="cargar"` | Ejecuta el método `cargar` al pulsar el botón. |
| `:disabled="ocupado"` | Desactiva el botón si `ocupado` vale `true`. Los dos puntos indican que Vue debe evaluar la expresión. |
| `v-model="soloLibres"` | Mantiene sincronizados el estado de la casilla y el valor booleano. |
| `v-if="talleres.length > 0"` | Incluye ese bloque en el DOM únicamente si hay talleres recibidos. |
| `v-for="t in visibles"` | Repite el elemento para cada taller visible. Dentro de la fila, `t` representa el taller actual. |
| `:key="t.id"` | Proporciona un identificador estable y único entre las filas hermanas para que Vue reconozca cada taller al cambiar la lista. |

!!! tip "Un error fácil de cometer"
    En HTML, `disabled="false"` deja el botón desactivado porque el atributo está presente. Con `:disabled="ocupado"`, Vue evalúa el valor booleano. Cuando `ocupado` vuelve a `false`, se puede pulsar de nuevo.

### ¿Qué diferencia hay entre data y computed?

En la agenda, `data()` conserva el array completo y el valor de la casilla. La propiedad calculada `visibles` describe cómo obtener las filas que interesan en cada momento.

| Momento | `talleres.length` | `soloLibres` | `visibles.length` | Peticiones acumuladas al JSON |
| --- | ---: | --- | ---: | ---: |
| Al abrir la página | 0 | `false` | 0 | 0 |
| Tras pulsar Consultar | 2 | `false` | 2 | 1 |
| Al marcar la casilla | 2 | `true` | 1 | 1 |
| Al desmarcarla | 2 | `false` | 2 | 1 |
| Al pulsar Consultar otra vez | 2 | `false` | 2 | 2 |

Si el filtro está activo, `filter` devuelve un array con los talleres que tienen plazas. El array de partida se conserva. Vue reutiliza el resultado calculado mientras no cambien sus dependencias reactivas. En la plantilla escribimos `visibles` sin paréntesis porque accedemos a una propiedad calculada.

## 7.8.5. ¿Cuándo compensa añadir dependencias?

| Necesidad | Una elección razonable | Justificación |
| --- | --- | --- |
| Mostrar un único aviso de texto | Fetch y `textContent` | Hay pocas operaciones y bastan las API del navegador. |
| Mantener una aplicación que ya utiliza Axios para acceder a una API | Axios y DOM | Se aprovecha la forma de gestionar las peticiones sin reorganizar toda la página. |
| Filtrar una lista ya disponible en memoria, modificar un contador y mostrar un aviso | Vue sin cliente HTTP adicional | Los elementos dependen de los mismos datos y no hace falta consultar el servidor al cambiar el filtro. |
| Consultar diferentes recursos y mantener varias vistas relacionadas | Vue con Axios o Fetch | Se pueden separar las consultas HTTP de la representación de la pantalla. |

Al añadir dependencias hay más archivos que cargar, conceptos que aprender y versiones que probar y mantener. Al trabajar con copias locales conservamos las licencias y podemos preparar las prácticas sin depender de un servicio externo. La decisión debe justificarse con una necesidad concreta del programa.

## Caso práctico resuelto: la agenda con Axios y Vue

[Probar el ejemplo en el navegador](../assets/ut7/7.8/index.html) · [Descargar las nueve prácticas y el servidor local](../assets/practicas-ut7.zip)

Abre la carpeta `7.8` del paquete. El HTML enlaza la hoja de estilos común a las prácticas. El JavaScript se ejecuta una vez leído el documento. Conserva la carpeta `vendor` junto a las carpetas numeradas.

### talleres.json

```json
[
  {"id":1,"nombre":"Radio","plazas":2},
  {"id":2,"nombre":"Cine","plazas":0}
]
```

### index.html

```html
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>7.8 Librerías y frameworks</title>
  <link rel="stylesheet" href="estilos.css">
  <script defer src="../vendor/axios.min.js"></script>
  <script defer src="../vendor/vue.global.prod.js"></script>
  <script defer src="app.js"></script>
</head>
<body>
  <h1>7.8 Librerías y frameworks</h1>
  <main id="app">
    <button type="button" @click="cargar" :disabled="ocupado">
      Consultar
    </button>
    <p role="status">{{ mensaje }}</p>
    <div v-if="talleres.length > 0">
      <label>
        <input type="checkbox" v-model="soloLibres">
        Solo con plazas
      </label>
      <p>Visibles: {{ visibles.length }} de {{ talleres.length }}</p>
      <p v-if="visibles.length === 0">No quedan plazas.</p>
      <ul>
        <li v-for="t in visibles" :key="t.id">
          {{ t.nombre }} · Plazas: {{ t.plazas }}
        </li>
      </ul>
    </div>
  </main>
</body>
</html>
```

### app.js

```javascript
// Comprobación básica de los campos que necesita la vista.
function esTaller(t) {
  return t !== null && typeof t === "object"
    && Number.isInteger(t.id)
    && typeof t.nombre === "string"
    && Number.isInteger(t.plazas) && t.plazas >= 0;
}

Vue.createApp({
  // Estado inicial de la agenda.
  data() {
    return {
      talleres: [],
      soloLibres: false,
      ocupado: false,
      mensaje: "Pulsa Consultar"
    };
  },

  // Calculamos las filas visibles sin pedir otra vez el archivo.
  computed: {
    visibles() {
      if (!this.soloLibres) return this.talleres;
      return this.talleres.filter(function (taller) {
        return taller.plazas > 0;
      });
    }
  },

  methods: {
    async cargar() {
      this.ocupado = true;
      this.mensaje = "Cargando…";
      this.talleres = [];

      try {
        const r = await axios.get("talleres.json");
        if (!Array.isArray(r.data) || !r.data.every(esTaller)) {
          this.mensaje = "Formato inesperado";
          return;
        }

        // La plantilla utiliza estos datos para representar la lista.
        this.talleres = r.data;
        this.mensaje = r.data.length ? "Agenda disponible" : "Sin talleres";
      } catch (error) {
        if (error.response) {
          this.mensaje = "HTTP " + error.response.status;
        } else {
          this.mensaje = "No se pudo consultar la agenda";
        }
      } finally {
        this.ocupado = false;
      }
    }
  }
}).mount("#app");
```

### Cómo seguir el código

1. **Montaje.** `mount("#app")` conecta Vue con el elemento `main`. Al principio `talleres` está vacío, el botón está activo y la casilla permanece oculta.
2. **Clic.** El método `cargar` pone `ocupado` a `true` y limpia la lista anterior. Vue refleja el cambio en el botón y en el mensaje.
3. **Petición.** `await axios.get("talleres.json")` espera la respuesta. Si hay un error HTTP, el código pasa a `catch`.
4. **Comprobación.** `Array.isArray` comprueba el contenedor. `every(esTaller)` verifica que cada registro tenga los campos básicos que utiliza la plantilla. Para `[]`, `every` devuelve `true` porque no hay ningún elemento que incumpla la condición.
5. **Actualización.** La asignación `this.talleres = r.data` reemplaza la colección anterior. Vue calcula `visibles` y actualiza las filas. `finally` permite volver a consultar incluso si se salió con `return`.
6. **Filtrado.** Al marcar o desmarcar la casilla cambia `soloLibres`. Vue actualiza el contador y las filas sin ejecutar `cargar` otra vez.

En este ejemplo el archivo proporciona identificadores distintos. En [7.9](proyecto.md) ampliarás la validación para detectar también identificadores repetidos y nombres vacíos.

### Lectura del resultado

Abre [la agenda](../assets/ut7/7.8/index.html). En **Red** filtra por `talleres.json` y limpia el registro. Si quieres observar la espera, selecciona una conexión lenta. Realiza las pruebas en este orden.

| Acción | Qué se ve | Qué debes comprobar |
| --- | --- | --- |
| Pulsar Consultar | «Agenda disponible» y «Visibles: 2 de 2». | Hay una solicitud de `talleres.json`. |
| Marcar Solo con plazas | Radio y «Visibles: 1 de 2». | No aparece una segunda solicitud. |
| Desmarcar la casilla | Se recupera Cine con cero plazas. | El objeto seguía en memoria. |
| Volver a consultar | La lista vuelve a tener dos filas. | Aparece una segunda solicitud y no se acumulan filas. |

**Pruebas con otros datos.** Utiliza una copia del ZIP y el [servidor local de la unidad](index.md). Abre `http://127.0.0.1:8787/7.8/`. Guarda el contenido original de `talleres.json`. Después de cada modificación, guarda el archivo y pulsa **Consultar**.

- Cambia las plazas de Radio a cero y marca la casilla. Verás «Visibles: 0 de 2» y «No quedan plazas». Desmarca para recuperar los dos talleres.
- Sustituye el contenido por `[]`. Se mostrará «Sin talleres». En este caso la respuesta no contenía ningún taller.
- Prueba `{"nombre":"Radio"}`. Es JSON válido, pero la aplicación esperaba un array. Se muestra «Formato inesperado».
- Renombra temporalmente el archivo como `copia.json` y consulta. Aparece «HTTP 404». Restaura el nombre y el contenido originales y comprueba que puedes reintentar.

### Comprueba lo que has aprendido

1. ¿Puedes utilizar Axios sin Vue? ¿Puedes utilizar Vue sin Axios?
2. ¿Dónde buscarías los talleres recibidos después de `await axios.get(...)`?
3. ¿Por qué la casilla cambia la lista sin hacer otra petición?
4. ¿Qué pasaría si dos talleres tuvieran la misma clave `t.id`?
5. ¿Por qué se necesitan mensajes diferentes para «Sin talleres» y «No quedan plazas»?

??? success "Contrasta tus respuestas"
    1. Sí en ambos casos. Axios se ocupa de la comunicación HTTP. Vue puede representar datos locales o recibidos con Fetch.
    2. En la propiedad `data` del objeto de respuesta. En esta práctica es `r.data`. No debe confundirse con `data()` de Vue, que proporciona el estado inicial.
    3. La casilla modifica `soloLibres` y la propiedad calculada utiliza el array ya descargado. No se llama de nuevo al método `cargar`.
    4. Vue no podría identificar de forma inequívoca esas dos filas. Al actualizar la lista podrían producirse errores de representación.
    5. En el primer caso el servidor devolvió un array vacío. En el segundo hay talleres, pero el filtro no encuentra ninguno con plazas.

## Ejercicio propuesto: el catálogo de libros

### Contexto

La biblioteca quiere que un lector pueda consultar el catálogo y ver solo los libros disponibles sin descargar de nuevo el archivo. El equipo debe justificar qué aporta cada herramienta frente a la solución del apartado 7.5.

### Datos de partida

Utiliza una copia de la carpeta `7.8` y mantén `vendor` en su posición. Crea `libros.json` junto a `index.html`.

```json
[
  {"id": 1, "titulo": "Niebla", "disponible": true},
  {"id": 2, "titulo": "Marianela", "disponible": false},
  {"id": 3, "titulo": "La Regenta", "disponible": true}
]
```

### Requisitos obligatorios

1. Carga el catálogo con Axios al pulsar un botón. Evita consultas simultáneas y permite reintentar tras un fallo.
2. Utiliza Vue para mostrar cada título y si está disponible o prestado. Identifica las filas con una clave estable.
3. Añade una casilla «Solo disponibles» y un contador de libros visibles respecto al total recibido. Cambiar la casilla no debe provocar otro GET.
4. Distingue la espera, el catálogo vacío, el filtro sin coincidencias, los datos inesperados y el fallo HTTP.
5. Compara tu propuesta con el apartado 7.5. Indica qué parte resolverías con Fetch y qué parte con el DOM si prescindieras de las dos dependencias.

### Pistas de diseño

Dibuja una fila del catálogo y señala qué valores varían. ¿Qué datos proceden del servidor y cuáles dependen de la casilla? Piensa cómo recuperar los libros prestados al desmarcarla sin descargar nada.

### Casos que debes probar

| Prueba | Resultado esperado |
| --- | --- |
| Primera consulta | Tres libros y un GET. |
| Activar el filtro | Niebla y La Regenta. Dos de tres y ningún GET adicional. |
| Desactivar el filtro | Vuelve a aparecer Marianela. |
| Repetir la consulta | Tres filas sin duplicados. |
| Todos prestados y filtro activo | Cero visibles y mensaje específico. |
| Archivo con `[]` | Catálogo vacío. |
| Objeto suelto en lugar del array | Aviso de formato inesperado. |
| Ruta errónea y recuperación | HTTP 404 y posibilidad de reintentar. |

### Entrega

Entrega la carpeta del ejercicio con HTML, CSS, JavaScript y datos de prueba. Indica las versiones utilizadas y conserva las licencias. Añade un README con los pasos de ejecución, la tabla de resultados esperados y observados, una evidencia de la pestaña Red al filtrar y la comparación razonada de herramientas para el criterio **RA7.h**.

## Para ampliar

- [Estructura de la respuesta en Axios](https://axios-http.com/docs/res_schema) y [tratamiento de errores](https://axios-http.com/docs/handling_errors).
- [Primeros pasos con Vue](https://vuejs.org/guide/quick-start.html), [listas](https://vuejs.org/guide/essentials/list.html) y [propiedades calculadas](https://vuejs.org/guide/essentials/computed.html).

[Continúa con 7.9. Proyecto, pruebas y documentación](proyecto.md) · [Volver al índice de la UT7](index.md)
