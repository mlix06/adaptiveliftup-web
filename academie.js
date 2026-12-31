Object.assign(T.fr,{academy:'Académie',ac_intro:'Les notions utilisées dans l’app, expliquées simplement. Rien ici ne remplace un avis médical ou un coach diplômé.'});
Object.assign(T.en,{academy:'Academy',ac_intro:'The ideas used in the app, explained simply. Nothing here replaces medical advice or a qualified coach.'});
const AC_FR=[
['Comment fonctionne une séance',`<p>Dans <b>Entraînements</b>, quatre réglages composent ta séance :</p>
<ul><li><b>Style</b> : Force (charges plus lourdes, peu de répétitions), Conditionnement (cardio-musculation), Hybride (mélange des deux) ou Calisthénie (poids du corps, avec de l’isométrie).</li>
<li><b>Zone</b> : quels groupes musculaires travailler.</li><li><b>Durée</b> : le temps total, échauffement et retour au calme compris.</li>
<li><b>Format</b> : la façon dont les exercices s’enchaînent (voir le lexique ci-dessous).</li></ul>
<p>L’app propose une séance selon ces réglages et ton matériel ; tu peux changer un exercice avant de démarrer.</p>`],
['Le RIR, c’est quoi ?',`<p><b>RIR</b> veut dire « répétitions en réserve » : combien tu aurais pu encore faire à la fin d’une série.</p>
<ul><li><b>0</b> : tu es allé jusqu’à l’échec, impossible d’en faire une de plus.</li><li><b>1 à 2</b> : effort soutenu, il en restait un peu.</li><li><b>3+</b> : série plutôt facile.</li></ul>
<p>À la fin de chaque série, l’app te demande ce chiffre. S’il est souvent élevé (3+), elle augmente la charge plus vite ; s’il reste bas, elle avance plus prudemment.</p>`],
['Pourquoi la charge augmente d’un coup',`<p>L’app suit une méthode appelée <b>double progression</b> : à charge fixe, tu montes en répétitions jusqu’au haut d’une fourchette (par exemple 6 à 10 en style Force), puis la charge augmente et les répétitions redescendent en bas de la fourchette.</p>
<p>C’est volontaire : mieux vaut une charge plus lourde avec moins de répétitions qu’empiler les répétitions indéfiniment au même poids.</p>`],
['Volume et semaine de décharge',`<p>Le <b>Rapport</b> compte le nombre de séries par muscle sur 7 jours :</p>
<ul><li>moins de 8 : probablement trop peu pour progresser ;</li><li>8 à 20 : zone généralement efficace ;</li><li>plus de 20 : volume élevé, surveille ta récupération.</li></ul>
<p>Si le volume ne baisse jamais pendant 4 semaines, l’app propose une <b>semaine de décharge</b> : séries réduites de moitié, pour récupérer avant de repartir à la hausse.</p>`],
['Lexique des formats',`<ul>
<li><b>EMOM</b> : une série au début de chaque minute, le reste de la minute est du repos.</li>
<li><b>AMRAP</b> : enchaîne un maximum de tours dans le temps donné.</li>
<li><b>Tabata</b> : 20 secondes d’effort, 10 secondes de repos, répété.</li>
<li><b>Circuit</b> : les exercices s’enchaînent avec un repos après chacun.</li>
<li><b>Séries classiques</b> : séries plus longues et plus de repos entre elles, adapté à la force.</li>
<li><b>Push / Pull / Legs</b> : pousser (pompes, épaules), tirer (dos, biceps), jambes.</li>
</ul>`],
['Sécurité et bon sens',`<ul><li>Échauffe-toi 5 à 10 minutes avant chaque séance.</li><li>Arrête un exercice en cas de douleur vive ou inhabituelle : ce n’est pas la même chose qu’une fatigue musculaire normale.</li>
<li>Progresse doucement, surtout les premières semaines.</li><li>Un avis médical est utile avant de commencer si tu as une condition de santé, une blessure récente ou si tu reprends après une longue pause.</li></ul>`]];
const AC_EN=[
['How a session works',`<p>In <b>Training</b>, four settings build your session:</p>
<ul><li><b>Style</b>: Strength (heavier loads, fewer reps), Conditioning (cardio-strength), Hybrid (a mix) or Calisthenics (bodyweight, with isometrics).</li>
<li><b>Area</b>: which muscle groups to train.</li><li><b>Duration</b>: total time, warm-up and cool-down included.</li>
<li><b>Format</b>: how exercises are sequenced (see the glossary below).</li></ul>
<p>The app proposes a session from these settings and your equipment; you can swap an exercise before starting.</p>`],
['What is RIR?',`<p><b>RIR</b> means "reps in reserve": how many more reps you could have done at the end of a set.</p>
<ul><li><b>0</b>: you went to failure, couldn’t do one more.</li><li><b>1–2</b>: hard effort, a little left.</li><li><b>3+</b>: fairly easy set.</li></ul>
<p>After each set, the app asks for this number. If it’s often high (3+), it raises the load faster; if it stays low, it progresses more cautiously.</p>`],
['Why the weight sometimes jumps',`<p>The app follows <b>double progression</b>: at a fixed weight, you climb reps to the top of a range (e.g. 6 to 10 for Strength), then the weight goes up and reps drop back to the bottom of the range.</p>
<p>This is intentional: a heavier weight with fewer reps beats stacking endless reps at the same weight.</p>`],
['Volume and deload weeks',`<p>The <b>Report</b> counts sets per muscle over 7 days:</p>
<ul><li>under 8: likely too little to progress;</li><li>8 to 20: generally an effective range;</li><li>over 20: high volume, watch your recovery.</li></ul>
<p>If volume never drops for 4 weeks, the app suggests a <b>deload week</b>: sets cut in half, to recover before building up again.</p>`],
['Format glossary',`<ul>
<li><b>EMOM</b>: one set at the start of every minute, rest for the remainder.</li>
<li><b>AMRAP</b>: as many rounds as possible in the given time.</li>
<li><b>Tabata</b>: 20 seconds of work, 10 seconds of rest, repeated.</li>
<li><b>Circuit</b>: exercises back to back with a rest after each.</li>
<li><b>Classic sets</b>: longer sets with more rest between them, suited to strength.</li>
<li><b>Push / Pull / Legs</b>: pushing (push-ups, shoulders), pulling (back, biceps), legs.</li>
</ul>`],
['Safety and common sense',`<ul><li>Warm up for 5 to 10 minutes before each session.</li><li>Stop an exercise on sharp or unusual pain: that’s not the same as normal muscle fatigue.</li>
<li>Progress gently, especially in the first weeks.</li><li>Medical advice is worthwhile before starting if you have a health condition, a recent injury, or are returning after a long break.</li></ul>`]];
function academie(){
const AC=lang==='en'?AC_EN:AC_FR;
$('vue').innerHTML=`<h2>${t('academy')}</h2><p>${t('ac_intro')}</p>`+AC.map(([h,c])=>`<details class="carte"><summary><b>${h}</b></summary>${c}</details>`).join('')}
