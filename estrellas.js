// Calificar una receta con 1 a 5 estrellas (Worker de Cloudflare cn-calificaciones). 18-dic-2026
(function () {
  var API = "/api/r/";
  var caja = document.querySelector(".estrellas");
  if (!caja) return;
  var id = caja.getAttribute("data-id");
  var bs = caja.querySelectorAll("button");
  var msg = caja.querySelector(".msg");
  var resumen = document.querySelector(".calif-resumen");
  var clave = "cn-cal-" + id, mio = 0;
  try { mio = +localStorage.getItem(clave) || 0; } catch (e) {}
  function pintar(n) {
    for (var i = 0; i < bs.length; i++) {
      var on = i < n;
      bs[i].classList.toggle("on", on);
      bs[i].setAttribute("aria-pressed", i + 1 === mio ? "true" : "false");
    }
  }
  function mostrar(d) {
    if (!d || !d.n) return;
    var t = "★ " + String(d.prom).replace(".", ",") + " · " + d.n + (d.n === 1 ? " calificación" : " calificaciones");
    if (resumen) { resumen.textContent = t; resumen.hidden = false; }
    msg.textContent = mio ? "Tu calificación: " + mio + " de 5. " + t : t;
  }
  pintar(mio);
  if (mio) msg.textContent = "Tu calificación: " + mio + " de 5.";
  fetch(API + id).then(function (r) { return r.json(); }).then(mostrar).catch(function () {});
  for (var i = 0; i < bs.length; i++) (function (v) {
    bs[v - 1].addEventListener("mouseenter", function () { pintar(v); });
    bs[v - 1].addEventListener("mouseleave", function () { pintar(mio); });
    bs[v - 1].addEventListener("click", function () {
      mio = v; pintar(v);
      try { localStorage.setItem(clave, v); } catch (e) {}
      msg.textContent = "Gracias. Tu calificación: " + v + " de 5.";
      fetch(API + id, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ v: v }) })
        .then(function (r) { return r.json(); }).then(mostrar).catch(function () {});
    });
  })(i + 1);
})();
