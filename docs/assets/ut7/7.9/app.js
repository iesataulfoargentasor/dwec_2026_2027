// Se valida el conjunto completo antes de mostrar la primera fila.
function validar(filas) {
  if (!Array.isArray(filas)) return false;
  const ids = new Set();

  for (const t of filas) {
    if (!t || !Number.isInteger(t.id) || ids.has(t.id)) return false;
    if (typeof t.nombre !== "string" || !t.nombre.trim()) return false;
    if (!Number.isInteger(t.plazas) || t.plazas < 0) return false;
    ids.add(t.id);
  }
  return true;
}

// Esta función se puede probar sin Axios, Vue ni conexión.
function resumir(filas) {
  const disponibles = [];
  let total = 0;
  for (const t of filas) {
    if (t.plazas > 0) {
      disponibles.push(t);
      total += t.plazas;
    }
  }
  return { disponibles, total };
}

Vue.createApp({
  data() {
    return {
      archivo: "talleres.json",
      ultima: "",
      diagnostico: "",
      disponibles: [],
      ocupado: false,
      mensaje: "Elige una prueba"
    };
  },
  methods: {
    async cargar() {
      this.ocupado = true;
      this.ultima = this.archivo;
      this.diagnostico = "En curso";
      this.disponibles = [];
      this.mensaje = "Consultando…";

      try {
        const r = await axios.get(this.ultima);
        this.diagnostico = "HTTP " + r.status;
        if (!validar(r.data)) {
          this.mensaje = "Datos inválidos";
          return;
        }
        if (r.data.length === 0) {
          this.mensaje = "Sin talleres";
          return;
        }

        const resumen = resumir(r.data);
        this.disponibles = resumen.disponibles;
        this.mensaje = resumen.total > 0
          ? "Plazas libres: " + resumen.total
          : "Sin plazas";
      } catch (error) {
        if (error.response) {
          this.diagnostico = "HTTP " + error.response.status;
          this.mensaje = this.diagnostico;
        } else {
          this.diagnostico = "Sin respuesta accesible";
          this.mensaje = "Fallo de comunicación";
        }
      } finally {
        // También se ejecuta al salir con return.
        this.ocupado = false;
      }
    }
  }
}).mount("#app");
