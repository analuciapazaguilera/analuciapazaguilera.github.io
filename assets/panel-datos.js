/* Carga los datos privados (invitados y felicitaciones) desde la hoja, con la clave del panel. */
window.PanelDatos = (function () {
  var E = window.EVENTO, CLAVE = "analu-clave-panel";
  var $ = function (id) { return document.getElementById(id); };

  function pedir(clave) {
    return fetch(E.rsvpUrl, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ tipo: "panel", clave: clave }) }).then(function (r) { return r.json(); });
  }

  // Muestra el acceso con clave y llama a alListo(datos) cuando hay datos
  function iniciar(alListo) {
    var acceso = $("acceso"), contenido = $("contenido"), form = $("form-clave"), err = $("error-clave");
    function entrar(clave) {
      err.classList.add("oculto"); $("btn-clave").disabled = true;
      return pedir(clave).then(function (d) {
        if (!d.ok) throw new Error(d.error || "Error");
        localStorage.setItem(CLAVE, clave);
        acceso.classList.add("oculto"); contenido.classList.remove("oculto");
        alListo(d);
      }).catch(function (e) {
        localStorage.removeItem(CLAVE);
        acceso.classList.remove("oculto"); contenido.classList.add("oculto");
        err.textContent = /Clave/.test(e.message) ? "La clave no es correcta." : "No pudimos conectar con la hoja. Inténtalo otra vez.";
        err.classList.remove("oculto");
      }).then(function () { $("btn-clave").disabled = false; });
    }
    if (!E.rsvpUrl) {
      err.textContent = "Todavía falta conectar la hoja de Google (rsvpUrl en assets/config.js).";
      err.classList.remove("oculto"); form.classList.add("oculto"); return;
    }
    form.onsubmit = function (ev) { ev.preventDefault(); entrar($("clave").value.trim()); };
    var guardada = localStorage.getItem(CLAVE);
    if (guardada) entrar(guardada);
    var act = $("actualizar");
    if (act) act.onclick = function () { entrar(localStorage.getItem(CLAVE) || ""); };
    var salir = $("salir");
    if (salir) salir.onclick = function () { localStorage.removeItem(CLAVE); location.reload(); };
  }

  function fecha(iso, conHora) {
    if (!iso) return "";
    var o = { day: "numeric", month: "short", year: "numeric" };
    if (conHora) { o.hour = "2-digit"; o.minute = "2-digit"; }
    return new Date(iso).toLocaleString("es-BO", o);
  }
  function el(tag, cls, texto) {
    var e = document.createElement(tag); if (cls) e.className = cls; if (texto != null) e.textContent = texto; return e;
  }
  return { iniciar: iniciar, fecha: fecha, el: el };
})();
