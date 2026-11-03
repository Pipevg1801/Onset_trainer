/* OnSet trainer: vista Gramática: clases y ejercicios */
"use strict";

/* =========================================================
   GRAMÁTICA: clases de los casos + ejercicios aleatorios
   ========================================================= */
function mastery(k){ const r=S.drills[k]||[]; return r.length ? pct(r.filter(Boolean).length,r.length) : null; }
function startDrill(k, from){ session={kind:"drill",k,from:from||null,items:makeItems(k,10),answers:[],checked:false}; render(); window.scrollTo(0,0); }
function vDrills(m){
  if(session && session.kind==="drill") return drillSession(m);
  if(session && session.kind==="lesson") return lessonView(m);
  const mbar = p => `<div class="meter thin"><i style="width:${p||0}%"></i></div><span class="num small">${p===null?"—":p+" %"}</span>`;
  m.innerHTML = `<header class="pagehead"><h1>${LANG.ctest?"Gramática para los huecos":"Gramática"}</h1>
  <p class="lede">${LANG.ctest?"En el onSET no basta con reconocer la palabra: la terminación tiene que ser exacta. Empieza por las clases de los casos y luego refuerza con la práctica.":"Los puntos de gramática que más pesan en el "+esc(LANG.exam)+". Lee la clase, mira los ejemplos y luego practica."} Cada ronda se genera al azar, así que nunca vas a ver la misma lista dos veces.</p></header>
  <section class="block" aria-labelledby="h-lessons">
  <h2 id="h-lessons">${LANG.ctest?"Clases de los casos":"Clases"}</h2>
  <ol class="lessons">${LESSONS.map((L,i)=>{ const p=mastery(L.drill); return `<li class="lesson-row">
    <span class="lnum num" aria-hidden="true">${i+1}</span>
    <div class="lbody"><h3>${esc(L.title)}</h3><p>${esc(L.short)}</p>
      <div class="lmeter"><span class="small muted">Dominio</span>${mbar(p)}</div></div>
    <div class="lacts"><button class="btn small" data-lesson="${L.id}">Abrir clase</button><button class="btn ghost small" data-drill="${L.drill}" data-from="${L.id}">Solo ejercicios</button></div>
  </li>`; }).join("")}</ol></section>
  <section class="block" aria-labelledby="h-more">
  <h2 id="h-more">Más práctica</h2>
  <ul class="drills">${Object.entries(DRILLS).filter(([,d])=>!d.lesson).map(([k,d])=>{ const p=mastery(k); return `<li class="drill-row">
    <div class="lbody"><h3>${d.name}</h3><div class="lmeter"><span class="small muted">Dominio</span>${mbar(p)}</div>
    <details><summary>Guía rápida</summary><div class="tip">${d.tip}</div></details></div>
    <div class="lacts"><button class="btn small" data-drill="${k}">Hacer ronda de 10</button></div></li>`; }).join("")}</ul></section>`;
  m.querySelectorAll("[data-lesson]").forEach(b=>b.onclick=()=>{ session={kind:"lesson",id:b.dataset.lesson}; render(); window.scrollTo(0,0); });
  m.querySelectorAll("[data-drill]").forEach(b=>b.onclick=()=>startDrill(b.dataset.drill, b.dataset.from));
}
function lessonView(m){
  const idx = LESSONS.findIndex(x=>x.id===session.id), L = LESSONS[idx], prev = LESSONS[idx-1], next = LESSONS[idx+1];
  const p = mastery(L.drill);
  m.innerHTML = `<button class="backlink" id="toGram">Gramática</button>
  <header class="pagehead"><h1>${esc(L.title)}</h1><p class="pagehead-pos">Clase ${idx+1} de ${LESSONS.length}</p>
  <p class="lede">${esc(L.short)}</p></header>
  ${/\{(nom|akk|dat|gen):/.test(L.body)?`<ul class="legend" aria-label="Colores de los casos"><li class="c-nom">Nominativo</li><li class="c-akk">Acusativo</li><li class="c-dat">Dativo</li><li class="c-gen">Genitivo</li></ul>`:""}
  <article class="lesson" lang="es">${caseMarkHtml(L.body)}</article>
  <section class="lesson" aria-labelledby="h-ex">
    <h2 id="h-ex">Ejemplos</h2>
    <ul class="ex">${L.examples.map(([de,es_])=>`<li><div class="de" lang="${LANG.htmlLang}">${caseMark(de)}</div><div class="es">${esc(es_)}</div></li>`).join("")}</ul>
  </section>
  <section class="next" aria-labelledby="h-go">
    <h2 id="h-go">Ahora practica</h2>
    <p>10 ejercicios generados al azar sobre ${L.practice?esc(L.practice):L.id==="intro"?"los cuatro casos mezclados":"el "+L.title.toLowerCase()}. Cada vez que empiezas, las frases, las palabras y el orden cambian.${p===null?"":` Tu dominio actual: <b class="num">${p} %</b>.`}</p>
    <button class="btn" id="goDrill">Hacer ejercicios</button>
  </section>
  <nav class="pager" aria-label="Otras clases">
    ${prev?`<button class="btn ghost" data-lnav="${prev.id}"><small>Clase anterior</small>${esc(prev.title)}</button>`:"<span></span>"}
    ${next?`<button class="btn ghost" data-lnav="${next.id}"><small>Siguiente clase</small>${esc(next.title)}</button>`:""}
  </nav>`;
  $("#toGram").onclick=()=>{ session=null; render(); window.scrollTo(0,0); };
  $("#goDrill").onclick=()=>startDrill(L.drill, L.id);
  m.querySelectorAll("[data-lnav]").forEach(b=>b.onclick=()=>{ session={kind:"lesson",id:b.dataset.lnav}; render(); window.scrollTo(0,0); });
}
function readDrillAnswers(s){
  return s.items.map((it,i)=>{
    if(it.type==="mc"){ const r=document.querySelector(`input[name="mc${i}"]:checked`); return r?r.value:""; }
    const inp=document.querySelector(`input[data-gap="${i}"]`); return inp?inp.value:"";
  });
}
function drillSession(m){
  const s=session, d=DRILLS[s.k];
  const hasMc = s.items.some(it=>it.type==="mc");
  let ok=0;
  const rows = s.items.map((it,i)=>{
    if(it.type==="mc"){
      const v=s.answers[i]||"", good=v===it.ans; if(s.checked&&good) ok++;
      const opts = it.options.map(o=>{
        const cls = !s.checked ? "" : o===it.ans ? "ok" : (o===v ? "bad" : "");
        return `<label class="opt ${cls}"><input type="radio" name="mc${i}" value="${esc(o)}" ${v===o?"checked":""} ${s.checked?"disabled":""}> <span ${it.word?`lang="${LANG.htmlLang}"`:""}>${esc(it.word?o:((typeof CASE_ES!=="undefined"&&CASE_ES[o])||o))}</span></label>`;
      }).join("");
      return `<li class="drill-item mcq"><div lang="${LANG.htmlLang}">${esc(it.pre)}${it.word?`<span class="hl blank">${s.checked?esc(it.ans):'<span class="sr">hueco</span>'}</span>`:`<span class="hl">${esc(it.np)}</span>`}${esc(it.post)}</div>
        <div class="opts" role="radiogroup" aria-label="${it.word?"Opciones":"Caso"} de la frase ${i+1}">${opts}</div>${s.checked&&!good?`<p class="expl">${esc(it.expl)}</p>`:""}</li>`;
    }
    const hint = it.hint ? `<span class="hint">(${esc(it.hint)})</span>` : "";
    if(!s.checked){ const w=Math.max(it.ans.length,it.prefix.length)+2; return `<li class="drill-item"><span lang="${LANG.htmlLang}">${esc(it.before)}<span class="gapw">${esc(it.prefix)}<input data-gap="${i}" aria-label="Frase ${i+1}" style="--w:${w}" maxlength="${w+2}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="next" value="${esc(s.answers[i]||"")}"></span>${esc(it.post)}</span>${hint}</li>`; }
    const v=(s.answers[i]||"").trim(), good=v===it.ans; if(good) ok++;
    return `<li class="drill-item"><span lang="${LANG.htmlLang}">${esc(it.before)}${markedGap(it.prefix,it.ans,s.answers[i],i)}${esc(it.post)}</span>${hint}${good?"":`<p class="expl">${esc(it.expl)}</p>`}</li>`;
  }).join("");
  const backLabel = s.from ? "Volver a la clase" : "Volver a Gramática";
  const res = s.checked ? `<div class="result">${gradeMark(ok, s.items.length, `+${ok*2} puntos`)}<div class="actions"><button class="btn" id="again">Nueva ronda aleatoria</button><button class="btn ghost" id="back">${backLabel}</button></div></div>` : "";
  m.innerHTML = `<article class="sheet${s.checked?" marked":""}"><h1 class="sheet-title">${d.name}</h1>
   <div class="sheet-meta"><span>Ronda aleatoria</span><span><b class="num">${s.items.length}</b> frases</span></div>
   ${s.checked?"":`<p class="sheet-help">Escribe lo que falta${hasMc?(s.items.some(it=>it.word)?". En las frases con opciones, elige la que completa el hueco":". En las frases con opciones, elige el caso de la parte resaltada"):""}.</p>`}
   ${res}
   <ol class="drill-list ruled-rows">${rows}</ol>
   ${s.checked?"":umlautBar(`<button class="btn" id="check">Comprobar</button>`, true)+`<div class="actions quiet"><button class="btn ghost small" id="back">Salir</button></div>`}</article>`;
  const c=$("#check"); if(c) c.onclick=()=>{
    s.answers=readDrillAnswers(s); s.checked=true;
    const arr=S.drills[s.k]||[]; let good=0;
    s.items.forEach((it,i)=>{ const v=(s.answers[i]||"").trim(); const g=v===it.ans; if(g) good++; arr.push(g); });
    S.drills[s.k]=arr.slice(-30);
    S.xp+=good*2;
    S.history.push({type:"drill",label:"Gramática: "+d.name,level:"Gram.",correct:good,total:s.items.length,date:new Date().toISOString()});
    markDay(); save(); document.body.classList.remove("typing"); render(); window.scrollTo(0,0);
  };
  const a=$("#again"); if(a) a.onclick=()=>startDrill(s.k, s.from);
  const b=$("#back"); if(b) b.onclick=()=>{ session = s.from ? {kind:"lesson",id:s.from} : null; render(); window.scrollTo(0,0); };
}

