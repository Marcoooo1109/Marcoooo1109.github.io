
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

// Conexión con Supabase usando permisos de servidor.
const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
);

// Configuración de notificaciones.
webpush.setVapidDetails(
  "mailto:marcofarroni12@gmail.com",
  Deno.env.get("VAPID_PUBLIC_KEY")!,
  Deno.env.get("VAPID_PRIVATE_KEY")!
);

Deno.serve(async (req: Request) => {
  try {
    // Comprobar el secreto del webhook.
    const secret = Deno.env.get("PUSH_WEBHOOK_SECRET");

    if (!secret || req.headers.get("x-chatjet-secret") !== secret) {
      return new Response("No autorizado", { status: 401 });
    }

    // Recibir el mensaje nuevo.
    const payload = await req.json();
    const message = payload.record;

    if (!message?.chat_id || !message?.sender) {
      return Response.json({ error: "Mensaje inválido" }, { status: 400 });
    }

    // Buscar el chat donde se ha enviado el mensaje.
    const { data: chat, error: chatError } = await supabase
      .from("chats")
      .select("users")
      .eq("id", message.chat_id)
      .single();

    if (chatError || !chat) {
      throw new Error("No se encontró la conversación");
    }

    // Obtener todos los usuarios excepto el remitente.
    const recipients = (chat.users || []).filter(
      (id: string) => id !== message.sender
    );

    if (recipients.length === 0) {
      return Response.json({ ok: true, sent: 0 });
    }

    // Buscar los dispositivos registrados de esos usuarios.
    const { data: subscriptions, error: subError } = await supabase
      .from("push_subs")
      .select("*")
      .in("user_id", recipients);

    if (subError) throw subError;

    let sent = 0;

    // Enviar una notificación a cada dispositivo.
    for (const sub of subscriptions || []) {
      const body = message.img
        ? "📷 Te han enviado una foto"
        : (message.text || "Tienes un mensaje nuevo");

      const notification = JSON.stringify({
        title: "💬 ChatJET",
        body,
        tag: "chatjet-" + message.chat_id,
        url: "/"
      });

      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: {
              p256dh: sub.p256dh,
              auth: sub.auth
            }
          },
          notification
        );

        sent++;

      } catch (error) {
        const status = (error as { statusCode?: number }).statusCode;

        if (status === 404 || status === 410) {
          await supabase
            .from("push_subs")
            .delete()
            .eq("endpoint", sub.endpoint);
        } else {
          console.error("Error push:", error);
        }
      }
    }

    return Response.json({ ok: true, sent });

  } catch (error) {
    console.error("CHATJET PUSH ERROR:", error);

    return Response.json(
      { error: "Error interno enviando notificaciones" },
      { status: 500 }
    );
  }
});
