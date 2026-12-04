/* Recetas guardadas en este navegador (localStorage). Sin cuenta: no sale de tu equipo. */
(function () {
  var K = 'cnGuardadas', s = document.currentScript, raiz = (s && s.dataset.raiz) || '';
  function leer() { try { return JSON.parse(localStorage.getItem(K)) || []; } catch (e) { return []; } }
  function escribir(l) { try { localStorage.setItem(K, JSON.stringify(l)); } catch (e) {} }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function conteo() {
    var n = leer().length;
    document.querySelectorAll('.guardadas-link .n').forEach(function (b) { b.textContent = n || ''; b.hidden = !n; });
  }
  function pintarBoton(b) {
    var si = leer().some(function (x) { return x.id === b.dataset.id; });
    b.setAttribute('aria-pressed', si ? 'true' : 'false');
    b.querySelector('span').textContent = si ? 'Guardada' : 'Guardar receta';
  }
  document.querySelectorAll('button.guardar').forEach(function (b) {
    pintarBoton(b);
    b.addEventListener('click', function () {
      var l = leer(), i = l.findIndex(function (x) { return x.id === b.dataset.id; });
      if (i >= 0) l.splice(i, 1); else l.unshift({ id: b.dataset.id, t: b.dataset.t, l: b.dataset.l });
      escribir(l); pintarBoton(b); conteo();
    });
  });
  var lista = document.getElementById('lista-guardadas');
  if (lista) {
    var pintar = function () {
      var l = leer();
      document.getElementById('sin-guardadas').hidden = l.length > 0;
      lista.innerHTML = l.map(function (x) {
        return '<li class="tarjeta"><a href="' + raiz + 'recetas/' + encodeURIComponent(x.id) + '.html"><img src="' + raiz + 'img/' + encodeURIComponent(x.id) + '-320.webp" alt="" loading="lazy" width="320" height="320"><span class="t">' + esc(x.t) + '</span><span class="l">' + esc(x.l || '') + '</span></a><button type="button" class="quitar" data-id="' + esc(x.id) + '" aria-label="Quitar ' + esc(x.t) + ' de guardadas">Quitar</button></li>';
      }).join('');
      lista.querySelectorAll('.quitar').forEach(function (q) {
        q.addEventListener('click', function () { escribir(leer().filter(function (x) { return x.id !== q.dataset.id; })); pintar(); conteo(); });
      });
    };
    pintar();
  }
  conteo();
})();
