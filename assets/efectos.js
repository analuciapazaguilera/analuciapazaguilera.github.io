/* Efectos: aparición al bajar, inclinación 3D, frutas flotantes, confeti y contadores. */
window.Efectos = (function () {
  var quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var conMouse = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // Aparición al bajar
  var obs = ("IntersectionObserver" in window && !quieto) ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("visible"); obs.unobserve(e.target); } });
  }, { threshold: 0, rootMargin: "0px 0px -40px 0px" }) : null;
  function revelar(raiz) {
    (raiz || document).querySelectorAll(".tarjeta, .tile, .felicitacion, .saludo, .momento").forEach(function (el, i) {
      if (el.classList.contains("revelar") || el.closest(".sobre-capa")) return;
      if (!obs) return;
      el.classList.add("revelar"); el.style.transitionDelay = Math.min(i % 6, 5) * 60 + "ms";
      obs.observe(el);
    });
  }

  // Inclinación 3D siguiendo el mouse
  function inclinar(sel, grados) {
    if (quieto || !conMouse) return;
    document.addEventListener("pointermove", function (ev) {
      var el = ev.target.closest && ev.target.closest(sel);
      document.querySelectorAll(".inclinado").forEach(function (x) { if (x !== el) { x.style.transform = ""; x.classList.remove("inclinado"); } });
      if (!el || el.matches(":focus-within")) return;
      var r = el.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width - 0.5, y = (ev.clientY - r.top) / r.height - 0.5;
      el.classList.add("inclinado");
      el.style.transform = "perspective(900px) rotateY(" + (x * grados) + "deg) rotateX(" + (-y * grados) + "deg) translateZ(0)";
    });
  }

  // Frutas que suben lentamente en el fondo
  function frutas(n) {
    if (quieto) return;
    var colores = [["#ff8a7a", "#e5413a"], ["#ffd08a", "#ff9a2e"], ["#fff3a8", "#ffd43b"], ["#ff9ab8", "#ff4f7b"], ["#c9b3ff", "#8e6cd8"], ["#e6f5a0", "#a8d14a"]];
    var capa = document.createElement("div"); capa.className = "frutas-fondo"; capa.setAttribute("aria-hidden", "true");
    for (var i = 0; i < n; i++) {
      var f = document.createElement("span"), c = colores[i % colores.length], t = 16 + Math.random() * 26;
      f.className = "fruta";
      f.style.cssText = "left:" + (Math.random() * 100) + "%;width:" + t + "px;height:" + t + "px;" +
        "background:radial-gradient(circle at 35% 30%,#fff 0,#fff0 18%," + c[0] + " 22%," + c[1] + " 75%);" +
        "animation-duration:" + (16 + Math.random() * 18) + "s;animation-delay:-" + (Math.random() * 30) + "s";
      capa.appendChild(f);
    }
    document.body.prepend(capa);
  }

  // Confeti de colores
  function confeti(cantidad) {
    if (quieto) return;
    var cv = document.createElement("canvas"); cv.className = "confeti"; document.body.appendChild(cv);
    var ctx = cv.getContext("2d"), dpr = window.devicePixelRatio || 1, W = innerWidth, H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; ctx.scale(dpr, dpr);
    var colores = ["#e8dcc8", "#d8c6ad", "#b49a74", "#ffffff", "#f3ede4", "#c9b28f", "#efe3cf"], ps = [];
    for (var i = 0; i < (cantidad || 160); i++) ps.push({
      x: W / 2 + (Math.random() - 0.5) * 120, y: H * 0.55, vx: (Math.random() - 0.5) * 16, vy: -8 - Math.random() * 14,
      r: 5 + Math.random() * 6, g: Math.random() * Math.PI, vg: (Math.random() - 0.5) * 0.4, c: colores[i % colores.length], redondo: Math.random() < 0.3 });
    var t0 = performance.now();
    (function cuadro(t) {
      ctx.clearRect(0, 0, W, H);
      ps.forEach(function (p) {
        p.vy += 0.35; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.g += p.vg;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.g); ctx.fillStyle = p.c;
        if (p.redondo) { ctx.beginPath(); ctx.arc(0, 0, p.r / 2, 0, 7); ctx.fill(); }
        else ctx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2 * (0.4 + Math.abs(Math.sin(p.g))));
        ctx.restore();
      });
      if (t - t0 < 3200) requestAnimationFrame(cuadro); else cv.remove();
    })(t0);
  }

  // Números que cuentan desde 0
  function contar(el, hasta) {
    if (quieto || !hasta) { el.textContent = hasta.toLocaleString("es-BO"); return; }
    var t0 = performance.now(), dur = 900;
    (function paso(t) {
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = Math.round(hasta * e).toLocaleString("es-BO");
      if (k < 1) requestAnimationFrame(paso);
    })(t0);
  }

  // Inclinación del puesto de la portada
  function puesto() {
    var p = document.querySelector(".puesto");
    if (!p || quieto || !conMouse) return;
    document.addEventListener("pointermove", function (ev) {
      var x = ev.clientX / innerWidth - 0.5, y = ev.clientY / innerHeight - 0.5;
      p.style.transform = "rotateY(" + (x * 10) + "deg) rotateX(" + (-y * 6) + "deg)";
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    revelar();
    inclinar(".tile, .caja, .felicitacion, .cuenta, .tarjeta.organizacion", 8);
    puesto();
    if (document.body.dataset.frutas) frutas(parseInt(document.body.dataset.frutas, 10) || 12);
  });
  return { revelar: revelar, confeti: confeti, contar: contar };
})();
