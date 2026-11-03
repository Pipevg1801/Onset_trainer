/* OnSet trainer: vista Panel */
"use strict";

/* =========================================================
   PANEL
   ========================================================= */
function vDash(m){
  const est = estimate();
  const pos = est ? est.pos : 0;
  const lvl = est ? (pos<1 && est.src==="sim" ? "A1" : posLabel(pos)) : "—";
  const sub = !est ? "Haz un texto de práctica o un simulacro para calcular tu nivel."
    : est.src==="sim" ? (est.n===1 ? `Tu último simulacro: ${est.score} de 160 puntos.` : `Media de tus últimos ${est.n} simulacros: ${est.score} de 160 puntos.`)
    : "Estimación a partir de tus textos de práctica. Un simulacro la hace más precisa.";
  const recent = S.history.slice(-10);
  const acc = recent.length ? pct(recent.reduce((a,h)=>a+h.correct,0), recent.reduce((a,h)=>a+h.total,0)) : null;
  const sims = S.history.filter(h=>h.type==="sim");
  const bestSim = sims.length ? Math.max(...sims.map(h=>h.correct)) : null;
  const todayGaps = S.history.filter(h=>h.date.slice(0,10)===today()).reduce((a,h)=>a+h.total,0);

  const lastSims = sims.slice(-8);
  const masteryRows = [...(HAS_GRAMMAR?Object.entries(DRILLS):[]),...(HAS_QUIZ?Object.entries(QUIZ).map(([k,q])=>["q_"+k,q]):[])];
  m.innerHTML = `
  <header class="pagehead"><h1>Tu camino al ${esc(LANG.exam)}</h1>
  <p class="lede">Entrena solo lo que mide el examen: completar palabras en textos cortos, con la terminación y la ortografía exactas, en 5 minutos por texto.</p></header>

  <section class="level" aria-labelledby="h-level">
    <div class="level-head">
      <div><h2 id="h-level" class="level-k">Nivel estimado</h2><p class="level-v">${lvl}</p></div>
      <p class="level-sub">${esc(sub)}</p>
    </div>
    <div class="ruler" role="img" aria-label="${est?`Tu nivel estimado está en ${lvl}. Meta: B1 como mínimo, B2 ideal.`:"Aún sin nivel estimado. Meta: B1 como mínimo, B2 ideal."}">
      <div class="ruler-track"><i style="width:${est?pos/5*100:0}%"></i>${est?`<span class="you" style="left:${Math.max(2,Math.min(98,pos/5*100))}%">Tú</span>`:""}
        <span class="goal" style="left:40%"></span><span class="goal" style="left:60%"></span></div>
      <div class="ruler-labels">${LEVELS.map((L,i)=>`<span class="${est && Math.floor(pos)>=i?"on":""}">${L}</span>`).join("")}</div>
      <p class="ruler-goal"><span class="goal-key"></span>Meta: B1 como mínimo, B2 ideal.</p>
    </div>
    <dl class="stats">
      <div><dt>Puntos</dt><dd class="num">${S.xp}</dd></div>
      <div><dt>Racha</dt><dd class="num">${streak()} <small>${streak()===1?"día":"días"}</small></dd></div>
      <div><dt>Precisión <small>(últimas 10)</small></dt><dd class="num">${acc===null?"—":acc+" %"}</dd></div>
      <div><dt>Mejor simulacro</dt><dd class="num">${bestSim===null?"—":bestSim+"<small>/160</small>"}</dd></div>
    </dl>
  </section>

  ${nextStep()}

  <div class="split">
    <section class="block" aria-labelledby="h-chart">
      <h2 id="h-chart">Resultados recientes</h2>
      ${chart()}
    </section>
    <section class="block" aria-labelledby="h-today">
      <h2 id="h-today">Hoy</h2>
      <p class="small muted">Meta diaria: 60 huecos (unos 3 textos).</p>
      <div class="meter" role="meter" aria-valuemin="0" aria-valuemax="60" aria-valuenow="${Math.min(60,todayGaps)}" aria-label="Huecos de hoy"><i style="width:${Math.min(100,pct(todayGaps,60))}%"></i></div>
      <p class="small"><b class="num">${todayGaps}</b> de 60 huecos</p>
      ${masteryRows.length?`<h3>Dominio de gramática</h3>
      <ul class="mastery">${masteryRows.map(([k,d])=>{ const r=S.drills[k]||[]; const p=r.length?pct(r.filter(Boolean).length,r.length):0; return `<li><span>${d.name}</span><div class="meter thin"><i style="width:${p}%"></i></div><span class="num small">${r.length?p+" %":"—"}</span></li>`; }).join("")}</ul>`:""}
    </section>
  </div>

  <section class="block" aria-labelledby="h-act">
    <h2 id="h-act">Actividad</h2>
    ${S.history.length ? `<ul class="rows">${S.history.slice(-8).reverse().map(h=>{ const p=pct(h.correct,h.total); return `<li><span class="row-title">${esc(h.label)} ${lvBadge(h.level)}</span><span class="row-meta"><b class="num">${h.correct}/${h.total}</b> ${gradeTag(p)}</span></li>`; }).join("")}</ul>` : `<div class="empty"><p>Aún no hay actividad.</p><button class="btn small" data-view="practice">Empieza con un texto A1</button></div>`}
  </section>
  <p class="fineprint">Las bandas de nivel son orientativas para practicar (sobre 160 puntos: A2 desde 50, B1 desde 80, B2 desde 110, C1 desde 135). No son los cortes oficiales: el resultado oficial lo da el ${esc(LANG.exam)} real. Puedes probar el test de muestra en <a href="${LANG.examUrl}" target="_blank" rel="noopener">${LANG.examUrl.replace(/^https?:\/\/(www\.)?/,"")}</a>.</p>`;
}
function nextStep(){
  let t, v, b;
  const texts = S.history.filter(h=>h.type==="text");
  const weakDrill = HAS_GRAMMAR && Object.entries(DRILLS).map(([k,d])=>{const r=S.drills[k]||[]; return {k,d,n:r.length,p:r.length?r.filter(Boolean).length/r.length:0};}).sort((a,b)=>a.p-b.p)[0];
  const lastSim = S.history.filter(h=>h.type==="sim").slice(-1)[0];
  if(!S.history.length){ t="Empieza por un texto A1 para calentar y conocer el formato de los huecos."; v="practice"; b="Ir a Práctica"; }
  else if(S.errors.length>=15){ t=`Tienes ${S.errors.length} palabras falladas guardadas. Repasarlas es la forma más rápida de subir puntos.`; v="review"; b="Repasar errores"; }
  else if(weakDrill && weakDrill.p<0.7){ t=`Tu punto débil en gramática es «${weakDrill.d.name}». Una ronda de 10 frases te llevará 3 minutos.`; v="drills"; b="Practicar gramática"; }
  else if(texts.length>=4 && (!lastSim || Date.now()-new Date(lastSim.date).getTime()>3*864e5)){ t="Hace tiempo que no haces un simulacro completo. Mide tu progreso con 8 textos cronometrados."; v="sim"; b="Hacer simulacro"; }
  else { t="Sigue con textos del siguiente nivel. Cuando superes el 70 % en un nivel, pasa al siguiente."; v="practice"; b="Ir a Práctica"; }
  return `<section class="next" aria-labelledby="h-next"><h2 id="h-next">Siguiente paso</h2><p>${esc(t)}</p><button class="btn" data-view="${v}">${b}</button></section>`;
}
function chart(){
  const h = S.history.filter(x=>x.type==="text"||x.type==="sim"||x.type==="custom").slice(-12);
  if(h.length<2) return `<div class="empty"><p>Completa al menos 2 textos para ver tu evolución.</p></div>`;
  const W=460,H=200,P=30, step=(W-P*2)/(h.length-1);
  const pts = h.map((x,i)=>[P+i*step, H-P-(pct(x.correct,x.total)/100)*(H-P*2)]);
  const grid = [0,50,100].map(v=>{const y=H-P-(v/100)*(H-P*2); return `<line x1="${P}" x2="${W-P}" y1="${y}" y2="${y}" class="c-grid"/><text x="${P-8}" y="${y+4}" text-anchor="end" class="c-lab">${v}</text>`;}).join("");
  const y75 = H-P-(0.75)*(H-P*2);
  return `<figure class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Porcentaje de aciertos en los últimos ${h.length} textos">${grid}
   <line x1="${P}" x2="${W-P}" y1="${y75}" y2="${y75}" class="c-goal"/><text x="${W-P}" y="${y75-6}" text-anchor="end" class="c-lab red">75 %</text>
   <polyline class="c-line" points="${pts.map(p=>p.join(",")).join(" ")}"/>
   ${pts.map((p,i)=>h[i].type==="sim"?`<rect x="${p[0]-6}" y="${p[1]-6}" width="12" height="12" class="c-sim"><title>Simulacro: ${pct(h[i].correct,h[i].total)} %</title></rect>`:`<circle cx="${p[0]}" cy="${p[1]}" r="4.5" class="c-pt"><title>${esc(h[i].label)}: ${pct(h[i].correct,h[i].total)} %</title></circle>`).join("")}
  </svg><figcaption>% de aciertos por texto. <span class="key-pt"></span> práctica <span class="key-sim"></span> simulacro. La línea roja marca el 75 %, que da bono.</figcaption></figure>`;
}
