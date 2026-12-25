---
title: 5.7 Utilización de cookies
tags:
  - JavaScript
  - DWEC
  - RA5
---

# 5.7. Utilización de cookies

Imagina que eliges el grupo «DAW 2» en una página, cierras la pestaña y vuelves al día siguiente. ¿De dónde sale el grupo si el HTML sigue siendo el mismo? Una posibilidad es que el navegador haya guardado una **cookie**, un pequeño dato identificado por su nombre.

En la [UT3](../ut3/almacenamiento.md) comparaste las cookies con `localStorage` y `sessionStorage`. Ahora vas a guardar una preferencia al enviar un formulario, recuperarla al cargar la página y borrarla con un botón. Así practicas los [criterios del RA5](ra5.md) relativos al manejo de eventos (**d**), formularios (**e**), validación (**f**) y pruebas documentadas (**h**).

!!! tip "Prepara la práctica"
    [Descarga los ejemplos y la plantilla del ejercicio](../assets/ut5/5-7-cookies.zip). Descomprime el ZIP y abre la carpeta completa en tu editor. Si tienes Live Server, abre `index.html` con **Open with Live Server**. También puedes usar el servidor local de clase. No hace falta conexión a Internet una vez que tengas los archivos y el servidor instalado.

    Si tienes Python en Windows, otra opción es abrir una terminal en la carpeta descomprimida, ejecutar `py -m http.server 8000 --bind 127.0.0.1` y visitar `http://127.0.0.1:8000/`. Para detenerlo pulsa ++ctrl+c++.

Comprueba que la dirección empieza por `http://` o `https://`. Al abrir el archivo con doble clic (`file://`), el navegador puede ignorar las cookies. Mantén el mismo navegador, perfil y dirección durante la prueba. `localhost` y `127.0.0.1` son nombres de host diferentes a efectos de las cookies.

## Para qué se usan

HTTP no enlaza por sí solo dos peticiones con una persona. Una cookie permite al navegador acompañar una petición posterior con un dato que ya había guardado. Un servidor puede pedir que se guarde mediante la cabecera `Set-Cookie`. En esta práctica escribiremos la cookie desde JavaScript.

```text
1. Pulsas Guardar     → JavaScript escribe grupo=DAW2
2. El navegador       → conserva el dato y sus atributos
3. Recargas la página → el navegador incluye Cookie: grupo=DAW2
                         si la petición cumple las condiciones
4. Se inicia el script → lee la cookie y actualiza la pantalla
```

El servidor local solo sirve archivos. No necesita interpretar el grupo para que puedas practicar el paso 4. **Guardar una cookie no provoca por sí mismo una petición**.

| Uso | Ejemplo | Quién necesita el dato |
| --- | --- | --- |
| Preferencia | Idioma de una página que genera el servidor | El servidor puede elegir el idioma al recibir la petición. |
| Carrito | Identificador de un carrito guardado en el servidor | El servidor busca los artículos asociados. |
| Sesión | Identificador de una sesión iniciada | El servidor comprueba si la sesión sigue activa. |
| Seguimiento | Identificador de visitas | No se necesita en estas prácticas. |

Usa datos ficticios. No guardes contraseñas ni información sensible en los ejemplos. Una preferencia se puede modificar desde el navegador, así que nunca sirve por sí sola para acreditar la identidad o dar permisos.

## Qué hace `document.cookie`

Abre `cookies.html` y pulsa ++f12++. En la consola, ejecuta las líneas de una en una. Antes de cada lectura, predice qué nombres seguirán presentes.

```javascript
document.cookie = "dwec57_tema=claro; path=/";
document.cookie = "dwec57_grupo=DAW2; path=/";
console.log(document.cookie);

document.cookie = "dwec57_tema=oscuro; path=/";
console.log(document.cookie);
```

| Operación | Resultado que debes localizar |
| --- | --- |
| Primera lectura | `dwec57_tema=claro` y `dwec57_grupo=DAW2`. |
| Segunda lectura | `dwec57_tema=oscuro` y `dwec57_grupo=DAW2`. |

