/* OnSet trainer · francés: clases de gramática B2/C1 explicadas en español */
"use strict";

const LESSONS = [
{id:"subj",drill:"subj",title:"El subjuntivo",short:"Cuándo se usa, cómo se forma y las trampas para hispanohablantes.",practice:"el subjuntivo y su contraste con el indicativo",
body:`<h3>Se parece al español… casi siempre</h3>
<p>Como en español, el subjuntivo aparece tras verbos y expresiones de <b>voluntad, sentimiento, duda, necesidad y posibilidad</b>: <i>il faut que, je veux que, je suis content que, je doute que, il est possible que</i>. También tras algunas conjunciones: <i>bien que, pour que, avant que, à condition que, sans que, jusqu'à ce que, à moins que</i>.</p>
<h3>Las trampas</h3>
<div class="tablewrap"><table><tr><th>En español</th><th>En francés</th></tr>
<tr><td>Espero que <b>vengas</b> (subjuntivo)</td><td>J'espère que tu <b>viendras</b> (indicativo)</td></tr>
<tr><td>Cuando <b>tengas</b> tiempo</td><td>Quand tu <b>auras</b> le temps (futuro)</td></tr>
<tr><td>Aunque <b>llueva</b> / aunque llueve</td><td>Bien qu'il <b>pleuve</b> (siempre subj.) · Même s'il <b>pleut</b> (nunca subj.)</td></tr>
<tr><td>Después de que <b>llegó</b></td><td>Après qu'il <b>est arrivé</b> (indicativo, según la norma)</td></tr>
<tr><td>Es probable que <b>venga</b></td><td>Il est probable qu'il <b>viendra</b> (indicativo)</td></tr></table></div>
<h3>Cómo se forma</h3>
<p>Toma la raíz de <i>ils</i> en presente y añade <b>-e, -es, -e, -ions, -iez, -ent</b>: ils finiss-ent → que je finiss<b>e</b>, que nous finiss<b>ions</b>. Los verbos con dos raíces usan la de <i>nous</i> para nous y vous: que je <b>vienne</b>, que nous <b>venions</b>.</p>
<p>Irregulares que tienes que saber de memoria:</p>
<div class="tablewrap"><table><tr><th></th><th>être</th><th>avoir</th><th>aller</th><th>faire</th><th>pouvoir</th><th>savoir</th><th>vouloir</th></tr>
<tr><td>que je</td><td>sois</td><td>aie</td><td>aille</td><td>fasse</td><td>puisse</td><td>sache</td><td>veuille</td></tr>
<tr><td>que nous</td><td>soyons</td><td>ayons</td><td>allions</td><td>fassions</td><td>puissions</td><td>sachions</td><td>voulions</td></tr>
<tr><td>qu'ils</td><td>soient</td><td>aient</td><td>aillent</td><td>fassent</td><td>puissent</td><td>sachent</td><td>veuillent</td></tr></table></div>
<h3>Mismo sujeto: infinitivo</h3>
<p>Si el sujeto de las dos partes es el mismo, el francés prefiere el infinitivo: <i>je veux <b>partir</b></i> (no «je veux que je parte»), <i>il travaille <b>pour</b> réussir</i>, <i>avant <b>de</b> partir</i>.</p>
<h3>En el DELF B2 / DALF C1</h3>
<p>En la producción escrita, usar bien el subjuntivo tras <i>bien que, il est essentiel que, il serait souhaitable que</i> demuestra el nivel. Y tras <i>penser, croire, trouver</i>: afirmativo → indicativo; negativo o en pregunta con inversión → subjuntivo.</p>`,
examples:[["Il faut que nous prenions une décision rapidement.","Tenemos que tomar una decisión rápidamente."],["Bien que la réforme soit nécessaire, elle reste impopulaire.","Aunque la reforma es necesaria, sigue siendo impopular."],["Je ne pense pas que ce soit la meilleure solution.","No creo que sea la mejor solución."],["J'espère que tu réussiras ton examen.","Espero que apruebes tu examen."]]},

{id:"hypo",drill:"hypo",title:"La hipótesis y el condicional",short:"Si + presente, si + imperfecto, si + pluscuamperfecto, y el condicional periodístico.",practice:"las frases con si y el condicional",
body:`<h3>Tres tipos de hipótesis</h3>
<div class="tablewrap"><table><tr><th>Condición (si…)</th><th>Consecuencia</th><th>Ejemplo</th></tr>
<tr><td>presente</td><td>presente / futuro / imperativo</td><td>Si tu <b>viens</b>, nous <b>irons</b> au musée.</td></tr>
<tr><td>imperfecto</td><td>condicional presente</td><td>Si j'<b>avais</b> le temps, je <b>voyagerais</b>.</td></tr>
<tr><td>pluscuamperfecto</td><td>condicional pasado</td><td>Si j'<b>avais su</b>, je <b>serais venu</b>.</td></tr></table></div>
<p><b>La regla de oro:</b> después de <i>si</i> (cuando significa «si») nunca va futuro ni condicional. «Si j'aurais» es un error típico.</p>
<h3>Cómo se forma el condicional</h3>
<p>Raíz del futuro + terminaciones del imperfecto: <b>-ais, -ais, -ait, -ions, -iez, -aient</b>. je parler<b>ais</b>, nous fer<b>ions</b>, ils viendr<b>aient</b>. El condicional pasado se forma con avoir o être en condicional + participio: <i>j'aurais aimé, elle serait partie</i>.</p>
<h3>Otros usos que aparecen en el examen</h3>
<ol><li><b>Cortesía:</b> <i>Je voudrais, pourriez-vous, j'aimerais</i>.</li>
<li><b>Consejo y reproche:</b> <i>Tu devrais te reposer. Tu aurais dû me prévenir.</i></li>
<li><b>Información no confirmada</b> (muy frecuente en la prensa y en la comprensión oral): <i>Le ministre <b>aurait</b> démissionné</i> = según dicen, habría dimitido.</li>
<li><b>Au cas où</b> + condicional: <i>au cas où il pleuvrait</i>.</li></ol>`,
examples:[["Si les transports étaient gratuits, moins de gens prendraient la voiture.","Si el transporte fuera gratuito, menos gente usaría el coche."],["Si nous avions agi plus tôt, la crise aurait été évitée.","Si hubiéramos actuado antes, se habría evitado la crisis."],["Selon plusieurs sources, l'accord serait signé la semaine prochaine.","Según varias fuentes, el acuerdo se firmaría la próxima semana."]]},

{id:"relatifs",drill:"relatifs",title:"Los pronombres relativos",short:"qui, que, dont, où y la familia de lequel: auquel, duquel, pour laquelle…",practice:"los pronombres relativos",
body:`<h3>Los cuatro básicos</h3>
<div class="tablewrap"><table><tr><th>Pronombre</th><th>Función</th><th>Ejemplo</th></tr>
<tr><td>qui</td><td>sujeto</td><td>L'étudiant <b>qui</b> parle est belge.</td></tr>
<tr><td>que</td><td>objeto directo</td><td>Le livre <b>que</b> je lis est long.</td></tr>
<tr><td>dont</td><td>reemplaza «de + algo»</td><td>Le film <b>dont</b> je parle (parler de)</td></tr>
<tr><td>où</td><td>lugar o tiempo</td><td>La ville <b>où</b> je vis · le jour <b>où</b> il est parti</td></tr></table></div>
<p>Ojo: en francés, «que» no puede ser sujeto. «La chica que habla» es <i>la fille <b>qui</b> parle</i>.</p>
<h3>Con preposición: lequel</h3>
<p>Tras una preposición se usa <i>lequel, laquelle, lesquels, lesquelles</i> (con personas también <i>qui</i>): <i>la raison <b>pour laquelle</b></i>, <i>le sujet <b>sur lequel</b></i>, <i>les amis <b>avec qui</b></i>.</p>
<p>Con <b>à</b> y <b>de</b> se contraen: à + lequel = <b>auquel</b>, à + lesquels = <b>auxquels</b>; de + lequel = <b>duquel</b>, de + lesquels = <b>desquels</b>.</p>
<h3>¿Dont o duquel?</h3>
<p><i>Dont</i> sustituye a un complemento con «de» directamente ligado al verbo o al nombre. Pero tras una locución que termina en «de» (<i>à côté de, près de, au cours de, à la fin de</i>) se usa <b>duquel / de laquelle</b>: <i>le parc près <b>duquel</b> j'habite</i>.</p>
<h3>Ce qui, ce que, ce dont</h3>
<p>Cuando no hay sustantivo antes: <i><b>Ce qui</b> m'étonne, c'est…</i> (sujeto), <i><b>Ce que</b> je veux, c'est…</i> (objeto), <i><b>Ce dont</b> j'ai besoin, c'est…</i> (avoir besoin de). Son muy útiles para estructurar un argumento en la producción escrita.</p>`,
examples:[["C'est un problème auquel personne n'avait pensé.","Es un problema en el que nadie había pensado."],["Ce dont les étudiants se plaignent, c'est du prix des loyers.","De lo que se quejan los estudiantes es del precio de los alquileres."],["Les raisons pour lesquelles il a démissionné restent obscures.","Las razones por las que dimitió siguen sin estar claras."]]},

{id:"pronoms",drill:"pronoms",title:"Pronombres complemento, y y en",short:"El orden de los pronombres dobles y cuándo usar y, en o un pronombre tónico.",practice:"los pronombres dobles, y y en",
body:`<h3>El orden de los pronombres</h3>
<p>Delante del verbo, el orden es fijo:</p>
<p class="demo">me / te / se / nous / vous → le / la / les → lui / leur → y → en</p>
<p><i>Je <b>te le</b> donne. Je <b>le lui</b> donne. Il <b>m'en</b> parle. Il y <b>en</b> a.</i> Atención: en español decimos «se lo doy»; en francés es <i>je <b>le lui</b> donne</i>.</p>
<h3>Y y en</h3>
<div class="tablewrap"><table><tr><th>Pronombre</th><th>Reemplaza</th><th>Ejemplo</th></tr>
<tr><td>y</td><td>à + cosa · un lugar</td><td>Je pense à l'examen → j'<b>y</b> pense. Je vais à Paris → j'<b>y</b> vais.</td></tr>
<tr><td>en</td><td>de + cosa · partitivo · cantidad</td><td>Je parle du projet → j'<b>en</b> parle. J'ai trois livres → j'<b>en</b> ai trois.</td></tr></table></div>
<p>Con <b>personas</b>, tras <i>penser à, s'intéresser à, parler de, se souvenir de</i>, se usa el pronombre tónico: <i>je pense <b>à elle</b></i>, <i>je me souviens <b>de lui</b></i>.</p>
<h3>Imperativo</h3>
<p>En afirmativo, los pronombres van detrás con guion y el orden cambia: <i>Donne-<b>le-moi</b> ! Parle-<b>lui-en</b> !</i> En negativo vuelve el orden normal: <i>Ne <b>me le</b> donne pas !</i></p>`,
examples:[["Tu as rendu le livre à la bibliothèque ? — Oui, je l'y ai rendu hier.","¿Devolviste el libro a la biblioteca? — Sí, lo devolví ayer."],["Des solutions, il y en a plusieurs.","Soluciones, hay varias."],["Ce projet ? Je ne m'en occupe plus.","¿Ese proyecto? Ya no me ocupo de él."]]},

{id:"connecteurs",drill:"connecteurs",title:"Los conectores del discurso",short:"Causa, consecuencia, oposición, concesión y finalidad: la base de la argumentación.",practice:"los conectores lógicos",
body:`<h3>Por qué importan tanto</h3>
<p>En el DELF B2 y el DALF C1, la producción escrita y oral se evalúan en buena parte por la <b>cohesión</b>: cómo encadenas las ideas. Usar bien unos pocos conectores vale más que muchos mal colocados.</p>
<div class="tablewrap"><table><tr><th>Para expresar</th><th>+ nombre</th><th>+ verbo</th><th>Entre frases</th></tr>
<tr><td>causa</td><td>grâce à, à cause de, en raison de, faute de</td><td>parce que, puisque, étant donné que</td><td>car, en effet</td></tr>
<tr><td>consecuencia</td><td>—</td><td>si bien que, de sorte que</td><td>donc, par conséquent, c'est pourquoi, ainsi</td></tr>
<tr><td>oposición</td><td>au lieu de, contrairement à</td><td>tandis que, alors que</td><td>en revanche, par contre, au contraire</td></tr>
<tr><td>concesión</td><td>malgré, en dépit de</td><td>bien que, quoique (+ subj.), même si (+ ind.)</td><td>pourtant, cependant, néanmoins, toutefois</td></tr>
<tr><td>finalidad</td><td>en vue de</td><td>pour que, afin que (+ subj.)</td><td>—</td></tr></table></div>
<h3>Para estructurar un texto argumentativo</h3>
<p><b>Introducir:</b> tout d'abord, en premier lieu. <b>Añadir:</b> de plus, en outre, par ailleurs. <b>Matizar:</b> certes… mais, il n'en reste pas moins que. <b>Concluir:</b> en somme, en définitive, pour conclure.</p>
<p>Ojo con <b>or</b>: no significa «o» (eso es <i>ou</i>), sino «ahora bien»: introduce un dato que cambia el razonamiento.</p>`,
examples:[["Certes, le télétravail offre plus de liberté ; il n'en reste pas moins qu'il isole les salariés.","Es cierto que el teletrabajo ofrece más libertad; aun así, aísla a los empleados."],["La production a baissé en raison de la sécheresse.","La producción bajó debido a la sequía."],["Il a refusé l'offre, alors que tout le monde s'attendait à ce qu'il l'accepte.","Rechazó la oferta, cuando todos esperaban que la aceptara."]]},

{id:"accord",drill:"accord",title:"La concordancia del participio pasado",short:"Con être, con avoir y con los verbos pronominales.",practice:"la concordancia del participio pasado",
body:`<h3>Tres reglas</h3>
<ol><li><b>Con être:</b> el participio concuerda con el sujeto. <i>Elles sont parti<b>es</b>.</i></li>
<li><b>Con avoir:</b> no concuerda con el sujeto. Concuerda con el <b>objeto directo solo si va antes</b> del verbo. <i>J'ai écrit <b>des lettres</b></i> (después: no). <i><b>Les lettres que</b> j'ai écrit<b>es</b></i> (antes: sí). <i>Je <b>les</b> ai écrit<b>es</b></i>.</li>
<li><b>Verbos pronominales:</b> concuerdan si el «se» es objeto directo. <i>Elle s'est lavé<b>e</b></i> (lavó a sí misma), pero <i>elle s'est lavé les mains</i> (el objeto es «les mains», después) e <i>ils se sont parlé</i> (parler <b>à</b>: se es indirecto).</li></ol>
<h3>Casos especiales</h3>
<p>Con <b>en</b> no hay concordancia: <i>des pommes, j'en ai mangé</i>. Los verbos impersonales tampoco concuerdan: <i>les efforts qu'il a fallu</i>. <i>Se rendre compte</i> es invariable: <i>elles se sont rendu compte</i>.</p>
<p>En el examen escrito, estos errores no impiden entender el texto, pero restan puntos en la corrección gramatical. Revisa siempre tus «que + avoir».</p>`,
examples:[["Les mesures que le gouvernement a prises sont insuffisantes.","Las medidas que ha tomado el gobierno son insuficientes."],["Elles se sont rendu compte trop tard de leur erreur.","Se dieron cuenta demasiado tarde de su error."]]}
];
