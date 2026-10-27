import { Server } from "socket.io";
import type { Server as HttpServer } from "http";
import type { Paciente } from "@prisma/client";

let io: Server | null = null;
let ultimoQr: string | null = null;
let whatsappConectado = false;

export function initSocket(httpServer: HttpServer): Server {
  io = new Server(httpServer, {
    cors: { origin: "*" },
  });

  io.on("connection", (socket) => {
    console.log(`Cliente conectado via Socket.io: ${socket.id}`);

    if (whatsappConectado) {
      socket.emit("whatsapp_conectado");
    } else if (ultimoQr) {
      socket.emit("qr_code_whatsapp", ultimoQr);
    }

    socket.on("qr_code_whatsapp", (qr: string) => {
      ultimoQr = qr;
      whatsappConectado = false;
      io?.emit("qr_code_whatsapp", qr);
    });

    socket.on("whatsapp_conectado", () => {
      ultimoQr = null;
      whatsappConectado = true;
      io?.emit("whatsapp_conectado");
    });
  });

  return io;
}

export function emitirFilaAtualizada(paciente: Paciente) {
  io?.emit("fila_atualizada", paciente);
}

export function emitirStatusAlterado(paciente: Paciente) {
  io?.emit("status_alterado", paciente);
}
