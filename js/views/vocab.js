/* OnSet trainer: vista Vocabulario (tarjetas con repetición espaciada) */
"use strict";

/* =========================================================
   VOCABULARIO: fichas tipo Karteikarte
   El paquete define VOCAB_DECKS = [{id,name,desc,cards:[[término, traducción, ejemplo, nota?]]}].
   Cada tarjeta vive en una caja (0–5). Si la sabes sube de caja y
   vuelve más tarde; si no, vuelve a la caja 0 y sale otra vez hoy.
   ========================================================= */
const BOX_DAYS = [0,1,2,4,8,16];
const NEW_PER_SESSION = 10;
const cardId = (d,c) => d.id+":"+c[0];
const addDays = n => { const d=new Date(); d.setDate(d.getDate()+n); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); };
function cardState(id){ S.cards = S.cards || {}; return S.cards[id]; }
function deckStats(d){
  let nw=0, due=0, known=0; const t=today();
  for(const c of d.cards){ const st=cardState(cardId(d,c)); if(!st) nw++; else { if(st.d<=t) due++; if(st.b>=3) known++; } }
  return {nw,due,known,total:d.cards.length};
}
function allDue(){ return VOCAB_DECKS.reduce((a,d)=>a+deckStats(d).due,0); }

function vVocab(m){
  if(session && session.kind==="cards") return cardSession(m);
  const dir = S.cardDir || "fw";
  const due = allDue();
  m.innerHTML = `<header class="pagehead"><h1>Vocabulario</h1>
  <p class="lede">Fichas para el nivel ${esc(LANG.exam)}. Lee la palabra, intenta recordar la traducción y luego gira la ficha. Las que sabes vuelven en unos días; las que no, vuelven hoy mismo.</p></header>
  <div class="cardbar">
    <div class="seg" role="group" aria-label="Sentido de las fichas">
      <button type="button" data-dir="fw" aria-pressed="${dir==="fw"}">${esc(LANG.name)} → español</button>
      <button type="button" data-dir="bw" aria-pressed="${dir==="bw"}">Español → ${esc(LANG.nameLower)}</button>
    </div>
    ${due?`<button class="btn" id="dueAll">Repasar ${due} ${due===1?"ficha pendiente":"fichas pendientes"}</button>`:""}
  </div>
  <section class="block" aria-labelledby="h-decks">
    <h2 id="h-decks">Temas</h2>
    <ul class="rows decks">${VOCAB_DECKS.map(d=>{ const st=deckStats(d);
      return `<li><button class="row-btn" data-deck="${d.id}"><span class="row-title">${esc(d.name)}<span class="row-sub">${esc(d.desc||"")}</span></span>
        <span class="row-meta deck-meta"><span><b class="num">${st.known}</b>/${st.total} sabidas</span>${st.due?`<span class="tag bad">${st.due} para hoy</span>`:st.nw?`<span class="tag">${Math.min(st.nw,NEW_PER_SESSION)} nuevas</span>`:`<span class="tag ok">Al día</span>`}</span></button>
        <div class="meter thin"><i style="width:${pct(st.known,st.total)}%"></i></div></li>`; }).join("")}</ul>
  </section>
  <p class="fineprint">Atajos de teclado: Espacio gira la ficha, 1 = no la sabía, 2 = la sabía.${canSpeak()?" El botón Escuchar lee la palabra con la voz en "+esc(LANG.nameLower)+" de tu navegador.":""}</p>`;
  m.querySelectorAll("[data-dir]").forEach(b=>b.onclick=()=>{ S.cardDir=b.dataset.dir; save(); render(); });
  m.querySelectorAll("[data-deck]").forEach(b=>b.onclick=()=>startCards([VOCAB_DECKS.find(d=>d.id===b.dataset.deck)]));
  const da=$("#dueAll"); if(da) da.onclick=()=>startCards(VOCAB_DECKS, true);
}
function startCards(decks, dueOnly){
  const t=today(), due=[], fresh=[];
  for(const d of decks) for(const c of d.cards){ const id=cardId(d,c), st=cardState(id); if(st){ if(st.d<=t) due.push({d,c,id}); } else fresh.push({d,c,id}); }
  let q = shuffle(due).slice(0,30);
  if(!dueOnly) q = q.concat(shuffle(fresh).slice(0, Math.max(0, Math.min(NEW_PER_SESSION, 20-q.length))));
  if(!q.length){ // tema al día: repaso libre de 10 fichas sin cambiar las cajas
    q = shuffle(decks.flatMap(d=>d.cards.map(c=>({d,c,id:cardId(d,c)})))).slice(0,10).map(x=>({...x,free:true}));
    toast("Este tema está al día: repaso libre");
  }
  session = {kind:"cards",q,i:0,flipped:false,ok:0,bad:0,seen:new Set(),name:decks.length===1?decks[0].name:"Fichas pendientes"};
  render(); window.scrollTo(0,0);
}
function cardSession(m){
  const s=session, dir=S.cardDir||"fw";
  if(s.i>=s.q.length){
    const tot=s.ok+s.bad;
    S.history.push({type:"vocab",label:"Vocabulario: "+s.name,level:"Vocab.",correct:s.ok,total:tot||1,date:new Date().toISOString()});
    markDay(); save();
    m.innerHTML = `<header class="pagehead"><h1>${esc(s.name)}</h1></header>
    <section class="sheet marked"><div class="result">${gradeMark(s.ok, tot||1, `${s.seen.size} fichas · +${s.ok} puntos`)}
    <p class="result-note">Las que fallaste vuelven mañana a la caja 1; las que sabías, en unos días.</p>
    <div class="actions"><button class="btn" id="more">Seguir con otra ronda</button><button class="btn ghost" id="back">Volver a los temas</button></div></div></section>`;
    $("#more").onclick=()=>startCards(VOCAB_DECKS.filter(d=>s.q.some(x=>x.d===d)));
    $("#back").onclick=()=>{ session=null; render(); window.scrollTo(0,0); };
    session = {...s, kind:"cardsDone"}; // evita volver a registrar el resultado
    return;
  }
  const x=s.q[s.i], [term, tr, ex, note] = x.c, st=cardState(x.id);
  const front = dir==="fw" ? term : tr, back = dir==="fw" ? tr : term;
  const frontLang = dir==="fw" ? LANG.htmlLang : "es", backLang = dir==="fw" ? "es" : LANG.htmlLang;
  m.innerHTML = `<div class="cardtop"><button class="backlink" id="quit">Temas</button><span class="small muted">Ficha <b class="num">${s.i+1}</b> de ${s.q.length}${st?` · caja ${st.b}`:" · nueva"}</span></div>
  <ol class="segs many" aria-hidden="true" style="grid-template-columns:repeat(${Math.min(s.q.length,30)},1fr)">${s.q.slice(0,30).map((_,j)=>`<li class="${j<s.i?"done":j===s.i?"cur":""}"></li>`).join("")}</ol>
  <div class="flash${s.flipped?" flipped":""}" id="flash">
    <div class="flash-face front" ${s.flipped?'aria-hidden="true"':""}>
      <p class="flash-term" lang="${frontLang}">${esc(front)}</p>
      ${dir==="fw"&&ex?`<p class="flash-ex" lang="${LANG.htmlLang}">${esc(ex)}</p>`:""}
      ${canSpeak()&&dir==="fw"?`<button class="btn ghost small" data-say="${esc(term)}">Escuchar</button>`:""}
    </div>
    <div class="flash-face back" ${s.flipped?"":'aria-hidden="true"'}>
      <p class="flash-q" lang="${frontLang}">${esc(front)}</p>
      <p class="flash-term" lang="${backLang}">${esc(back)}</p>
      ${ex?`<p class="flash-ex" lang="${LANG.htmlLang}">${esc(ex)}</p>`:""}
      ${note?`<p class="flash-note">${esc(note)}</p>`:""}
      ${canSpeak()?`<button class="btn ghost small" data-say="${esc(ex||term)}">Escuchar</button>`:""}
    </div>
  </div>
  <div class="flash-actions" aria-live="polite">
    ${s.flipped?`<button class="btn danger" id="no"><span class="k">1</span>No la sabía</button><button class="btn" id="yes"><span class="k">2</span>La sabía</button>`
      :`<button class="btn wide" id="flip">Girar la ficha</button>`}
  </div>`;
  const f=$("#flip"); if(f){ f.onclick=flipCard; if(!isTouch()) f.focus({preventScroll:true}); }
  const y=$("#yes"); if(y){ y.onclick=()=>gradeCard(true); if(!isTouch()) y.focus({preventScroll:true}); }
  const n=$("#no"); if(n) n.onclick=()=>gradeCard(false);
  $("#quit").onclick=()=>{ session=null; save(); render(); window.scrollTo(0,0); };
  m.querySelectorAll("[data-say]").forEach(b=>b.onclick=e=>{ e.stopPropagation(); speak(b.dataset.say); });
}
function flipCard(){ const s=session; if(!s||s.kind!=="cards"||s.flipped) return; s.flipped=true; render(); }
function gradeCard(knew){
  const s=session; if(!s||s.kind!=="cards"||!s.flipped) return;
  const x=s.q[s.i]; s.seen.add(x.id);
  if(knew){ s.ok++; S.xp+=1; } else s.bad++;
  if(!x.free){
    const st = cardState(x.id) || {b:0,d:today()};
    if(knew){ st.b=Math.min(5,st.b+1); st.d=addDays(BOX_DAYS[st.b]); }
    else { st.b=0; st.d=addDays(1); if(!x.again){ s.q.push({...x,again:true}); } }
    S.cards[x.id]=st;
  } else if(!knew && !x.again) s.q.push({...x,again:true});
  s.i++; s.flipped=false; save(); render();
}
