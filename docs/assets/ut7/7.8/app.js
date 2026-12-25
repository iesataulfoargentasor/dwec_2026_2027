// Comprobación básica de los campos que necesita la vista.
function esTaller(t) {
  return t !== null && typeof t === "object"
    && Number.isInteger(t.id)
    && typeof t.nombre === "string"
    && Number.isInteger(t.plazas) && t.plazas >= 0;
}

Vue.createApp({
  // Estado inicial de la agenda.
  data() {
    return {
      talleres: [],
      soloLibres: false,
      ocupado: false,
      mensaje: "Pulsa Consultar"
    };
  },

  // Calculamos las filas visibles sin pedir otra vez el archivo.
  computed: {
    visibles() {
      if (!this.soloLibres) return this.talleres;
      return this.talleres.filter(function (taller) {
        return taller.plazas > 0;
      });
    }
  },

  methods: {
    async cargar() {
      this.ocupado = true;
      this.mensaje = "Cargando…";
      this.talleres = [];

      try {
        const r = await axios.get("talleres.json");
        if (!Array.isArray(r.data) || !r.data.every(esTaller)) {
          this.mensaje = "Formato inesperado";
          return;
        }

        // La plantilla utiliza estos datos para representar la lista.
        this.talleres = r.data;
        this.mensaje = r.data.length ? "Agenda disponible" : "Sin talleres";
      } catch (error) {
        if (error.response) {
          this.mensaje = "HTTP " + error.response.status;
        } else {
          this.mensaje = "No se pudo consultar la agenda";
        }
      } finally {
        this.ocupado = false;
      }
    }
  }
}).mount("#app");
