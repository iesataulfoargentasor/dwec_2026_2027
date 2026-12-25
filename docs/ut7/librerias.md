---
title: 7.8 Librerías y frameworks
tags:
  - JavaScript
  - DWEC
  - RA7
---

# 7.8 Librerías y frameworks

**[RA7.h](ra7.md)** · Se han clasificado, analizado y utilizado librerías y frameworks que faciliten la incorporación de las tecnologías de actualización dinámica a la programación de páginas web.

## 7.8.1. Qué tarea delegamos

En 7.5 usaste Fetch para pedir datos y creaste cada fila a mano. Ahora vamos a repartir las mismas tareas.

| Herramienta | Función | Decisión que sigue siendo tuya |
| --- | --- | --- |
| Fetch, API del navegador | Peticiones HTTP sin instalar nada. | Comprobar `ok` y elegir cómo leer el cuerpo. |
| Axios, librería HTTP | Envía peticiones y transforma respuestas JSON habituales. | Determinar qué hacer si falla o si los datos son inesperados. |
| Vue, framework de interfaz | Mantiene la vista sincronizada con los datos que cambian. | Definir el estado y qué debe mostrar cada elemento. |

Axios se invoca desde una función. Vue organiza la relación entre estado y plantilla. Para un único aviso puede bastar Fetch. En una interfaz con varios listados, Vue permite expresar cómo se representa una fila una sola vez. Cada dependencia añade archivos que habrá que cargar, mantener y probar.

## 7.8.2. Del resultado a la plantilla

1. Carga Axios y Vue antes de `app.js`. Con `defer` conservan su orden. El paquete incluye copias locales y licencias.
2. `data()` devuelve el estado inicial. `methods` agrupa acciones. En sus métodos, `this` da acceso al estado de la aplicación.
3. `@click` conecta un botón con un método y `:disabled` vincula una propiedad a un valor. Las llaves dobles muestran texto.
4. `v-for` repite una fila por elemento. `:key` identifica la fila con un dato único y estable. `mount` conecta la aplicación con el contenedor.

Con la configuración predeterminada de Axios, un 404 lleva al bloque `catch`. Con Fetch comprobábamos `r.ok` explícitamente. En Axios los datos recibidos están en `r.data`.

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
  <button @click="cargar" :disabled="ocupado">Consultar</button>
  <p role="status">{{ mensaje }}</p>
  <ul><li v-for="t in talleres" :key="t.id">{{ t.nombre }} · {{ t.plazas }}</li></ul>
</main>
</body>
</html>
```

### app.js

```javascript
Vue.createApp({
  data() {
    return { talleres: [], ocupado: false, mensaje: "Pulsa Consultar" };
  },
  methods: {
    async cargar() {
      this.ocupado = true;
      this.mensaje = "Cargando…";
      this.talleres = [];
      try {
        const r = await axios.get("talleres.json");
        if (!Array.isArray(r.data)) throw new Error("Formato");
        this.talleres = r.data;
        this.mensaje = r.data.length ? "Agenda disponible" : "Sin talleres";
      } catch (error) {
        this.mensaje = error.response ? "HTTP " + error.response.status : "Revisa la conexión o los datos";
      } finally {
        this.ocupado = false;
      }
    }
  }
}).mount("#app");
```

### Lectura del resultado

Antes del clic el array está vacío. Axios entrega dos objetos y la asignación a `this.talleres` hace que Vue actualice las dos filas. Localiza en 7.5 las instrucciones `createElement` y `append`. Aquí su función la cumple la plantilla. Consulta la [guía de Vue](https://vuejs.org/guide/quick-start.html) y la [estructura de respuesta de Axios](https://axios-http.com/docs/res_schema).

## Ejercicio propuesto: el catálogo de libros

### Contexto

La biblioteca quiere comparar una solución con JavaScript nativo y otra con herramientas externas.

### Datos de partida

`libros.json` con `[{"id":1,"titulo":"Niebla"},{"id":2,"titulo":"Marianela"}]`.

### Requisitos obligatorios

1. Carga el catálogo con Axios.
2. Usa Vue para representar la lista, la espera y los errores.
3. Compara con 7.5 qué código cambia y qué coste tiene añadir las dos dependencias.

### Pistas de diseño

Dibuja una fila del catálogo y localiza qué valores varían. Identifica qué objeto envía la petición y cuál actualiza la pantalla.

### Casos que debes probar

- Dos libros → dos filas.
- Segundo clic → sin duplicados.
- Array vacío → mensaje.
- Ruta errónea → HTTP 404.

### Entrega

Entrega la carpeta del ejercicio con HTML, CSS, JavaScript y datos de prueba. Indica las versiones utilizadas y conserva las licencias. Añade un README con los pasos de ejecución, una tabla de resultados esperados y observados y una breve justificación de tus decisiones para el criterio **RA7.h**.

[Volver al índice de la UT7](index.md)
