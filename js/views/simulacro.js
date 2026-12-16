/* OnSet trainer: vistas Simulacro real y Simulacro fácil */
"use strict";

/* =========================================================
   SIMULACRO: 8 textos x 5 minutos x 20 huecos
   ========================================================= */
function pick(level,n){ return shuffle(TEXTS.filter(t=>t.level===level)).slice(0,n); }
function vSim(m){
  if(session && session.kind==="simEasy") return easySim(m);
  if(!session || session.kind!=="sim"){
    const bank = TEXTS.filter(t=>t.level!=="A1").length;
    const lastSims = S.history.filter(h=>h.type==="sim").slice(-5);
    m.innerHTML = `<header class="pagehead"><h1>Simulacro ${esc(LANG.exam)}</h1>
    <p class="lede">Como el examen real: 8 textos de dificultad creciente, 20 huecos cada uno y exactamente 5 minutos por texto. Cuando se acaba el tiempo, pasa al siguiente automáticamente. Puntuación máxima: 160.</p></header>
    <div class="split">
    <section class="block feature" aria-labelledby="h-real">
      <h2 id="h-real">Simulacro real</h2>
      <p>Escribes las letras que faltan. Necesitas unos 40 minutos sin interrupciones. Pulsa <b>Enter</b> para saltar al siguiente hueco${LANG.keys.length?` y usa las teclas ${LANG.keys.join(" ")} de la pantalla`:""}.</p>
      <p class="muted small">Cada hueco tiene tantas letras como las que ves o una más. Los textos van de A2 a B2 y salen al azar de un banco de ${bank} textos.</p>
      ${lastSims.length?`<p class="small">Tus últimos simulacros: ${lastSims.map(h=>`<b class="num">${h.correct}</b>`).join(" · ")} <span class="muted">de 160</span></p>`:""}
      <button class="btn" id="startSim">Empezar simulacro real</button>
    </section>
    <section class="block" aria-labelledby="h-easy">
      <h2 id="h-easy">Simulacro fácil</h2>
      <p>El mismo formato, pero en cada hueco eliges la palabra correcta entre 3 opciones. En cuanto eliges, la respuesta queda fija y se corrige.</p>
      <p class="muted small">Para empezar o calentar antes del real. No cuenta para tu nivel estimado.</p>
      <button class="btn ghost" id="startEasy">Empezar simulacro fácil</button>
    </section></div>`;
    $("#startEasy").onclick = startEasySim;
    $("#startSim").onclick = ()=>{
      const list = [...pick("A2",2),...pick("B1",3),...pick("B2",3)];
      session = {kind:"sim",list,parts:list.map(t=>buildCTest(t.text)),answers:list.map(()=>[]),idx:0,left:300,done:false};
      render(); window.scrollTo(0,0); startSimTimer();
    };
    return;
  }
  if(session.done) return simResults(m);
  const t = session.list[session.idx];
  m.innerHTML = `<article class="sheet">
    ${simDots(session.idx)}
    <div class="sheet-meta">${lvBadge(t.level)}<span>Texto <b class="num">${session.idx+1}</b> de 8</span><span>20 huecos</span><span class="timer" data-timer>5:00</span></div>
    <h1 class="sheet-title" lang="${LANG.htmlLang}">${esc(t.title)}</h1>
    <div class="ctext ruled" lang="${LANG.htmlLang}">${renderCTest(session.parts[session.idx], session.answers[session.idx], false)}</div>
    ${umlautBar(`<button class="btn" id="nextText">${session.idx<7?"Siguiente texto":"Terminar"}</button>`)}
    <p class="sheet-help">No podrás volver a este texto.</p>
  </article>`;
  paintClock(session.left,300);
  $("#nextText").onclick = ()=>simNext();
}
function startSimTimer(){ clearTimer(); paintClock(session.left,300); timer = setInterval(()=>{ if(!session||session.kind!=="sim"||session.done){clearTimer();return;} session.left--; paintClock(session.left,300); if(session.left<=0){ toast("Tiempo agotado"); simNext(); } },1000); }
/* 8 segmentos: hechos, actual y pendientes */
function simDots(idx){ return `<ol class="segs" aria-label="Texto ${idx+1} de 8">${Array.from({length:8},(_,i)=>`<li class="${i<idx?"done":i===idx?"cur":""}"><span class="sr">Texto ${i+1}${i<idx?", hecho":i===idx?", actual":""}</span></li>`).join("")}</ol>`; }
function simNext(){
  session.answers[session.idx] = readAnswers();
  if(session.idx<7){ session.idx++; session.left=300; document.body.classList.remove("typing"); render(); window.scrollTo(0,0); startSimTimer(); }
  else {
    clearTimer(); session.done=true;
    let tot=0; const per=[];
    session.list.forEach((t,i)=>{ const r=scoreParts(session.parts[i],session.answers[i]); tot+=r.ok; per.push({title:t.title,level:t.level,ok:r.ok,total:r.total}); addErrors(r.missed,t.level); });
    const max = per.reduce((a,p)=>a+p.total,0);
    session.result = {tot,max,per};
    S.history.push({type:"sim",label:"Simulacro",level:scoreToLevel(tot).replace("por debajo de A2","<A2"),correct:tot,total:max,date:new Date().toISOString()});
    S.xp += tot + 20; markDay(); save(); render(); window.scrollTo(0,0);
  }
}
function simResults(m){
  const r = session.result, g = grade(pct(r.tot,r.max)), lvl = scoreToLevel(r.tot);
  m.innerHTML = `<header class="pagehead"><h1>Resultado del simulacro</h1></header>
  <section class="sheet marked">
    <div class="result">${gradeMark(r.tot, r.max, `Nivel estimado: <b>${lvl}</b> · +${r.tot+20} puntos`)}
    <p class="result-note">Las palabras falladas se guardaron en Repaso. El nivel es orientativo, no el resultado oficial.</p></div>
    <ol class="rows numbered">${r.per.map((p,i)=>`<li><span class="row-title"><span class="num muted">${i+1}</span> <span lang="${LANG.htmlLang}">${esc(p.title)}</span> ${lvBadge(p.level)}</span><span class="row-meta"><b class="num">${p.ok}/${p.total}</b></span></li>`).join("")}</ol>
    <div class="actions"><button class="btn" id="seeAns">Ver soluciones</button><button class="btn ghost" data-view="review">Repasar errores</button></div>
  </section><div id="ansBox"></div>`;
  $("#seeAns").onclick = ()=>{
    $("#ansBox").innerHTML = session.list.map((t,i)=>`<article class="sheet marked"><div class="sheet-meta">${lvBadge(t.level)}<span>Texto <b class="num">${i+1}</b></span></div><h2 class="sheet-title" lang="${LANG.htmlLang}">${esc(t.title)}</h2><div class="ctext ruled" lang="${LANG.htmlLang}">${renderCTest(session.parts[i],session.answers[i],true)}</div></article>`).join("");
    $("#seeAns").disabled = true;
  };
}