**Al escribir** se añade o actualiza una cookie por asignación. Con el mismo nombre, dominio y ruta se sustituye el valor anterior. **Al leer** se obtiene una cadena con los pares visibles para este documento, separados por punto y coma. Puede haber otros pares y su orden no está garantizado. Sin cookies visibles se obtiene `""`.

Los atributos de duración y ruta no aparecen en esa cadena. Para verlos, abre **Aplicación → Almacenamiento → Cookies** en Edge o Chrome y selecciona el sitio. En Firefox busca **Almacenamiento → Cookies**. Para comprobar el viaje al servidor, abre **Red**, recarga, selecciona la petición de `cookies.html` y busca `Cookie` en las cabeceras de la solicitud.

### Por qué codificamos el valor

```javascript
const original = "Aula 2; turno=mañana";
const codificado = encodeURIComponent(original);
console.log(codificado); // Aula%202%3B%20turno%3Dma%C3%B1ana
console.log(decodeURIComponent(codificado)); // Aula 2; turno=mañana
```

El primer `=` separa el nombre del valor. Puede haber más signos `=` dentro del valor. El `;`, en cambio, separa partes de la escritura. Codificar evita confundir el texto con esos separadores y permite recuperar espacios y tildes. Cualquier persona que lea el valor puede decodificarlo.

## Escribir

Si trabajas sin el ZIP, crea `cookies.js` y copia **en el mismo archivo** las cuatro funciones de los apartados Escribir, Leer y Borrar. Los ejemplos de consola se prueban aparte. Usaremos nombres de cookie propios de la práctica para no modificar otras preferencias del servidor local.

| Atributo | Qué debes recordar |
| --- | --- |
| `Max-Age=3600` | Duración en segundos. 3600 segundos equivalen a una hora. Con 0 se elimina la cookie. |
| `Expires` | Fecha de caducidad en UTC. Si también se indica `Max-Age`, tiene prioridad `Max-Age`. |
| `Path=/` | La ruta coincide con todas las rutas del host. Sin `Path` se calcula una ruta a partir de la URL actual, que puede incluir también subcarpetas. |
| `Domain` | Si lo omites, la cookie queda limitada al host que la creó. En los ejemplos se omite. |
| `SameSite=Lax` | Limita el envío desde otros sitios. Permite, por ejemplo, seguir un enlace normal hacia la página en una navegación principal mediante GET. |
| `Secure` | Restringe el envío a HTTPS, con una excepción para localhost. La práctica local con datos ficticios funciona sin este atributo. |
| `HttpOnly` | Lo establece el servidor. Impide que JavaScript lea esa cookie mediante `document.cookie`. |

Sin `Max-Age` ni `Expires` se crea una cookie de sesión. El navegador puede restaurarla si recupera la sesión anterior. Para comprobar el borrado utiliza una operación explícita. Puedes ampliar estos detalles en la [referencia de atributos de MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie).

### Guardar durante un número de días

```javascript
function setCookie(nombre, valor, dias) {
  const segundos = dias * 24 * 60 * 60;
  const trozos = [
    encodeURIComponent(nombre) + "=" + encodeURIComponent(valor),
    "max-age=" + segundos,
    "path=/",
    "SameSite=Lax",
  ];
  document.cookie = trozos.join("; ");
}
```

Sigue la llamada `setCookie("dwec57_grupo", "DAW 2", 7)`. La función recibe **días** y los convierte en segundos. `join("; ")` une las piezas del array y produce la cadena que se asignará a `document.cookie`.

```text
7 × 24 × 60 × 60 = 604800
dwec57_grupo=DAW%202; max-age=604800; path=/; SameSite=Lax
```

En `DAW%202`, la secuencia `%20` representa el espacio y el último `2` es el número del grupo. Si vuelves a guardar, el plazo vuelve a contar desde la nueva escritura.

### Guardar hasta una fecha

```javascript
function setCookieConFecha(nombre, valor, dias) {
  const fecha = new Date();
  fecha.setDate(fecha.getDate() + dias);
  document.cookie =
    encodeURIComponent(nombre) + "=" + encodeURIComponent(valor) +
    "; expires=" + fecha.toUTCString() +
    "; path=/; SameSite=Lax";
}
```

