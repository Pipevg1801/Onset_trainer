/* OnSet trainer: navegación, eventos globales e inicio. Se carga al final. */
"use strict";

/* =========================================================
   NAVEGACIÓN
   Las secciones de Gramática y Test solo aparecen si el
   paquete del idioma las trae.
   ========================================================= */
const HAS_GRAMMAR = typeof DRILLS!=="undefined" && typeof LESSONS!=="undefined";
const HAS_QUIZ = typeof QUIZ!=="undefined";
const HAS_VOCAB = typeof VOCAB_DECKS!=="undefined";
const HAS_LISTEN = typeof LISTENING!=="undefined";
const CTEST = !!LANG.ctest && typeof TEXTS!=="undefined";
const VIEWS = [["dash","Panel"],["sim","Simulacro"],["practice","Práctica"],["drills","Gramática"],["vocab","Vocabulario"],["listen","Comprensión oral"],["quiz","Test"],["review","Repaso"],["custom","Mi texto"],["plan","Plan"]]
  .filter(([k])=> ({sim:CTEST,practice:CTEST,review:CTEST,custom:CTEST,drills:HAS_GRAMMAR,quiz:HAS_QUIZ,vocab:HAS_VOCAB,listen:HAS_LISTEN})[k] ?? true);
const TAB_KEYS = (CTEST ? ["dash","sim","practice","drills"] : ["dash","drills","vocab","listen"]).filter(k=>VIEWS.some(v=>v[0]===k));
const TAB_LABEL = {listen:"Escucha",vocab:"Fichas"};
let view = "dash", session = null, timer = null;
function clearTimer(){ if(timer){ clearInterval(timer); timer=null; } showClock(false); }
function go(v){ clearTimer(); if(typeof stopDoc==="function") stopDoc(); session=null; view=v; closeMore(); render(); window.scrollTo(0,0); }

const navBtn = ([k,l],short) => `<button class="navbtn" data-view="${k}" ${view===k?'aria-current="page"':""}>${short&&TAB_LABEL[k]||l}</button>`;
/* Selector de idioma siempre visible: botones DE / FR. Cambiar recarga la app con el otro paquete. */
function langSwitch(cls){
  const codes = Object.keys(LANGS); if(codes.length<2) return "";
  return `<div class="langswitch ${cls||""}" role="group" aria-label="Idioma que entrenas">${codes.map(c=>`<button type="button" data-lang="${c}" aria-pressed="${c===LANG.code}" title="${esc(LANGS[c].name)} · ${esc(LANGS[c].exam)}"><span aria-hidden="true">${esc(LANGS[c].short)}</span><span class="sr">${esc(LANGS[c].name)}</span></button>`).join("")}</div>`;
}
function langPicker(){
  const codes = Object.keys(LANGS);
  if(codes.length<2) return `<p class="lang-one"><span>Idioma</span> ${esc(LANG.name)}</p>`;
  return `<div class="lang-pick"><span>Idioma que entrenas</span>${langSwitch("wide")}<p class="lang-exam">${esc(LANG.name)} · ${esc(LANG.exam)}</p></div>`;
}
const footHtml = () => `<p class="foot-note">Tu progreso de ${esc(LANG.nameLower)} se guarda en este navegador.</p>
  <div class="foot-actions"><button class="btn ghost small" data-act="export">Exportar progreso</button><button class="btn ghost small" data-act="import">Importar</button></div>
  <button class="linkbtn danger" data-act="reset">Borrar mi progreso</button>`;

function renderNav(){
  const label = (VIEWS.find(v=>v[0]===view)||VIEWS[0])[1];
  $("#appbarSub").textContent = LANG.name+" · "+label;
  $("#railExam").textContent = "Entrenador "+LANG.exam;
  document.title = "OnSet trainer · "+LANG.name+": "+label;
  $("#navRail").innerHTML = VIEWS.map(v=>navBtn(v)).join("");
  const inMore = !TAB_KEYS.includes(view);
  $("#navTabs").innerHTML = VIEWS.filter(v=>TAB_KEYS.includes(v[0])).map(v=>navBtn(v,true)).join("")
    + `<button class="navbtn" id="moreBtn" aria-haspopup="dialog" ${inMore?'aria-current="page"':""}>Más${inMore?`<span class="sr">: ${esc(label)}</span>`:""}</button>`;
  $("#navMore").innerHTML = VIEWS.filter(v=>!TAB_KEYS.includes(v[0])).map(v=>navBtn(v)).join("");
  $("#moreBtn").onclick = openMore;
}
function renderChrome(){
  $("#langRail").innerHTML = langPicker();
  $("#langMore").innerHTML = langPicker();
  $("#langBar").innerHTML = langSwitch();
  $("#footRail").innerHTML = footHtml();
  $("#footMore").innerHTML = footHtml();
}
function render(){
  renderNav();
  const m = $("#main");
  ({dash:vDash,sim:vSim,practice:vPractice,drills:vDrills,quiz:vQuiz,review:vReview,custom:vCustom,vocab:vVocab,listen:vListen,plan:vPlan})[view](m);
  const first = m.querySelector("input[data-gap]");
  if(first && session && !session.checked && !isTouch()) setTimeout(()=>first.focus({preventScroll:true}),30);
}
const isTouch = () => matchMedia("(pointer:coarse)").matches;

