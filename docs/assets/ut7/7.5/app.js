const boton = document.getElementById("consultar");
const estado = document.getElementById("estado");

boton.addEventListener("click", async function () {
  const lista = document.getElementById("lista");
  const libres = document.getElementById("libres");
  boton.disabled = true;
  libres.disabled = true;
  lista.replaceChildren();
  estado.textContent = "Cargando talleres…";
  try {
    const r = await fetch("talleres.json");
    if (!r.ok) throw new Error("HTTP " + r.status);
    const talleres = await r.json();
    if (!Array.isArray(talleres)) throw new Error("Formato inesperado");
    const bloque = document.createDocumentFragment();
    let total = 0;
    for (const taller of talleres) {
      if (libres.checked && taller.plazas === 0) continue;
      const fila = document.createElement("li");
      fila.textContent = taller.nombre + " · Plazas: " + taller.plazas;
      bloque.append(fila);
      total++;
    }
    lista.append(bloque);
    estado.textContent = total ? "Talleres: " + total : "Sin resultados";
  } catch (error) {
    estado.textContent = "No se pudo cargar la lista. Reintenta.";
  } finally {
    boton.disabled = false;
    libres.disabled = false;
  }
});