`setDate` avanza días de calendario y ajusta el mes si es necesario. `toUTCString()` prepara la fecha para `expires`. En el caso resuelto usaremos la primera función. Para comparar ambas, prueba la segunda con un nombre diferente y examina la caducidad en las herramientas del navegador.

## Leer

```javascript
function getCookie(nombre) {
  const clave = encodeURIComponent(nombre) + "=";
  const partes = document.cookie.split(";");

  for (const parte of partes) {
    const trozo = parte.trim();
    if (trozo.startsWith(clave)) {
      return decodeURIComponent(trozo.slice(clave.length));
    }
  }
  return null;
}
```

Supón que `document.cookie` contiene `"grupoExtra=B; grupo=DAW%202"`. Sigue `getCookie("grupo")` paso a paso.

1. `clave` vale `"grupo="`. Incluir el signo igual evita confundir `grupo` con `grupoExtra`.
2. `split(";")` produce dos partes. `trim()` quita el espacio inicial de la segunda.
3. La primera no empieza por `"grupo="`. La segunda sí.
4. `slice(clave.length)` conserva `"DAW%202"`. `decodeURIComponent` devuelve `"DAW 2"`.

Si no hay coincidencia, nuestra función devuelve `null`. Una cookie presente con valor vacío devuelve `""`. Para distinguir ambos casos usa `valor === null`. Esta función está pensada para las cookies que hemos codificado con `encodeURIComponent`.

## Borrar

```javascript
function borrarCookie(nombre) {
  document.cookie =
    encodeURIComponent(nombre) + "=; max-age=0; path=/; SameSite=Lax";
}
```

Repite el nombre, la ruta y, si lo especificaste, el dominio de la cookie original. Aquí todas las funciones usan `path=/` y omiten `Domain`. El valor vacío por sí solo dejaría una cookie existente. Lo que provoca su eliminación es `max-age=0`. Consulta también la [guía de cookies de MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies).

Limpia las dos cookies de la primera prueba desde la consola de `cookies.html`.

```javascript
borrarCookie("dwec57_tema");
borrarCookie("dwec57_grupo");
console.log(getCookie("dwec57_grupo")); // null
```

## La página

Guarda `cookies.html` junto a `cookies.js` y `alias.js`. El primer script aporta las cuatro funciones comunes. El segundo conecta los botones con esas funciones cuando los controles ya existen.

```html
<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8"><title>Prueba de cookies</title></head>
<body>
  <h1>Alias de práctica</h1>
  <label for="usuario">Alias ficticio</label>
  <input id="usuario" maxlength="40">
  <button type="button" id="guardar">Guardar</button>
  <button type="button" id="leer">Leer</button>
  <button type="button" id="borrar">Borrar</button>
  <p id="salida" role="status"></p>
  <script src="cookies.js"></script>
  <script src="alias.js"></script>
</body>
</html>
```

**Archivo `alias.js`**

```javascript
const salida = document.getElementById("salida");
const usuario = document.getElementById("usuario");
const guardar = document.getElementById("guardar");
const leer = document.getElementById("leer");
const borrar = document.getElementById("borrar");
const claveAlias = "dwec57_alias";

guardar.addEventListener("click", function () {
  const alias = usuario.value.trim();
  if (alias === "") {
    salida.textContent = "Escribe un alias.";
    usuario.focus();
    return;
  }
  setCookie(claveAlias, alias, 7);
  if (getCookie(claveAlias) === alias) {
    salida.textContent = "Alias disponible. Plazo solicitado de 7 días.";
  } else {
    salida.textContent = "No se pudo recuperar el alias. Revisa las cookies.";
  }
});

leer.addEventListener("click", function () {
  const alias = getCookie(claveAlias);
  if (alias === null) {
    salida.textContent = "No hay alias guardado.";
  } else {
    salida.textContent = "Bienvenido, " + alias;
  }
});

borrar.addEventListener("click", function () {
  borrarCookie(claveAlias);
  if (getCookie(claveAlias) === null) {
    salida.textContent = "No queda ningún alias guardado.";
  } else {
    salida.textContent = "Revisa la ruta de la cookie.";
  }
});
```

