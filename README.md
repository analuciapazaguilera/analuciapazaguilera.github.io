# Analu Farmers Market 🍓

Invitación web del primer cumpleaños de **Ana Lucía Paz Aguilera** (nació el 27-03-2026).
Papás: Roy Ruddy Paz Demiquel y María José Aguilera Cespedes.

- `index.html`: la portada con la historia de Analu (sus historias y su línea de tiempo). Se edita en `assets/historia.js`; las fotos van en `assets/historias/`. Un enlace viejo `/?i=ID` se redirige solo a la invitación.
- `primer-anito.html`: la invitación del primer añito. Cada invitación es personal: el enlace `?i=ID` saluda al invitado por su nombre. Cada apertura anota en la hoja la fecha de la última apertura y suma una a la cantidad de aperturas (`&vista=1` no cuenta).
- `invitados.html`: panel para enviar las invitaciones por WhatsApp (meta: 120 personas).
- `assets/config.js`: fecha, hora, lugar y WhatsApp para confirmaciones.
- `assets/invitados.js`: lista de invitados.

Las confirmaciones llegan como mensaje de WhatsApp al número configurado.

## Organización y presupuesto
- `organizacion.html`: concepto, paleta de colores, presupuesto editable (en Bs) y lista de pendientes.
- `assets/presupuesto.js`: conceptos, cantidades y precios del presupuesto, y fechas de los pendientes.
- En `assets/config.js`, `mostrarOrganizacion: false` quita el botón de la página de la invitación cuando se envíen las invitaciones.

## Confirmaciones con nota de felicitación
- La invitación tiene un formulario: asistencia y una nota de felicitación para Analu.
- `apps-script/Codigo.gs` se pega en la hoja de Google (Extensiones > Apps Script) y se publica como aplicación web.
  Guarda cada respuesta en la pestaña **Confirmaciones** y actualiza la pestaña **Invitados** (respuesta, última apertura y aperturas).
- La dirección de la aplicación web va en `rsvpUrl` de `assets/config.js`.

## Dashboard y felicitaciones (privados)
- `dashboard.html`: cuántos vieron su invitación, aceptaron, rechazaron y quiénes aún no la ven.
- `felicitaciones.html`: las notas de felicitación ordenadas por fecha, con búsqueda e impresión.
- Las dos piden la **clave del panel**, que se pone en la hoja con el menú *Cumple Analu → Cambiar la clave del panel*.

## Al publicar cambios
Los archivos de `assets/` llevan `?v=AAAAMMDDhhmm` en cada página para que el navegador no use una copia vieja.
Después de cambiar algo en `assets/`, actualiza ese número en todos los `.html`.

## Vista previa al compartir (Open Graph)

Cada página tiene etiquetas `og:` y `twitter:` en su `<head>`. La imagen es `assets/og.jpg` (1200×630).
Si cambias la imagen, súbele el número en `og.jpg?v=2` (a `?v=3`, etc.) en las cinco páginas para que
WhatsApp y Facebook dejen de mostrar la vieja.

## Música de fondo

`assets/musica-analu.mp3` es una balada de saxofón original compuesta para el cumple (sin derechos de terceros).
Suena al abrir el sobre de la invitación (los navegadores no dejan reproducir audio sin un toque) y el botón
«Música» abajo a la derecha la pausa o la vuelve a encender. Para cambiarla, pon otro mp3 en `assets/` y su ruta en
`musica:` de `assets/config.js`; para quitarla, deja `musica: ""`.
