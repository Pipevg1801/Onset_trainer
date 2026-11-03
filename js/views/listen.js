/* OnSet trainer: vista Comprensión oral */
"use strict";

/* =========================================================
   COMPRENSIÓN ORAL
   El paquete define LISTENING = [{id, level, title, kind, intro,
     speakers:["Nombre",…], script:[[persona, frase],…],
     questions:[{q, options:[…], ans:índice, expl}]}].
   El audio lo lee la voz del navegador, frase por frase.
   ========================================================= */
let onVoices = null;
function vListen(m){
  if(session && session.kind==="listen") return listenSession(m);
  onVoices = null;
  const levels = [...new Set(LISTENING.map(d=>d.level))];
  m.innerHTML = `<header class="pagehead"><h1>Comprensión oral</h1>
  <p class="lede">Documentos como los del ${esc(LANG.exam)}: entrevistas, debates, crónicas de radio. Lee las preguntas, escucha el documento (en el examen lo oyes una o dos veces) y responde. Después puedes leer la transcripción y volver a escuchar cada frase.</p></header>
  ${!canSpeak()?`<p class="notice">Tu navegador no puede leer audio en voz alta. Puedes hacer los ejercicios leyendo la transcripción, pero para entrenar el oído usa Chrome, Edge o Safari.</p>`:""}
  ${levels.map(L=>`<section class="block" aria-labelledby="h-l-${L}"><div class="block-head"><h2 id="h-l-${L}">${L}</h2><span class="count">${LISTENING.filter(d=>d.level===L&&S.listen&&S.listen[d.id]!=null).length} de ${LISTENING.filter(d=>d.level===L).length} hechos</span></div>
  <ul class="rows">${LISTENING.filter(d=>d.level===L).map(d=>{ const b=S.listen&&S.listen[d.id];
    return `<li><button class="row-btn" data-doc="${d.id}"><span class="row-title"><span lang="${LANG.htmlLang}">${esc(d.title)}</span><span class="row-sub">${esc(d.kind)} · ${d.questions.length} preguntas · ${docMinutes(d)} min</span></span>
    <span class="row-meta">${b!=null?`Mejor <b class="num">${b}/${d.questions.length}</b> ${gradeTag(pct(b,d.questions.length))}`:`<span class="muted">Sin hacer</span>`}</span></button></li>`; }).join("")}</ul></section>`).join("")}`;
  m.querySelectorAll("[data-doc]").forEach(b=>b.onclick=()=>{ session={kind:"listen",d:LISTENING.find(x=>x.id===b.dataset.doc),plays:0,playing:false,line:-1,rate:1,answers:[],checked:false,transcript:false}; render(); window.scrollTo(0,0); });
}
const docMinutes = d => Math.max(1, Math.round(d.script.reduce((a,[,t])=>a+t.split(/\s+/).length,0)/140));
function listenSession(m){
  const s=session, d=s.d;
  onVoices = () => { if(session===s) render(); };
  const noVoice = canSpeak() && !hasVoice();
  let ok=0;
  const qs = d.questions.map((q,i)=>{
    const v=s.answers[i];
    if(s.checked && v===q.ans) ok++;
    return `<li class="lq"><p class="lq-q" lang="${LANG.htmlLang}">${esc(q.q)}</p>
    <div class="lq-opts" role="radiogroup" aria-label="Pregunta ${i+1}">${q.options.map((o,j)=>{ const cls=!s.checked?"":j===q.ans?"ok":(j===v?"bad":"");
      return `<label class="opt block-opt ${cls}"><input type="radio" name="lq${i}" value="${j}" ${v===j?"checked":""} ${s.checked?"disabled":""}><span lang="${LANG.htmlLang}">${esc(o)}</span></label>`; }).join("")}</div>
    ${s.checked&&v!==q.ans?`<p class="expl">${esc(q.expl)}</p>`:""}</li>`;
  }).join("");
  const res = s.checked ? `<div class="result">${gradeMark(ok, d.questions.length, `${s.plays} ${s.plays===1?"escucha":"escuchas"} · +${ok*2} puntos`)}
    <div class="actions"><button class="btn" id="again">Repetir el documento</button><button class="btn ghost" id="back">Elegir otro documento</button></div></div>` : "";
  m.innerHTML = `<button class="backlink" id="toList">Comprensión oral</button>
  <article class="sheet${s.checked?" marked":""}">
    <h1 class="sheet-title" lang="${LANG.htmlLang}">${esc(d.title)}</h1>
    <div class="sheet-meta">${lvBadge(d.level)}<span>${esc(d.kind)}</span><span>${docMinutes(d)} min de audio</span></div>
    ${res}
    <p class="sheet-help">${esc(d.intro)}</p>
    <div class="player" role="group" aria-label="Reproductor">
      ${canSpeak()&&!noVoice?`<button class="btn play" id="play">${s.playing?"Detener":s.plays?"Escuchar otra vez":"Escuchar el documento"}</button>
      <div class="player-info"><span class="plays">Escuchas: <b class="num">${s.plays}</b>${s.plays>=2&&!s.checked?` <span class="tag bad">en el examen ya no lo oirías más</span>`:""}</span>
        <div class="meter thin" aria-hidden="true"><i id="lineBar" style="width:${s.line<0?0:pct(s.line+1,d.script.length)}%"></i></div></div>
      <div class="seg small" role="group" aria-label="Velocidad"><button type="button" data-rate="1" aria-pressed="${s.rate===1}">Normal</button><button type="button" data-rate="0.85" aria-pressed="${s.rate===0.85}">Más lenta</button></div>`
      :`<p class="notice">${noVoice?`No encuentro una voz en ${esc(LANG.nameLower)} en tu dispositivo. Instálala en los ajustes de voz del sistema, o usa la transcripción.`:"Tu navegador no puede leer audio."} <button class="linkbtn" id="showT">Leer la transcripción</button></p>`}
    </div>
    <h2>Preguntas</h2>
    <ol class="lqs">${qs}</ol>
    ${s.checked?"":`<div class="actions"><button class="btn" id="check">Comprobar respuestas</button><span class="small muted">Puedes responder mientras escuchas.</span></div>`}
    <details class="transcript" ${s.transcript||s.checked?"open":""}><summary>Transcripción${s.checked?"":" (mejor después de responder)"}</summary>
      <div class="script" lang="${LANG.htmlLang}">${d.script.map(([who,t],i)=>`<p class="${i===s.line?"now":""}">${d.speakers&&d.speakers.length>1?`<b class="who">${esc(d.speakers[who]||"")}</b> `:""}<button type="button" class="say" data-line="${i}" title="Escuchar esta frase">${esc(t)}</button></p>`).join("")}</div>
    </details>
  </article>`;
  const p=$("#play"); if(p) p.onclick=()=>{ if(s.playing){ stopDoc(); render(); } else playDoc(); };
  m.querySelectorAll("[data-rate]").forEach(b=>b.onclick=()=>{ s.rate=+b.dataset.rate; render(); });
  m.querySelectorAll('input[type=radio][name^="lq"]').forEach(r=>r.onchange=()=>{ s.answers[+r.name.slice(2)]=+r.value; });
  m.querySelectorAll("[data-line]").forEach(b=>b.onclick=()=>{ stopDoc(); const [who,t]=d.script[+b.dataset.line]; speak(t,{rate:s.rate,who}); });
  const st=$("#showT"); if(st) st.onclick=()=>{ s.transcript=true; render(); };
  const c=$("#check"); if(c) c.onclick=()=>{
    const good=d.questions.filter((q,i)=>s.answers[i]===q.ans).length;
    s.checked=true; stopDoc();
    S.listen=S.listen||{}; S.listen[d.id]=Math.max(S.listen[d.id]||0, good);
    S.xp+=good*2;
    S.history.push({type:"listen",label:"Oral: "+d.title,level:d.level,correct:good,total:d.questions.length,date:new Date().toISOString()});
    markDay(); save(); render(); window.scrollTo(0,0);
  };
  const a=$("#again"); if(a) a.onclick=()=>{ session={...s,plays:0,playing:false,line:-1,answers:[],checked:false,transcript:false}; render(); window.scrollTo(0,0); };
  const b=$("#back"), tl=$("#toList");
  [b,tl].forEach(x=>{ if(x) x.onclick=()=>{ stopDoc(); session=null; render(); window.scrollTo(0,0); }; });
}
function playDoc(){
  const s=session, d=s.d; stopSpeech();
  s.playing=true; s.plays++; s.line=-1; render();
  d.script.forEach(([who,t],i)=>{
    const u=utter(t,{rate:s.rate,who});
    u.onstart=()=>{ if(session!==s) return; s.line=i; const bar=$("#lineBar"); if(bar) bar.style.width=pct(i+1,d.script.length)+"%"; document.querySelectorAll(".script p").forEach((p,k)=>p.classList.toggle("now",k===i)); };
    if(i===d.script.length-1) u.onend=()=>{ if(session!==s) return; s.playing=false; s.line=-1; render(); };
    speechSynthesis.speak(u);
  });
}
function stopDoc(){ const s=session; stopSpeech(); if(s && s.kind==="listen"){ s.playing=false; s.line=-1; } }
