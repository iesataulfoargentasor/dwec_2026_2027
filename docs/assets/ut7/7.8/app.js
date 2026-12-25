Vue.createApp({
  data() {
    return { talleres: [], ocupado: false, mensaje: "Pulsa Consultar" };
  },
  methods: {
    async cargar() {
      this.ocupado = true;
      this.mensaje = "Cargando…";
      this.talleres = [];
      try {
        const r = await axios.get("talleres.json");
        if (!Array.isArray(r.data)) throw new Error("Formato");
        this.talleres = r.data;
        this.mensaje = r.data.length ? "Agenda disponible" : "Sin talleres";
      } catch (error) {
        this.mensaje = error.response ? "HTTP " + error.response.status : "Revisa la conexión o los datos";
      } finally {
        this.ocupado = false;
      }
    }
  }
}).mount("#app");