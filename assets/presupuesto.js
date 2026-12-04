/* ============================================================
   PRESUPUESTO DEL CUMPLE — Analu Farmers Market (120 invitados)
   - cant:   cantidad
   - precio: precio unitario en Bs (0 = por cotizar)
   - estado: "por cotizar" | "cotizado" | "reservado" | "pagado"
   - pagado: monto ya pagado (anticipos), en Bs
   Lo que se edite en la página se guarda solo en ese navegador;
   para dejarlo fijo para todos, se actualiza este archivo.
   ============================================================ */
window.PRESUPUESTO = {
  moneda: "Bs",
  imprevistos: 10,           // % extra para imprevistos
  categorias: [
    { nombre: "Lugar y mobiliario", items: [
      { c: "Alquiler de salón o jardín",                cant: 1,   precio: 0 },
      { c: "Mesas para 10 personas",                    cant: 12,  precio: 0 },
      { c: "Sillas de madera (tipo cross-back)",        cant: 120, precio: 0 },
      { c: "Manteles blancos",                          cant: 12,  precio: 0 },
      { c: "Caminos de mesa de cuadritos (vichy)",      cant: 12,  precio: 0 },
      { c: "Servilletas de tela color durazno",         cant: 120, precio: 0 },
      { c: "Vajilla, copas y cubiertos",                cant: 120, precio: 0 }
    ]},
    { nombre: "Decoración: el puesto del mercado", items: [
      { c: "Puesto con toldo de rayas y arco",          cant: 1,  precio: 0 },
      { c: "Letrero «Analu's Farmers Market»",          cant: 1,  precio: 0 },
      { c: "Arco de globos pastel (rosa, limón, cielo, menta y lavanda)", cant: 1,  precio: 0 },
      { c: "Canastas de mimbre",                        cant: 20, precio: 0 },
      { c: "Cajones de madera",                         cant: 6,  precio: 0 },
      { c: "Frutas y verduras frescas para exhibir",    cant: 1,  precio: 0 },
      { c: "Alfombras redondas de yute",                cant: 3,  precio: 0 },
      { c: "Centros de mesa con flores silvestres",     cant: 12, precio: 0 },
      { c: "Arreglos florales grandes",                 cant: 2,  precio: 0 },
      { c: "Lámparas de mimbre para las mesas",         cant: 12, precio: 0 },
      { c: "Carrito o camioncito de feria para fotos",  cant: 1,  precio: 0 },
      { c: "Etiquetas de precios tipo pizarrita",       cant: 30, precio: 0 }
    ]},
    { nombre: "Comida y bebida", items: [
      { c: "Menú principal (por persona)",              cant: 120, precio: 0 },
      { c: "Mesa de frutas y quesos",                   cant: 1,   precio: 0 },
      { c: "Limonadas y jugos naturales (por persona)", cant: 120, precio: 0 },
      { c: "Torta del cumple",                          cant: 1,   precio: 0 },
      { c: "Smash cake para Analu",                     cant: 1,   precio: 0 },
      { c: "Mesa dulce: cupcakes y galletas",           cant: 120, precio: 0 }
    ]},
    { nombre: "Fotos y entretenimiento", items: [
      { c: "Fotógrafo",                                 cant: 1, precio: 0 },
      { c: "Actividades para niños",                    cant: 1, precio: 0 },
      { c: "Música / sonido",                           cant: 1, precio: 0 }
    ]},
    { nombre: "Recuerdos y detalles", items: [
      { c: "Bolsitas de malla con frutas o mermeladita (por familia)", cant: 60, precio: 0 },
      { c: "Etiquetas personalizadas para recuerdos",   cant: 60, precio: 0 },
      { c: "Outfit de granja para Analu",               cant: 1,  precio: 0 }
    ]}
  ]
};

/* Pendientes, ordenados por fecha límite */
window.PENDIENTES = [
  { f: "2026-12-20", t: "Definir presupuesto total y estilo final" },
  { f: "2027-01-10", t: "Reservar el lugar" },
  { f: "2027-01-20", t: "Cotizar y reservar decoración del puesto" },
  { f: "2027-01-31", t: "Reservar fotógrafo" },
  { f: "2027-02-10", t: "Cotizar menú, torta y mesa dulce" },
  { f: "2027-02-15", t: "Cerrar la lista de 120 invitados" },
  { f: "2027-02-27", t: "Enviar las invitaciones (4 semanas antes)" },
  { f: "2027-03-05", t: "Comprar el outfit de Analu y los recuerdos" },
  { f: "2027-03-13", t: "Cierre de confirmaciones y número final" },
  { f: "2027-03-20", t: "Confirmar a todos los proveedores" },
  { f: "2027-03-26", t: "Comprar frutas, verduras y flores frescas" }
];
