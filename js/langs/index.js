/* OnSet trainer: registro de idiomas que se pueden entrenar */
"use strict";

/* =========================================================
   IDIOMAS
   Cada idioma es un paquete en js/langs/<código>/ con sus datos.
   Obligatorio en el paquete: TEXTS (textos C-Test) y PLAN.
   Opcional: LESSONS + DRILLS + makeItems (sección Gramática)
             y QUIZ (sección Test). Si faltan, la sección se oculta.
   Para añadir un idioma, copia la entrada "de", cambia los datos
   y crea su carpeta. La interfaz sigue en español.
   ========================================================= */
const LANGS = {
  de: {
    code: "de",
    name: "Alemán",              // cómo se nombra en la interfaz
    nameLower: "alemán",         // dentro de una frase: «un texto en alemán»
    exam: "onSET-Deutsch",
    examUrl: "https://www.onset.de",
    htmlLang: "de",              // para lectores de pantalla y separación silábica
    storageKey: "luckenlos-v1",  // no cambiar: es donde ya está guardado el progreso
    letters: "A-Za-zÄÖÜäöüß",    // letras que forman palabras en los textos
    keys: ["ä","ö","ü","ß"],     // teclas extra bajo los huecos
    keysUpper: ["Ä","Ö","Ü"],    // teclas extra en ejercicios donde puede ir mayúscula
    files: ["texts","lessons","vocabulary","generators","drills","quiz","plan"]
  }
  /* Ejemplo para un idioma nuevo (descomenta y crea js/langs/en/):
  ,en: {
    code: "en", name: "Inglés", nameLower: "inglés", exam: "onSET-English",
    examUrl: "https://www.onset.de", htmlLang: "en",
    storageKey: "onset-trainer-en-v1", letters: "A-Za-z",
    keys: [], keysUpper: [], files: ["texts","plan"]
  }
  */
};
const LANG_PREF_KEY = "onset-trainer-lang";

function pickLang(){
  const q = new URLSearchParams(location.search).get("lang");
  if(q && LANGS[q]){ try{ localStorage.setItem(LANG_PREF_KEY, q); }catch(e){} return q; }
  let saved = null; try{ saved = localStorage.getItem(LANG_PREF_KEY); }catch(e){}
  return saved && LANGS[saved] ? saved : Object.keys(LANGS)[0];
}
const LANG = LANGS[pickLang()];
function setLang(code){
  if(!LANGS[code] || code===LANG.code) return;
  try{ localStorage.setItem(LANG_PREF_KEY, code); }catch(e){}
  const u = new URL(location.href); u.searchParams.delete("lang"); location.href = u.toString();
}

/* Carga en orden: núcleo, paquete del idioma, vistas y arranque. */
(function boot(){
  const core = ["core/utils","core/storage","core/ctest"];
  const pack = LANG.files.map(f=>"langs/"+LANG.code+"/"+f);
  const views = ["views/dashboard","views/simulacro","views/practice","views/grammar","views/quiz","views/review","views/custom","views/plan","app"];
  for(const f of core.concat(pack, views)){
    const s = document.createElement("script");
    s.src = "js/"+f+".js"; s.async = false;
    document.head.appendChild(s);
  }
})();
