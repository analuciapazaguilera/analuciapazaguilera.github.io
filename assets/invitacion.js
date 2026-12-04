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

  // Invitado personal: ?i=ID   (?vista=1 = vista previa de los papás: no cuenta como apertura)
  var q = new URLSearchParams(location.search), id = q.get("i");
  var inv = id && L.find(function (g) { return g.id.toLowerCase() === id.toLowerCase(); });
  if (!E.mostrarOrganizacion || inv) $("bloque-org").remove();
  if (inv) {
    $("saludo-nombre").textContent = "¡Hola, " + inv.nombre + "!";
    document.title = inv.nombre + " · " + document.title;
    sobre(inv.nombre);
  }
  // Sobre que se abre en 3D antes de mostrar la invitación
  function sobre(nombre) {
    var capa = document.createElement("div"); capa.className = "sobre-capa"; capa.setAttribute("role", "button");
    capa.setAttribute("tabindex", "0"); capa.setAttribute("aria-label", "Abrir la invitación");
    var s = document.createElement("div"); s.className = "sobre";
    var carta = document.createElement("div"); carta.className = "sobre-carta";
    var para = document.createElement("small"); para.textContent = "Para";
    var b = document.createElement("b"); b.textContent = nombre;
    carta.append(para, b);
    ["sobre-fondo"].forEach(function (c) { var d = document.createElement("div"); d.className = c; s.appendChild(d); });
    s.appendChild(carta);
    ["sobre-frente", "sobre-tapa"].forEach(function (c) { var d = document.createElement("div"); d.className = c; s.appendChild(d); });
    var sello = document.createElement("div"); sello.className = "sello"; sello.textContent = "A"; s.appendChild(sello);
    var txt = document.createElement("p"); txt.textContent = "Toca para abrir tu invitación";
    capa.append(s, txt); document.body.appendChild(capa); document.body.style.overflow = "hidden";
    var abierto = false;
    function abrir() {
      if (abierto) return; abierto = true; s.classList.add("abierto"); txt.textContent = "¡Bienvenido a la feria!";
      if (window.Musica) Musica.alAbrir();
      setTimeout(function () { capa.classList.add("fuera"); document.body.style.overflow = ""; if (window.Efectos) Efectos.confeti(90); }, 2300);
      setTimeout(function () { capa.remove(); }, 3000);
    }
    capa.onclick = abrir; capa.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); abrir(); } };
  }
  function llamar(datos) {
    return fetch(E.rsvpUrl, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(datos), keepalive: true })
      .catch(function () { throw new Error("sin conexión con la aplicación web (revisa que el acceso sea «Cualquier persona»)"); })
      .then(function (r) { return r.text(); })
      .then(function (t) {
        try { return JSON.parse(t); }
        catch (e) { throw new Error("la aplicación web no respondió con datos (¿pide iniciar sesión? el acceso debe ser «Cualquier persona»)"); }
      });
  }
  // Cada vez que el invitado abre su enlace: última apertura y cantidad de aperturas
  if (inv && E.rsvpUrl && !q.get("vista")) llamar({ tipo: "apertura", codigo: inv.id })
    .then(function (r) { if (!r.ok) console.warn("Apertura no registrada:", r.error); })
    .catch(function (e) { console.warn("Apertura no registrada:", e.message); });

  // Cuenta regresiva
  var fiesta = new Date(E.fecha).getTime();
  function poner(id, v) {
    var el = $(id), t = String(v);
    if (el.textContent === t) return;
    el.textContent = t; el.classList.remove("flip"); void el.offsetWidth; el.classList.add("flip");
  }
  function tic() {
    var r = Math.max(0, fiesta - Date.now()) / 1000;
    poner("cd-d", Math.floor(r / 86400)); poner("cd-h", Math.floor(r % 86400 / 3600));
    poner("cd-m", Math.floor(r % 3600 / 60)); poner("cd-s", Math.floor(r % 60));
  }
  tic(); setInterval(tic, 1000);

  // Respuesta del invitado: se guarda en la hoja (Apps Script) o, si no está configurado, va por WhatsApp
  var form = $("form-rsvp");
  if (!inv) { form.remove(); $("sin-codigo").classList.remove("oculto"); return; }
  var CLAVE = "analu-respuesta-" + inv.id;
  function asiste() { return form.querySelector("input[name=asiste]:checked").value === "si"; }
  $("nota").oninput = function () { $("contador").textContent = $("nota").value.length; };

  function mostrarGracias(r) {
    $("gracias-txt").textContent = r.asiste === "si"
      ? "Recibimos tu confirmación. ¡Nos vemos en la feria de " + E.apodo + "!"
      : "Gracias por avisarnos y por tu cariño. ¡Te vamos a extrañar!";
    form.classList.add("oculto"); $("gracias").classList.remove("oculto");
  }
  function error(msg) { $("error").textContent = msg; $("error").classList.remove("oculto"); }
  $("cambiar").onclick = function () { $("gracias").classList.add("oculto"); form.classList.remove("oculto"); };

  var previa = JSON.parse(localStorage.getItem(CLAVE) || "null");
  if (previa) {
    form.querySelector("input[value=" + previa.asiste + "]").checked = true;
    $("nota").value = previa.nota || ""; $("contador").textContent = $("nota").value.length;
    mostrarGracias(previa);
  }

  form.onsubmit = function (ev) {
    ev.preventDefault(); $("error").classList.add("oculto");
    var datos = { tipo: "respuesta", codigo: inv.id, asiste: asiste() ? "si" : "no", nota: $("nota").value.trim() };
    function listo() {
      localStorage.setItem(CLAVE, JSON.stringify(datos)); mostrarGracias(datos);
      if (datos.asiste === "si" && window.Efectos) Efectos.confeti(180);
    }

    if (E.rsvpUrl) {
      $("enviar").disabled = true; $("enviar").textContent = "Enviando…";
      llamar(datos)
        .then(function (r) { if (!r.ok) throw new Error(r.error); listo(); })
        .catch(function (e) { error("No pudimos enviar tu respuesta. Inténtalo otra vez en un momento. (Detalle: " + e.message + ")"); })
        .then(function () { $("enviar").disabled = false; $("enviar").textContent = "Enviar mi respuesta"; });
    } else if (E.whatsapp) {
      var txt = (datos.asiste === "si"
        ? "¡Hola! Soy " + inv.nombre + " y confirmo que voy al " + E.tema + " de " + E.apodo + "."
        : "Hola, soy " + inv.nombre + ". Lamentablemente no podré ir al cumple de " + E.apodo + ".")
        + (datos.nota ? "\n\nNota para Analu: " + datos.nota : "") + " [" + inv.id + "]";
      window.open("https://wa.me/" + E.whatsapp + "?text=" + encodeURIComponent(txt), "_blank");
      listo();
    } else {
      error("Las confirmaciones todavía no están habilitadas. ¡Vuelve a intentarlo pronto!");
    }
  };
})();
