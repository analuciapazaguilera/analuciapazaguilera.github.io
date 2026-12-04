/* Música de fondo: balada de saxofón original ("Analu en la feria").
   Los navegadores no dejan sonar audio sin un toque del invitado, así que
   empieza al abrir el sobre (o con el botón «Música»). Si alguien la pausa,
   se recuerda y no vuelve a sonar sola. */
(function () {
  var E = window.EVENTO || {};
  var src = E.musica === undefined ? "assets/musica-analu.mp3" : E.musica;
  if (!src) return;
  var CLAVE = "analu-musica", VOL = 0.35;
  var audio = new Audio(src); audio.loop = true; audio.preload = "none"; audio.volume = 0;
  var btn = document.createElement("button");
  btn.type = "button"; btn.className = "musica";
  btn.innerHTML = '<span class="ondas" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="txt">Música</span>';
  var txt = btn.querySelector(".txt"), fade = null;
  function rampa(hasta, ms, fin) {
    clearInterval(fade); var desde = audio.volume, t0 = Date.now();
    fade = setInterval(function () {
      var k = Math.min(1, (Date.now() - t0) / ms); audio.volume = desde + (hasta - desde) * k;
      if (k === 1) { clearInterval(fade); if (fin) fin(); }
    }, 40);
  }
  function pintar(on) { btn.classList.toggle("sonando", on); btn.setAttribute("aria-pressed", on); txt.textContent = on ? "Pausar música" : "Música"; }
  function tocar() {
    var p = audio.play(); pintar(true);
    if (p && p.catch) p.catch(function () { pintar(false); });
    rampa(VOL, 2500);
  }
  function pausar() { pintar(false); rampa(0, 700, function () { audio.pause(); }); }
  btn.onclick = function () {
    if (audio.paused || !btn.classList.contains("sonando")) { localStorage.removeItem(CLAVE); tocar(); }
    else { localStorage.setItem(CLAVE, "no"); pausar(); }
  };
  pintar(false);
  if (document.body) document.body.appendChild(btn);
  window.Musica = {
    // Lo llama el sobre al abrirse (es un toque del invitado, así que el navegador lo permite)
    alAbrir: function () { if (localStorage.getItem(CLAVE) !== "no" && audio.paused) tocar(); }
  };
})();
