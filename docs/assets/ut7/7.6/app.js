const boton = document.getElementById("consultar");
const estado = document.getElementById("estado");

boton.addEventListener("click", async function () {
  const datos = { taller: "Radio y vídeo", plazas: 2 };
  const json = document.getElementById("formato").value === "JSON";
  const tipo = json ? "application/json" : "application/x-www-form-urlencoded";
  const cuerpo = json ? JSON.stringify(datos) : new URLSearchParams(datos).toString();
  document.getElementById("cuerpo").textContent = tipo + "\n" + cuerpo;
  boton.disabled = true;
  estado.textContent = "Preparando…";
  try {
    if (location.origin === "http://127.0.0.1:8787") {
      const r = await fetch("/eco", {
        method: "POST",
        headers: { "Content-Type": tipo, "Accept": "application/json" },
        body: cuerpo
      });
      if (!r.ok) throw new Error("HTTP " + r.status);
      const eco = await r.json();
      estado.textContent = eco.taller + " · Tipo de plazas: " + typeof eco.plazas;
    } else {
      const r = await fetch(json ? "talleres.json" : "aviso.txt");
      if (!r.ok) throw new Error("HTTP " + r.status);
      const muestra = json ? (await r.json())[0].nombre : await r.text();
      estado.textContent = "Vista previa sin POST. Ejemplo GET: " + muestra;
    }
  } catch (error) {
    estado.textContent = "No se pudo completar la operación.";
  } finally {
    boton.disabled = false;
  }
});