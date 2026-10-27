const { io } = require("socket.io-client");

const socket = io("http://localhost:3000");

socket.on("connect", () => console.log("conectado ao Socket.io"));
socket.on("fila_atualizada", (p) =>
  console.log("fila_atualizada", "id=" + p.id, "senha=" + p.senha, "status=" + p.status)
);
socket.on("status_alterado", (p) =>
  console.log("status_alterado", "id=" + p.id, "status=" + p.status)
);
socket.on("connect_error", (e) => console.error("erro de conexão:", e.message));

setTimeout(() => {
  console.log("encerrando escuta (20s)");
  process.exit(0);
}, 20000);