# Notificaciones fuera de ChatJET

## Lo que ya puede funcionar sin backend

- Permiso del navegador y notificaciones mientras la página está abierta o en segundo plano.
- Deduplicación por ID de mensaje y exclusión de tus propios mensajes.

## Lo que NO hace un HTML estático

Un archivo HTML no puede enviar un mensaje push cuando el navegador está cerrado. Para eso necesitas las tres piezas siguientes:

1. **HTTPS y `sw.js`.** Publica la carpeta por HTTPS (o usa localhost para probar). `sw.js` ya está incluido y se registra con la ruta relativa `./sw.js`; no uses `/sw.js` si la app está en una subcarpeta.
2. **Suscripciones.** En la app: Ajustes → Notificaciones → Activar notificaciones del navegador. La migración `CHATJET-FIXES.sql` crea `push_subs`. La clave pública `VAPID_PUBLIC` está al final de `chatJET-SUPABASE.html` y debe corresponder al par de claves de tu backend.
3. **Backend/Edge Function emisor.** Un servidor con la **clave privada VAPID** y, si consulta suscripciones desde Supabase, la **service_role key** (nunca pública). Debe leer `push_subs` y llamar al servicio Web Push con el endpoint, `p256dh` y `auth` de cada suscripción. La clave `anon public` del HTML no puede enviar push ni leer todas las suscripciones.

No pegues la service_role key ni la clave privada VAPID en el HTML, en `sw.js` ni en el repositorio.

## Configuración en Supabase

- Ejecuta `CHATJET-FIXES.sql` en SQL Editor.
- Authentication → Providers → Email activado.
- Para el flujo actual de usuario + contraseña interna, «Confirm email» apagado.
- Realtime activado para `public.messages` y `public.chats` (la migración lo comprueba).
- Si usas una Edge Function, guarda `VAPID_PRIVATE_KEY` como secret de la función, no como variable pública.

## Próximos pasos concretos

El backend debe recibir un evento nuevo de mensaje, buscar las suscripciones de los destinatarios y enviar el payload, por ejemplo:

```json
{
  "title": "ChatJET",
  "body": "Nuevo mensaje",
  "tag": "chatjet-message-123",
  "chatId": "chat-id",
  "peerId": "uuid-del-remitente",
  "url": "./"
}
```

Sin ese emisor, la app puede mostrar notificaciones internas, pero no garantiza notificaciones con la app cerrada.

## Móviles

- Android/Chrome y escritorio: requiere HTTPS y permiso del sitio.
- iPhone/Safari: el Web Push suele requerir añadir la web a la pantalla de inicio (iOS 16.4 o posterior) y HTTPS.
- Abrir el HTML como `file://` no es una configuración válida para service workers/Web Push en la mayoría de navegadores.
