const EQ=['bodyweight','dumbbells','bands','pullup_bar','machines'];
const BANDES=[5,10,15,20,20,25,25];
Object.assign(T.fr,{elastics:'Élastiques utilisés',style:'Style',zone:'Zone',duration:'Durée (min)',format:'Format',strength:'Force',conditioning:'Conditionnement',hybrid:'Hybride',calisthenics:'Calisthénie et isométrie',full:'Corps entier',upper:'Haut du corps',lower:'Bas du corps',push:'Push',pull:'Pull',legs:'Jambes',core:'Abdos',cardio:'Cardio',emom:'EMOM',amrap:'AMRAP',tabata:'Tabata',circuit:'Circuit',classic:'Séries classiques',category:'Catégorie',unit:'Mesure',seconds:'Secondes',gen:'Générer ma séance',swap:'Changer',warmup:'Échauffement',cool:'Retour au calme',rest:'Repos',next:'Ensuite',pause:'Pause',resume:'Reprendre',skip:'Passer',round:'+1 tour',rounds:'tours',empty:'Aucun exercice ne correspond : ajoute du matériel ou change de zone.',auto:'Indique les répétitions en réserve à la fin de chaque série.',warmtxt:'Marche ou trottine, mobilise épaules, hanches et poignets, puis fais quelques répétitions faciles des exercices prévus.',cooltxt:'Respire calmement et étire doucement les muscles travaillés.',deload:'Semaine de décharge',deload_half:'séries réduites de moitié',favorites:'Mes séances favorites',launch:'Lancer',save_fav:'Enregistrer comme favorite',fav_full:'7 favorites maximum : supprimes-en une avant d’en ajouter.',fav_name:'Nom de cette séance favorite :',fav_gone:'Un ou plusieurs exercices de cette favorite ont été supprimés du catalogue.',emomMin:'Intervalle EMOM',from_scratch:'Aucun exercice pour l’instant : ajoutes-en un, ou génère une proposition ci-dessus.',details:'Détails',est_duration:'Durée estimée'});
Object.assign(T.en,{elastics:'Bands used',style:'Style',zone:'Area',duration:'Duration (min)',format:'Format',strength:'Strength',conditioning:'Conditioning',hybrid:'Hybrid',calisthenics:'Calisthenics and isometrics',full:'Full body',upper:'Upper body',lower:'Lower body',push:'Push',pull:'Pull',legs:'Legs',core:'Core',cardio:'Cardio',emom:'EMOM',amrap:'AMRAP',tabata:'Tabata',circuit:'Circuit',classic:'Classic sets',category:'Category',unit:'Measure',seconds:'Seconds',gen:'Generate my workout',swap:'Swap',warmup:'Warm-up',cool:'Cool-down',rest:'Rest',next:'Next',pause:'Pause',resume:'Resume',skip:'Skip',round:'+1 round',rounds:'rounds',empty:'No matching exercise: add equipment or change area.',auto:'Rate reps in reserve at the end of each set.',warmtxt:'Walk or jog, mobilise shoulders, hips and wrists, then do a few easy reps of the planned exercises.',cooltxt:'Breathe calmly and gently stretch the muscles you used.',deload:'Deload week',deload_half:'sets cut in half',favorites:'My favorite workouts',launch:'Launch',save_fav:'Save as favorite',fav_full:'7 favorites maximum: remove one before adding another.',fav_name:'Name this favorite workout:',fav_gone:'One or more exercises in this favorite were removed from the catalogue.',emomMin:'EMOM interval',from_scratch:'No exercise yet: add one, or generate a proposal above.',details:'Details',est_duration:'Estimated duration'});
const ZONES={full:['push','legs','pull','core'],upper:['push','pull'],lower:['legs'],push:['push'],pull:['pull'],legs:['legs'],core:['core']};
const DEF={strength:'classic',conditioning:'emom',hybrid:'circuit',calisthenics:'emom'};
let seance=[],timer,ctx;
const lit=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
function bip(f=900){if(!ctx)return;const o=ctx.createOscillator();o.frequency.value=f;o.connect(ctx.destination);o.start();o.stop(ctx.currentTime+.25)}
async function seances(){
document.body.classList.remove('joue');
const[E,W,TG,FV]=await Promise.all([db.from('exercises').select('*').order('id'),db.from('workouts').select('*,workout_sets(exercise_id,reps,weight,success,bands,rir)').order('done_at',{ascending:false}).limit(30),db.from('exercise_targets').select('*'),db.from('favorites').select('*').order('created_at')]);
const err=E.error||W.error||TG.error||FV.error;if(err)return msg(err.message);
const ex=E.data,hist=W.data,cibles=TG.data||[],favs=FV.data||[],nom=e=>e['name_'+lang];
let mat=lit('mat',['bodyweight']),c=lit('choix',{style:'strength',zone:'full',minutes:20,format:'classic',deload:false,emomMin:1}),pool=[];
const u=e=>e.unit==='seconds'?' s':' ×';
const ligne=e=>{
const sec=e.unit==='seconds',base=sec?(e.category==='cardio'?40:30):({strength:7,calisthenics:8}[c.style]||12);
let reps=base,kg=0,bands='';
const w=hist.find(w=>w.workout_sets.some(s=>s.exercise_id===e.id));
const cible=cibles.find(c=>c.exercise_id===e.id);
if(cible&&(!w||new Date(cible.updated_at)>new Date(w.done_at))){reps=cible.reps;kg=+cible.kg}
else{if(w){const l=w.workout_sets.filter(s=>s.exercise_id===e.id);kg=+l[0].weight;bands=l[0].bands||'';
if(e.category!=='cardio'){reps=l[0].reps;
const[lo,hi]=RANGES[c.style]||[reps,reps+1],pas=PAS[e.equipment];
const rirs=l.map(x=>x.rir).filter(v=>v!=null),avgRir=rirs.length?rirs.reduce((a,b)=>a+b,0)/rirs.length:null;
if(l.every(s=>s.success)){
if(avgRir!==null&&avgRir>=3&&pas&&!sec){kg+=pas;reps=Math.round((lo+hi)/2)}
else if(kg&&pas&&reps>=hi){reps=lo;kg+=pas}
else reps+=sec?5:1}}}}
return{e,reps,kg,bands,series:{strength:4,calisthenics:3}[c.style]||3,rest:{strength:90,conditioning:45,hybrid:45,calisthenics:60}[c.style]||60}};
const RANGES={strength:[6,10],conditioning:[10,15],hybrid:[10,15],calisthenics:[8,12]};
const PAS={bands:5,dumbbells:1,machines:2};
const dispo=()=>ex.filter(e=>mat.includes(e.equipment)&&(c.style!=='calisthenics'||['bodyweight','pullup_bar'].includes(e.equipment))&&(c.style!=='strength'||e.unit==='reps'));
const dispoTout=()=>ex.filter(e=>mat.includes(e.equipment));
let ajoutOuvert=false,ajoutQ='',infoOuvert=null;
function genere(){
const d=dispo(),tire=cat=>{const l=d.filter(e=>e.category===cat&&!seance.some(x=>x.e.id===e.id));return l.length?ligne(l[Math.floor(Math.random()*l.length)]):null};
let cats=ZONES[c.zone];const n=c.minutes<=10?3:c.minutes<=20?4:6;
if(c.style==='hybrid')cats=cats.flatMap(k=>[k,'cardio']);
if(c.style==='conditioning')cats=[...cats,'cardio'];
seance=[];for(let i=0;i<n*3&&seance.length<n;i++){const l=tire(cats[i%cats.length]);if(l)seance.push(l)}
dessine();if(!seance.length)msg(t('empty'))}
const liste=(k,opts,lab=o=>t(o))=>`<label>${t(k==='minutes'?'duration':k)}<select data-c="${k}">${opts.map(o=>`<option value="${o}" ${String(c[k])===String(o)?'selected':''}>${lab(o)}</option>`).join('')}</select></label>`;
function puces(l,i){const choisis=l.bands?l.bands.split('+').map(Number):[];
return`<p><small>${t('elastics')} : <b>${l.kg||0} kg</b></small></p><div class="periodes" style="flex-wrap:wrap">${BANDES.map(v=>{const n=choisis.indexOf(v),on=n>=0;if(on)choisis.splice(n,1);return`<button data-b="${i}" data-v="${v}" class="${on?'go':''}" style="width:auto;padding:4px 14px">${v}</button>`}).join('')}</div>`}
function dessine(){
const semH=[...new Set(hist.map(w=>semaine(w.done_at)))].sort();
const volH=semH.map(s=>hist.filter(w=>semaine(w.done_at)===s).reduce((a,x)=>a+x.workout_sets.reduce((b,st)=>b+(st.success?st.reps*(st.weight||1):0),0),0));
const deloadOk=volH.length>=4&&volH.slice(-4).every((v,i,a)=>i===0||v>=a[i-1]*0.92);
const detailFav=f=>{
const liste=f.exercises.map(x=>{const e=ex.find(e=>e.id===x.id);return e&&{e,reps:x.reps,kg:x.kg,bands:x.bands,series:x.series||4,rest:x.rest||60}}).filter(Boolean);
if(!liste.length)return `<p><small>${t('fav_gone')}</small></p>`;
const etapes=plan({style:f.style,zone:f.zone,format:f.format,minutes:f.minutes,emomMin:f.emom_min||1,deload:false},liste);
const total=Math.round(etapes.reduce((a,s)=>a+s.secs,0)/60);
const ligneEt=s=>s.type==='work'?`${s.reps}${u(s.e)}${s.kg?', '+s.kg+' kg':''} ${nom(s.e)} — ${s.secs} s`:s.type==='rest'?`${t('rest')} — ${s.secs} s`:`${t(s.type)} — ${Math.round(s.secs/60)} min`;
return `<p><small>${t('est_duration')} : ${total} min</small></p><ol>${etapes.map(s=>`<li>${ligneEt(s)}</li>`).join('')}</ol>`};
$('vue').innerHTML=(favs.length?`<div class="carte"><b>${t('favorites')}</b>`+favs.map(f=>`<div class="l"><b>${esc(f.title)}</b><br><small>${t(f.style)}, ${t(f.zone)}, ${f.minutes} min</small><br><button data-lf="${f.id}">${t('launch')}</button><button data-if="${f.id}">${infoOuvert===f.id?t('cancel'):'ℹ️ '+t('details')}</button><button data-df="${f.id}">${t('del')}</button>${infoOuvert===f.id?detailFav(f):''}</div>`).join('')+`</div>`:'')
+(deloadOk?`<div class="carte"><label><input type="checkbox" id="dl" ${c.deload?'checked':''}> ${t('deload')} — ${t('deload_half')}</label></div>`:'')
+`<h2>${t('sessions')}</h2><div class="carte">${liste('style',Object.keys(DEF))}${liste('zone',Object.keys(ZONES))}${liste('minutes',[10,20,30,45],o=>o)}${liste('format',['emom','amrap','tabata','circuit','classic'])}${c.format==='emom'?liste('emomMin',[1,2,3,5],o=>o+' min'):''}<details><summary>${t('equip')}</summary>${EQ.map(k=>`<label><input type="checkbox" value="${k}" ${mat.includes(k)?'checked':''}> ${t(k)}</label>`).join('')}</details><button class="go" id="gen">${t('gen')}</button></div>`
+`<h3>${t('mine')}</h3>`+(seance.length?'':`<p><small>${t('from_scratch')}</small></p>`)
+seance.map((l,i)=>`<div class="l"><b>${nom(l.e)}</b><div class="champs"><label>${t('sets')}<input type="number" min="1" max="12" data-series="${i}" value="${l.series||4}"></label><label>${t('reps')}${u(l.e)}<input type="number" min="1" max="300" data-reps="${i}" value="${l.reps}"></label>${['dumbbells','machines'].includes(l.e.equipment)?`<label>${t('kg')}<input type="number" min="0" step="0.5" data-kg="${i}" value="${l.kg}"></label>`:''}${c.format!=='emom'?`<label>${t('rest')} (s)<input type="number" min="0" step="5" data-rest="${i}" value="${l.rest||60}"></label>`:''}</div>${l.e.equipment==='bands'?puces(l,i):''}${media(l.e)}<button data-up="${i}" ${i===0?'disabled':''}>↑</button><button data-dn="${i}" ${i===seance.length-1?'disabled':''}>↓</button><button data-rm="${i}">${t('remove')}</button>${seance.length>1?`<button data-sw="${i}">${t('swap')}</button>`:''}</div>`).join('')
+`<div class="carte"><button id="ajBtn">${ajoutOuvert?'✕ '+t('cancel'):'+ '+t('add1')}</button>`+(ajoutOuvert?`<label>${t('search')}<input id="ajQ" type="search" value="${esc(ajoutQ)}"></label><div id="ajListe"></div>`:'')+`</div>`
+(seance.length?`<p><small>${t('warm')} ${t('auto')}</small></p><button class="go" id="go">${t('start')}</button><button id="fav">⭐ ${t('save_fav')}</button>`:'')
+`<h3>${t('history')}</h3>`+(hist.length?hist.map(w=>`<div class="l"><b>${new Date(w.done_at).toLocaleDateString(lang)}</b> ${w.style?`${t(w.style)}, ${t(w.zone)}, ${w.minutes} min`:''}<br><small>${w.workout_sets.filter(s=>s.success).length} / ${w.workout_sets.length} ${t('sets').toLowerCase()}</small></div>`).join(''):`<p>${t('nohist')}</p>`);
const q=s=>document.querySelectorAll(s);
q('[data-c]').forEach(s=>s.onchange=()=>{const k=s.dataset.c;c[k]=(k==='minutes'||k==='emomMin')?+s.value:s.value;if(k==='style')c.format=DEF[c.style];localStorage.setItem('choix',JSON.stringify(c));seance=[];msg();dessine()});
q('details input[type=checkbox]').forEach(x=>x.onchange=()=>{mat=[...q('details input[type=checkbox]:checked')].map(y=>y.value);localStorage.setItem('mat',JSON.stringify(mat))});
if($('dl'))$('dl').onchange=()=>{c.deload=$('dl').checked;localStorage.setItem('choix',JSON.stringify(c))};
$('gen').onclick=()=>{msg();genere()};
if($('fav'))$('fav').onclick=async()=>{
if(favs.length>=7)return msg(t('fav_full'));
const titre=prompt(t('fav_name'));if(!titre)return;
const{error}=await db.from('favorites').insert({title:titre,style:c.style,zone:c.zone,format:c.format,minutes:c.minutes,emom_min:c.emomMin||1,
exercises:seance.map(l=>({id:l.e.id,reps:l.reps,kg:l.kg,bands:l.bands||null,series:l.series||4,rest:l.rest||60}))});
if(error)return msg(error.message);msg();seances()};
q('[data-lf]').forEach(b=>b.onclick=()=>{
const f=favs.find(x=>x.id==b.dataset.lf);
const chargee=f.exercises.map(x=>{const e=ex.find(e=>e.id===x.id);return e&&{e,reps:x.reps,kg:x.kg,bands:x.bands,series:x.series||4,rest:x.rest||60}}).filter(Boolean);
if(!chargee.length)return msg(t('fav_gone'));
Object.assign(c,{style:f.style,zone:f.zone,format:f.format,minutes:f.minutes,emomMin:f.emom_min||1});
joue({...c},chargee,hist)});
q('[data-df]').forEach(b=>b.onclick=async()=>{const{error}=await db.from('favorites').delete().eq('id',b.dataset.df);if(error)return msg(error.message);msg();seances()});
q('[data-if]').forEach(b=>b.onclick=()=>{infoOuvert=infoOuvert==b.dataset.if?null:+b.dataset.if;dessine()});
q('[data-up]').forEach(b=>b.onclick=()=>{const i=+b.dataset.up;[seance[i-1],seance[i]]=[seance[i],seance[i-1]];dessine()});
q('[data-dn]').forEach(b=>b.onclick=()=>{const i=+b.dataset.dn;[seance[i+1],seance[i]]=[seance[i],seance[i+1]];dessine()});
q('[data-rm]').forEach(b=>b.onclick=()=>{seance.splice(+b.dataset.rm,1);dessine()});
$('ajBtn').onclick=()=>{ajoutOuvert=!ajoutOuvert;dessine()};
const renderAjout=()=>{if(!$('ajListe'))return;
const r=dispoTout().filter(e=>plat(nom(e)).includes(plat(ajoutQ)));
$('ajListe').innerHTML=r.map(e=>`<div class="l"><b>${esc(nom(e))}</b><br><small>${t(e.equipment)}${e.category?' · '+t(e.category):''}</small><button data-ajd="${e.id}">${t('add1')}</button></div>`).join('')||`<p><small>${t('empty')}</small></p>`;
document.querySelectorAll('[data-ajd]').forEach(b=>b.onclick=()=>{const e=ex.find(x=>x.id==b.dataset.ajd);seance.push(ligne(e));ajoutOuvert=false;dessine()})};
if($('ajQ')){$('ajQ').oninput=()=>{ajoutQ=$('ajQ').value;renderAjout()};renderAjout()}
q('[data-kg]').forEach(i=>i.onchange=()=>seance[i.dataset.kg].kg=Math.max(0,+i.value||0));
q('[data-series]').forEach(i=>i.onchange=()=>{seance[i.dataset.series].series=Math.min(12,Math.max(1,Math.round(+i.value)||1));i.value=seance[i.dataset.series].series});
q('[data-reps]').forEach(i=>i.onchange=()=>{seance[i.dataset.reps].reps=Math.max(1,Math.round(+i.value)||1);i.value=seance[i.dataset.reps].reps});
q('[data-rest]').forEach(i=>i.onchange=()=>seance[i.dataset.rest].rest=Math.max(0,Math.round(+i.value)||0));
q('[data-b]').forEach(b=>b.onclick=()=>{b.classList.toggle('go');const i=b.dataset.b,v=[...q(`[data-b="${i}"].go`)].map(x=>+x.dataset.v);seance[i].bands=v.join('+');seance[i].kg=v.reduce((a,x)=>a+x,0);const y=scrollY;dessine();scrollTo(0,y)});
q('[data-sw]').forEach(b=>b.onclick=()=>{const old=seance[b.dataset.sw],l=dispo().filter(e=>e.category===old.e.category&&!seance.some(x=>x.e.id===e.id));if(l.length){seance[b.dataset.sw]=ligne(l[Math.floor(Math.random()*l.length)]);dessine()}});
if($('go'))$('go').onclick=()=>joue({...c},seance,hist)}
dessine()}
function plan(c,liste){
const chaud=c.minutes<=10?2:5,calme=c.minutes<=10?2:3,dl=c.deload?0.5:1,p=[{type:'warmup',secs:chaud*60}];
const w=(l,secs)=>p.push({type:'work',secs,...l}),r=secs=>p.push({type:'rest',secs});
const serie=l=>Math.max(1,Math.round((l.series||4)*dl));
if(c.format==='emom'){const ivl=(c.emomMin||1)*60,n=Math.max(...liste.map(serie));
for(let i=0;i<n;i++)liste.forEach(l=>{if(i<serie(l))w(l,ivl)})}
else if(c.format==='circuit'){const n=Math.max(...liste.map(serie));
for(let i=0;i<n;i++)liste.forEach(l=>{if(i<serie(l)){w(l,40);r(l.rest||20)}})}
else if(c.format==='classic')liste.forEach(l=>{for(let i=0;i<serie(l);i++){w(l,45);r(l.rest||90)}});
else if(c.format==='tabata'){const main=(c.minutes-chaud-calme)*60*dl;
for(let b=0;b<Math.max(1,Math.floor(main/240));b++)for(let i=0;i<8;i++){w(liste[(b*2+i%2)%liste.length],20);r(10)}}
else{const main=(c.minutes-chaud-calme)*60*dl;p.push({type:'amrap',secs:main})}
p.push({type:'cool',secs:calme*60});return p}
function joue(c,liste,hist){
const p=plan(c,liste),faites=[],nom=e=>e['name_'+lang];
let k=0,fin,reste=0,rir=null,failed=false,tours=0,verrou;
const A=window.AudioContext||window.webkitAudioContext;if(A){ctx=ctx||new A();ctx.resume()}
navigator.wakeLock&&navigator.wakeLock.request('screen').then(v=>verrou=v).catch(()=>{});
document.body.classList.add('joue');
const txt=l=>`${l.reps}${l.e.unit==='seconds'?' s':' ×'} ${nom(l.e)}${l.bands?', '+t('bands').toLowerCase()+' '+l.bands+' kg':l.kg?', '+l.kg+' kg':''}`;
const note=()=>{const s=p[k];if(s.type==='work')faites.push({exercise_id:s.e.id,reps:s.reps,weight:s.kg,bands:s.bands||null,success:!failed,rir:failed?null:rir});
if(s.type==='amrap')for(let i=0;i<tours;i++)liste.forEach(l=>faites.push({exercise_id:l.e.id,reps:l.reps,weight:l.kg,bands:l.bands||null,success:true,rir:null}))};
const montre=()=>{const s=p[k],n=p.slice(k+1).find(x=>x.type!=='rest');rir=null;failed=false;reste=0;fin=Date.now()+s.secs*1000;
const titre=s.type==='work'?txt(s):s.type==='amrap'?'AMRAP':t(s.type);
$('vue').innerHTML=`<div class="hero"><p>${k+1} / ${p.length}</p><h2>${titre}</h2></div><div id="chrono"></div>`
+(s.type==='warmup'?`<p>${t('warmtxt')}</p>`:s.type==='cool'?`<p>${t('cooltxt')}</p>`:s.type==='amrap'?liste.map(l=>`<div class="l"><b>${txt(l)}</b>${media(l.e)}</div>`).join('')+`<button class="go" id="tour">${t('round')} (<span id="nb">0</span>)</button>`:s.type==='work'?media(s.e)+`<p><small>${t('rir_label')}</small></p><div class="rir">${[0,1,2,3].map(x=>`<button data-rir="${x}">${x===3?'3+':x}</button>`).join('')}</div><button id="ko">${t('ko')}</button>`:'')
+(n?`<p><small>${t('next')} : ${n.type==='work'?txt(n):t(n.type)}</small></p>`:'')+`<button id="pa">${t('pause')}</button><button id="sk">${t('skip')}</button><button id="end">${t('stop')}</button>`;
const verrouille=()=>document.querySelectorAll('[data-rir],#ko').forEach(b=>b.disabled=true);
document.querySelectorAll('[data-rir]').forEach(b=>b.onclick=()=>{rir=+b.dataset.rir;failed=false;verrouille()});
if($('ko'))$('ko').onclick=()=>{failed=true;verrouille()};
if($('tour'))$('tour').onclick=()=>$('nb').textContent=++tours;
$('pa').onclick=()=>{if(reste){fin=Date.now()+reste;reste=0}else reste=Math.max(1,fin-Date.now());$('pa').textContent=t(reste?'resume':'pause')};
$('sk').onclick=()=>{failed=p[k].type==='work';avance()};
$('end').onclick=()=>{if(p[k].type==='amrap')note();termine()};
tic();scrollTo(0,0)};
const tic=()=>{const r=Math.ceil((reste||fin-Date.now())/1000);$('chrono').textContent=r>=60?`${Math.floor(r/60)}:${String(r%60).padStart(2,'0')}`:Math.max(0,r)};
const avance=()=>{note();if(++k<p.length){bip(p[k].type==='rest'?600:1000);montre()}else termine()};
const termine=()=>{clearInterval(timer);verrou&&verrou.release().catch(()=>{});
let wid;const sortir=()=>{seance=[];msg();seances()};
if(!faites.length)return sortir();
const vol=l=>l.reduce((a,f)=>a+(f.success?f.reps*(f.weight||1):0),0),volume=vol(faites);
const prev=(hist||[]).find(w=>w.style===c.style&&w.zone===c.zone);
const pvol=prev?vol(prev.workout_sets):null;
const ecart=pvol?Math.round((volume-pvol)/pvol*100):null;
const concl=ecart===null?t('first_session'):ecart>5?t('session_up').replace('%d',ecart):ecart<-5?t('session_down').replace('%d',Math.abs(ecart)):t('session_stable');
$('vue').innerHTML=`<div class="hero"><h2>${faites.filter(f=>f.success).length} / ${faites.length} ${t('sets').toLowerCase()}</h2>${c.format==='amrap'?`<p>${tours} ${t('rounds')}</p>`:''}<p>${concl}</p></div><button class="go" id="sv">${t('savew')}</button><button id="no">${t('cancel')}</button>`;
$('no').onclick=sortir;
$('sv').onclick=async()=>{$('sv').disabled=true;const echec=e=>{$('sv').disabled=false;msg(e.message)};
if(!wid){const{data,error}=await db.from('workouts').insert({style:c.style,zone:c.zone,format:c.format,minutes:c.minutes}).select('id').single();if(error)return echec(error);wid=data.id}
const{error}=await db.from('workout_sets').insert(faites.map(f=>({...f,workout_id:wid})));if(error)return echec(error);sortir()}};
montre();
timer=setInterval(()=>{if(reste)return;if(Date.now()>=fin)avance();else tic()},200)}
