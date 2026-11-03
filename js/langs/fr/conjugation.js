/* OnSet trainer · francés: conjugación y generadores aleatorios de ejercicios */
"use strict";

/* =========================================================
   VERBOS
   sub: subjuntivo presente (je, tu, il, nous, vous, ils)
   fut: raíz del futuro y del condicional · imp: raíz del imperfecto
   c: complemento que suena natural · m: verbo modal (no va tras «il faut que»)
   ========================================================= */
const subReg = (st, nous=st) => [st+"e", st+"es", st+"e", nous+"ions", nous+"iez", st+"ent"];
const FR_VERBS = [
 {i:"être",es:"ser/estar",c:"à l'heure",sub:["sois","sois","soit","soyons","soyez","soient"],fut:"ser",imp:"ét"},
 {i:"avoir",es:"tener",c:"le temps",sub:["aie","aies","ait","ayons","ayez","aient"],fut:"aur",imp:"av"},
 {i:"aller",es:"ir",c:"à la réunion",sub:["aille","ailles","aille","allions","alliez","aillent"],fut:"ir",imp:"all"},
 {i:"faire",es:"hacer",c:"des efforts",sub:["fasse","fasses","fasse","fassions","fassiez","fassent"],fut:"fer",imp:"fais"},
 {i:"pouvoir",es:"poder",c:"venir",m:true,sub:["puisse","puisses","puisse","puissions","puissiez","puissent"],fut:"pourr",imp:"pouv"},
 {i:"savoir",es:"saber",c:"la vérité",sub:["sache","saches","sache","sachions","sachiez","sachent"],fut:"saur",imp:"sav"},
 {i:"vouloir",es:"querer",c:"participer",m:true,sub:["veuille","veuilles","veuille","voulions","vouliez","veuillent"],fut:"voudr",imp:"voul"},
 {i:"devoir",es:"deber",c:"partir",m:true,sub:subReg("doiv","dev"),fut:"devr",imp:"dev"},
 {i:"venir",es:"venir",c:"plus tôt",sub:subReg("vienn","ven"),fut:"viendr",imp:"ven"},
 {i:"obtenir",es:"obtener",c:"une bourse",sub:subReg("obtienn","obten"),fut:"obtiendr",imp:"obten"},
 {i:"prendre",es:"tomar",c:"une décision",sub:subReg("prenn","pren"),fut:"prendr",imp:"pren"},
 {i:"comprendre",es:"entender",c:"la situation",sub:subReg("comprenn","compren"),fut:"comprendr",imp:"compren"},
 {i:"recevoir",es:"recibir",c:"une réponse",sub:subReg("reçoiv","recev"),fut:"recevr",imp:"recev"},
 {i:"voir",es:"ver",c:"le problème",sub:subReg("voi","voy"),fut:"verr",imp:"voy"},
 {i:"mettre",es:"poner",c:"fin au débat",sub:subReg("mett"),fut:"mettr",imp:"mett"},
 {i:"dire",es:"decir",c:"la vérité",sub:subReg("dis"),fut:"dir",imp:"dis"},
 {i:"écrire",es:"escribir",c:"le rapport",sub:subReg("écriv"),fut:"écrir",imp:"écriv"},
 {i:"lire",es:"leer",c:"ce document",sub:subReg("lis"),fut:"lir",imp:"lis"},
 {i:"connaître",es:"conocer",c:"les règles",sub:subReg("connaiss"),fut:"connaîtr",imp:"connaiss"},
 {i:"partir",es:"irse",c:"à l'étranger",sub:subReg("part"),fut:"partir",imp:"part"},
 {i:"attendre",es:"esperar",c:"les résultats",sub:subReg("attend"),fut:"attendr",imp:"attend"},
 {i:"résoudre",es:"resolver",c:"le conflit",sub:subReg("résolv"),fut:"résoudr",imp:"résolv"},
 {i:"finir",es:"terminar",c:"le projet",sub:subReg("finiss"),fut:"finir",imp:"finiss"},
 {i:"réussir",es:"aprobar, lograr",c:"l'examen",sub:subReg("réussiss"),fut:"réussir",imp:"réussiss"},
 {i:"parler",es:"hablar",c:"au directeur",sub:subReg("parl"),fut:"parler",imp:"parl"}
];
const END_FUT = ["ai","as","a","ons","ez","ont"];
const END_IMP = ["ais","ais","ait","ions","iez","aient"]; // también del condicional
const PERS_FR = [["je"],["tu"],["il","elle","on"],["nous"],["vous"],["ils","elles"]];
const PERS_NAME = ["je","tu","il/elle/on","nous","vous","ils/elles"];
const frForm = (v,t,p) => t==="sub" ? v.sub[p] : t==="fut" ? v.fut+END_FUT[p] : t==="cond" ? v.fut+END_IMP[p] : v.imp+END_IMP[p];
const startsVowel = w => /^[aeéèêiîoôuûhy]/i.test(w);
/* «que» + sujeto: qu'il, qu'elle, qu'on… y je → j' delante de vocal */
function subjText(subj, form, afterQue){
  const s = subj==="je" && startsVowel(form) ? "j'" : subj+" ";
  return afterQue ? (startsVowel(subj) ? "qu'" : "que ")+s : s;
}

