(function () {
  var E = window.EVENTO, P = window.PRESUPUESTO, $ = function (id) { return document.getElementById(id); };
  var CLAVE = "analu-presupuesto-v1", CLAVE_P = "analu-pendientes-v1";
  var ESTADOS = ["por cotizar", "cotizado", "reservado", "pagado"];
  var guardado = JSON.parse(localStorage.getItem(CLAVE) || "null");
  var hechos = JSON.parse(localStorage.getItem(CLAVE_P) || "{}");
  var fmt = function (n) { return P.moneda + " " + Math.round(n).toLocaleString("es-BO"); };

  $("padres").textContent = E.padres.join(" y ");
  $("r-cap").textContent = E.capacidad;
  if (E.hojaOrganizacion) $("hoja").href = E.hojaOrganizacion; else $("hoja").remove();

  // Estado de trabajo: lo guardado en el navegador o el archivo original
  var datos = guardado || P.categorias.map(function (cat) {
    return { nombre: cat.nombre, items: cat.items.map(function (it) {
      return { c: it.c, cant: it.cant || 1, precio: it.precio || 0, estado: it.estado || "por cotizar", pagado: it.pagado || 0 };
    })};
  });
  function guardar() { localStorage.setItem(CLAVE, JSON.stringify(datos)); }

  function campo(tipo, valor, al) {
    var i = document.createElement("input"); i.type = tipo; i.value = valor;
    if (tipo === "number") { i.min = 0; i.step = "any"; i.inputMode = "decimal"; }
    i.oninput = function () { al(tipo === "number" ? (parseFloat(i.value) || 0) : i.value); guardar(); calcular(); };
    return i;
  }

  function dibujar() {
    var cont = $("categorias"); cont.innerHTML = "";
    datos.forEach(function (cat, ci) {
      var div = document.createElement("div"); div.className = "cat";
      div.innerHTML = "<h4><span class='nom'></span><span class='sub' id='sub-" + ci + "'></span></h4>" +
        "<div class='tabla'><table><thead><tr><th>Concepto</th><th class='num'>Cant.</th><th class='num'>Precio unit.</th>" +
        "<th class='num'>Total</th><th>Estado</th><th class='num col-pag'>Pagado</th></tr></thead><tbody></tbody></table></div>";
      div.querySelector(".nom").textContent = cat.nombre;
      var tb = div.querySelector("tbody");
      cat.items.forEach(function (it, ii) {
        var tr = document.createElement("tr"); tr.className = "est-" + it.estado.replace(" ", "-");
        var td = function () { var x = document.createElement("td"); tr.appendChild(x); return x; };
        td().appendChild(campo("text", it.c, function (v) { it.c = v; }));
        var a = td(); a.className = "num"; a.appendChild(campo("number", it.cant, function (v) { it.cant = v; }));
        var b = td(); b.className = "num"; b.appendChild(campo("number", it.precio || "", function (v) { it.precio = v; }));
        var t = td(); t.className = "num"; t.id = "t-" + ci + "-" + ii;
        var s = document.createElement("select");
        ESTADOS.forEach(function (e) { var o = document.createElement("option"); o.value = o.textContent = e; s.appendChild(o); });
        s.value = it.estado;
        s.onchange = function () { it.estado = s.value; tr.className = "est-" + s.value.replace(" ", "-"); guardar(); calcular(); };
        td().appendChild(s);
        var p = td(); p.className = "num col-pag"; p.appendChild(campo("number", it.pagado || "", function (v) { it.pagado = v; }));
        tb.appendChild(tr);
      });
      cont.appendChild(div);
    });
    calcular();
  }

  function calcular() {
    var total = 0, pagado = 0, sinPrecio = 0;
    datos.forEach(function (cat, ci) {
      var sub = 0;
      cat.items.forEach(function (it, ii) {
        var t = it.cant * it.precio; sub += t;
        if (!it.precio) sinPrecio++;
        pagado += it.estado === "pagado" && !it.pagado ? t : (it.pagado || 0);
        $("t-" + ci + "-" + ii).textContent = it.precio ? fmt(t) : "—";
      });
      $("sub-" + ci).textContent = sub ? fmt(sub) : "";
      total += sub;
    });
    var conImp = total * (1 + P.imprevistos / 100);
    $("r-total").textContent = fmt(conImp);
    $("r-imp").textContent = "incluye " + P.imprevistos + "% de imprevistos (" + fmt(conImp - total) + ")";
    $("r-pagado").textContent = fmt(pagado);
    $("r-pend").textContent = fmt(Math.max(0, conImp - pagado));
    $("r-persona").textContent = fmt(conImp / E.capacidad);
    $("r-cotizar").textContent = sinPrecio;
    $("r-barra").style.width = (conImp ? Math.min(100, pagado / conImp * 100) : 0) + "%";
    return { total: total, conImp: conImp, pagado: pagado, sinPrecio: sinPrecio };
  }

  $("copiar").onclick = function () {
    var r = calcular(), l = ["*Presupuesto · " + E.tema + "*", ""];
    datos.forEach(function (cat) {
      var sub = cat.items.reduce(function (s, it) { return s + it.cant * it.precio; }, 0);
      l.push("*" + cat.nombre + "*: " + (sub ? fmt(sub) : "por cotizar"));
    });
    l.push("", "Total con " + P.imprevistos + "% de imprevistos: " + fmt(r.conImp),
      "Pagado: " + fmt(r.pagado), "Por invitado (" + E.capacidad + "): " + fmt(r.conImp / E.capacidad),
      "Conceptos por cotizar: " + r.sinPrecio);
    var btn = this;
    navigator.clipboard.writeText(l.join("\n")).then(function () { btn.textContent = "¡Copiado!"; setTimeout(function () { btn.textContent = "Copiar resumen para WhatsApp"; }, 1600); });
  };
  $("reiniciar").onclick = function () {
    if (!confirm("¿Borrar los cambios hechos en este navegador y volver al presupuesto original?")) return;
    localStorage.removeItem(CLAVE); location.reload();
  };

  // Pendientes
  var hoy = new Date().toISOString().slice(0, 10), ul = $("pendientes");
  (window.PENDIENTES || []).forEach(function (p) {
    var li = document.createElement("li"), cb = document.createElement("input");
    cb.type = "checkbox"; cb.checked = !!hechos[p.t];
    var f = document.createElement("span"); f.className = "f";
    f.textContent = new Date(p.f + "T12:00:00").toLocaleDateString("es-BO", { day: "numeric", month: "short", year: "numeric" });
    var t = document.createElement("span"); t.textContent = p.t;
    function marcar() { li.className = cb.checked ? "hecho" : (p.f < hoy ? "vencido" : ""); }
    cb.onchange = function () { hechos[p.t] = cb.checked; localStorage.setItem(CLAVE_P, JSON.stringify(hechos)); marcar(); };
    marcar(); li.append(cb, f, t); ul.appendChild(li);
  });
  dibujar();
})();
