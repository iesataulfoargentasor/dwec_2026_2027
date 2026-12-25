const boton = document.getElementById("consultar");
const estado = document.getElementById("estado");

function finalizar(mensaje) {
  estado.textContent = mensaje;
  boton.disabled = false;
}

boton.addEventListener("click", async function () {
  boton.disabled = true;
  estado.textContent = "Consultando…";
  const forzar = document.getElementById("alternativa").checked;
  if (!forzar && typeof window.fetch === "function") {
    try {
      const r = await fetch("patio.txt");
      finalizar(r.ok ? await r.text() : "HTTP " + r.status);
    } catch (error) {
      finalizar("No se pudo leer el parte");
    }
  } else if (typeof window.XMLHttpRequest === "function") {
    const x = new XMLHttpRequest();
    x.open("GET", "patio.txt", true);
    x.onload = function () {
      finalizar(x.status >= 200 && x.status < 300 ? x.responseText : "HTTP " + x.status);
    };
    x.onerror = function () { finalizar("No se pudo leer el parte"); };
    x.send();
  } else {
    finalizar("Usa el enlace directo.");
  }
});