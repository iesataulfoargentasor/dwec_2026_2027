const boton = document.getElementById("consultar");
const estado = document.getElementById("estado");

function terminar(texto) {
  estado.textContent = texto;
  boton.disabled = false;
}

function conXHR() {
  const peticion = new XMLHttpRequest();
  peticion.open("GET", "menu.txt", true);
  peticion.addEventListener("load", function () {
    if (peticion.status >= 200 && peticion.status < 300) {
      terminar(peticion.responseText);
    } else {
      terminar("HTTP " + peticion.status);
    }
  });
  peticion.addEventListener("error", function () {
    terminar("Fallo de red");
  });
  peticion.send();
}

async function conFetch() {
  try {
    const r = await fetch("menu.txt");
    if (r.ok) terminar(await r.text());
    else terminar("HTTP " + r.status);
  } catch (error) {
    terminar("Fallo de comunicación o lectura");
  }
}

boton.addEventListener("click", function () {
  boton.disabled = true;
  estado.textContent = "Consultando…";
  if (document.getElementById("modo").value === "XHR") conXHR();
  else conFetch();
});