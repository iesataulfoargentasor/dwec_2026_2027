const boton = document.getElementById("consultar");
const estado = document.getElementById("estado");

async function consultar() {
  const detalle = document.getElementById("detalle");
  const peticion = new Request("ruta.txt");
  boton.disabled = true;
  detalle.textContent = "";
  estado.textContent = "Consultando…";
  try {
    console.log("1. Inicio");
    const pendiente = fetch(peticion);
    console.log("2. Petición iniciada");
    const respuesta = await pendiente;
    console.log("3. Estado", respuesta.status);
    if (!respuesta.ok) throw new Error("Ruta no disponible");
    const texto = await respuesta.text();
    estado.textContent = texto;
    detalle.textContent = "Caracteres: " + texto.length;
    console.log("4. Texto leído");
  } catch (error) {
    estado.textContent = "No se pudo consultar la ruta.";
  } finally {
    boton.disabled = false;
  }
}
boton.addEventListener("click", consultar);