/* OnSet trainer: vista Test de artículos y pronombres */
"use strict";

/* =========================================================
   TEST DE SELECCIÓN MÚLTIPLE: artículos y pronombres
   ========================================================= */
function quizItems(mode,n){
  const out=[], seen=new Set(); let t=0;
  while(out.length<n && t<500){ t++; const it=QUIZ[mode].gen(); if(!it) continue; const k=it.pre+"|"+it.ans+"|"+it.post; if(seen.has(k)) continue; seen.add(k); out.push(it); }
  return out;
}
function startQuiz(mode){ session={kind:"quiz",mode,items:quizItems(mode,15),i:0,picked:[],done:false}; render(); window.scrollTo(0,0); }
function vQuiz(m){
  if(session && session.kind==="quiz") return session.done ? quizResults(m) : quizQuestion(m);
  m.innerHTML = `<header class="pagehead"><h1>Test de artículos y pronombres</h1>
  <p class="lede">Rondas de 15 preguntas de selección múltiple. Lee la frase, piensa en la función de la palabra que falta y elige la forma correcta. Las frases, los sustantivos, los géneros y el orden de las opciones cambian en cada ronda.</p></header>
  <div class="split">${Object.entries(QUIZ).map(([k,q])=>{ const p=mastery("q_"+k); return `<section class="block" aria-labelledby="h-q-${k}">
    <h2 id="h-q-${k}">${q.name}</h2><p>${q.desc}</p>
    <div class="lmeter"><span class="small muted">Dominio</span><div class="meter thin"><i style="width:${p||0}%"></i></div><span class="num small">${p===null?"—":p+" %"}</span></div>
    <button class="btn" data-quiz="${k}">Empezar ronda de 15</button></section>`; }).join("")}</div>
  <p class="fineprint">Con teclado: pulsa 1, 2, 3 o 4 para elegir y Enter para pasar a la siguiente pregunta. Si dudas, repasa las clases de los casos en Gramática.</p>`;
  m.querySelectorAll("[data-quiz]").forEach(b=>b.onclick=()=>startQuiz(b.dataset.quiz));
}
function quizQuestion(m){
  const s=session, it=s.items[s.i], picked=s.picked[s.i];
  const answered = picked!==undefined;
  m.innerHTML = `<article class="sheet quiz${answered?" marked":""}">
    <ol class="segs many" aria-label="Pregunta ${s.i+1} de ${s.items.length}">${s.items.map((_,j)=>{ const pk=s.picked[j]; const cls = j===s.i ? "cur" : pk===undefined ? "" : (pk===s.items[j].ans ? "done" : "miss"); return `<li class="${cls}"></li>`; }).join("")}</ol>
    <div class="sheet-meta"><span>${QUIZ[s.mode].name}</span><span>Pregunta <b class="num">${s.i+1}</b> de ${s.items.length}</span></div>
    <p class="qsent ruled" lang="${LANG.htmlLang}">${esc(it.pre)}<span class="qblank ${answered?(picked===it.ans?"ok":"bad"):""}">${answered?(picked===it.ans?esc(it.ans)+TICK:`<s>${esc(picked)}</s> <b class="pen">${esc(it.ans)}</b>`):"<span class=sr>hueco</span>"}</span>${esc(it.post)}${it.cue?` <span class="hint" lang="es">(${esc(it.cue)})</span>`:""}</p>
    <div class="qopts" lang="${LANG.htmlLang}">${it.options.map((o,j)=>{ const cls = !answered ? "" : o===it.ans ? "ok" : (o===picked ? "bad" : "dim"); return `<button class="qopt ${cls}" data-opt="${j}" ${answered?"disabled":""}><span class="k" aria-hidden="true">${j+1}</span>${esc(o)}</button>`; }).join("")}</div>
    ${answered?`<p class="expl" role="status"><b>${picked===it.ans?"Correcto.":"Incorrecto."}</b> ${esc(it.expl)}</p>
      <div class="actions"><button class="btn" id="qnext">${s.i<s.items.length-1?"Siguiente pregunta":"Ver resultado"}</button></div>`:""}
    <div class="actions quiet"><button class="btn ghost small" id="qexit">Salir del test</button></div>
  </article>`;
  m.querySelectorAll("[data-opt]").forEach(b=>b.onclick=()=>quizPick(+b.dataset.opt));
  const n=$("#qnext"); if(n){ n.onclick=quizNext; n.focus({preventScroll:true}); }
  $("#qexit").onclick=()=>{ session=null; render(); };
}
function quizPick(j){ const s=session; if(!s||s.kind!=="quiz"||s.done||s.picked[s.i]!==undefined) return; const it=s.items[s.i]; if(!it.options[j]) return; s.picked[s.i]=it.options[j]; render(); }
function quizNext(){
  const s=session; if(!s||s.picked[s.i]===undefined) return;
  if(s.i<s.items.length-1){ s.i++; render(); return; }
  s.done=true;
  const good = s.items.filter((it,j)=>s.picked[j]===it.ans).length;
  const key="q_"+s.mode, arr=S.drills[key]||[];
  s.items.forEach((it,j)=>arr.push(s.picked[j]===it.ans)); S.drills[key]=arr.slice(-30);
  S.xp+=good;
  S.history.push({type:"quiz",label:QUIZ[s.mode].name,level:"Test",correct:good,total:s.items.length,date:new Date().toISOString()});
  markDay(); save(); render(); window.scrollTo(0,0);
}
function quizResults(m){
  const s=session, good=s.items.filter((it,j)=>s.picked[j]===it.ans).length, p=pct(good,s.items.length), g=grade(p);
  const miss = s.items.map((it,j)=>({it,pk:s.picked[j]})).filter(x=>x.pk!==x.it.ans);
  m.innerHTML = `<header class="pagehead"><h1>${QUIZ[s.mode].name}: resultado</h1></header>
  <section class="sheet marked">
    <div class="result">${gradeMark(good, s.items.length, `+${good} puntos`)}</div>
    ${miss.length?`<h2>Tus errores</h2><ul class="ex">${miss.map(({it,pk},j)=>`<li><div class="de" lang="${LANG.htmlLang}">${esc(it.pre)}<span class="gapw bad" style="--i:${j}"><s>${esc(pk)}</s><b class="pen">${esc(it.ans)}</b></span>${esc(it.post)}${it.cue?` <span class="hint" lang="es">(${esc(it.cue)})</span>`:""}</div><div class="es">${esc(it.expl)}</div></li>`).join("")}</ul>`:`<p>Ronda perfecta.</p>`}
    <div class="actions"><button class="btn" id="qagain">Nueva ronda aleatoria</button><button class="btn ghost" id="qback">Volver al test</button></div>
  </section>`;
  $("#qagain").onclick=()=>startQuiz(s.mode);
  $("#qback").onclick=()=>{ session=null; render(); };
}

