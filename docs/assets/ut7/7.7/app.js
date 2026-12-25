const boton = document.getElementById("consultar");
const alternativa = document.getElementById("alternativa");
const mecanismo = document.getElementById("mecanismo");
const estado = document.getElementById("estado");
const ruta = document.getElementById("directo").href;

// Comprobamos capacidades, sin consultar la marca del navegador.
const hayFetch = typeof window.fetch === "function";
const hayXHR = typeof window.XMLHttpRequest === "function";

function finalizar(mensaje) {
  estado.textContent = mensaje;
  boton.disabled = false;
  alternativa.disabled = false;
}

async function conFetch() {
  try {
    const r = await fetch(ruta);
    if (r.ok) finalizar(await r.text());
    else finalizar("HTTP " + r.status);
  } catch (error) {
    finalizar("No se pudo leer el parte");
  }
}

function conXHR() {
  const x = new XMLHttpRequest();
  x.open("GET", ruta, true);
  x.onload = function () {
    if (x.status >= 200 && x.status < 300) finalizar(x.responseText);
    else finalizar("HTTP " + x.status);
  };
  x.onerror = function () {
    finalizar("No se pudo leer el parte");
  };
  x.send();
}

function consultar() {
  boton.disabled = true;
  alternativa.disabled = true;
  estado.textContent = "Consultando…";

  // Solo se puede forzar XHR si las dos opciones existen.
  const forzar = hayFetch && hayXHR && alternativa.checked;
  const usarFetch = hayFetch && !forzar;
  if (usarFetch) {
    mecanismo.textContent = "Mecanismo: Fetch";
    conFetch();
  } else {
    mecanismo.textContent = forzar ? "Mecanismo: XHR forzado" : "Mecanismo: XHR";
    conXHR();
  }
}

// Activamos la mejora cuando el manejador ya está preparado.
if (hayFetch || hayXHR) {
  boton.addEventListener("click", consultar);
  document.getElementById("prueba").hidden = !(hayFetch && hayXHR);
  document.getElementById("controles").hidden = false;
  estado.textContent = "Pulsa Consultar para leer el parte aquí.";
}
