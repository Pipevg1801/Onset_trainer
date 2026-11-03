/* OnSet trainer: vista Práctica por niveles */
"use strict";

/* =========================================================
   PRÁCTICA por niveles (y textos propios)
   ========================================================= */
const LEVEL_DESC = {A1:"Para calentar: vocabulario básico y presente.",A2:"El nivel más bajo que mide el onSET.",B1:"Tu meta mínima: Perfekt, subordinadas, más vocabulario.",B2:"Textos informativos con vocabulario abstracto."};
function vPractice(m){
  if(session && session.kind==="text") return textSession(m);
  const levels = ["A1","A2","B1","B2"].filter(L=>TEXTS.some(t=>t.level===L));
  m.innerHTML = `<header class="pagehead"><h1>Práctica por niveles</h1>
  <p class="lede">Haz cada texto sin prisa, revisa tus fallos y repítelo hasta superar el 70 %. Activa el cronómetro cuando quieras entrenar la velocidad.</p></header>
  <nav class="jump" aria-label="Ir al nivel">${levels.map(L=>`<a href="#lv-${L}">${L}</a>`).join("")}</nav>
  ${levels.map(L=>{ const ts=TEXTS.filter(t=>t.level===L), done=ts.filter(t=>S.best[t.id]!=null).length;
    return `<section class="block" id="lv-${L}" aria-labelledby="h-${L}">
    <div class="block-head"><h2 id="h-${L}">${L}</h2><p>${LEVEL_DESC[L]||""}</p><span class="count">${done} de ${ts.length} hechos</span></div>
    <ul class="rows">${ts.map(t=>{ const b=S.best[t.id];
      return `<li><button class="row-btn" data-text="${t.id}"><span class="row-title" lang="${LANG.htmlLang}">${esc(t.title)}</span>
        <span class="row-meta">${b!=null?`Mejor <b class="num">${b}/20</b> ${gradeTag(pct(b,20))}`:`<span class="muted">Sin hacer</span>`}</span></button></li>`; }).join("")}</ul>
  </section>`; }).join("")}`;
  m.querySelectorAll("[data-text]").forEach(b=>b.onclick=()=>{ const t=TEXTS.find(x=>x.id===b.dataset.text); openText(t,"text"); });
}
function openText(t, type){
  session = {kind:"text",type,t,parts:buildCTest(t.text),answers:[],checked:false,timed:session&&session.timedPref||false,timedPref:session&&session.timedPref||false,left:300};
  if(type==="custom") view="custom";
  render(); window.scrollTo(0,0);
  if(session.timed) startTextTimer();
}
function startTextTimer(){ clearTimer(); session.left=300; paintClock(300,300); timer=setInterval(()=>{ if(!session||session.kind!=="text"||session.checked||!session.timed){clearTimer();return;} session.left--; paintClock(session.left,300); if(session.left<=0){ toast("Tiempo agotado"); checkText(); } },1000); }
function textSession(m){
  const s = session, t = s.t, n = gapCount(s.parts);
  const best = s.type==="text" ? S.best[t.id] : (S.custom[t.ci]||{}).best;
  let res = "";
  if(s.checked){
    const r = s.result, p=pct(r.ok,r.total);
    res = `<div class="result">${gradeMark(r.ok, r.total, `${p} % de aciertos · +${s.gained} puntos`)}
    <p class="result-note">${r.missed.length?`Las ${r.missed.length} palabras falladas se guardaron en Repaso.`:"Texto perfecto."}</p>
    <div class="actions"><button class="btn" id="again">Repetir texto</button><button class="btn ghost" id="back">${s.type==="custom"?"Crear otro texto":"Elegir otro texto"}</button>${r.missed.length?`<button class="btn ghost" data-view="review">Ir a Repaso</button>`:""}</div></div>`;
  }
  m.innerHTML = `<article class="sheet${s.checked?" marked":""}">
    <div class="sheet-meta">${lvBadge(t.level)}<span>${n} huecos</span>${best!=null?`<span>Mejor <b class="num">${best}/${n}</b></span>`:""}
      ${s.checked?"":`<label class="switch"><input type="checkbox" id="timedT" ${s.timed?"checked":""}><span>Cronómetro 5 min</span></label>${s.timed?`<span class="timer" data-timer>5:00</span>`:""}`}</div>
    <h1 class="sheet-title" lang="${LANG.htmlLang}">${esc(t.title)}</h1>
    ${s.checked?"":`<p class="sheet-help">Completa la segunda mitad de cada palabra cortada. Enter salta al siguiente hueco.</p>`}
    ${res}
    <div class="ctext ruled" lang="${LANG.htmlLang}">${renderCTest(s.parts,s.answers,s.checked)}</div>
    ${s.checked?"":umlautBar(`<button class="btn" id="check">Comprobar</button>`)+`<div class="actions quiet"><button class="btn ghost small" id="back">Salir sin corregir</button></div>`}
  </article>`;
  if(s.timed && !s.checked) paintClock(s.left,300);
  const tt=$("#timedT"); if(tt) tt.onchange=()=>{ s.answers=readAnswers(); s.timed=tt.checked; s.timedPref=tt.checked; render(); if(s.timed) startTextTimer(); else clearTimer(); };
  const c=$("#check"); if(c) c.onclick=checkText;
  const a=$("#again"); if(a) a.onclick=()=>{ const keep=s.timedPref; session={...s,answers:[],checked:false,left:300,timed:keep,timedPref:keep}; render(); window.scrollTo(0,0); if(keep) startTextTimer(); };
  const b=$("#back"); if(b) b.onclick=()=>{ clearTimer(); session=null; render(); window.scrollTo(0,0); };
}
function checkText(){
  const s=session; clearTimer();
  s.answers = readAnswers();
  const r = scoreParts(s.parts, s.answers);
  s.result=r; s.checked=true;
  const bonus = r.total && r.ok/r.total>=0.75 ? 5 : 0;
  s.gained = r.ok + bonus;
  S.xp += s.gained;
  addErrors(r.missed, s.t.level);
  if(s.type==="text") S.best[s.t.id] = Math.max(S.best[s.t.id]||0, r.ok);
  if(s.type==="custom" && s.t.ci!=null && S.custom[s.t.ci]) S.custom[s.t.ci].best = Math.max(S.custom[s.t.ci].best||0, r.ok);
  S.history.push({type:s.type,label:s.t.title,level:s.t.level,correct:r.ok,total:r.total,date:new Date().toISOString()});
  markDay(); save(); document.body.classList.remove("typing"); render(); window.scrollTo(0,0);
}
