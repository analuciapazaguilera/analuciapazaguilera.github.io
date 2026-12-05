/* ============================================================
   LA HISTORIA DE ANALU · lo que se muestra en la portada
   - HISTORIAS: tarjetas con enlace a una página propia
       titulo, fecha (texto), resumen, enlace, imagen (opcional)
   - LINEA: la línea de tiempo de su historia, de la más antigua
       a la más nueva. fecha, titulo, texto, foto (opcional),
       enlace (opcional)
   Para agregar un momento, copia un bloque { ... }, cámbialo y
   guarda. Las fotos van en assets/historias/.
   ============================================================ */
// Foto de Analu para el arco de la portada (por ejemplo "assets/historias/analu.jpg"); vacío = monograma
window.FOTO_PORTADA = "";

window.HISTORIAS = [
  {
    titulo: "Mi primer añito",
    fecha: "27 de marzo de 2027",
    resumen: "Una feria de frutas y verduras para celebrar su primer año: Analu's Farmers Market.",
    enlace: "primer-anito.html",
    imagen: "assets/historias/primer-anito.jpg"
  }
];

window.LINEA = [
  {
    fecha: "27 de marzo de 2026",
    titulo: "Bienvenida, Ana Lucía",
    texto: "Llegó Ana Lucía Paz Aguilera, la alegría de mamá María José y papá Roy Ruddy."
  },
  {
    fecha: "27 de marzo de 2027",
    titulo: "Mi primer añito",
    texto: "Celebramos su primer año con una feria de frutas y verduras rodeada de la gente que más la quiere.",
    enlace: "primer-anito.html"
  }
];
