import amqp, { type Channel } from "amqplib";

export const FILA_NOTIFICACOES_WHATSAPP = "notificacoes_whatsapp";

const url = process.env.RABBITMQ_URL ?? "amqp://fila:fila@localhost:5672";
const MAX_TENTATIVAS = 10;
const INTERVALO_MS = 3000;

type Connection = Awaited<ReturnType<typeof amqp.connect>>;

let connection: Connection | null = null;
let channel: Channel | null = null;

export async function connectRabbitMQ(): Promise<Channel> {
  for (let tentativa = 1; tentativa <= MAX_TENTATIVAS; tentativa += 1) {
    try {
      const conn = await amqp.connect(url);
      const ch = await conn.createChannel();
      await ch.assertQueue(FILA_NOTIFICACOES_WHATSAPP, { durable: true });

      connection = conn;
      channel = ch;
      console.log("RabbitMQ conectado: fila notificacoes_whatsapp pronta");
      return ch;
    } catch (error) {
      if (tentativa === MAX_TENTATIVAS) throw error;

      console.warn(
        `RabbitMQ indisponível (tentativa ${tentativa}/${MAX_TENTATIVAS}). Tentando de novo em ${INTERVALO_MS / 1000}s...`
      );
      await new Promise((resolver) => setTimeout(resolver, INTERVALO_MS));
    }
  }

  throw new Error("Não foi possível conectar ao RabbitMQ");
}

export function getChannel(): Channel {
  if (!channel) throw new Error("RabbitMQ não inicializado");
  return channel;
}