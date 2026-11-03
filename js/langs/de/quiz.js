/* OnSet trainer · alemán: preguntas del Test de artículos y pronombres */
"use strict";

/* =========================================================
   TEST (alemán): cada entrada de QUIZ genera preguntas de
   selección múltiple {pre, post, options, ans, cue, expl}.
   ========================================================= */
const PNOM = {ich:["ich",0,"yo"],du:["du",1,"tú"],er:["er",2,"él"],sie:["sie",2,"ella"],wir:["wir",3,"nosotros"],ihr:["ihr",4,"ustedes, informal"],sie3:["sie",5,"ellos"],Sie:["Sie",5,"usted, formal"]};
function artQuizItem(){
  const c = rnd(["nom","akk","akk","dat","dat","gen"]);
  const it = npItem(c,false,true); if(!it) return null;
  const fam = it.dt==="def" ? ["der","die","das","den","dem","des"] : ["","e","en","em","er","es"].map(e=>STEM[it.dt]+e);
  const raw = it.detRaw, fix = o => it.start ? cap(o) : o;
  const opts = [raw, ...shuffle(fam.filter(f=>f!==raw)).slice(0,3)].map(fix);
  return {pre:it.before, post:it.post, options:shuffle(opts), ans:fix(raw), cue:null, expl:it.expl, c};
}
function pronQuizItem(){
  const c = rnd(["nom","akk","akk","dat","dat"]);
  let pre, post, p, form, cue, r;
  if(c==="nom"){
    p = rnd(PRON); const [f,idx,cueN] = PNOM[p.k]; const v = rnd(VERBS.filter(x=>!x.p));
    pre = rnd(["Heute","Jetzt","Morgen früh"])+" "+v.f[idx]+" "; post = " "+v.c+"."; form = f; cue = cueN; r = `es el sujeto del verbo «${v.i}»`;
  } else {
    const tp = rnd(PTPL.filter(x=>x.c===c)); p = rnd(PRON.filter(x=>!tp.x.includes(x.k)));
    [pre, post] = tp.t.split("{PR}"); form = p[c]; cue = p.es; r = tp.r;
  }
  const own = shuffle([PNOM[p.k][0], p.akk, p.dat]);
  const others = shuffle(PRON.filter(x=>x.k!==p.k)).map(x=> c==="nom" ? PNOM[x.k][0] : x[c]);
  const set = [form]; for(const o of own.concat(others)) if(!set.includes(o) && set.length<4) set.push(o);
  return {pre, post, options:shuffle(set), ans:form, cue, expl:`${CASE_ES[c]}. ${sent(r)} «${cue}» → ${form}.`, c};
}
const QUIZ = {
  art:{name:"Test de artículos",desc:"Elige entre der, die, das, den, dem, des, ein, einen, meinem, keiner… según el caso y el género.",gen:artQuizItem},
  pron:{name:"Test de pronombres",desc:"Elige entre ich, mich, mir, er, ihn, ihm, sie, ihr, ihnen… según la función en la frase.",gen:pronQuizItem}
};
