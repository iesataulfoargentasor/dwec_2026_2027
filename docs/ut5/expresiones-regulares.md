---
title: 5.6 Expresiones regulares
tags:
  - JavaScript
  - DWEC
  - RA5
---

# 5.6. Expresiones regulares

¿Por qué `12345678A` supera la prueba de longitud del [5.5](validacion.md) y falla al comprobar la letra? Hay tres preguntas distintas.

| Pregunta | Herramienta | Resultado para `12345678A` |
| --- | --- | --- |
| ¿Tiene nueve caracteres? | `length` | Sí. |
| ¿Son ocho cifras seguidas de una letra? | Expresión regular | Sí. |
| ¿Le corresponde esa letra? | Cálculo del resto y consulta de una cadena | No. Le corresponde la Z. |

Una **expresión regular** describe la forma que debe tener un texto. En este apartado trabajarás el [RA5.g](ra5.md) al construir patrones y utilizarlos para validar formularios. También practicarás la gestión de eventos, la lectura de controles y la documentación de pruebas.

!!! tip "Práctica sin conexión"
    [Descarga los ejemplos y la plantilla del ejercicio](../assets/ut5/5-6-expresiones-regulares.zip). Descomprime la carpeta y abre `index.html`. Usa solo datos ficticios. Puedes consultar los mensajes de la consola con ++f12++.

Empieza buscando nueve cifras seguidas que ocupen **todo** el campo. En JavaScript puedes escribir el patrón entre barras.

```javascript
const soloNueveDigitos = /^\d{9}$/;

console.log(soloNueveDigitos.test("942123456")); // true
console.log(soloNueveDigitos.test("942-12-34")); // false
console.log(soloNueveDigitos.test("9421234567")); // false: sobra un dígito
```

`test` devuelve `true` o `false`. Es el método de este apartado. `cadena.match(patrón)` devuelve las coincidencias o `null`, y `cadena.replace(patrón, nuevo)` sustituye. El `replace` de la UT3, con un texto, sigue siendo válido; también admite una expresión regular y devuelve un texto nuevo.

También se puede construir desde una cadena, `new RegExp("^\\d{9}$")`. Dentro de las comillas la barra invertida se escribe dos veces, porque la cadena se queda con una. En los ejercicios se usa el literal entre barras.

## 5.6.1. Leer el patrón

El ejemplo de arriba se lee de izquierda a derecha:

| Trozo | Qué exige |
| --- | --- |
| `^` | El patrón empieza en el primer carácter. No vale un texto que solo contenga el número |
| `\d` | Un dígito, del 0 al 9 |
| `{9}` | El elemento anterior, nueve veces |
| `$` | Después no puede haber nada |

Sin `^` y `$`, `/\d{9}/` acepta `"tel 942123456 ext"`, porque el número aparece por el medio. Con los dos anclajes, la cadena entera tiene que ser el número.

Por defecto, el punto representa un carácter cualquiera salvo los saltos de línea. Para exigir un punto de verdad se escribe `\.`:

```javascript
console.log(/a.b/.test("axb")); // true
console.log(/a\.b/.test("a.b")); // true
console.log(/a\.b/.test("axb")); // false
```

### Los símbolos que salen en las validaciones

| Símbolo | Significado |
| --- | --- |
| `^` `$` | Principio y fin de la cadena |
| `\d` | Un dígito |
| `\w` | En estos ejemplos equivale a `[A-Za-z0-9_]`. Quedan fuera `ñ` y las vocales con tilde |
| `\s` | Un carácter de espacio en blanco, por ejemplo un espacio, una tabulación o un salto de línea |
| `.` | Cualquier carácter, salvo un salto de línea |
| `\.` | Un punto literal |
| `+` | Lo anterior, una o más veces |
| `*` | Lo anterior, cero o más veces |
| `?` | Lo anterior, cero veces o una |
| `{n}` | Lo anterior, exactamente *n* veces |
| `{n,}` | Lo anterior, *n* veces o más |
| `{n,m}` | Entre *n* y *m* repeticiones, ambos límites incluidos |
| `[abc]` | Uno de esos caracteres |
| `[a-z]` | Un carácter del rango |
| `[^abc]` | Un carácter que no esté en la lista |
| `x|y` | `x` o `y` |
| `(abc)` | Agrupa, para aplicar `+`, `*` o `?` a varios caracteres a la vez |

