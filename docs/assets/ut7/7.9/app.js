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

Vue.createApp({
  data() {
    return { archivo: "talleres.json", disponibles: [], ocupado: false, mensaje: "Elige una prueba" };
  },
  methods: {
    async cargar() {
      this.ocupado = true;
      this.disponibles = [];
      this.mensaje = "Consultando…";
      try {
        const r = await axios.get(this.archivo);
        if (!validar(r.data)) {
          this.mensaje = "Datos inválidos";
          return;
        }
        let total = 0;
        for (const t of r.data) {
          if (t.plazas > 0) {
            this.disponibles.push(t);
            total += t.plazas;
          }
        }
        this.mensaje = total ? "Plazas libres: " + total : "Sin plazas";
      } catch (error) {
        this.mensaje = error.response ? "HTTP " + error.response.status : "Fallo de comunicación";
      } finally {
        this.ocupado = false;
      }
    }
  }
}).mount("#app");