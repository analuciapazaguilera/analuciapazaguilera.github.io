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

  // Respuesta del invitado: se guarda en la hoja (Apps Script) o, si no está configurado, va por WhatsApp
  var CLAVE = "analu-respuesta-" + (inv ? inv.id : "general");
  var form = $("form-rsvp");
  function asiste() { return form.querySelector("input[name=asiste]:checked").value === "si"; }
  function actualizar() { $("campo-cuantos").classList.toggle("oculto", !asiste()); }
  form.querySelectorAll("input[name=asiste]").forEach(function (r) { r.onchange = actualizar; });
  $("nota").oninput = function () { $("contador").textContent = $("nota").value.length; };

  function mostrarGracias(r) {
    $("gracias-txt").textContent = r.asiste === "si"
      ? "Recibimos tu confirmación para " + r.personas + (r.personas == 1 ? " persona" : " personas") + ". ¡Nos vemos en la feria de " + E.apodo + "!"
      : "Gracias por avisarnos y por tu cariño. ¡Te vamos a extrañar!";
    form.classList.add("oculto"); $("gracias").classList.remove("oculto");
  }
  function error(msg) { $("error").textContent = msg; $("error").classList.remove("oculto"); }
  $("cambiar").onclick = function () { $("gracias").classList.add("oculto"); form.classList.remove("oculto"); };

  var previa = JSON.parse(localStorage.getItem(CLAVE) || "null");
  if (previa) {
    form.querySelector("input[value=" + previa.asiste + "]").checked = true;
    $("cuantos").value = previa.personas || max; $("nota").value = previa.nota || "";
    if (!inv) $("nombre").value = previa.nombre || "";
    $("contador").textContent = $("nota").value.length;
    mostrarGracias(previa);
  }
  actualizar();

  form.onsubmit = function (ev) {
    ev.preventDefault(); $("error").classList.add("oculto");
    var datos = {
      codigo: inv ? inv.id : "",
      nombre: inv ? inv.nombre : $("nombre").value.trim(),
      asiste: asiste() ? "si" : "no",
      personas: asiste() ? parseInt($("cuantos").value, 10) : 0,
      nota: $("nota").value.trim()
    };
    if (!datos.nombre) { $("nombre").focus(); return error("Escribe tu nombre, por favor."); }
    function listo() { localStorage.setItem(CLAVE, JSON.stringify(datos)); mostrarGracias(datos); }

    if (E.rsvpUrl) {
      $("enviar").disabled = true; $("enviar").textContent = "Enviando…";
      fetch(E.rsvpUrl, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(datos) })
        .then(function (r) { return r.json(); })
        .then(function (r) { if (!r.ok) throw new Error(r.error); listo(); })
        .catch(function () { error("No pudimos enviar tu respuesta. Revisa tu conexión e inténtalo otra vez."); })
        .then(function () { $("enviar").disabled = false; $("enviar").textContent = "Enviar mi respuesta"; });
    } else if (E.whatsapp) {
      var txt = (datos.asiste === "si"
        ? "¡Hola! Soy " + datos.nombre + " y confirmo asistencia de " + datos.personas + (datos.personas == 1 ? " persona" : " personas") + " al " + E.tema + " de " + E.apodo + "."
        : "Hola, soy " + datos.nombre + ". Lamentablemente no podremos ir al cumple de " + E.apodo + ".")
        + (datos.nota ? "\n\nNota para Analu: " + datos.nota : "") + (inv ? " [" + inv.id + "]" : "");
      window.open("https://wa.me/" + E.whatsapp + "?text=" + encodeURIComponent(txt), "_blank");
      listo();
    } else {
      error("Las confirmaciones todavía no están habilitadas. ¡Vuelve a intentarlo pronto!");
    }
  };
})();
