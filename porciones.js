// Selector de porciones de la ficha: 1, 2, 4 personas o el número que escribas; recalcula las cantidades.
// Misma lógica que PortionScale.swift de la app (versión compacta).
(function () {
  var caja = document.querySelector('.porciones');
  if (!caja) return;
  var base = parseFloat(caja.dataset.base) || 1;
  var personas = caja.dataset.modo === 'personas';
  var items = Array.prototype.slice.call(document.querySelectorAll('#receta li[data-o]'));
  var botones = Array.prototype.slice.call(caja.querySelectorAll('button[data-v]'));
  var campo = caja.querySelector('input');
  var nota = caja.querySelector('.porciones-nota');

  var GLIFOS = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3, '⅛': 0.125 };
  var TIEMPOS = /^(d[ií]as?|horas?|minutos?|min|semanas?|mes(es)?|años?|noches?|segundos?|grados?)\b/i;
  var MEDIDAS = /^(g|gr|grs|gramos?|kg|kilos?|kilogramos?|ml|l|lt|lts|litros?|oz|onzas?|lb|lbs|libras?|tazas?|tz|cucharadas?|cucharaditas?|cdas?|cdtas?|cditas?)\b/i;
  var UNIDADES = ['pieza', 'diente', 'pizca', 'taza', 'cucharada', 'cucharadita', 'gramo', 'kilo', 'kilogramo', 'litro', 'hoja', 'rama', 'ramita', 'lata',
    'onza', 'libra', 'rebanada', 'manojo', 'cabeza', 'raja', 'trozo', 'gota', 'paquete', 'barra', 'botella', 'vaso', 'puño', 'cubo', 'tira', 'sobre',
    'bolsa', 'frasco', 'copa', 'cono', 'rodaja', 'pedazo', 'chorrito', 'bola', 'tortilla', 'huevo', 'chile', 'pinta', 'cuarto'];
  var NUM = /(\d+\s+y\s+(?:\d+\/\d+|[½¼¾⅓⅔⅛])|\d+\s+\d+\/\d+|\d+\s*[½¼¾⅓⅔⅛]|\d+\/\d+|\d+[.,]\d+|\d+|[½¼¾⅓⅔⅛])/g;

  function valor(t) {
    t = t.replace(',', '.');
    var m;
    if ((m = t.match(/^(\d+)\s+y\s+(.+)$/))) return +m[1] + valor(m[2]);
    if ((m = t.match(/^(\d+)\s+(\d+)\/(\d+)$/))) return +m[1] + m[2] / m[3];
    if ((m = t.match(/^(\d+)\s*([½¼¾⅓⅔⅛])$/))) return +m[1] + GLIFOS[m[2]];
    if ((m = t.match(/^(\d+)\/(\d+)$/))) return m[2] == 0 ? NaN : m[1] / m[2];
    if (GLIFOS[t] !== undefined) return GLIFOS[t];
    return parseFloat(t);
  }
  function formato(v) {
    if (v >= 10) return String(Math.round(v));
    var ent = Math.floor(v), fr = v - ent;
    var tabla = [[0, ''], [0.125, '⅛'], [0.25, '¼'], [1 / 3, '⅓'], [0.5, '½'], [2 / 3, '⅔'], [0.75, '¾'], [1, '']];
    var mejor = tabla.reduce(function (a, b) { return Math.abs(b[0] - fr) < Math.abs(a[0] - fr) ? b : a; });
    if (Math.abs(mejor[0] - fr) > 0.04) { var r = Math.round(v * 10) / 10; return String(r).replace('.', '.'); }
    if (mejor[0] === 1) return String(ent + 1);
    if (!mejor[1]) return String(ent);
    return ent === 0 ? mejor[1] : ent + ' ' + mejor[1];
  }
  // Devuelve [palabra concordada, largo consumido] si tras el número viene una unidad conocida.
  function concuerda(resto, n) {
    var m = resto.match(/^ ([A-Za-záéíóúñÁÉÍÓÚÑ]+)/);
    if (!m) return null;
    var w = m[1], low = w.toLowerCase();
    var sing = UNIDADES.indexOf(low) >= 0 ? low : (/s$/.test(low) && UNIDADES.indexOf(low.slice(0, -1)) >= 0 ? low.slice(0, -1) : null);
    if (!sing) return null;
    var nuevo = n > 1.0001 ? sing + 's' : sing;
    if (w[0] !== w[0].toLowerCase()) nuevo = nuevo[0].toUpperCase() + nuevo.slice(1);
    return [' ' + nuevo, 1 + w.length];
  }
  function escalar(t, f) {
    if (Math.abs(f - 1) < 1e-6) return t;
    var out = '', p = 0, prof = 0, ult = -1, ultDecide = null, m;
    var re = new RegExp(NUM.source, 'g');
    while ((re.lastIndex = p, m = re.exec(t))) {
      var ini = m.index, fin = ini + m[0].length, antes = t.slice(p, ini);
      for (var k = 0; k < antes.length; k++) { if (antes[k] === '(') prof++; else if (antes[k] === ')') prof = Math.max(0, prof - 1); }
      out += antes; p = fin;
      if (ini > 0 && /[A-Za-z0-9\/]/.test(t[ini - 1])) { out += m[0]; continue; }
      var sig = t.slice(fin).replace(/^\s+/, ''), previo = t.slice(0, ini).replace(/\s+$/, '');
      var enlace = ult >= 0 ? t.slice(ult, ini).trim().toLowerCase() : null, decide;
      if (enlace !== null && ['a', 'o', 'ó', 'y', 'al', '–', '-'].indexOf(enlace) >= 0) decide = ultDecide;
      else if (/(^|[^a-záéíóúñ])de$/i.test(previo) || /(\d\s*:|[#×]|\dx)$/.test(previo) || /^[:%°º]/.test(sig) || TIEMPOS.test(sig)) decide = false;
      else if (prof > 0) decide = MEDIDAS.test(sig);
      else decide = true;
      ult = fin; ultDecide = decide;
      var n = valor(m[0]) * f;
      if (!decide || isNaN(n)) { out += m[0]; continue; }
      // Piezas (huevos, chiles, tomates) no se parten en tercios: a medias abajo de 3, enteras de ahí para arriba.
      if (!MEDIDAS.test(sig) && prof === 0) n = n < 3 ? Math.max(0.5, Math.round(n * 2) / 2) : Math.round(n);
      // Menos de un kilo se lee mejor en gramos.
      var kilo = sig.match(/^(kg|kilos?|kilogramos?)\b/i);
      if (kilo && n < 1) { out += Math.round(n * 1000 / 10) * 10 + ' g'; p = fin + t.slice(fin).indexOf(kilo[0]) + kilo[0].length; ult = p; continue; }
      out += formato(n);
      var c = concuerda(t.slice(fin), n);
      if (c) { out += c[0]; p = fin + c[1]; ult = p; }
    }
    return out + t.slice(p);
  }
  function aplicar(f, desde) {
    items.forEach(function (li) { li.textContent = escalar(li.dataset.o, f); });
    botones.forEach(function (b) {
      var on = desde !== 'campo' && Math.abs(+b.dataset.v - (personas ? f * base : f)) < 1e-6;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var alguno = botones.some(function (b) { return b.getAttribute('aria-pressed') === 'true'; });
    // Si la receta es para otro número (6, 8…), el campo lo muestra marcado.
    campo.classList.toggle('activo', desde === 'campo' || !alguno);
    campo.placeholder = !alguno && desde !== 'campo' ? (personas ? String(Math.max(1, Math.round(f * base))) : formato(f) + '×') : (personas ? 'Otro' : '×');
    if (nota) {
      var cuantos = Math.max(1, Math.round(f * base));
      nota.textContent = Math.abs(f - 1) < 1e-6 ? nota.dataset.original
        : (personas ? 'Cantidades para ' + cuantos + (cuantos === 1 ? ' persona' : ' personas') : 'Cantidades ×' + formato(f)) + ' · la receta original es para ' + nota.dataset.base;
    }
  }
  botones.forEach(function (b) {
    b.addEventListener('click', function () {
      campo.value = '';
      aplicar(personas ? +b.dataset.v / base : +b.dataset.v, 'boton');
    });
  });
  campo.addEventListener('input', function () {
    var v = parseFloat(String(campo.value).replace(',', '.'));
    if (!(v > 0)) { aplicar(1, 'boton'); return; }
    v = Math.min(v, personas ? 200 : 20);
    aplicar(personas ? v / base : v, 'campo');
  });
  aplicar(1, 'inicio');
})();