Detrás de la barra de cierre puede ir una letra, la bandera:

| Bandera | Efecto |
| --- | --- |
| `i` | No distingue mayúsculas de minúsculas |
| `g` | Con `replace` permite sustituir todas las coincidencias. Con `test` conserva la posición de búsqueda |

```javascript
console.log(/daw/.test("DAW2")); // false
console.log(/daw/i.test("DAW2")); // true

console.log("612 34-56".replace(/[\s.-]/g, "")); // "6123456"
```

`g` va bien en un `replace` que limpia el teléfono. No la pongas en un patrón que luego uses con `test` varias veces: el patrón recuerda por dónde se quedó y la segunda llamada puede devolver `false` con un texto que sí encaja.

### Construir una regla a partir de un enunciado

El aula se identifica con `A` o `B`, un guion y entre dos y tres cifras. Divide el problema antes de escribir las barras.

1. `[AB]` elige **un** carácter. `AB` exigiría los dos seguidos.
2. El guion va fuera de los corchetes y se escribe tal cual.
3. `\d{2,3}` admite dos o tres cifras. El cuantificador solo afecta a `\d`.
4. Rodea el conjunto con `^` y `$` para rechazar texto sobrante.

```javascript
const aula = /^[AB]-\d{2,3}$/;
console.log(aula.test("A-02"));    // true
console.log(aula.test("B-123"));   // true
console.log(aula.test("B-1"));     // false
console.log(aula.test("XA-123"));  // false
console.log(aula.test("A-1234"));  // false
```

Si las alternativas son palabras completas, agrúpalas. `/^DAW|DAM$/` acepta `DAWextra` porque la primera alternativa solo exige empezar por DAW. `/^(DAW|DAM)$/` exige una de las dos palabras completas. En cambio, `[DAW]` representa una sola letra.

**Predice antes de ejecutar**. ¿Aceptaría el patrón del aula `a-02`? Prueba a añadir `i` después de la barra final. ¿Cambiaría algo para `A-2`?

## 5.6.2. El atributo `pattern`

Para una regla sencilla puedes usar `pattern` en el HTML. Escribe el patrón sin las barras de JavaScript. El navegador lo aplica al valor completo. Si además quieres impedir que se deje vacío, añade `required`. El navegador puede usar `title` como ayuda. Escribe la regla también junto al campo para que sea visible antes de enviar.

Guarda este ejemplo como `postal.html`. Un código postal es texto. Así se conservan los ceros iniciales y se puede aplicar `pattern`, que no se aplica a `type="number"`.

```html
<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8"><title>Prueba de formato</title></head>
<body>
  <form id="postal">
    <label for="cp">Código postal (cinco cifras sin espacios)</label>
    <input id="cp" type="text" pattern="[0-9]{5}" title="Cinco cifras" required>
    <button type="submit">Comprobar</button>
  </form>
  <p id="aviso" role="status"></p>
  <script>
    const postal = document.getElementById("postal");
    const aviso = document.getElementById("aviso");

    postal.addEventListener("input", function () {
      aviso.textContent = "";
    });

    postal.addEventListener("submit", function (evento) {
      evento.preventDefault();
      aviso.textContent = "Se han escrito cinco cifras.";
    });
  </script>
</body>
</html>
```

| Entrada | Qué ocurre al pulsar el botón |
| --- | --- |
| Vacía | `required` impide el envío. `validity.valueMissing` vale `true`. |
| `39A01` | Falla `pattern`. `validity.patternMismatch` vale `true`. |
| `01001` | Se ejecuta `submit` y aparece el mensaje. |
| `53000` | También pasa. De momento solo hemos contado cifras. |

