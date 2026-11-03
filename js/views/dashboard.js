/* OnSet trainer: vista Panel */
"use strict";

/* =========================================================
   PANEL: una página del cuaderno. Arriba el nivel (si el examen
   es un C-Test) y la nota del profesor con el siguiente paso;
   debajo, el boletín con las cifras.
   ========================================================= */
function vDash(m){
  const recent = S.history.slice(-10);
  const acc = recent.length ? pct(recent.reduce((a,h)=>a+h.correct,0), recent.reduce((a,h)=>a+h.total,0)) : null;
  const masteryRows = [...(HAS_GRAMMAR?Object.entries(DRILLS):[]),...(HAS_QUIZ?Object.entries(QUIZ).map(([k,q])=>["q_"+k,q]):[])];
  const report = [["Puntos", S.xp],["Racha", `${streak()} <small>${streak()===1?"día":"días"}</small>`],["Precisión <small>(últimas 10)</small>", acc===null?"—":acc+" %"]];
  let top = "";
  if(CTEST){
    const est = estimate(), pos = est ? est.pos : 0;
    const lvl = est ? (pos<1 && est.src==="sim" ? "A1" : posLabel(pos)) : "—";
    const sub = !est ? "Haz un texto de práctica o un simulacro para calcularlo."
      : est.src==="sim" ? (est.n===1 ? `Tu último simulacro: ${est.score} de 160 puntos.` : `Media de tus últimos ${est.n} simulacros: ${est.score} de 160 puntos.`)
      : "Estimado con tus textos de práctica. Un simulacro lo hace más preciso.";
    const sims = S.history.filter(h=>h.type==="sim");
    report.push(["Mejor simulacro", sims.length ? Math.max(...sims.map(h=>h.correct))+"<small>/160</small>" : "—"]);
    top = `<section class="level" aria-labelledby="h-level">
      <h2 id="h-level" class="level-line"><span class="level-v">${lvl}</span><span class="level-k">nivel estimado<span class="level-sub">${esc(sub)}</span></span></h2>
      <div class="ruler" role="img" aria-label="${est?`Tu nivel estimado está en ${lvl}.`:"Aún sin nivel estimado."} Meta: B1 como mínimo, B2 ideal.">
        <div class="ruler-track"><i style="width:${est?pos/5*100:0}%"></i>${est?`<span class="you" style="left:${Math.max(2,Math.min(98,pos/5*100))}%">Tú</span>`:""}
          <span class="goal" style="left:40%"></span><span class="goal" style="left:60%"></span></div>
        <div class="ruler-labels">${LEVELS.map((L,i)=>`<span class="${est && Math.floor(pos)>=i?"on":""}">${L}</span>`).join("")}</div>
        <p class="ruler-goal"><span class="goal-key"></span>Meta: B1 como mínimo, B2 ideal.</p>
      </div></section>`;
  } else {
    if(HAS_VOCAB){ const all=VOCAB_DECKS.flatMap(d=>d.cards.map(c=>cardState(cardId(d,c)))); report.push(["Fichas sabidas", `${all.filter(x=>x&&x.b>=3).length}<small>/${all.length}</small>`],["Fichas para hoy", allDue()]); }
    if(HAS_LISTEN){ const done=LISTENING.filter(d=>S.listen&&S.listen[d.id]!=null); report.push(["Comprensión oral", done.length?pct(done.reduce((a,d)=>a+S.listen[d.id],0), done.reduce((a,d)=>a+d.questions.length,0))+" %<small> · "+done.length+"/"+LISTENING.length+" documentos</small>":"—"]); }
  }
  m.innerHTML = `
  <header class="pagehead"><h1>${CTEST?"Tu camino al "+esc(LANG.exam):"Tu preparación para el "+esc(LANG.exam)}</h1></header>
  ${top}
  ${nextStep()}
  <section class="block" aria-labelledby="h-report"><h2 id="h-report">Tu boletín</h2>
    <dl class="report">${report.map(([k,v])=>`<div><dt>${k}</dt><dd class="num">${v}</dd></div>`).join("")}</dl></section>
  <div class="split">
    <section class="block" aria-labelledby="h-chart"><h2 id="h-chart">Resultados recientes</h2>${chart()}</section>
    <section class="block" aria-labelledby="h-today"><h2 id="h-today">Hoy</h2>${todayBlock()}
      ${masteryRows.length?`<h3>Dominio de gramática</h3>
      <ul class="mastery">${masteryRows.map(([k,d])=>{ const r=S.drills[k]||[]; const p=r.length?pct(r.filter(Boolean).length,r.length):0; return `<li><span>${d.name}</span><div class="meter thin"><i style="width:${p}%"></i></div><span class="num small">${r.length?p+" %":"—"}</span></li>`; }).join("")}</ul>`:""}
    </section>
  </div>
  <section class="block" aria-labelledby="h-act"><h2 id="h-act">Actividad</h2>
    ${S.history.length ? `<ul class="rows">${S.history.slice(-8).reverse().map(h=>`<li><span class="row-title">${esc(h.label)} ${lvBadge(h.level)}</span><span class="row-meta"><b class="num">${h.correct}/${h.total}</b> ${gradeTag(pct(h.correct,h.total))}</span></li>`).join("")}</ul>`
      : `<div class="empty"><p>Aún no hay actividad.</p></div>`}
  </section>
  <p class="fineprint">${CTEST?`Entrena solo lo que mide el examen: completar palabras en textos cortos, con la terminación y la ortografía exactas, en 5 minutos por texto. Las bandas de nivel son orientativas (sobre 160 puntos: A2 desde 50, B1 desde 80, B2 desde 110, C1 desde 135); no son los cortes oficiales. El resultado oficial lo da el ${esc(LANG.exam)} real.`
    :`Este entrenador cubre gramática, vocabulario y comprensión oral. La producción escrita y oral del examen se practican fuera de la app (el Plan te propone tareas). No hay nivel estimado porque estas actividades no equivalen a la puntuación oficial.`}
    Pruebas de muestra oficiales: <a href="${LANG.examUrl}" target="_blank" rel="noopener">${LANG.examUrl.replace(/^https?:\/\/(www\.)?/,"").replace(/\/.*$/,"")}</a>.</p>`;
}
function todayBlock(){
  const td = S.history.filter(h=>h.date.slice(0,10)===today());
  if(CTEST){ const g=td.filter(h=>["text","sim","custom","easy","review"].includes(h.type)).reduce((a,h)=>a+h.total,0);
    return `<p class="small muted">Meta diaria: 60 huecos (unos 3 textos).</p>${meterRow(g,60,"huecos")}`; }
  const cards = td.filter(h=>h.type==="vocab").reduce((a,h)=>a+h.total,0), ex = td.filter(h=>h.type==="drill").reduce((a,h)=>a+h.total,0), docs = td.filter(h=>h.type==="listen").length;
  return `<p class="small muted">Meta diaria: 20 fichas, 20 ejercicios y 1 documento oral.</p>${meterRow(cards,20,"fichas")}${meterRow(ex,20,"ejercicios")}${meterRow(docs,1,"documento oral")}`;
}
const meterRow = (v,goal,label) => `<div class="meter" role="meter" aria-valuemin="0" aria-valuemax="${goal}" aria-valuenow="${Math.min(goal,v)}" aria-label="${label} de hoy" style="margin-top:10px"><i style="width:${Math.min(100,pct(v,goal))}%"></i></div><p class="small"><b class="num">${v}</b> de ${goal} ${label}</p>`;

