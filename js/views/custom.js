/* OnSet trainer: vista Mi texto */
"use strict";

/* =========================================================
   MI TEXTO: convierte cualquier texto en un C-Test
   ========================================================= */
function vCustom(m){
  if(session && session.kind==="text" && session.type==="custom") return textSession(m);
  m.innerHTML = `<header class="pagehead"><h1>Crea tu propio C-Test</h1>
  <p class="lede">Pega un texto en ${esc(LANG.nameLower)} (una noticia, un párrafo de un libro, un artículo de tu carrera). La primera y la última oración quedan completas y se crean 20 huecos con el mismo método del onSET.</p></header>
  <section class="block form">
    <label for="ctitle">Título</label>
    <input id="ctitle" class="field" placeholder="Por ejemplo: Nachricht vom Montag" lang="${LANG.htmlLang}">
    <label for="ctext">Texto en ${esc(LANG.nameLower)}</label>
    <textarea id="ctext" class="ruled" lang="${LANG.htmlLang}" aria-describedby="cmsg" placeholder="Pega aquí al menos 4 o 5 oraciones (unas 80 palabras)."></textarea>
    <p class="field-msg" id="cmsg" role="alert"></p>
    <button class="btn" id="mk">Crear C-Test</button>
  </section>
  ${S.custom.length?`<section class="block" aria-labelledby="h-own"><h2 id="h-own">Tus textos</h2><ul class="rows">${S.custom.map((c,i)=>`<li><button class="row-btn" data-cust="${i}"><span class="row-title" lang="${LANG.htmlLang}">${esc(c.title)}</span><span class="row-meta">${c.best!=null?`Mejor <b class="num">${c.best}/${c.n}</b>`:`<span class="muted">Sin hacer</span>`}</span></button></li>`).join("")}</ul></section>`:""}`;
  $("#mk").onclick=()=>{
    const txt=$("#ctext").value.trim(), title=$("#ctitle").value.trim()||"Mi texto";
    const parts=buildCTest(txt); const n=gapCount(parts);
    if(splitSentences(txt).length<3 || n<8){ $("#cmsg").textContent="El texto es demasiado corto. Añade más oraciones para poder crear al menos 8 huecos."; $("#ctext").setAttribute("aria-invalid","true"); $("#ctext").focus(); return; }
    S.custom.unshift({title,text:txt,n}); S.custom=S.custom.slice(0,12); save();
    openText({id:"c-"+Date.now(),level:"Propio",title,text:txt,ci:0},"custom");
  };
  m.querySelectorAll("[data-cust]").forEach(b=>b.onclick=()=>{ const c=S.custom[+b.dataset.cust]; openText({id:"c",level:"Propio",title:c.title,text:c.text,ci:+b.dataset.cust},"custom"); });
}

