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
    short: "DE",                 // etiqueta corta del selector
    nameLower: "alemán",         // dentro de una frase: «un texto en alemán»
    exam: "onSET-Deutsch",
    examUrl: "https://www.onset.de",
    htmlLang: "de",              // para lectores de pantalla y separación silábica
    storageKey: "luckenlos-v1",  // no cambiar: es donde ya está guardado el progreso
    ctest: true,                 // activa Simulacro, Práctica, Repaso y Mi texto (formato C-Test)
    letters: "A-Za-zÄÖÜäöüß",    // letras que forman palabras en los textos
    keys: ["ä","ö","ü","ß"],     // teclas extra bajo los huecos
    keysUpper: ["Ä","Ö","Ü"],    // teclas extra en ejercicios donde puede ir mayúscula
    voice: "de-DE",
    files: ["texts","lessons","vocabulary","generators","drills","quiz","plan"]
  },
  fr: {
    code: "fr",
    name: "Francés",
    short: "FR",
    nameLower: "francés",
    exam: "DELF B2 · DALF C1",
    examUrl: "https://www.france-education-international.fr/delf-dalf",
    htmlLang: "fr",
    storageKey: "onset-trainer-fr-v1",
    ctest: false,
    letters: "A-Za-zÀ-ÿŒœ",
    keys: ["é","è","ê","à","â","ç","î","ô","û","ù"],
    keysUpper: ["É","À","Ç","œ"],
    voice: "fr-FR",              // voz del navegador para la comprensión oral
    files: ["lessons","conjugation","drills","vocab","listening","plan"]
  }
  /* Para añadir otro idioma: copia una entrada, cambia el código, crea js/langs/<código>/
     y lista sus archivos en files. Mira el README. */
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

/* Versión de los archivos: cámbiala en cada publicación (aquí y en index.html) para que el navegador no mezcle archivos viejos y nuevos. */
const APP_VERSION = "2026-11-02";

/* Carga en orden: núcleo, paquete del idioma, vistas y arranque. */
(function boot(){
  const core = ["core/utils","core/storage","core/ctest","core/drills"];
  const pack = LANG.files.map(f=>"langs/"+LANG.code+"/"+f);
  const views = ["views/dashboard","views/simulacro","views/practice","views/grammar","views/quiz","views/review","views/custom","views/vocab","views/listen","views/plan","app"];
  for(const f of core.concat(pack, views)){
    const s = document.createElement("script");
    s.src = "js/"+f+".js?v="+APP_VERSION; s.async = false;
    document.head.appendChild(s);
  }
})();
