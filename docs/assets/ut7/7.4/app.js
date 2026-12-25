const boton = document.getElementById("consultar");
const estado = document.getElementById("estado");

boton.addEventListener("click", async function () {
  const fallo = document.getElementById("fallo").checked;
  const datos = document.getElementById("datos");
  datos.textContent = "";
  estado.textContent = "Consultando…";
  boton.disabled = true;
  try {
    const r = await fetch(fallo ? "ausente.txt" : "aviso.txt");
    const tipo = r.headers.get("content-type") || "sin tipo";
    datos.textContent = "HTTP " + r.status + " · " + tipo;
    if (!r.ok) {
      estado.textContent = "Aviso no disponible";
      return;
    }
    console.log(r.bodyUsed);
    estado.textContent = await r.text();
    console.log(r.bodyUsed);
  } catch (error) {
    estado.textContent = "Error de conexión o lectura";
  } finally {
    boton.disabled = false;
  }
});