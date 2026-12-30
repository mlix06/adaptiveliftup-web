Object.assign(T.fr,{report:'Rapport',conclusion:'Conclusion',regularity:'Régularité',balance:'Équilibre musculaire',volume:'Volume d’entraînement',suggestions:'Pour la prochaine fois',validate:'Valider',validated:'Validé ✓',period:'4 dernières semaines',sessions_done:'séances effectuées',missing:'Peu ou pas travaillé :',rising:'en hausse',stable:'stable',falling:'en baisse',no_data:'Pas encore assez de séances pour un rapport. Enregistre au moins deux semaines.',keep_up:'Continue ainsi, la régularité est bonne.',irregular:'Essaie de garder un rythme plus régulier d’une semaine à l’autre.',clear_targets:'Effacer mes objectifs validés'});
Object.assign(T.en,{report:'Report',conclusion:'Conclusion',regularity:'Consistency',balance:'Muscle balance',volume:'Training volume',suggestions:'For next time',validate:'Validate',validated:'Validated ✓',period:'last 4 weeks',sessions_done:'sessions done',missing:'Little or no work on:',rising:'rising',stable:'stable',falling:'falling',no_data:'Not enough sessions yet for a report. Log at least two weeks.',keep_up:'Keep it up, your consistency looks good.',irregular:'Try to keep a steadier pace week to week.',clear_targets:'Clear my validated targets'});
const CATS=['push','pull','legs','core','cardio'];
function semaine(d){const x=new Date(d);const j=(x.getDay()+6)%7;x.setDate(x.getDate()-j);x.setHours(0,0,0,0);return x.getTime()}
async function rapport(){
const depuis=new Date();depuis.setDate(depuis.getDate()-28);
const[W,X]=await Promise.all([
 db.from('workouts').select('id,done_at,workout_sets(exercise_id,reps,weight,success)').gte('done_at',depuis.toISOString()).order('done_at'),
 db.from('exercises').select('id,name_fr,name_en,category,equipment,unit')]);
if(W.error||X.error)return msg((W.error||X.error).message);
if(page!=='report')return;
const w=W.data,ex=X.data,nom=id=>{const e=ex.find(e=>e.id===id);return e?e['name_'+lang]:'?'},cat=id=>(ex.find(e=>e.id===id)||{}).category;
$('vue').innerHTML=`<h2>${t('report')}</h2><p><small>${t('period')}</small></p>`;
if(w.length<4){$('vue').insertAdjacentHTML('beforeend',`<div class="carte">${t('no_data')}</div>`);return}
const semaines=[...new Set(w.map(x=>semaine(x.done_at)))].sort();
const dansw=(x,s)=>semaine(x.done_at)===s;
// régularité
const parSem=semaines.map(s=>w.filter(x=>dansw(x,s)).length);
const regOk=parSem.length<2||Math.max(...parSem)-Math.min(...parSem)<=1;
// volume
const volSem=semaines.map(s=>w.filter(x=>dansw(x,s)).reduce((a,x)=>a+x.workout_sets.reduce((b,st)=>b+(st.success?st.reps*(st.weight||1):0),0),0));
const tendance=v=>{if(v.length<2)return'stable';const d=v[v.length-1]-v[0];return d>v[0]*.08?'rising':d<-v[0]*.08?'falling':'stable'};
// équilibre
const parCat={};CATS.forEach(c=>parCat[c]=0);
w.forEach(x=>x.workout_sets.forEach(s=>{const c=cat(s.exercise_id);if(c)parCat[c]++}));
const manque=CATS.filter(c=>parCat[c]===0||parCat[c]<Math.max(...Object.values(parCat))*0.15);
// par exercice : dernières performances
const parEx={};
w.forEach(x=>x.workout_sets.forEach(s=>{(parEx[s.exercise_id]=parEx[s.exercise_id]||[]).push({...s,done_at:x.done_at,style:x.style})}));
const sugg=Object.entries(parEx).map(([id,sets])=>{
sets.sort((a,b)=>new Date(a.done_at)-new Date(b.done_at));
const dates=[...new Set(sets.map(s=>s.done_at))],last=sets.filter(s=>s.done_at===dates[dates.length-1]),x={style:last[0].style};
const ok=last.every(s=>s.success),e=ex.find(e=>e.id==id);if(!e)return null;
let reps=last[0].reps,kg=+last[0].weight;
const RANGES={strength:[6,10],conditioning:[10,15],hybrid:[10,15],calisthenics:[8,12]},PAS={bands:5,dumbbells:1,machines:2};
if(e.unit==='seconds'){if(ok){reps+=5;const max=60;if(kg&&reps>max){reps=30;kg+=PAS[e.equipment]||1}}}
else{const style=x.style||'strength',[lo,hi]=RANGES[style]||[reps,reps+4],pas=PAS[e.equipment];
if(ok){if(kg&&pas&&reps>=hi){reps=lo;kg+=pas}else reps+=1}}
return{id:+id,e,reps,kg,ok}}).filter(Boolean);
$('vue').insertAdjacentHTML('beforeend',`<div class="hero"><h2>${t('conclusion')}</h2><p>${regOk?t('keep_up'):t('irregular')} ${t(tendance(volSem))==='rising'?'📈':''}</p></div>`
+`<div class="carte"><b>${t('regularity')}</b><p>${w.length} ${t('sessions_done')}, ${semaines.length} ${lang==='fr'?'semaines':'weeks'}.</p></div>`
+`<div class="carte"><b>${t('volume')}</b><p>${t(tendance(volSem))}</p></div>`
+`<div class="carte"><b>${t('balance')}</b>${manque.length?`<p>${t('missing')} ${manque.map(c=>t(c)).join(', ')}</p>`:`<p>👍</p>`}</div>`
+`<h3>${t('suggestions')}</h3>`+sugg.map(s=>`<div class="l"><b>${esc(s.e['name_'+lang])}</b><br>${s.reps}${s.e.unit==='seconds'?' s':' ×'}${s.kg?', '+s.kg+' kg':''}<button data-ok="${s.id}" data-r="${s.reps}" data-k="${s.kg}">${t('validate')}</button></div>`).join('')
+`<button id="clr">${t('clear_targets')}</button>`);
document.querySelectorAll('[data-ok]').forEach(b=>b.onclick=async()=>{
const{error}=await db.from('exercise_targets').upsert({exercise_id:+b.dataset.ok,reps:+b.dataset.r,kg:+b.dataset.k});
if(error)return msg(error.message);b.textContent=t('validated');b.disabled=true});
$('clr').onclick=async()=>{const{error}=await db.from('exercise_targets').delete().neq('exercise_id',0);if(error)return msg(error.message);msg();rapport()}}
