import { readdir, rm } from "node:fs/promises";
import { join } from "node:path";
import { DisconnectReason, fetchLatestBaileysVersion, makeWASocket, useMultiFileAuthState, type WASocket } from "@whiskeysockets/baileys";
import { pino } from "pino";

const AUTH_DIR = process.env.WHATSAPP_AUTH_DIR ?? "./whatsapp_auth";
const MAX_TENTATIVAS_QR = 30;

export const NOMES_STATUS: Record<number, string> = {
  0: "ERRO",
  1: "PENDENTE",
  2: "RECEBIDA pelo servidor (SERVER_ACK)",
  3: "ENTREGUE no aparelho (DELIVERY_ACK)",
  4: "LIDA (READ)",
  5: "REPRODUZIDA (PLAYED)",
};

async function limparSessao() {
  const entradas = await readdir(AUTH_DIR).catch(() => [] as string[]);
  await Promise.all(
    entradas.map((nome) =>
      rm(join(AUTH_DIR, nome), { recursive: true, force: true }),
    ),
  );
}

export interface WhatsAppHandlers {
  onQr: (qr: string) => void;
  onConectado: (numero: string | null) => void;
}

let socket: WASocket | null = null;
let reconectando = false;
let ultimoQr: string | null = null;
let conectado = false;

export function getSocket(): WASocket {
  if (!socket) throw new Error("WhatsApp não inicializado");
  return socket;
}

export function numeroConectado(): string | null {
  const id = socket?.user?.id;
  return id ? id.split(":")[0].split("@")[0] : null;
}

export function estadoWhatsApp(): { conectado: boolean; qr: string | null } {
  return { conectado, qr: ultimoQr };
}

interface EsperaAck {
  latest: number;
  concluir: (status: number | null) => void;
}

const esperasAck = new Map<string, EsperaAck>();

export function esperarAck(id?: string | null, timeoutMs = 8000): Promise<number | null> {
  if (!id) return Promise.resolve(null);

  return new Promise((resolve) => {
    let timer: NodeJS.Timeout;
    const concluir = (status: number | null) => {
      clearTimeout(timer);
      esperasAck.delete(id);
      resolve(status);
    };
    timer = setTimeout(() => {
      const latest = esperasAck.get(id)?.latest ?? -1;
      concluir(latest < 0 ? null : latest);
    }, timeoutMs);
    esperasAck.set(id, { latest: -1, concluir });
  });
}

export async function iniciarWhatsApp({ onQr, onConectado }: WhatsAppHandlers) {
  if (socket) {
    socket.ev.removeAllListeners("connection.update");
    socket.ev.removeAllListeners("creds.update");
    socket.ev.removeAllListeners("messages.update");
    try {
      socket.end(undefined);
    } catch {
      /* socket já encerrado */
    }
    socket = null;
  }

  const { state, saveCreds } = await useMultiFileAuthState(AUTH_DIR);
  const { version } = await fetchLatestBaileysVersion();

  const novo = makeWASocket({
    auth: state,
    version,
    logger: pino({ level: "silent" }),
    browser: ["Fila Facil", "Chrome", "1.0.0"],
    syncFullHistory: false,
  });

  socket = novo;
  novo.ev.on("creds.update", saveCreds);

  novo.ev.on("messages.update", (updates) => {
    for (const item of updates) {
      const status = item.update.status;
      if (typeof status !== "number") continue;

      console.log(`Ack ${item.key.id}: ${NOMES_STATUS[status] ?? `status ${status}`}`);

      const id = item.key.id;
      const espera = id ? esperasAck.get(id) : undefined;
      if (espera) {
        espera.latest = status;
        if (status >= 3 || status === 0) {
          espera.concluir(status);
        }
      }
    }
  });

  let tentativasQr = 0;

  novo.ev.on("connection.update", (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      tentativasQr += 1;
      if (tentativasQr > MAX_TENTATIVAS_QR) {
        console.error("QR Code expirou sem ser lido. Reinicie o worker para gerar um novo.");
        return;
      }
      conectado = false;
      ultimoQr = qr;
      onQr(qr);
      return;
    }

    if (connection === "open") {
      reconectando = false;
      tentativasQr = 0;
      conectado = true;
      ultimoQr = null;
      console.log(`WhatsApp conectado como ${numeroConectado()}`);
      onConectado(numeroConectado());
      return;
    }

    if (connection === "close") {
      conectado = false;
      const codigo = (lastDisconnect?.error as { output?: { statusCode?: number } })
        ?.output?.statusCode;
      const deslogado = codigo === DisconnectReason.loggedOut;
      const substituido = codigo === DisconnectReason.connectionReplaced;

      if (substituido) {
        console.error(
          "Sessão substituída: outro cliente está usando as mesmas credenciais (worker duplicado).",
        );
      }

      if (socket === novo) socket = null;
      if (reconectando) return;
      reconectando = true;

      if (deslogado) {
        console.error(
          "Sessão do WhatsApp encerrada no celular. Removendo credenciais e gerando novo QR Code...",
        );
        void limparSessao()
          .catch((erro) => console.error("Falha ao limpar a sessão do WhatsApp", erro))
          .finally(() => {
            reconectando = false;
            void iniciarWhatsApp({ onQr, onConectado }).catch((erro) =>
              console.error("Falha ao reiniciar o WhatsApp", erro),
            );
          });
        return;
      }

      console.log(`WhatsApp desconectado (código ${codigo ?? "desconhecido"}). Reconectando...`);
      setTimeout(() => {
        reconectando = false;
        void iniciarWhatsApp({ onQr, onConectado }).catch((erro) =>
          console.error("Falha ao reiniciar o WhatsApp", erro),
        );
      }, 2000);
    }
  });
}
