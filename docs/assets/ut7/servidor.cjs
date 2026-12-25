// Servidor de aula. Solo escucha en este equipo y no guarda los envíos.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const tipos = { ".html":"text/html", ".js":"text/javascript", ".css":"text/css", ".txt":"text/plain", ".json":"application/json" };
http.createServer(async (req, res) => {
  function enviar(codigo, tipo, datos) {
    res.writeHead(codigo, { "Content-Type": tipo + "; charset=utf-8", "Cache-Control":"no-store" });
    res.end(datos);
  }
  if (req.headers.host !== "127.0.0.1:8787") return enviar(403,"text/plain","Host incorrecto");
  // El laboratorio 7.6 recibe JSON o campos de formulario.
  if (req.method === "POST" && req.url === "/eco") {
    if (req.headers.origin !== "http://127.0.0.1:8787") return enviar(403,"text/plain","Origen incorrecto");
    try {
      let cuerpo = "";
      req.setEncoding("utf8");
      for await (const parte of req) {
        cuerpo += parte;
        if (cuerpo.length > 8192) return enviar(413,"text/plain","Mensaje demasiado largo");
      }
      const tipo = (req.headers["content-type"] || "").split(";")[0];
      let datos;
      if (tipo === "application/json") datos = JSON.parse(cuerpo);
      else if (tipo === "application/x-www-form-urlencoded") datos = Object.fromEntries(new URLSearchParams(cuerpo));
      else return enviar(415,"text/plain","Formato desconocido");
      return enviar(200,"application/json",JSON.stringify(datos));
    } catch (error) {
      return enviar(400,"text/plain","Petición inválida");
    }
  }
  // Servir los ejemplos directamente desde sus carpetas.
  let ruta = req.url.split("?")[0];
  if (ruta.endsWith("/")) ruta += "index.html";
  const tipo = tipos[path.extname(ruta)];
  if (req.method !== "GET" || !tipo || !/^\/(?:7\.[1-9]|vendor)\/[a-zA-Z0-9._-]+$/.test(ruta)) {
    return enviar(404,"text/plain","Recurso ausente");
  }
  fs.readFile(path.join(__dirname,ruta), (error,datos) => {
    if (error) enviar(404,"text/plain","Recurso ausente");
    else enviar(200,tipo,datos);
  });
}).listen(8787,"127.0.0.1",()=>console.log("Abre http://127.0.0.1:8787/7.1/"));