/* =========================================================
   SIMULACRO FÁCIL: cada hueco con 3 opciones
   ========================================================= */
let VOCAB = null;
function vocab(){ if(VOCAB) return VOCAB; const set=new Set(); const re=new RegExp("["+LANG.letters+"À-ÿ]+","g"); TEXTS.forEach(t=>(t.text.match(re)||[]).forEach(w=>{ if(w.length>1) set.add(w); })); VOCAB=[...set]; return VOCAB; }
const ENDS = ["ern","ten","en","er","em","es","st","et","te","e","n","s","t"];
function choicesFor(g){
  const w=g.full, p=g.prefix;
  const real = vocab().filter(v=>v!==w && v.startsWith(p) && v.length>p.length && Math.abs(v.length-w.length)<=3);
  const morph = [], noun = /^[A-ZÄÖÜ]/.test(w);
  const E1 = noun ? ["en","es","er","e","n","s"] : ENDS, E2s = noun ? ["","e","en","n","s","er"] : ["e","en","er","em","es","t","st","et","te","n"];
  for(const E of E1){ if(!w.endsWith(E)) continue; const stem=w.slice(0,-E.length); if(stem.length<p.length) continue; for(const E2 of E2s){ if(E2===E) continue; if(E2==="n" && !/[e]$|el$|er$/.test(stem)) continue; if(E2==="en" && /e$/.test(stem)) continue; morph.push(stem+E2); } break; }
  if(!noun){ morph.push(w+"e", w+"n"); } if(w.length-1>p.length) morph.push(w.slice(0,-1));
  const ok = x => x!==w && x.startsWith(p) && x.length>p.length && x.length>2 && !/e{2}[a-z]?$|nnn|sss|(.)\1\1/.test(x);
  const out=[w], take = arr => { const c=shuffle([...new Set(arr)].filter(x=>ok(x)&&!out.includes(x))); if(c.length){ out.push(c[0]); return true; } return false; };
  if(real.length>=2 && Math.random()<0.7){ take(real); take(real); } else { take(real); }
  while(out.length<3 && take(morph.concat(real))){}
  let k=0; while(out.length<3){ k++; out.push(p+"e".repeat(k)+"n"); }
  return shuffle(out);
}
function choiceSpan(p, a, i){
  if(a===p.full) return `<span class="gapw ok" style="--i:${i||0}"><b>${esc(p.full)}</b>${TICK}<span class="sr"> (correcto)</span></span>`;
  return `<span class="gapw bad" style="--i:${i||0}">${a?`<s>${esc(a)}</s>`:`<s class="empty">&nbsp;&nbsp;</s>`}<b class="pen">${esc(p.full)}</b><span class="sr"> (${a?"elegiste "+esc(a):"sin respuesta"}; la respuesta es ${esc(p.full)})</span></span>`;
}
function renderChoiceCTest(parts, opts, answers){
  let gi=0, html="";
  for(const p of parts){
    if(!p.gap){ html+=esc(p.t); continue; }
    const i=gi++, a=answers[i];
    if(a===undefined) html+=`<select class="choice" data-choice="${i}" aria-label="Hueco ${i+1}: ${esc(p.prefix)}…"><option value="" selected disabled>${esc(p.prefix)}…</option>${opts[i].map(o=>`<option value="${esc(o)}">${esc(o)}</option>`).join("")}</select>`;
    else html+=choiceSpan(p,a,i);
  }
  return html;
}
function gapList(parts){ return parts.filter(p=>p.gap); }
function startEasySim(){
  const list=[...pick("A2",2),...pick("B1",3),...pick("B2",3)];
  const parts=list.map(t=>buildCTest(t.text));
  session={kind:"simEasy",list,parts,opts:parts.map(ps=>gapList(ps).map(choicesFor)),answers:list.map(()=>[]),idx:0,left:300,done:false};
  render(); window.scrollTo(0,0); startEasyTimer();
}
function startEasyTimer(){ clearTimer(); paintClock(session.left,300); timer=setInterval(()=>{ if(!session||session.kind!=="simEasy"||session.done){clearTimer();return;} session.left--; paintClock(session.left,300); if(session.left<=0){ toast("Tiempo agotado"); easyNext(); } },1000); }
function easyLive(){ const s=session, gl=gapList(s.parts[s.idx]), a=s.answers[s.idx]; const done=a.filter(x=>x!==undefined).length, good=gl.filter((g,i)=>a[i]===g.full).length; const el=$("#liveScore"); if(el) el.innerHTML=`<b class="num">${good}</b> correctas de <b class="num">${done}</b> respondidas`; }
function easySim(m){
  const s=session;
  if(s.done) return easyResults(m);
  const t=s.list[s.idx];
  m.innerHTML = `<article class="sheet">
    ${simDots(s.idx)}
    <div class="sheet-meta">${lvBadge(t.level)}<span>Texto <b class="num">${s.idx+1}</b> de 8</span><span id="liveScore" aria-live="polite"></span><span class="timer" data-timer>5:00</span></div>
    <h1 class="sheet-title" lang="${LANG.htmlLang}">${esc(t.title)}</h1>
    <p class="sheet-help">Elige la palabra correcta en cada hueco. La respuesta queda fija en cuanto la eliges.</p>
    <div class="ctext ruled easy marked" lang="${LANG.htmlLang}">${renderChoiceCTest(s.parts[s.idx], s.opts[s.idx], s.answers[s.idx])}</div>
    <div class="actions"><button class="btn" id="nextText">${s.idx<7?"Siguiente texto":"Terminar"}</button><span class="small muted">Los huecos sin responder cuentan como error.</span></div>
  </article>`;
  paintClock(s.left,300); easyLive();
  $("#nextText").onclick=easyNext;
  const f=m.querySelector("select.choice"); if(f) setTimeout(()=>f.focus({preventScroll:true}),30);
}
function easyChoose(sel){
  const s=session; if(!s||s.kind!=="simEasy") return;
  const i=+sel.dataset.choice, p=gapList(s.parts[s.idx])[i];
  s.answers[s.idx][i]=sel.value;
  const tmp=document.createElement("span"); tmp.innerHTML=choiceSpan(p,sel.value,0);
  const node=tmp.firstElementChild; node.style.setProperty("--i",0); sel.replaceWith(node);
  easyLive();
  const next=document.querySelector("select.choice"); if(next) next.focus({preventScroll:true});
}
function easyNext(){
  const s=session;
  if(s.idx<7){ s.idx++; s.left=300; render(); window.scrollTo(0,0); startEasyTimer(); return; }
  clearTimer(); s.done=true;
  let tot=0, max=0; const per=[];
  s.list.forEach((t,i)=>{ const gl=gapList(s.parts[i]); const ok=gl.filter((g,j)=>s.answers[i][j]===g.full).length; tot+=ok; max+=gl.length; per.push({title:t.title,level:t.level,ok,total:gl.length}); addErrors(gl.filter((g,j)=>s.answers[i][j]!==g.full), t.level); });
  s.result={tot,max,per};
  S.history.push({type:"easy",label:"Simulacro fácil",level:"Fácil",correct:tot,total:max,date:new Date().toISOString()});
  S.xp += tot + 10; markDay(); save(); render(); window.scrollTo(0,0);
}
function easyResults(m){
  const s=session, r=s.result, g=grade(pct(r.tot,r.max));
  m.innerHTML = `<header class="pagehead"><h1>Resultado del simulacro fácil</h1></header>
  <section class="sheet marked">
    <div class="result">${gradeMark(r.tot, r.max, `${pct(r.tot,r.max)} % de aciertos · +${r.tot+10} puntos`)}
    <p class="result-note">Este modo es más fácil que el examen real, por eso no cuenta para tu nivel estimado. Cuando superes el 85 %, pasa al simulacro real. Las palabras falladas se guardaron en Repaso.</p></div>
    <ol class="rows numbered">${r.per.map((p,i)=>`<li><span class="row-title"><span class="num muted">${i+1}</span> <span lang="${LANG.htmlLang}">${esc(p.title)}</span> ${lvBadge(p.level)}</span><span class="row-meta"><b class="num">${p.ok}/${p.total}</b></span></li>`).join("")}</ol>
    <div class="actions"><button class="btn" id="seeAns">Ver textos corregidos</button><button class="btn ghost" id="againEasy">Otro simulacro fácil</button></div>
  </section><div id="ansBox"></div>`;
  $("#seeAns").onclick=()=>{ $("#ansBox").innerHTML = s.list.map((t,i)=>`<article class="sheet marked"><div class="sheet-meta">${lvBadge(t.level)}<span>Texto <b class="num">${i+1}</b></span></div><h2 class="sheet-title" lang="${LANG.htmlLang}">${esc(t.title)}</h2><div class="ctext ruled" lang="${LANG.htmlLang}">${(()=>{ let gi=0; return s.parts[i].map(p=>{ if(!p.gap) return esc(p.t); const k=gi++; return choiceSpan(p,s.answers[i][k],k); }).join(""); })()}</div></article>`).join(""); $("#seeAns").disabled=true; };
  $("#againEasy").onclick=startEasySim;
}