Escribe `Peña; A=2`, guarda y **cambia el texto del campo sin guardarlo**. Pulsa «Leer». ¿Por qué sigue apareciendo el alias anterior? El manejador de lectura consulta la cookie. El texto que ves en el campo solo se guarda al pulsar «Guardar». Recarga, vuelve a leer y después prueba a borrar dos veces.

## Cuándo no hace falta una cookie

| Necesidad | Herramienta |
| --- | --- |
| El servidor necesita recibir el dato automáticamente en peticiones que cumplan las condiciones. | Cookie |
| La preferencia solo interesa al JavaScript de este sitio y debe sobrevivir al cierre de la pestaña. | `localStorage` |
| Un borrador debe mantenerse al recargar la misma pestaña durante esa sesión. | `sessionStorage` |

Este ejemplo independiente se puede ejecutar en la consola. Web Storage no envía automáticamente el valor al servidor.

```javascript
localStorage.setItem("dwec57_alias", "Luna");
console.log(localStorage.getItem("dwec57_alias")); // Luna
localStorage.removeItem("dwec57_alias");
```

Aunque uses el mismo nombre, borrar una entrada de `localStorage` no elimina una cookie. Están en almacenes distintos.

## Errores frecuentes

| Síntoma | Qué comprobar |
| --- | --- |
| Guardas y al leer obtienes `null`. | Comprueba que usas un servidor local, que el navegador admite cookies y que sigues en el mismo host. |
| El botón parece no responder. | Revisa la consola. Si aparece `setCookie is not defined`, comprueba el nombre y la ruta de `cookies.js`. |
| El alias se corta al llegar a un punto y coma. | Codifica el valor antes de escribir y decodifica después de separar los pares. |
| Aparecen dos cookies del mismo nombre. | Compara las rutas y dominios. Al borrar usa los de la cookie que quieres quitar. |
| La duración es de pocos segundos. | Distingue los días que recibe `setCookie` de los segundos que recibe `max-age`. |
| En la consola faltan los atributos. | Consulta la pestaña Aplicación. `document.cookie` solo devuelve los pares visibles. |

## Caso práctico resuelto: recordar el grupo del aula

El panel del aula permite elegir entre DAW 1 y DAW 2. Al abrir la página queremos recuperar el último grupo guardado durante un máximo de siete días. Cambiar el desplegable no debe modificar la cookie hasta confirmar. También queremos distinguir **restablecer el formulario** de **olvidar la preferencia**.

Para practicar usaremos una cookie. Si únicamente quisiéramos recordar el grupo en el navegador sin enviarlo al servidor, también podríamos elegir `localStorage`.

Guarda `grupo.html` en la misma carpeta que `cookies.js`. No necesitas cargar `alias.js`.

```html
<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8"><title>Panel de grupo</title></head>
<body>
  <h1>Grupo del aula</h1>
  <form id="panel" novalidate>
    <label for="grupo">Grupo</label>
    <select id="grupo" required>
      <option value="">Elige un grupo</option>
      <option value="DAW 1">DAW 1</option>
      <option value="DAW 2">DAW 2</option>
    </select>
    <button type="submit">Guardar</button>
    <button type="reset">Restablecer</button>
    <button type="button" id="olvidar">Olvidar grupo</button>
  </form>
  <p id="aviso" role="status"></p>

  <script src="cookies.js"></script>
  <script>
    const panel = document.getElementById("panel");
    const grupo = document.getElementById("grupo");
    const olvidar = document.getElementById("olvidar");
    const aviso = document.getElementById("aviso");
    const clave = "dwec57_panel";

    function grupoValido(valor) {
      return valor === "DAW 1" || valor === "DAW 2";
    }

    function recuperar() {
      const dato = getCookie(clave);
      if (grupoValido(dato)) {
        grupo.value = dato;
        aviso.textContent = "Grupo recuperado. " + dato;
      } else {
        grupo.value = "";
        aviso.textContent = "Elige un grupo para empezar.";
      }
    }

    grupo.addEventListener("change", function () {
      aviso.textContent = "Selección pendiente de guardar.";
    });

    panel.addEventListener("submit", function (evento) {
      evento.preventDefault();
      if (!grupoValido(grupo.value)) {
        aviso.textContent = "Selecciona DAW 1 o DAW 2.";
        grupo.focus();
        return;
      }

      setCookie(clave, grupo.value, 7);
      if (getCookie(clave) === grupo.value) {
        aviso.textContent = "Grupo guardado. " + grupo.value;
      } else {
        aviso.textContent = "No se pudo recuperar el grupo.";
      }
    });

    panel.addEventListener("reset", function () {
      aviso.textContent = "Formulario restablecido. La cookie no ha cambiado.";
    });

    olvidar.addEventListener("click", function () {
      borrarCookie(clave);
      if (getCookie(clave) === null) {
        grupo.value = "";
        aviso.textContent = "No hay grupo guardado.";
      } else {
        aviso.textContent = "No se ha podido borrar el grupo.";
      }
    });

    // Los controles ya existen y las funciones están disponibles.
    recuperar();
  </script>
</body>
</html>
```

