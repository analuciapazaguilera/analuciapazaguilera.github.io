(function () {
  var E = window.EVENTO, L = window.INVITADOS || [];
  var $ = function (id) { return document.getElementById(id); };

  document.querySelectorAll("[data-t]").forEach(function (el) {
    var v = E[el.dataset.t];
    if (v) el.textContent = v; else if (el.dataset.t === "direccion") el.remove();
  });
  $("padres").textContent = E.padres.join(" y ");
  // (el bloque de organización se quita más abajo si no corresponde)
  if (E.mapa) { $("mapa").href = E.mapa; $("mapa").classList.remove("oculto"); }

  // Invitado personal: ?i=ID
  var id = new URLSearchParams(location.search).get("i");
  var inv = id && L.find(function (g) { return g.id.toLowerCase() === id.toLowerCase(); });
  var max = 10;
  if (!E.mostrarOrganizacion || inv) $("bloque-org").remove();
  else if (E.hojaOrganizacion) $("hoja").href = E.hojaOrganizacion; else $("hoja").remove();
  if (inv) {
    max = inv.pases || 1;
    $("saludo-nombre").textContent = "¡Hola, " + inv.nombre + "!";
    $("pases").textContent = max === 1 ? "Reservamos 1 lugar para ti" : "Reservamos " + max + " lugares para ustedes";
    $("pases").classList.remove("oculto");
    $("campo-nombre").classList.add("oculto");
    document.title = inv.nombre + " · " + document.title;
  }
  for (var n = 1; n <= max; n++) {
    var o = document.createElement("option"); o.value = n; o.textContent = n; $("cuantos").appendChild(o);
  }
  $("cuantos").value = max;

  // Cuenta regresiva
  var fiesta = new Date(E.fecha).getTime();
  function tic() {
    var r = Math.max(0, fiesta - Date.now()) / 1000;
    $("cd-d").textContent = Math.floor(r / 86400);
    $("cd-h").textContent = Math.floor(r % 86400 / 3600);
    $("cd-m").textContent = Math.floor(r % 3600 / 60);
    $("cd-s").textContent = Math.floor(r % 60);
  }
  tic(); setInterval(tic, 1000);

  // Confirmación por WhatsApp
  function quien() { return inv ? inv.nombre : ($("nombre").value.trim() || "(sin nombre)"); }
  function enviar(si) {
    if (!E.whatsapp) { $("aviso-wa").classList.remove("oculto"); return; }
    var c = $("cuantos").value;
    var txt = si
      ? "¡Hola! Soy " + quien() + " y confirmo asistencia de " + c + (c == 1 ? " persona" : " personas") + " al " + E.tema + " de " + E.apodo + ""
      : "Hola, soy " + quien() + ". Lamentablemente no podremos ir al cumple de " + E.apodo + ". ¡Un abrazo grande!";
    if (inv) txt += " [" + inv.id + "]";
    window.open("https://wa.me/" + E.whatsapp + "?text=" + encodeURIComponent(txt), "_blank");
  }
  $("btn-si").onclick = function () { if (!inv && !$("nombre").value.trim()) { $("nombre").focus(); return; } enviar(true); };
  $("btn-no").onclick = function () { enviar(false); };
})();
