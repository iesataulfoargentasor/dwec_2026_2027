---
title: 7.9 Proyecto, pruebas y documentación
tags:
  - JavaScript
  - DWEC
  - RA7
---

# 7.9 Proyecto, pruebas y documentación

**[RA7.i](ra7.md)** · Se han creado y probado y documentado aplicaciones web que utilicen estas librerías y frameworks.

## 7.9.1. Antes de escribir el programa

El centro quiere mostrar solo talleres con plazas disponibles y calcular cuántas quedan. Una consulta no reserva plazas. Especifica el **contrato de datos**, es decir, qué estructura espera la aplicación. En este proyecto cada fila tiene un identificador entero único, un nombre no vacío y un número entero de plazas mayor o igual que cero.

Una respuesta 200 puede incumplir el contrato. Valida antes de actualizar la lista. Si una fila es inválida, se rechaza el conjunto para evitar publicar un recuento parcial.

## 7.9.2. Diseñar pruebas que se puedan repetir

Una prueba útil incluye los datos de entrada, la acción, el resultado previsto y lo observado. Para reproducir fallos sin modificar el servidor, prepara archivos de prueba distintos y selecciónalos desde el formulario. Anota también si el botón vuelve a funcionar después del fallo.

| Archivo | Acción | Resultado previsto |
| --- | --- | --- |
| `talleres.json` | Consultar dos veces | Radio y dos plazas en ambas consultas. |
| `lleno.json` | Consultar | Sin plazas, aunque sí hay un taller. |
| `incorrecto.json` | Consultar | Datos inválidos y ninguna fila antigua. |
| `ausente.json` | Consultar y volver al primer caso | HTTP 404 y recuperación posterior. |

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
  <label>Prueba
    <select v-model="archivo" :disabled="ocupado">
      <option>talleres.json</option><option>lleno.json</option>
      <option>incorrecto.json</option><option>ausente.json</option>
    </select>
  </label>
  <button @click="cargar" :disabled="ocupado">Consultar</button>
  <p role="status">{{ mensaje }}</p>
  <ul><li v-for="t in disponibles" :key="t.id">{{ t.nombre }} · {{ t.plazas }}</li></ul>
</main>
</body>
</html>
```

### app.js

```javascript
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

Vue.createApp({
  data() {
    return { archivo: "talleres.json", disponibles: [], ocupado: false, mensaje: "Elige una prueba" };
  },
  methods: {
    async cargar() {
      this.ocupado = true;
      this.disponibles = [];
      this.mensaje = "Consultando…";
      try {
        const r = await axios.get(this.archivo);
        if (!validar(r.data)) {
          this.mensaje = "Datos inválidos";
          return;
        }
        let total = 0;
        for (const t of r.data) {
          if (t.plazas > 0) {
            this.disponibles.push(t);
            total += t.plazas;
          }
        }
        this.mensaje = total ? "Plazas libres: " + total : "Sin plazas";
      } catch (error) {
        this.mensaje = error.response ? "HTTP " + error.response.status : "Fallo de comunicación";
      } finally {
        this.ocupado = false;
      }
    }
  }
}).mount("#app");
```

### Lectura del resultado

`v-model` mantiene sincronizados el desplegable y `archivo`. Al consultar, Axios usa el nombre seleccionado. El conjunto `Set` permite detectar identificadores repetidos y el bucle suma solo plazas positivas. Incluso al salir con `return` se ejecuta `finally`.

### Ejemplo de documentación para el README

- **Objetivo.** Consultar plazas de talleres sin realizar inscripciones.
- **Arranque.** Ejecutar `node servidor.cjs` desde la raíz del paquete y abrir `http://127.0.0.1:8787/7.9/`.
- **Dependencias.** Vue 3.5.48 para la vista y Axios 1.23.0 para HTTP. Ambas se incluyen en `vendor`.
- **Prueba reproducible.** Elegir `incorrecto.json` y pulsar Consultar. Se espera «Datos inválidos» por el valor negativo. Volver a `talleres.json` y comprobar que el botón permite recuperar la lista.
- **Limitación.** Las plazas proceden de una copia estática. Dos personas que consulten los datos no modifican el archivo.

## Ejercicio propuesto: el inventario de la radio

### Contexto

El alumnado necesita identificar qué material se puede prestar y verificar que los datos son fiables.

### Datos de partida

Prepara `material.json` con `[{"id":1,"nombre":"Micro","stock":3},{"id":2,"nombre":"Mesa","stock":0}]`, una lista vacía y otra con un identificador repetido.

### Requisitos obligatorios

1. Crea una aplicación con Axios y Vue.
2. Valida los campos, filtra el material disponible, calcula el total y permite recuperarse de errores.
3. Documenta instalación, contrato, decisiones y limitaciones en README.md.

### Pistas de diseño

Antes de sumar, decide si todos los registros son válidos. Prepara una segunda consulta después de cada error.

### Casos que debes probar

- Datos iniciales → Micro y total 3.
- Lista vacía → sin existencias.
- ID repetido o stock negativo → datos inválidos.
- 404 y nuevo intento → recuperación.
- Repite en dos navegadores y registra lo observado.

### Entrega

Entrega la carpeta del ejercicio con HTML, CSS, JavaScript y datos de prueba. Indica las versiones utilizadas y conserva las licencias. Añade un README con los pasos de ejecución, una tabla de resultados esperados y observados y una breve justificación de tus decisiones para el criterio **RA7.i**.

[Volver al índice de la UT7](index.md)