### Lectura del resultado

1. Al cargar, `recuperar()` lee la cookie. Antes de asignar el valor al desplegable comprueba que es una opción admitida. Un dato guardado también puede estar desactualizado.
2. El evento `change` avisa de que la nueva elección está pendiente. La escritura solo ocurre en `submit`. `preventDefault()` evita la navegación y `return` detiene el manejador si falta el grupo.
3. Tras guardar, la lectura inmediata comprueba que el valor está disponible. Para comprobar la duración mira la columna de caducidad en el navegador.
4. `reset` devuelve el desplegable a la primera opción del HTML. La asignación `grupo.value = dato` cambió la selección actual, no la opción inicial. «Olvidar grupo» sí modifica el almacenamiento.

Empieza pulsando «Olvidar grupo». Sigue los pasos **en orden** y compara el valor visible con `getCookie("dwec57_panel")` en la consola.

| Paso | Acción | Desplegable | Lectura |
| --- | --- | --- | --- |
| 1 | Pulsa Guardar sin elegir. | Elige un grupo | `null` |
| 2 | Selecciona DAW 2 y guarda. | DAW 2 | `"DAW 2"` |
| 3 | Elige DAW 1 sin guardar. | DAW 1 | `"DAW 2"` |
| 4 | Recarga. | DAW 2 | `"DAW 2"` |
| 5 | Selecciona DAW 1 y guarda. | DAW 1 | `"DAW 1"` |
| 6 | Restablece el formulario. | Elige un grupo | `"DAW 1"` |
| 7 | Recarga. | DAW 1 | `"DAW 1"` |
| 8 | Pulsa Olvidar grupo y recarga. | Elige un grupo | `null` |

## Ejercicio propuesto: preferencias de la radio escolar

### Contexto

El equipo de la radio quiere recuperar el rótulo de su programa y el turno de emisión al abrir el panel. El rótulo puede incluir espacios, tildes y signos de puntuación. Utiliza **dos cookies independientes** para poder olvidar el rótulo sin perder el turno.

### Datos de partida

Utiliza `radio.html` y `radio.js` del ZIP junto a `cookies.js`. El primer archivo contiene esta plantilla. El segundo queda para tu solución. Puedes reutilizar las funciones comunes sin volver a escribirlas.

```html
<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8"><title>Radio escolar</title></head>
<body>
  <h1>Preferencias de la radio</h1>
  <form id="radio" novalidate>
    <p>
      <label for="rotulo">Rótulo (de 3 a 30 caracteres)</label>
      <input id="rotulo" required>
    </p>
    <p>
      <label for="turno">Turno</label>
      <select id="turno" required>
        <option value="">Selecciona un turno</option>
        <option value="mañana">Mañana</option>
        <option value="tarde">Tarde</option>
      </select>
    </p>
    <button type="submit">Guardar</button>
    <button type="reset">Restablecer</button>
    <button type="button" id="quitarRotulo">Olvidar rótulo</button>
    <button type="button" id="quitarTodo">Olvidar ambos</button>
  </form>
  <p id="mensaje" role="status"></p>
  <script src="cookies.js"></script>
  <script src="radio.js"></script>
</body>
</html>
```

