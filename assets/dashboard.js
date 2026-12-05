(function () {
  var E = window.EVENTO, P = window.PanelDatos, el = P.el, $ = function (id) { return document.getElementById(id); };
  // Colores validados (CVD y contraste) sobre la superficie crema; "sin ver" es el fondo neutro
  var ESTADOS = [
    { k: "acepto",  nombre: "Aceptaron",                 color: "#73a04f" },
    { k: "vio",     nombre: "Vieron, sin responder",     color: "#5e8fcb" },
    { k: "rechazo", nombre: "Rechazaron",                color: "#d9824f" },
    { k: "sinver",  nombre: "Aún no la ven",             color: "#eadfcf" }
  ];
  var COLOR = {}; ESTADOS.forEach(function (s) { COLOR[s.k] = s; });
  function estado(g) {
    if (g.respuesta === "Sí") return "acepto";
    if (g.respuesta === "No") return "rechazo";
    return g.aperturas > 0 ? "vio" : "sinver";
  }
  function enlace(g) { return location.href.replace(/dashboard\.html.*$/, "") + "primer-anito.html?i=" + encodeURIComponent(g.codigo); }
  function pct(n, t) { return t ? Math.round(n / t * 100) + "%" : "0%"; }

  var filtro = "todos", datos = [];

  function pintar(d) {
    // Personas por invitación: vienen de assets/invitados.js (no se muestran en la invitación)
    var per = {}; (window.INVITADOS || []).forEach(function (g) { per[g.id] = g.personas || 1; });
    datos = d.invitados.map(function (g) { g.estado = estado(g); g.personas = per[g.codigo] || 1; return g; });
    var total = datos.length, c = { acepto: 0, vio: 0, rechazo: 0, sinver: 0 }, aperturas = 0;
    var p = { acepto: 0, vio: 0, rechazo: 0, sinver: 0 }, personas = 0;
    datos.forEach(function (g) { c[g.estado]++; p[g.estado] += g.personas; personas += g.personas; aperturas += g.aperturas; });
    function gente(n) { return n + (n === 1 ? " persona" : " personas"); }
    var vieron = total - c.sinver;
    $("generado").textContent = "Datos de la hoja al " + P.fecha(d.generado, true);

    // KPIs
    var k = $("kpis"); k.innerHTML = "";
    var acentos = ["#b49a74", "#d8c6ad", "#73a04f", "#d9824f", "#eadfcf"], ti = 0;
    [["Invitaciones", total, gente(personas) + " · meta: " + E.capacidad, null],
     ["Vieron su invitación", vieron, pct(vieron, total) + " · " + aperturas + " aperturas en total", null],
     ["Aceptaron", c.acepto, pct(c.acepto, total) + " · vienen " + gente(p.acepto), "acepto"],
     ["Rechazaron", c.rechazo, pct(c.rechazo, total) + " · " + gente(p.rechazo), "rechazo"],
     ["Aún no la ven", c.sinver, pct(c.sinver, total) + " · " + gente(p.sinver), "sinver"]
    ].forEach(function (t) {
      var d = el("div", "tile"), l = el("div", "lbl");
      if (t[3]) { var sw = el("span", "sw"); sw.style.background = COLOR[t[3]].color; if (t[3] === "sinver") sw.style.border = "1px solid #cdbfa9"; l.appendChild(sw); }
      l.appendChild(document.createTextNode(t[0]));
      var v = el("div", "val", "0");
      d.style.setProperty("--acento", acentos[ti++]);
      d.append(l, v, el("div", "sub", t[2]));
      k.appendChild(d); Efectos.contar(v, t[1]);
    });

    // Barra segmentada
    var b = $("barra"), ley = $("leyenda"), tip = $("tip"); b.innerHTML = ""; ley.innerHTML = "";
    b.setAttribute("aria-label", ESTADOS.map(function (s) { return s.nombre + ": " + c[s.k]; }).join(", "));
    ESTADOS.forEach(function (s) {
      var sp = el("span"), i = el("i"); i.style.background = s.color; if (s.k === "sinver") i.style.border = "1px solid #cdbfa9";
      sp.append(i, document.createTextNode(s.nombre + " · " + c[s.k])); ley.appendChild(sp);
      if (!c[s.k]) return;
      var seg = el("div", "seg" + (s.k === "sinver" ? " sinver" : ""));
      seg.style.flex = c[s.k] + " 1 0"; if (s.k !== "sinver") seg.style.background = s.color;
      var lbl = el("span", null, c[s.k]); seg.appendChild(lbl);
      var texto = s.nombre + ": " + c[s.k] + " (" + pct(c[s.k], total) + ")";
      seg.onmousemove = function (ev) { tip.textContent = texto; tip.classList.remove("oculto"); tip.style.left = (ev.clientX + 12) + "px"; tip.style.top = (ev.clientY - 34) + "px"; };
      seg.onmouseleave = function () { tip.classList.add("oculto"); };
      b.appendChild(seg);
      requestAnimationFrame(function () { if (lbl.offsetWidth + 16 > seg.offsetWidth) lbl.remove(); });
    });
    if (!total) b.appendChild(el("div", "seg sinver", "Sin invitados todavía")).style.flex = "1";

    // Aún no la ven
    var sv = datos.filter(function (g) { return g.estado === "sinver"; });
    $("n-sinver").textContent = "(" + sv.length + ")";
    fila($("t-sinver"), sv, function (g, tr) {
      tr.append(el("td", null, g.nombre), el("td", null, g.grupo || "—"), el("td", null, g.enviada ? "Sí" : "No"));
      var td = el("td"), a = el("a", "btn btn-no", g.celular ? "Recordar por WhatsApp" : "Copiar enlace");
      var msg = "¡Hola " + g.nombre + "! Te recordamos tu invitación al " + E.tema + ", el primer cumpleaños de " + E.apodo + ": " + enlace(g);
      if (g.celular) { a.href = "https://wa.me/" + g.celular.replace(/\D/g, "") + "?text=" + encodeURIComponent(msg); a.target = "_blank"; a.rel = "noopener"; }
      else { a.href = "#"; a.onclick = function (ev) { ev.preventDefault(); navigator.clipboard.writeText(msg).then(function () { a.textContent = "¡Copiado!"; }); }; }
      td.appendChild(a); tr.appendChild(td);
    }, "Todos ya vieron su invitación.");

    // Vieron sin responder
    var vs = datos.filter(function (g) { return g.estado === "vio"; })
      .sort(function (a, b) { return a.ultimaApertura < b.ultimaApertura ? 1 : -1; });
    $("n-sinresp").textContent = "(" + vs.length + ")";
    fila($("t-sinresp"), vs, function (g, tr) {
      tr.append(el("td", null, g.nombre), el("td", null, g.grupo || "—"), el("td", null, P.fecha(g.ultimaApertura, true)), el("td", "num", g.aperturas));
    }, "Nadie está pendiente de responder.");

    // Chips de filtro
    var ch = $("chips"); ch.innerHTML = "";
    [["todos", "Todos", total]].concat(ESTADOS.map(function (s) { return [s.k, s.nombre, c[s.k]]; })).forEach(function (f) {
      var bt = el("button", f[0] === filtro ? "activo" : "", f[1] + " (" + f[2] + ")"); bt.type = "button";
      bt.onclick = function () { filtro = f[0]; pintar(d); }; ch.appendChild(bt);
    });
    todos();
    Efectos.revelar();
  }

  function todos() {
    var q = $("buscar").value.toLowerCase();
    var lista = datos.filter(function (g) {
      return (filtro === "todos" || g.estado === filtro) && (g.nombre + " " + g.grupo).toLowerCase().indexOf(q) > -1;
    }).sort(function (a, b) { return a.nombre.localeCompare(b.nombre, "es"); });
    fila($("t-todos"), lista, function (g, tr) {
      var s = COLOR[g.estado], bd = el("span", "badge"), i = el("i"); i.style.background = s.color;
      if (g.estado === "sinver") i.style.border = "1px solid #cdbfa9";
      bd.append(i, document.createTextNode(s.nombre));
      var td = el("td"); td.appendChild(bd);
      tr.append(el("td", null, g.nombre), el("td", null, g.grupo || "—"), td,
        el("td", null, g.ultimaApertura ? P.fecha(g.ultimaApertura, true) : "—"), el("td", "num", g.aperturas));
    }, "No hay invitados con ese filtro.");
  }
  $("buscar").oninput = todos;

  function fila(tb, lista, llenar, vacio) {
    tb.innerHTML = "";
    if (!lista.length) { var tr = el("tr"), td = el("td", "vacio", vacio); td.colSpan = 5; tr.appendChild(td); tb.appendChild(tr); return; }
    lista.forEach(function (g) { var tr = el("tr"); llenar(g, tr); tb.appendChild(tr); });
  }

  P.iniciar(pintar);
})();