function nextStep(){
  let t, v, b;
  const weakDrill = HAS_GRAMMAR && Object.entries(DRILLS).map(([k,d])=>{const r=S.drills[k]||[]; return {k,d,n:r.length,p:r.length?r.filter(Boolean).length/r.length:0};}).sort((a,b)=>a.p-b.p)[0];
  if(CTEST){
    const texts = S.history.filter(h=>h.type==="text");
    const lastSim = S.history.filter(h=>h.type==="sim").slice(-1)[0];
    if(!S.history.length){ t="Empieza por un texto A1 para calentar y conocer el formato de los huecos."; v="practice"; b="Ir a Práctica"; }
    else if(S.errors.length>=15){ t=`Tienes ${S.errors.length} palabras falladas guardadas. Repasarlas es la forma más rápida de subir puntos.`; v="review"; b="Repasar errores"; }
    else if(weakDrill && weakDrill.p<0.7){ t=`Tu punto débil en gramática es «${weakDrill.d.name}». Una ronda de 10 frases te llevará 3 minutos.`; v="drills"; b="Practicar gramática"; }
    else if(texts.length>=4 && (!lastSim || Date.now()-new Date(lastSim.date).getTime()>3*864e5)){ t="Hace tiempo que no haces un simulacro completo. Mide tu progreso con 8 textos cronometrados."; v="sim"; b="Hacer simulacro"; }
    else { t="Sigue con textos del siguiente nivel. Cuando superes el 70 % en un nivel, pasa al siguiente."; v="practice"; b="Ir a Práctica"; }
  } else {
    const due = HAS_VOCAB ? allDue() : 0;
    const undone = HAS_LISTEN ? LISTENING.filter(d=>!(S.listen&&S.listen[d.id]!=null)) : [];
    if(!S.history.length && HAS_LISTEN){ t=`Empieza por un documento de comprensión oral B2: así sabrás de dónde partes.`; v="listen"; b="Ir a Comprensión oral"; }
    else if(due>=5){ t=`Tienes ${due} fichas pendientes. Repasarlas hoy evita que se te olviden.`; v="vocab"; b="Repasar fichas"; }
    else if(weakDrill && weakDrill.n && weakDrill.p<0.7){ t=`Tu punto débil en gramática es «${weakDrill.d.name}». Haz una ronda de 10 frases.`; v="drills"; b="Practicar gramática"; }
    else if(undone.length){ t=`Te quedan ${undone.length} documentos orales por hacer. Prueba «${undone[0].title}».`; v="listen"; b="Escuchar"; }
    else { t="Añade fichas nuevas de un tema que aún no domines y repite los documentos C1."; v="vocab"; b="Ir a Vocabulario"; }
  }
  return `<section class="next" aria-labelledby="h-next"><h2 id="h-next">Siguiente paso</h2><p class="pen-note">${esc(t)}</p><button class="btn" data-view="${v}">${b}</button></section>`;
}
function chart(){
  const types = CTEST ? ["text","sim","custom"] : ["drill","listen","vocab"];
  const h = S.history.filter(x=>types.includes(x.type)).slice(-12);
  if(h.length<2) return `<div class="empty"><p>Completa al menos 2 actividades para ver tu evolución.</p></div>`;
  const W=460,H=200,P=30, step=(W-P*2)/(h.length-1), sq = CTEST ? "sim" : "listen";
  const pts = h.map((x,i)=>[P+i*step, H-P-(pct(x.correct,x.total)/100)*(H-P*2)]);
  const grid = [0,50,100].map(v=>{const y=H-P-(v/100)*(H-P*2); return `<line x1="${P}" x2="${W-P}" y1="${y}" y2="${y}" class="c-grid"/><text x="${P-8}" y="${y+4}" text-anchor="end" class="c-lab">${v}</text>`;}).join("");
  const y75 = H-P-(0.75)*(H-P*2);
  return `<figure class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Porcentaje de aciertos en las últimas ${h.length} actividades">${grid}
   <line x1="${P}" x2="${W-P}" y1="${y75}" y2="${y75}" class="c-goal"/><text x="${W-P}" y="${y75-6}" text-anchor="end" class="c-lab red">75 %</text>
   <polyline class="c-line" points="${pts.map(p=>p.join(",")).join(" ")}"/>
   ${pts.map((p,i)=>h[i].type===sq?`<rect x="${p[0]-6}" y="${p[1]-6}" width="12" height="12" class="c-sim"><title>${esc(h[i].label)}: ${pct(h[i].correct,h[i].total)} %</title></rect>`:`<circle cx="${p[0]}" cy="${p[1]}" r="4.5" class="c-pt"><title>${esc(h[i].label)}: ${pct(h[i].correct,h[i].total)} %</title></circle>`).join("")}
  </svg><figcaption>% de aciertos. <span class="key-pt"></span> ${CTEST?"práctica":"gramática y fichas"} <span class="key-sim"></span> ${CTEST?"simulacro":"comprensión oral"}. La línea roja marca el 75 %.</figcaption></figure>`;
}
