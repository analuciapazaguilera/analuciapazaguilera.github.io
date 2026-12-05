/* Menú de navegación para los papás. No aparece en la invitación personal (?i=...). */
(function () {
  var E = window.EVENTO, actual = document.body.dataset.menu;
  if (!actual) return;
  var q = new URLSearchParams(location.search);
  if ((actual === "portada" || actual === "primer-anito") && (q.get("i") || !E.mostrarOrganizacion)) return;

  var items = [
    ["portada", "Portada", "./"],
    ["primer-anito", "Mi primer añito", "primer-anito.html"],
    ["organizacion", "Organización", "organizacion.html"],
    ["invitados", "Invitaciones", "invitados.html"],
    ["dashboard", "Dashboard", "dashboard.html"],
    ["felicitaciones", "Felicitaciones", "felicitaciones.html"]
  ];
  var nav = document.createElement("nav"); nav.className = "menu"; nav.setAttribute("aria-label", "Menú principal");
  var marca = document.createElement("a"); marca.className = "marca"; marca.href = "./"; marca.textContent = "Analu's";
  var btn = document.createElement("button"); btn.className = "menu-btn"; btn.type = "button";
  btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", "menu-lista"); btn.textContent = "Menú";
  var ul = document.createElement("ul"); ul.id = "menu-lista";
  items.forEach(function (it) {
    var li = document.createElement("li"), a = document.createElement("a");
    a.href = it[2]; a.textContent = it[1];
    if (it[0] === actual) { a.className = "activo"; a.setAttribute("aria-current", "page"); }
    li.appendChild(a); ul.appendChild(li);
  });
  if (E.hojaOrganizacion) {
    var li = document.createElement("li"), a = document.createElement("a");
    a.href = E.hojaOrganizacion; a.target = "_blank"; a.rel = "noopener"; a.className = "externo"; a.textContent = "Hoja ↗"; a.title = "Hoja de Google";
    li.appendChild(a); ul.appendChild(li);
  }
  btn.onclick = function () {
    var abierto = nav.classList.toggle("abierto");
    btn.setAttribute("aria-expanded", abierto ? "true" : "false");
    btn.textContent = abierto ? "Cerrar" : "Menú";
  };
  nav.append(marca, btn, ul);
  document.body.prepend(nav);
})();