En las dos primeras filas la validación automática impide que se ejecute el manejador de `submit`. Para ver el motivo, escribe `document.getElementById("cp").validity` en la consola.

**Experimento**. Añade `novalidate` a la etiqueta de apertura de `form` y prueba `39A01`. El manejador ahora muestra un éxito incorrecto porque el navegador ha omitido la comprobación automática previa al envío. La regla sigue disponible. Añade esta línea justo después de `evento.preventDefault();` y repite la prueba.

```javascript
if (!postal.reportValidity()) return;
```

Así puedes pedir al navegador que compruebe el formulario y muestre los avisos sin duplicar la regla. Si solo quieres consultar el resultado, usa `postal.checkValidity()`. En el [estándar HTML](https://html.spec.whatwg.org/multipage/input.html#the-pattern-attribute) puedes consultar las condiciones de uso de `pattern`.

## 5.6.3. Validar datos concretos

Cada función recibe el texto del campo y devuelve `true` o `false`. En el ZIP encontrarás estas funciones juntas en `validadores.js`. Abre `datos.html` para probarlas desde la consola. Decide en cada caso qué espacios o separadores vas a admitir antes de aplicar el patrón.

### Teléfono

Nueve dígitos, sin espacios:

```javascript
function validaTelefono(valor) {
  return /^\d{9}$/.test(valor.trim());
}

console.log(validaTelefono("942123456")); // true
console.log(validaTelefono("942 123 456")); // false
```

Para aceptar espacios, puntos, guiones y el prefijo `+34`, primero se limpia y luego se mira. Para esta práctica admitimos números que empiecen por 6, 7, 8 o 9 mediante `[6-9]`. Es una regla simplificada que admite también fijos. No identifica si la línea es móvil ni comprueba si existe. `\d{8}` son los ocho que faltan. `(\+34)?` es el prefijo, cero veces o una. El `+` va escapado porque solo, fuera del grupo, significaría «una o más»:

```javascript
function validaTelefonoFlexible(valor) {
  const limpio = valor.replace(/[\s.-]/g, "");
  return /^(\+34)?[6-9]\d{8}$/.test(limpio);
}

console.log(validaTelefonoFlexible("612 34-56-78")); // true
console.log(validaTelefonoFlexible("+34 612 345 678")); // true
console.log(validaTelefonoFlexible("512345678")); // false: no empieza por 6, 7, 8 ni 9
```

Observa qué se pierde al limpiar. `612--345678` también se acepta porque se borran los dos guiones. Si el enunciado exige posiciones concretas para los separadores, compruébalas **antes** de borrarlos. `trim()` solo quita espacios en los extremos.

### Código postal

En esta práctica admitimos prefijos provinciales y de ciudades autónomas del 01 al 52. Comprobar el intervalo no demuestra que un código esté asignado. Los tres últimos, el resto. No sirve cualquier bloque de cinco cifras: `00000` y `53000` no son provincias.

| Trozo | Provincias |
| --- | --- |
| `0[1-9]` | 01 a 09 |
| `[1-4]\d` | 10 a 49 |
| `5[0-2]` | 50, 51 y 52 |

La barra vertical elige uno de esos tres trozos. Luego `\d{3}`:

```javascript
function validaCP(valor) {
  return /^(0[1-9]|[1-4]\d|5[0-2])\d{3}$/.test(valor.trim());
}

console.log(validaCP("01001")); // true
console.log(validaCP("39001")); // true
console.log(validaCP("53000")); // false
```

### Correo

Esta expresión es didáctica. Acepta los correos de clase y rechaza los que no tienen arroba o dominio. No cubre todas las direcciones reales, y no hace falta buscar «el patrón perfecto»: en un alta de verdad se junta `type="email"` con la comprobación del servidor.

Se lee así:

1. `^` y `$`: la cadena entera.
2. `\w+`: uno o más caracteres de `[A-Za-z0-9_]`. Es el nombre.
3. `([.+-]\w+)*`: cero o más veces, un punto, un `+` o un guion, y otra palabra. Así entra `alex.martin` o `alex+clase`.
4. `@`.
5. `\w+`: el dominio.
6. `([.-]\w+)*`: trozos extra, como `.aula`.
7. `\.\w{2,}`: un punto y al menos dos caracteres (`es`, `com`).

```javascript
function validaEmail(valor) {
  const patron = /^\w+([.+-]\w+)*@\w+([.-]\w+)*\.\w{2,}$/;
  return patron.test(valor.trim());
}

console.log(validaEmail("alex.martin@aula.es")); // true
console.log(validaEmail("alex@aula")); // false: falta el punto y la terminación
console.log(validaEmail("alex aula.es")); // false: no hay @
```

Por ejemplo, `alex@aula.12` pasa este patrón porque `\w` admite números. La coincidencia tampoco demuestra que el buzón exista. Para el ejercicio usaremos un dominio fijo, que permite escribir una regla más precisa.

### DNI

Ocho dígitos y una letra. La letra no es libre: es el carácter que ocupa, en esta cadena, la posición `número % 23`. El resto `%` es el de la UT2. `slice` y `charAt` son los de la UT3. `toUpperCase` admite que escriban la letra en minúscula.

```javascript
const LETRAS_DNI = "TRWAGMYFPDXBNJZSQVHLCKE";

function validaDNI(valor) {
  const dni = valor.trim().toUpperCase();
  if (!/^\d{8}[A-Z]$/.test(dni)) {
    return false;
  }
  const numero = Number(dni.slice(0, 8));
  const letra = dni.charAt(8);
  return LETRAS_DNI.charAt(numero % 23) === letra;
}

console.log(validaDNI("12345678Z")); // true
console.log(validaDNI("12345678z")); // true: se pasa a mayúsculas
console.log(validaDNI("12345678A")); // false: la letra no corresponde
console.log(validaDNI("1234567Z")); // false: faltan cifras, no pasa el patrón
```

`12345678 % 23` es 14, y el carácter 14 de `LETRAS_DNI` es `Z`. Por eso `12345678A` falla aunque tenga ocho cifras y una letra. Esto sustituye la comprobación de «longitud 9» del apartado 5.5.

La posición inicial es la 0. Conserva el documento como texto hasta separar las ocho cifras para no perder ceros iniciales. Puedes consultar la [tabla del Ministerio del Interior](https://www.interior.gob.es/opencms/es/servicios-al-ciudadano/tramites-y-gestiones/dni/calculo-del-digito-de-control-del-nif-nie/). La comprobación no acredita la identidad de nadie.

### NIE

Este ejemplo necesita también `validaDNI` y `LETRAS_DNI`. Un NIE empieza por `X`, `Y` o `Z`, sigue con siete dígitos y cierra con letra. Se valida igual que el DNI después de cambiar la inicial: `X` por `0`, `Y` por `1`, `Z` por `2`.

```javascript
function validaNIE(valor) {
  const nie = valor.trim().toUpperCase();
  if (!/^[XYZ]\d{7}[A-Z]$/.test(nie)) {
    return false;
  }
  let inicial = nie.charAt(0);
  if (inicial === "X") {
    inicial = "0";
  } else if (inicial === "Y") {
    inicial = "1";
  } else {
    inicial = "2";
  }
  return validaDNI(inicial + nie.slice(1));
}

console.log(validaNIE("X1234567L")); // true
console.log(validaNIE("X1234567A")); // false
```

## 5.6.4. Engancharlo al `submit`

Vamos a comprobar un correo y un DNI sin enviar datos. Crea `validadores.js` con los bloques de **Correo** y **DNI** del 5.6.3, incluida la constante `LETRAS_DNI`. Si has descargado el ZIP, ese archivo ya contiene todas las funciones. Guarda `datos.html` a su lado.

```html
<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8"><title>Comprobación de datos ficticios</title></head>
<body>
  <h1>Prueba con datos ficticios</h1>
  <form id="datos" novalidate>
    <p>
      <label for="email">Correo</label>
      <input id="email" type="email" required>
    </p>
    <p>
      <label for="dni">DNI (ocho cifras y una letra)</label>
      <input id="dni" required>
    </p>
    <button type="submit">Comprobar</button>
    <button type="reset">Restablecer</button>
  </form>
  <p id="errores" role="status"></p>

  <script src="validadores.js"></script>
  <script>
    const datos = document.getElementById("datos");
    const email = document.getElementById("email");
    const dni = document.getElementById("dni");
    const errores = document.getElementById("errores");

    function limpiarAviso() {
      errores.textContent = "";
    }

    datos.addEventListener("input", limpiarAviso);
    datos.addEventListener("reset", limpiarAviso);

    datos.addEventListener("submit", function (evento) {
      evento.preventDefault();

      if (!validaEmail(email.value)) {
        errores.textContent = "Revisa el correo. Ejemplo válido para clase, alex@aula.es";
        email.focus();
        return;
      }

      if (!validaDNI(dni.value)) {
        errores.textContent = "Revisa las ocho cifras y la letra de control.";
        dni.focus();
        return;
      }

      errores.textContent = "Ambas comprobaciones son correctas. Datos sin enviar.";
    });
  </script>
</body>
</html>
```

El navegador carga primero `validadores.js`. El segundo bloque se ocupa de leer el formulario y mostrar el primer error. El `return` detiene el manejador y evita sobrescribir el mensaje. `preventDefault()` se ejecuta siempre porque solo hacemos una prueba local. En una aplicación real el servidor también debe validar los datos.

Prueba `alex@aula` y `12345678A`. Corrige primero el correo a `alex@aula.es` y después la letra a `Z`. Verás tres resultados sucesivos y la dirección del navegador permanecerá igual.

## Errores frecuentes

| Síntoma | Qué revisar |
| --- | --- |
| Se admite texto sobrante. | Comprueba los anclajes y los paréntesis que agrupan las alternativas. |
| Se acepta `aulaXes` como si fuera `aula.es`. | Escribe `\.` para exigir el punto literal. |
| `[A-Z]{2}` rechaza `ab`. | Decide si la regla exige mayúsculas o permite convertir con `toUpperCase()`. |
| `test` falla al repetir la misma prueba. | Quita la bandera `g` del patrón de validación. |
| Un campo vacío pasa `pattern`. | Añade `required` si es obligatorio. |
| El botón parece no ejecutar el código. | Revisa si la validación automática impide llegar a `submit` y si la consola indica que falta alguna función. |
| `12345678A` supera la prueba. | Comprueba también la letra calculada mediante `% 23`. |

## Caso práctico resuelto: préstamo de material

En el aula se prestan cámaras (`CAM`) y micrófonos (`MIC`). Cada petición lleva un carné de dos letras y cuatro cifras, por ejemplo `AB0042`, y una etiqueta de inventario, por ejemplo `CAM-007`. Los equipos se numeran del 001 al 120 en cada categoría.

**Piensa antes de programar**. ¿Qué tienen en común `MIC-000`, `CAM-120` y `CAM-121`? Los tres tienen el formato correcto. Solo el segundo está dentro del intervalo de la práctica.

| Dato | Regla de formato | Comprobación adicional |
| --- | --- | --- |
| Carné | `^[A-Z]{2}\d{4}$` | Se admiten minúsculas al escribir. |
| Material | `^(CAM|MIC)-\d{3}$` | El número debe estar entre 1 y 120. |

Guarda `prestamo.html`. El botón revisa la petición sin registrar ningún préstamo.

```html
<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8"><title>Préstamo de material</title></head>
<body>
  <h1>Préstamo de material</h1>
  <form id="prestamo" novalidate>
    <p>
      <label for="carne">Carné (dos letras de A a Z y cuatro cifras)</label>
      <input id="carne" required>
    </p>
    <p>
      <label for="material">Equipo (CAM o MIC, guion y número del 001 al 120)</label>
      <input id="material" required>
    </p>
    <button type="submit">Revisar préstamo</button>
    <button type="reset">Restablecer</button>
  </form>
  <p id="resultado" role="status"></p>
  <script>
    const prestamo = document.getElementById("prestamo");
    const carne = document.getElementById("carne");
    const material = document.getElementById("material");
    const resultado = document.getElementById("resultado");
    const patronCarne = /^[A-Z]{2}\d{4}$/i;
    const patronEquipo = /^(CAM|MIC)-\d{3}$/i;

    function limpiar() {
      resultado.textContent = "";
    }

    function avisar(campo, mensaje) {
      resultado.textContent = mensaje;
      campo.focus();
    }

    prestamo.addEventListener("input", limpiar);
    prestamo.addEventListener("reset", limpiar);

    prestamo.addEventListener("submit", function (evento) {
      evento.preventDefault();
      const socio = carne.value.trim();
      const equipo = material.value.trim();

      if (!patronCarne.test(socio)) {
        avisar(carne, "Escribe dos letras y cuatro cifras, por ejemplo AB0042.");
        return;
      }
      if (!patronEquipo.test(equipo)) {
        avisar(material, "Usa CAM o MIC, un guion y tres cifras, por ejemplo MIC-015.");
        return;
      }

      // El formato ya garantiza que a partir de la posición 4 hay tres cifras.
      const numero = Number(equipo.slice(4));
      if (numero < 1 || numero > 120) {
        avisar(material, "El número de equipo debe estar entre 001 y 120.");
        return;
      }

      resultado.textContent = "Solicitud válida de " + socio.toUpperCase() +
        " para " + equipo.toUpperCase() + ". Préstamo sin registrar.";
    });
  </script>
</body>
</html>
```

### Lectura del resultado

Sigue el recorrido de ` mic-007 ` con espacios exteriores. `trim()` deja `mic-007` y la bandera `i` permite reconocer el prefijo en minúsculas. Los paréntesis hacen que tanto CAM como MIC necesiten guion y tres cifras.

```text
Posición       0  1  2  3  4  5  6
Texto          m  i  c  -  0  0  7
slice(4)                   0  0  7
Number("007")  → 7
```

Usamos el 7 para comparar y el texto original recortado para mostrar `MIC-007`. Si convirtiéramos el sufijo y lo usáramos en el resumen, perderíamos los dos ceros. El patrón comprueba la estructura y el `if` comprueba el intervalo. Ninguno de los dos sabe si el equipo está disponible.

Prueba en orden. Conserva los campos que no se indiquen y pulsa «Revisar préstamo» en los pasos 1 a 5.

| Paso | Acción | Resultado esperado |
| --- | --- | --- |
| 1 | Deja ambos campos vacíos. | Primer aviso en el carné. |
| 2 | Escribe `ab0042` y `CAM-7`. | Aviso de formato en el equipo. |
| 3 | Escribe `MIC-000`. | Aviso de intervalo. |
| 4 | Escribe ` mic-007 ` con espacios exteriores y pulsa Intro para enviar. | El resumen muestra `AB0042` y `MIC-007`. |
| 5 | Prueba `CAM-120` y después `CAM-121`. | El primero pasa y el segundo supera el máximo. |
| 6 | Pulsa «Restablecer». | Se vacían los campos y el mensaje. |

## Ejercicio propuesto: inscripción en talleres

### Contexto

El centro organiza talleres de web y robótica. Cada alumno escribe su correo de prácticas y el código de la sesión. Debes mostrar el primer error y, cuando todo esté bien, presentar un resumen local. No hay servidor ni se guardan inscripciones.

### Datos de partida

Utiliza `taller.html` y `taller.js` del ZIP o copia esta plantilla y crea el archivo JavaScript en la misma carpeta.

```html
<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8"><title>Inscripción en talleres</title></head>
<body>
  <h1>Inscripción en talleres</h1>
  <form id="taller" novalidate>
    <p>
      <label for="correo">Correo de prácticas (ejemplo ana.rios@aula.es)</label>
      <input id="correo" type="text" required>
    </p>
    <p>
      <label for="sesion">Sesión (WEB o ROB, guion y dos cifras del 01 al 15)</label>
      <input id="sesion" required>
    </p>
    <button type="submit">Revisar inscripción</button>
    <button type="reset">Restablecer</button>
  </form>
  <p id="mensaje" role="status"></p>
  <script src="taller.js"></script>
</body>
</html>
```

### Requisitos obligatorios

1. **RA5.d y RA5.e**. Localiza los controles con `document.getElementById`. Escucha `submit` en el formulario y cancela siempre el envío. Debe funcionar con el botón y con Intro.
2. **RA5.g**. Escribe dos expresiones regulares y utiliza `test`. Ignora los espacios de los extremos de ambos campos y admite mayúsculas y minúsculas. Rechaza los espacios interiores.
3. **RA5.g**. El correo empieza por dos palabras de 2 a 12 letras cada una, separadas por un único punto. Usa solo letras de A a Z sin tildes ni ñ. Exige la terminación exacta `@aula.es`. Es una norma ficticia para la práctica.
4. **RA5.g y RA5.f**. El código empieza por WEB o ROB, seguido de un guion y exactamente dos cifras. Tras comprobar el formato, verifica mediante una condición que la sesión esté entre 01 y 15.
5. **RA5.f**. Comprueba primero el correo, después el formato del código y finalmente el intervalo. Muestra un único aviso específico en `mensaje`, sitúa el foco en el campo incorrecto y conserva los datos.
6. **RA5.d**. Si todo es correcto, muestra el correo en minúsculas y el código en mayúsculas conservando los ceros. Borra el mensaje al editar y al restablecer.
7. **RA5.h**. Comenta las dos expresiones regulares y documenta las pruebas.

### Pistas de diseño

- El correo contiene dos puntos literales. ¿Qué texto incorrecto admitirías si dejas alguno sin escapar?
- Escribe primero el patrón de una sola palabra y comprueba sus límites antes de construir el correo completo.
- ¿Qué parte del código debes conservar como texto y qué parte necesitas convertir para comparar?
- Comprueba que el mismo envío válido funciona dos veces seguidas.

### Casos que debes probar

Parte de `ana.rios@aula.es` y `WEB-05` en cada fila. Haz un intento por cada variante indicada.

| Prueba | Cambio | Resultado esperado |
| --- | --- | --- |
| 1 | Envía dos veces, una con Intro. | Dos revisiones correctas, sin recargar la página. |
| 2 | Vacía ambos campos. | Se señala el correo. Tras corregirlo y reenviar, se señala la sesión. |
| 3 | `a.rios@aula.es` o `ana.abcdefghijklm@aula.es` | Se rechazan las palabras de 1 y 13 letras. |
| 4 | `al.abcdefghijkl@aula.es` | Se aceptan las longitudes 2 y 12. |
| 5 | `anaXrios@aula.es` o `ana.rios@aulaXes` | Se rechaza la ausencia de cualquiera de los puntos. |
| 6 | `ana.rios@aula.es.com` o `ana.ri os@aula.es` | Se rechazan el sufijo extra y el espacio interior. |
| 7 | `ANA.RIOS@AULA.ES` y `rob-01`, ambos con espacios exteriores | Aparecen `ana.rios@aula.es` y `ROB-01`. |
| 8 | `RED-05`, `WEB-5` o `ROB05` | Aviso de formato del código. |
| 9 | `WEB-00` o `ROB-16` | Aviso de intervalo. |
| 10 | `ROB-15` | Se acepta el límite superior. |
| 11 | Tras un acierto, edita y después restablece. | Al editar desaparece el resumen. Al restablecer se vacían también los campos. |

### Entrega

Entrega un ZIP con `taller.html`, `taller.js` y `pruebas.txt`. Para cada prueba anota los valores, el resultado esperado y el observado. Explica por qué `WEB-5` y `WEB-16` deben producir mensajes diferentes.
