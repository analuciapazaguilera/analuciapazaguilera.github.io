# Analu Farmers Market 🍓

Invitación web del primer cumpleaños de **Ana Lucía Paz Aguilera** (nació el 27-03-2026).
Papás: Roy Ruddy Paz Demiquel y María José Aguilera Cespedes.

- `index.html`: la invitación. Cada invitado recibe su propio enlace `?i=ID`, que lo saluda por su nombre y muestra sus pases.
- `invitados.html`: panel para enviar las invitaciones por WhatsApp (meta: 120 personas).
- `assets/config.js`: fecha, hora, lugar y WhatsApp para confirmaciones.
- `assets/invitados.js`: lista de invitados.

Las confirmaciones llegan como mensaje de WhatsApp al número configurado.

## Organización y presupuesto
- `organizacion.html`: concepto, paleta de colores, presupuesto editable (en Bs) y lista de pendientes.
- `assets/presupuesto.js`: conceptos, cantidades y precios del presupuesto, y fechas de los pendientes.
- En `assets/config.js`, `mostrarOrganizacion: false` quita el botón de la portada cuando se envíen las invitaciones.
