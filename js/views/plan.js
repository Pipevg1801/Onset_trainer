/* OnSet trainer: vista Plan de 4 semanas */
"use strict";

/* =========================================================
   PLAN de 4 semanas
   ========================================================= */
function vPlan(m){
  const all = PLAN.flatMap(w=>w.tasks), done = all.filter(t=>S.plan[t[0]]).length;
  m.innerHTML = `<header class="pagehead"><h1>Plan de 4 semanas</h1>
  <p class="lede">Unas 2 o 3 horas al día. Marca cada tarea al terminarla; ${LANG.ctest?"el plan prioriza lo que da puntos en el onSET: terminaciones, palabras frecuentes y velocidad de lectura.":"combina gramática, fichas y comprensión oral con tareas de expresión escrita y oral que haces fuera de la app."}</p></header>
  <div class="lmeter wide"><div class="meter"><i style="width:${pct(done,all.length)}%"></i></div><span class="small"><b class="num">${done}</b> de ${all.length} tareas</span></div>
  ${PLAN.map(w=>{ const d=w.tasks.filter(t=>S.plan[t[0]]).length; return `<section class="block week" aria-labelledby="h-${w.tasks[0][0]}"><div class="block-head"><h2 id="h-${w.tasks[0][0]}">${w.w}: ${esc(w.title)}</h2><span class="count">${d} de ${w.tasks.length}</span></div>
  <ul class="tasks">${w.tasks.map(([id,txt,v])=>`<li class="${S.plan[id]?"done":""}"><input type="checkbox" id="${id}" data-task="${id}" ${S.plan[id]?"checked":""}><label for="${id}">${esc(txt)}</label>${v&&VIEWS.some(x=>x[0]===v)?`<button class="btn ghost small" data-view="${v}" aria-label="Abrir ${esc((VIEWS.find(x=>x[0]===v)||[,""])[1])}">Abrir</button>`:""}</li>`).join("")}</ul></section>`; }).join("")}`;
  m.querySelectorAll("[data-task]").forEach(cb=>cb.onchange=()=>{ S.plan[cb.dataset.task]=cb.checked; if(cb.checked){ S.xp+=3; markDay(); toast("+3 puntos"); } save(); render(); });
}

