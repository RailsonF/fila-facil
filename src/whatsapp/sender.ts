import { esperarAck, getSocket, NOMES_STATUS, numeroConectado } from "./client";

export async function enviarMensagem(telefone: string, texto: string) {
  const jid = `${telefone}@s.whatsapp.net`;
  const socket = getSocket();

  const proprio = numeroConectado();
  if (proprio && proprio === telefone) {
    console.warn(
      `Atenção: enviando para o próprio número conectado (${telefone}). ` +
        "A mensagem aparece na conversa 'Mensagens com você mesmo', normalmente sem notificação.",
    );
  }

  const registrados = await socket.onWhatsApp(jid);
  const info = registrados?.[0];
  const destino = info?.jid ?? jid;
  console.log(
    `Destino ${jid}: ${info?.exists ? "REGISTRADO" : "NÃO registrado"} | jid canônico: ${destino}${
      destino !== jid ? " (diferente do número enviado!)" : ""
    }`,
  );

  const enviada = await socket.sendMessage(destino, { text: texto });
  const id = enviada?.key?.id ?? null;
  console.log(
    `Mensagem despachada para ${destino} (id: ${id ?? "?"}, status inicial: ${enviada?.status ?? "?"})`,
  );

  const ack = await esperarAck(id);
  if (ack === null) {
    console.log(`Sem confirmação de entrega para ${destino} — nenhum ack em 8s.`);
  } else {
    console.log(`Entrega para ${destino}: ${NOMES_STATUS[ack] ?? `status ${ack}`}`);
  }

  return enviada;
}
