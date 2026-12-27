# ChatJET — versión corregida

## Archivos

- `chatJET-SUPABASE.html`: versión corregida, autocontenida (incluye los arreglos).
- `CHATJET-FIXES.sql`: migración para una base Supabase ya instalada.
- `sw.js`: service worker para recibir push y gestionar el clic de la notificación.
- `NOTIFICACIONES-FUERA.md`: qué falta configurar para notificaciones con la app cerrada.

## Cambios incluidos

- Desactiva el zoom automático al enfocar campos en móviles (viewport y fuente de 16 px).
- Mantiene el teclado abierto al pulsar Enviar si estabas escribiendo; no se fuerza al abrir el chat en móvil.
- Mantiene visible la cabecera y la flecha Volver con el teclado abierto.
- Alias de persona **sólo para ti y este dispositivo**: pulsa el botón de perfil de la conversación y usa «Nombre para mí».
- Apertura de chat con carga en paralelo, protección contra respuestas viejas y deduplicación de mensajes.
- Merge de actualizaciones de Supabase para que `read_by` no borre fotos o audios.
- Envío optimista, sin esperas redundantes de «escribiendo» ni de la lista de chats.
- No leídos: tus propios mensajes no se contabilizan para ti y al abrir/cerrar se reinicia tu contador.
- Notificaciones internas deduplicadas por ID de mensaje y excluidos tus propios mensajes.
- Selector de cuentas guardadas en este navegador, con opción de añadir otra cuenta. No se guardan contraseñas.

## Base de datos

Si ya tienes ChatJET instalado, ejecuta `CHATJET-FIXES.sql` una vez en:

Supabase → SQL Editor → New query → pegar el archivo → Run.

Si instalas desde cero, puedes ejecutar primero `SUPABASE-INSTALL.sql` y después esta migración.

## Importante sobre la barra gris de la captura

La barra gris con flechas `^`, `v` y una marca `✓` **no existe como elemento en el HTML adjunto**. Si es la barra nativa del teclado del teléfono, una página web no puede quitarla. Si pertenece a otra versión de la app, hace falta su selector/DOM para retirarla sin borrar controles del teclado.

## Push con la app cerrada

Los arreglos de notificaciones deduplicadas funcionan mientras la página está abierta o en segundo plano. Para recibir push con el navegador/app completamente cerrada hace falta un backend que envíe Web Push; un archivo HTML estático no puede hacerlo solo. Consulta `NOTIFICACIONES-FUERA.md`.
