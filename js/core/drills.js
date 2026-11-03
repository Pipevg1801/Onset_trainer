/* OnSet trainer: motor común de ejercicios de gramática (todos los idiomas) */
"use strict";

/* =========================================================
   EJERCICIOS
   Cada categoría de DRILLS (en el paquete del idioma) puede traer:
   - items: frases fijas ["Texto con [respuesta].", "explicación"]
     o de opción múltiple ["Texto con [respuesta].", "explicación", ["opción","opción",…]]
   - gen: función que crea un ejercicio al azar
   - fixedShare: parte de la ronda que sale de items cuando también hay gen
   ========================================================= */
function itemKey(it){ return it.type==="mc" ? "mc|"+it.pre+it.np+it.post : it.before+"|"+it.prefix+"|"+it.ans+"|"+it.post; }
function fixedItem([s,e,opts]){
  if(opts){ const i=s.indexOf("["), j=s.indexOf("]"); const ans=s.slice(i+1,j);
    return {type:"mc",word:true,pre:s.slice(0,i),np:"",post:s.slice(j+1),options:shuffle(opts.includes(ans)?opts:[ans,...opts]),ans,expl:e}; }
  return {type:"gap",...parseDrill(s),expl:e};
}
function makeItems(k, n){
  const cat = DRILLS[k], out = [], seen = new Set();
  const fixed = cat.items ? shuffle(cat.items).map(fixedItem) : [];
  const nFixed = cat.gen ? Math.round(n*(cat.fixedShare||0)) : n;
  for(const it of fixed.slice(0,nFixed)){ out.push(it); seen.add(itemKey(it)); }
  let tries = 0;
  while(out.length<n && cat.gen && tries<600){ tries++; const it = cat.gen(); if(!it) continue; const key = itemKey(it); if(seen.has(key)) continue; seen.add(key); out.push(it); }
  return shuffle(out);
}
function parseDrill(str){
  const i=str.indexOf("["), j=str.indexOf("]"); const pre=str.slice(0,i), ans=str.slice(i+1,j), post=str.slice(j+1);
  const ws=pre.match(new RegExp("["+LANG.letters+"À-ÿ]*$"))[0];
  return {before:pre.slice(0,pre.length-ws.length),prefix:ws,ans,post};
}
/* Marcas de color en las clases: {clave:texto} → <span class="c-clave">texto</span> */
const caseMark = s => esc(s).replace(/\{([a-z]+):([^}]+)\}/g,'<span class="c-$1">$2</span>');
const caseMarkHtml = s => s.replace(/\{([a-z]+):([^}]+)\}/g,'<span class="c-$1">$2</span>');
