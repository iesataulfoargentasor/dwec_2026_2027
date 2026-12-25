const boton = document.getElementById("consultar");
const estado = document.getElementById("estado");

async function consultar() {
  boton.disabled = true;
  estado.textContent = "Consultando…";
  try {
    const respuesta = await fetch("aviso.txt");
    if (!respuesta.ok) throw new Error("Aviso no disponible");
    estado.textContent = await respuesta.text();
  } catch (error) {
    estado.textContent = "No se pudo leer el aviso. Vuelve a intentarlo.";
  } finally {
    boton.disabled = false;
  }
}
boton.addEventListener("click", consultar);