/* Marcos de frase. {Q} = «que + sujeto», {S} = sujeto. noJe: evita «je doute que je…» */
const FR_FRAMES = {
  sub:[
    {t:"Il faut {Q}[V] {C}.",why:"«Il faut que» siempre lleva subjuntivo.",noModal:true},
    {t:"Il est essentiel {Q}[V] {C}.",why:"Las expresiones de necesidad (il est essentiel / important que) llevan subjuntivo.",noModal:true},
    {t:"Bien {Q}[V] {C}, rien n'est encore décidé.",why:"«Bien que» (aunque) siempre lleva subjuntivo."},
    {t:"Je doute {Q}[V] {C}.",why:"La duda (douter que) lleva subjuntivo.",noJe:true},
    {t:"Je ne pense pas {Q}[V] {C}.",why:"«Penser» en negativo expresa duda: subjuntivo. En afirmativo (je pense que) va indicativo.",noJe:true},
    {t:"Il est peu probable {Q}[V] {C}.",why:"«Il est peu probable que» expresa duda: subjuntivo. Ojo: «il est probable que» va con indicativo."},
    {t:"La directrice souhaite {Q}[V] {C}.",why:"La voluntad o el deseo (souhaiter, vouloir que) llevan subjuntivo.",noModal:true},
    {t:"À condition {Q}[V] {C}, le projet avancera.",why:"«À condition que» lleva subjuntivo."},
    {t:"Avant {Q}[V] {C}, il faudra tout vérifier.",why:"«Avant que» lleva subjuntivo (en cambio, «après que» va con indicativo)."}
  ],
  cond:[
    {t:"Si c'était possible, {S}[V] {C}.",why:"Hipótesis con «si + imperfecto» → la consecuencia va en condicional."},
    {t:"Dans un monde idéal, {S}[V] {C}.",why:"Situación imaginaria → condicional presente."},
    {t:"Sans cette crise, {S}[V] {C} sans problème.",why:"«Sans + nombre» plantea una hipótesis → condicional."}
  ],
  imp:[
    {t:"Si {S}[V] {C}, tout serait plus simple.",why:"Tras «si» de hipótesis va imperfecto, nunca condicional: «si j'avais», no «si j'aurais»."},
    {t:"Si {S}[V] {C}, la situation changerait.",why:"«Si + imperfecto, condicional»: el verbo tras «si» va en imperfecto."}
  ],
  fut:[
    {t:"Quand {S}[V] {C}, nous en reparlerons.",why:"Tras «quand» con sentido de futuro, el francés usa futuro (en español va subjuntivo: «cuando tengas»)."},
    {t:"Dès {Q}[V] {C}, tout ira mieux.",why:"«Dès que» (en cuanto) + futuro cuando la acción es futura. En español diríamos «en cuanto + subjuntivo»."}
  ]
};
const TENSE_ES = {sub:"subjuntivo presente",cond:"condicional presente",imp:"imperfecto",fut:"futuro simple"};
function frConjItem(tense){
  for(let k=0;k<60;k++){
    const fr = rnd(FR_FRAMES[tense]), v = rnd(FR_VERBS), p = Math.floor(Math.random()*6);
    if(fr.noModal && v.m) continue;
    if(fr.noJe && p===0) continue;
    const subj = rnd(PERS_FR[p]), form = frForm(v,tense,p);
    const usesQ = fr.t.includes("{Q}");
    const st = subjText(subj, form, usesQ);
    const filled = fr.t.replace("{Q}",st).replace("{S}",cap1(st,fr.t.startsWith("{S}"))).replace("{C}",v.c);
    const i = filled.indexOf("[V]");
    return {type:"gap",before:filled.slice(0,i),prefix:"",ans:form,post:filled.slice(i+3),hint:v.i,
      expl:`${fr.why} ${v.i} (${TENSE_ES[tense]}, ${PERS_NAME[p]}) → ${form}.`};
  }
  return null;
}
const cap1 = (s,doIt) => doIt ? s[0].toUpperCase()+s.slice(1) : s;