| Control | Nombre de cookie | Duración solicitada |
| --- | --- | --- |
| `rotulo` | `dwec57_rotulo` | 1 día |
| `turno` | `dwec57_turno` | 7 días |

### Requisitos obligatorios

1. **RA5.d y RA5.e**. Localiza los controles con `document.getElementById`. Al abrir la página, recupera cada preferencia por separado. Deja vacío el control si su cookie falta o su valor no cumple las reglas.
2. **RA5.f**. Escucha `submit` y evita la navegación. Aplica `trim()` al rótulo y comprueba su longitud entre 3 y 30, ambos incluidos. Admite solo `mañana` o `tarde` como turno. Muestra el primer error en `mensaje` y lleva el foco al control correspondiente.
3. **RA5.d y RA5.f**. Valida los dos datos **antes de guardar cualquiera**. Si todo es válido, guarda el rótulo recortado y el turno con los plazos indicados. Comprueba ambas lecturas antes de confirmar el guardado. Utiliza `textContent` para los avisos.
4. **RA5.e**. Al restablecer, vacía los controles y borra el aviso sin modificar las cookies. Editar los campos tampoco debe guardar datos por sí solo.
5. **RA5.d**. «Olvidar rótulo» elimina solo su cookie y vacía ese campo. «Olvidar ambos» elimina las dos preferencias y deja los dos controles vacíos. Informa del resultado. Respeta las demás cookies del sitio.
6. **RA5.h**. Comenta el orden de las comprobaciones y documenta las pruebas con datos ficticios.

### Pistas de diseño

- ¿Qué ocurriría si escribieras la primera cookie antes de descubrir que el turno está vacío?
- El rótulo caduca antes que el turno. Evita que la ausencia del primero impida leer el segundo.
- `setCookie` ya codifica los valores. Si codificas también en `radio.js`, ¿qué recibirás al leer una sola vez?
- Para reproducir la caducidad sin esperar un día, borra únicamente la cookie del rótulo en las herramientas del navegador y recarga.

### Casos que debes probar

Empieza sin preferencias de radio. Sigue las filas en orden. Comprueba los datos guardados al recargar, además de observar el mensaje.

| Prueba | Acción | Resultado esperado |
| --- | --- | --- |
| 1 | Abre la página y envía los campos vacíos. | Se señala el rótulo. No se crea ninguna preferencia. |
| 2 | Prueba solo espacios, dos letras y 31 letras con turno de tarde. | Los tres intentos se rechazan. Tampoco se guarda el turno. |
| 3 | Guarda `Sol` y mañana. Recarga. | Se recuperan ambos datos. Comprueba los plazos de 1 y 7 días. |
| 4 | Escribe `Luna` y deja el turno vacío. Intenta guardar y recarga. | El error señala el turno. Se recuperan Sol y mañana. |
| 5 | Guarda `Radio Peña; A=2` con espacios exteriores y tarde. Recarga. | Se recupera el texto completo sin espacios exteriores y el turno de tarde. |
| 6 | Guarda `123456789012345678901234567890` y mañana pulsando Intro en el campo. | Se aceptan exactamente 30 caracteres. |
| 7 | Pulsa Restablecer y recarga después. | Primero se vacían los controles. Al recargar reaparecen los datos de la prueba 6. |
| 8 | Pulsa Olvidar rótulo y recarga. | El rótulo queda vacío y se conserva mañana. |
| 9 | Guarda `Onda` y tarde. Elimina solo la cookie del rótulo desde el navegador y recarga. | Se conserva tarde aunque el rótulo ya no exista. |
| 10 | Pulsa Olvidar ambos dos veces y recarga. | Los dos campos quedan vacíos, sin errores ni cambios en cookies ajenas. |

### Entrega

Entrega un ZIP con `radio.html`, `radio.js`, `cookies.js` y `pruebas.txt`. Para cada prueba indica la acción, el resultado esperado y el observado. Anota también las caducidades de la prueba 3 y explica por qué en la prueba 7 vuelven los datos y en la 8 solo vuelve el turno.

Cuando termines, repasa las preguntas 28 a 30 de la [autoevaluación de la UT5](autoevaluacion.md).