/* Reloj compartido: la cabecera móvil y la hoja muestran el mismo tiempo. */
function showClock(on){ document.querySelectorAll(".appbar-clock").forEach(el=>el.hidden=!on); const tb=$("#tbar"); if(tb) tb.hidden=!on; }
function paintClock(left, total){
  const l=Math.max(0,left), txt=Math.floor(l/60)+":"+String(l%60).padStart(2,"0");
  document.querySelectorAll("[data-timer]").forEach(el=>{ el.textContent=txt; el.classList.toggle("low",l<=60); el.setAttribute("aria-label","Quedan "+txt); });
  const b=$("#tbar i"); if(b) b.style.width=(l/total*100)+"%";
  showClock(true);
}

/* Panel «Más» (móvil) */
function openMore(){ const d=$("#more"); if(!d.open){ d.showModal(); } }
function closeMore(){ const d=$("#more"); if(d && d.open) d.close(); }
$("#moreClose").onclick = closeMore;
$("#more").addEventListener("click", e=>{ if(e.target.id==="more") closeMore(); });

/* =========================================================
   TECLADO EN PANTALLA: en móvil la barra de letras sube sobre
   el teclado del teléfono y la barra de pestañas se oculta.
   ========================================================= */
function syncKeyboard(){
  const vv = window.visualViewport; if(!vv) return;
  const kb = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
  document.documentElement.style.setProperty("--kb", kb+"px");
  document.body.classList.toggle("kb-open", kb>120);
}
if(window.visualViewport){ visualViewport.addEventListener("resize", syncKeyboard); visualViewport.addEventListener("scroll", syncKeyboard); }

/* =========================================================
   EVENTOS GLOBALES
   ========================================================= */
let lastInput = null;
document.addEventListener("focusin", e=>{ if(e.target.matches("input[data-gap]")){ lastInput=e.target; document.body.classList.add("typing"); } });
document.addEventListener("focusout", e=>{ if(e.target.matches("input[data-gap]")) setTimeout(()=>{ if(!document.activeElement || !document.activeElement.matches("input[data-gap], .umlauts button")) document.body.classList.remove("typing"); },60); });
document.addEventListener("mousedown", e=>{ if(e.target.closest(".umlauts button")) e.preventDefault(); });
document.addEventListener("pointerdown", e=>{ if(e.target.closest(".umlauts button")) e.preventDefault(); });
document.addEventListener("click", e=>{
  const u = e.target.closest(".umlauts button");
  if(u){ const inp = lastInput && document.body.contains(lastInput) ? lastInput : document.querySelector("input[data-gap]"); if(!inp) return;
    const ch=u.dataset.ch, s=inp.selectionStart??inp.value.length, en=inp.selectionEnd??s;
    if(inp.value.length - (en-s) >= inp.maxLength) return;
    inp.value = inp.value.slice(0,s)+ch+inp.value.slice(en); inp.focus(); inp.setSelectionRange(s+1,s+1); return; }
  const lb = e.target.closest("[data-lang]");
  if(lb){ if(lb.dataset.lang!==LANG.code){ if(timer && !confirm("Tienes un ejercicio con tiempo en curso. ¿Cambiar de idioma igualmente?")) return; setLang(lb.dataset.lang); } return; }
  const a = e.target.closest("[data-act]");
  if(a){ const k=a.dataset.act;
    if(k==="export") exportProgress();
    else if(k==="import") $("#importFile").click();
    else if(k==="reset" && confirm("¿Borrar todo tu progreso de "+LANG.nameLower+"? Esto no se puede deshacer.")){ S=blank(); save(); go("dash"); toast("Progreso borrado"); }
    return; }
  const v = e.target.closest("[data-view]");
  if(v){ go(v.dataset.view); return; }
});
document.addEventListener("change", e=>{
  if(e.target.matches("select.choice")) easyChoose(e.target);
});
document.addEventListener("keydown", e=>{
  if(view==="quiz" && session && session.kind==="quiz" && !session.done && !e.target.matches("input,textarea,select")){
    if(/^[1-4]$/.test(e.key)){ quizPick(+e.key-1); return; }
    if(e.key==="Enter" && session.picked[session.i]!==undefined){ e.preventDefault(); quizNext(); return; }
  }
  if(view==="vocab" && session && session.kind==="cards" && !e.target.matches("input,textarea,select")){
    if(e.key===" " && !session.flipped){ e.preventDefault(); flipCard(); return; }
    if(session.flipped && (e.key==="1"||e.key==="2")){ gradeCard(e.key==="2"); return; }
  }
  if(e.key==="Enter" && e.target.matches("input[data-gap]")){
    e.preventDefault();
    const all=[...document.querySelectorAll("input[data-gap]")]; const i=all.indexOf(e.target);
    if(all[i+1]) all[i+1].focus(); else { const c=$("#check")||$("#nextText"); if(c) c.focus(); }
  }
});
$("#importFile").onchange=e=>{ const f=e.target.files[0]; if(f) importProgress(f); e.target.value=""; };

document.documentElement.lang = "es";
/* Carga ya la letra del bolígrafo rojo para que la primera corrección no parpadee. */
if(document.fonts && document.fonts.load) document.fonts.load('700 1em Kalam').catch(()=>{});
loadLocal();
renderChrome();
render();
