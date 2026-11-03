/* OnSet trainer: vista Repaso de errores */
"use strict";

/* =========================================================
   REPASO de errores
   ========================================================= */
function vReview(m){
  if(session && session.kind==="review") return reviewSession(m);
  const errs = S.errors.slice().sort((a,b)=>b.count-a.count);
  m.innerHTML = `<header class="pagehead"><h1>Repaso de errores</h1>
  <p class="lede">Aquí se guardan las palabras que fallaste. Cada una desaparece de la lista cuando la aciertas dos veces seguidas.</p></header>
  ${errs.length?`<section class="block" aria-labelledby="h-rev"><div class="block-head"><h2 id="h-rev"><span class="num">${errs.length}</span> ${errs.length===1?"palabra":"palabras"}</h2><button class="btn" id="startRev">Repasar ${Math.min(15,errs.length)} ahora</button></div>
   <ul class="rows words">${errs.slice(0,40).map(e=>`<li><span class="row-title" lang="${LANG.htmlLang}">${esc(e.prefix)}<b>${esc(e.ans)}</b></span><span class="row-meta"><span class="num">${e.count}</span> ${e.count===1?"fallo":"fallos"} ${e.hits?`<span class="tag ok">${e.hits} de 2 aciertos</span>`:""}</span></li>`).join("")}</ul>
   ${errs.length>40?`<p class="small muted">Y ${errs.length-40} más.</p>`:""}</section>`
   :`<div class="empty"><p>No tienes errores guardados. Cuando falles un hueco en Práctica o en un simulacro, aparecerá aquí.</p><button class="btn small" data-view="practice">Ir a Práctica</button></div>`}`;
  const st=$("#startRev"); if(st) st.onclick=()=>{
    const pickE = errs.slice(0,30); const items = shuffle(pickE).slice(0,15);
    session={kind:"review",items,answers:[],checked:false}; render(); window.scrollTo(0,0);
  };
}
function reviewSession(m){
  const s=session; let ok=0;
  const rows = s.items.map((e,i)=>{
    const ctx = e.ctx || e.full; const k = ctx.indexOf(e.full);
    const before = k>=0?ctx.slice(0,k):"", after = k>=0?ctx.slice(k+e.full.length):"";
    if(!s.checked){ const w=e.prefix.length+1; return `<li class="drill-item" lang="${LANG.htmlLang}">${esc(before)}<span class="gapw">${esc(e.prefix)}<input data-gap="${i}" aria-label="Palabra ${i+1}: ${esc(e.prefix)}…" maxlength="${w}" style="--w:${w}" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="next" value="${esc(s.answers[i]||"")}"></span>${esc(after)}</li>`; }
    const v=(s.answers[i]||"").trim(), good=v===e.ans; if(good) ok++;
    return `<li class="drill-item" lang="${LANG.htmlLang}">${esc(before)}${markedGap(e.prefix,e.ans,s.answers[i],i)}${esc(after)}</li>`;
  }).join("");
  m.innerHTML = `<article class="sheet${s.checked?" marked":""}"><h1 class="sheet-title">Repaso</h1>
   <div class="sheet-meta"><span><b class="num">${s.items.length}</b> palabras</span></div>
   ${s.checked?`<div class="result">${gradeMark(ok, s.items.length, `+${ok} puntos`)}<div class="actions"><button class="btn" id="back">Volver al repaso</button></div></div>`:`<p class="sheet-help">Cada frase es la oración original donde fallaste.</p>`}
   <ol class="drill-list ruled-rows">${rows}</ol>
   ${s.checked?"":umlautBar(`<button class="btn" id="check">Comprobar</button>`)+`<div class="actions quiet"><button class="btn ghost small" id="back">Salir</button></div>`}</article>`;
  const c=$("#check"); if(c) c.onclick=()=>{
    s.answers=readAnswers(); s.checked=true; let good=0;
    s.items.forEach((e,i)=>{ const ref=S.errors.find(x=>x.full===e.full&&x.prefix===e.prefix); if(!ref) return; if((s.answers[i]||"").trim()===e.ans){ good++; ref.hits++; } else { ref.hits=0; ref.count++; } });
    S.errors = S.errors.filter(x=>x.hits<2);
    S.xp+=good;
    S.history.push({type:"review",label:"Repaso de errores",level:"Rep.",correct:good,total:s.items.length,date:new Date().toISOString()});
    markDay(); save(); document.body.classList.remove("typing"); render(); window.scrollTo(0,0);
  };
  const b=$("#back"); if(b) b.onclick=()=>{ session=null; render(); };
}

