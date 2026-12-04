(function(){
var raiz=(document.currentScript&&document.currentScript.dataset.raiz)||'';
var btn=document.querySelector('.lupa'),cap=document.querySelector('.buscador');
if(!btn||!cap)return;
var inp=cap.querySelector('input'),ul=cap.querySelector('ul'),datos=null,cargando=null,sel=-1;
function nz(s){return (s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');}
function cargar(){
  if(datos)return Promise.resolve();
  if(!cargando)cargando=fetch(raiz+'buscar.json').then(function(r){return r.json();}).then(function(d){
    datos=d.map(function(x){return {id:x[0],t:x[1],l:x[2],libre:x[3],n:nz(x[1]),nl:nz(x[2])};});
  });
  return cargando;
}
function abrir(){cap.hidden=false;btn.setAttribute('aria-expanded','true');inp.focus();inp.select();cargar().then(pintar);}
function cerrar(){cap.hidden=true;btn.setAttribute('aria-expanded','false');btn.focus();}
function enlace(d){return d.libre?raiz+'recetas/'+d.id+'.html':raiz+'recetas/?q='+encodeURIComponent(d.t);}
function pintar(){
  var q=nz(inp.value.trim());ul.innerHTML='';sel=-1;inp.removeAttribute('aria-activedescendant');
  if(!q||!datos){inp.setAttribute('aria-expanded','false');return;}
  var pal=q.split(/\s+/);
  var res=datos.filter(function(d){return pal.every(function(p){return d.n.indexOf(p)>-1||d.nl.indexOf(p)>-1;});})
    .map(function(d){var s=d.n.indexOf(q)===0?0:(d.n.indexOf(' '+q)>-1?1:(d.n.indexOf(q)>-1?2:3));return {d:d,s:s+(d.libre===2?0:d.libre===1?0.25:0.5)+(/(Nuevo León|Coahuila|Tamaulipas|Texas)$/.test(d.l)?0:0.6)};})
    .sort(function(a,b){return a.s-b.s||a.d.t.length-b.d.t.length;}).slice(0,8);
  inp.setAttribute('aria-expanded','true');
  if(!res.length){var n=document.createElement('li');n.className='nada';n.textContent='No encontramos esa receta.';ul.appendChild(n);return;}
  res.forEach(function(x,i){
    var d=x.d,li=document.createElement('li'),a=document.createElement('a');
    li.id='sug-'+i;li.setAttribute('role','option');a.href=enlace(d);a.tabIndex=-1;
    var t=document.createElement('span');t.textContent=d.t;
    var m=document.createElement('small');m.textContent=d.l+(d.libre===2?' · Receta completa':d.libre===1?' · Solo la historia':' · Próximamente');
    a.appendChild(t);a.appendChild(m);li.appendChild(a);ul.appendChild(li);
  });
  var li=document.createElement('li'),a=document.createElement('a');li.className='todos';
  a.href=raiz+'recetas/?q='+encodeURIComponent(inp.value.trim());a.textContent='Ver todos los resultados →';a.tabIndex=-1;
  li.appendChild(a);ul.appendChild(li);
}
function marcar(i){
  var it=ul.querySelectorAll('li[role=option]');if(!it.length)return;
  sel=(i+it.length)%it.length;
  it.forEach(function(x,j){x.classList.toggle('activo',j===sel);x.setAttribute('aria-selected',j===sel?'true':'false');});
  inp.setAttribute('aria-activedescendant','sug-'+sel);it[sel].scrollIntoView({block:'nearest'});
}
btn.addEventListener('click',function(){cap.hidden?abrir():cerrar();});
document.querySelectorAll('[data-abre-buscador]').forEach(function(el){el.addEventListener('click',function(e){e.preventDefault();abrir();});});
inp.addEventListener('input',function(){cargar().then(pintar);});
inp.addEventListener('keydown',function(e){
  if(e.key==='ArrowDown'){e.preventDefault();marcar(sel+1);}
  else if(e.key==='ArrowUp'){e.preventDefault();marcar(sel-1);}
  else if(e.key==='Enter'){e.preventDefault();var it=ul.querySelectorAll('li[role=option] a');
    if(sel>-1&&it[sel])location.href=it[sel].href;else if(inp.value.trim())location.href=raiz+'recetas/?q='+encodeURIComponent(inp.value.trim());}
  else if(e.key==='Escape'){cerrar();}
});
cap.addEventListener('click',function(e){if(e.target===cap)cerrar();});
document.addEventListener('keydown',function(e){
  if(e.key==='/'&&cap.hidden&&!/^(input|textarea|select)$/i.test(document.activeElement.tagName)){e.preventDefault();abrir();}
});
})();
