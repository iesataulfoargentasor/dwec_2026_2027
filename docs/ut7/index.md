---
title: U.T. 7. Comunicación asíncrona entre cliente y servidor
tags:
  - JavaScript
  - DWEC
  - RA7
---

# U.T. 7. Comunicación asíncrona entre cliente y servidor

En la [UT6](../ut6/index.md) aprendiste a modificar el DOM. Ahora vas a consultar datos que están fuera del documento y actualizar una parte de la página mientras el usuario sigue trabajando.

**[RA7 y criterios de evaluación](ra7.md)** · Desarrolla aplicaciones web dinámicas, reconociendo y aplicando mecanismos de comunicación asíncrona entre cliente y servidor.

## Qué vas a trabajar

| Apartado | Caso práctico | Criterio principal |
| --- | --- | --- |
| [7.1 Comunicación asíncrona](comunicacion-asincrona.md) | el aviso de la biblioteca | RA7.a |
| [7.2 Mecanismos de comunicación](mecanismos.md) | dos formas de pedir el menú | RA7.b |
| [7.3 Objetos y promesas](objetos.md) | la ruta del autobús | RA7.c |
| [7.4 Propiedades y métodos HTTP](respuesta-http.md) | el inspector de avisos | RA7.d |
| [7.5 Actualización dinámica del DOM](actualizacion-dom.md) | las plazas de los talleres | RA7.e |
| [7.6 Envío y recepción de datos](formatos.md) | la solicitud de plazas para un taller | RA7.f |
| [7.7 Compatibilidad entre navegadores](compatibilidad.md) | el parte del patio | RA7.g |
| [7.8 Librerías y frameworks](librerias.md) | la agenda con Axios y Vue | RA7.h |
| [7.9 Proyecto, pruebas y documentación](proyecto.md) | el panel de inscripciones | RA7.i |

[Autoevaluación de la UT7](autoevaluacion.md)

## Cómo probar los ejemplos

Cada apartado incluye un enlace a su ejemplo en funcionamiento. Abre las herramientas de desarrollo con F12, selecciona **Red** y pulsa el botón de consulta. Examina la URL, el método, el estado y la respuesta.

[Descargar las nueve prácticas y el servidor local](../assets/practicas-ut7.zip)

1. Descomprime el ZIP. Mantén juntas las carpetas numeradas y `vendor`.
2. Con Node.js 22 instalado, abre una terminal donde está `servidor.cjs` y ejecuta `node servidor.cjs`.
3. Visita `http://127.0.0.1:8787/7.1/`. Sustituye `7.1` por el número de la práctica que quieras abrir. Para hacer cambios trabaja en una copia del paquete, conservando el nombre de la carpeta numerada.
4. Detén el servidor con Ctrl+C. El paquete incluye Axios y Vue. Puedes trabajar sin conexión tras la descarga si ya tienes Node.js.

!!! note "Práctica 7.6"
    GitHub Pages sirve archivos estáticos. La vista pública muestra el cuerpo preparado y realiza lecturas GET. El servidor local permite comprobar los dos envíos POST sin enviar información a terceros.

## Cómo registrar las pruebas

| Navegador y versión | Acción | Esperado | Observado | ¿Coincide? |
| --- | --- | --- | --- | --- |
| Completa al probar | Pedir una ruta inexistente en 7.4 | HTTP 404 y botón activo | Anota el resultado | Sí o no |
