/* ============================================================
   DATOS DEL CUMPLE — edita aquí y se actualiza toda la página
   ============================================================ */
window.EVENTO = {
  bebe: "Ana Lucía Paz Aguilera",
  apodo: "Analu",
  nacimiento: "2026-03-27",
  padres: ["Roy Ruddy Paz Demiquel", "María José Aguilera Cespedes"],
  tema: "Analu Farmers Market",

  // Fecha y hora de la fiesta (hora de Bolivia, -04:00). POR CONFIRMAR.
  fecha: "2027-03-27T16:00:00-04:00",
  fechaTexto: "Sábado 27 de marzo de 2027",
  horaTexto: "16:00",

  // Lugar. POR CONFIRMAR.
  lugar: "Lugar por confirmar",
  direccion: "",
  mapa: "",                 // enlace de Google Maps, ej. "https://maps.app.goo.gl/..."

  // WhatsApp donde llegan las confirmaciones: código de país + número, sin + ni espacios.
  // Ej. Bolivia: "59170000000"
  whatsapp: "",

  // Dirección de la aplicación web de Apps Script que guarda las respuestas en la hoja.
  // Si está vacía, las respuestas se mandan por WhatsApp.
  rsvpUrl: "https://script.google.com/macros/s/AKfycbxYdND17m1hcDENSQyUv6-O2dCCktd7tdPyQZUB7Vx6hZqFujZsRi3pDgQfSYryWfTK/exec",
  confirmarAntesDe: "13 de marzo de 2027",

  capacidad: 120,
  // Música de fondo de la invitación (pon "" para quitarla, o la ruta a otro mp3 tuyo)
  musica: "assets/musica-analu.mp3",

  // Mientras sea proyecto: muestra el botón de "Organización y presupuesto" en la portada.
  // Cuando se envíen las invitaciones, cámbialo a false.
  mostrarOrganizacion: true,

  // Hoja de Google con el presupuesto, invitados y pendientes (solo la abren quienes tienen acceso).
  hojaOrganizacion: "https://docs.google.com/spreadsheets/d/1XnpM4bmXfL4gORkToKs4uamy5suUpo9_7rQQlmUMfWE/edit",
  dressCode: "Look de granja: cuadritos, overoles, sombreros de paja y colores de campo.",
  regalo: "Tu presencia es nuestro mejor regalo."
};
