Object.assign(T.fr,{report:'Rapport',muscle_vol:'Volume par muscle (7 jours)',mev:'en dessous du minimum utile',mav:'dans la bonne zone',mrv:'volume élevé, surveille la récupération',deload:'Semaine de décharge conseillée',deload_txt:'4 semaines à charge stable ou croissante : une semaine plus légère (environ moitié moins de séries) aiderait à récupérer.',too_easy:'trop facile, charge augmentée',conclusion:'Conclusion',regularity:'Régularité',balance:'Équilibre musculaire',volume:'Volume d’entraînement',suggestions:'Pour la prochaine fois',validate:'Valider',validated:'Validé ✓',period:'4 dernières semaines',sessions_done:'séances effectuées',missing:'Peu ou pas travaillé :',rising:'en hausse',stable:'stable',falling:'en baisse',no_data:'Pas encore assez de séances pour un rapport. Enregistre au moins deux semaines.',keep_up:'Continue ainsi, la régularité est bonne.',irregular:'Essaie de garder un rythme plus régulier d’une semaine à l’autre.',clear_targets:'Effacer mes objectifs validés',progression:'Progression par exercice',record:'Record',newrecord:'🏆 Nouveau record !',no_hist_ex:'Pas encore d’historique pour cet exercice.',on:'le'});
Object.assign(T.en,{report:'Report',muscle_vol:'Volume per muscle (7 days)',mev:'below the useful minimum',mav:'in a good range',mrv:'high volume, watch your recovery',deload:'A deload week is advised',deload_txt:'4 weeks at a stable or rising load: a lighter week (about half the sets) would help you recover.',too_easy:'too easy, weight increased',conclusion:'Conclusion',regularity:'Consistency',balance:'Muscle balance',volume:'Training volume',suggestions:'For next time',validate:'Validate',validated:'Validated ✓',period:'last 4 weeks',sessions_done:'sessions done',missing:'Little or no work on:',rising:'rising',stable:'stable',falling:'falling',no_data:'Not enough sessions yet for a report. Log at least two weeks.',keep_up:'Keep it up, your consistency looks good.',irregular:'Try to keep a steadier pace week to week.',clear_targets:'Clear my validated targets',progression:'Progress by exercise',record:'Record',newrecord:'🏆 New record!',no_hist_ex:'No history yet for this exercise.',on:'on'});
const CATS=['push','pull','legs','core','cardio'];
let progEx=null;
function semaine(d){const x=new Date(d);const j=(x.getDay()+6)%7;x.setDate(x.getDate()-j);x.setHours(0,0,0,0);return x.getTime()}
async function rapport(){
const depuis=new Date();depuis.setDate(depuis.getDate()-28);
const[W,X,H]=await Promise.all([
 db.from('workouts').select('id,done_at,style,workout_sets(exercise_id,reps,weight,success,rir)').gte('done_at',depuis.toISOString()).order('done_at'),
 db.from('exercises').select('id,name_fr,name_en,category,equipment,unit,muscles,description_fr'),
 db.from('workouts').select('done_at,workout_sets(exercise_id,reps,weight,success)').order('done_at')]);
if(W.error||X.error||H.error)return msg((W.error||X.error||H.error).message);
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
// volume par muscle sur les 7 derniers jours (repère MEV simple : 10 séries/semaine)
const semaine7=new Date();semaine7.setDate(semaine7.getDate()-7);
const parMuscle={};Object.keys(GROUPES).forEach(g=>parMuscle[g]=0);
w.filter(x=>new Date(x.done_at)>=semaine7).forEach(x=>x.workout_sets.forEach(s=>{if(!s.success)return;const e=ex.find(e=>e.id===s.exercise_id);if(!e)return;
const prim=e.muscles.join(', ').toLowerCase();
const sec=((e.description_fr||'').match(/Secondaires : (.*)/)||[])[1]||'';
Object.entries(GROUPES).forEach(([g,re])=>{if(re.test(prim))parMuscle[g]+=1;else if(re.test(sec.toLowerCase()))parMuscle[g]+=0.5})}));
// progression et records, sur tout l'historique
const sets=H.data.flatMap(wo=>wo.workout_sets.filter(s=>s.success).map(s=>({...s,done_at:wo.done_at})));
const byEx={};sets.forEach(s=>{(byEx[s.exercise_id]=byEx[s.exercise_id]||[]).push(s)});
const progOpts=Object.keys(byEx).map(Number).filter(id=>ex.find(e=>e.id===id)).sort((a,b)=>nom(a).localeCompare(nom(b)));
if(!progOpts.includes(progEx))progEx=progOpts[0];
// décharge : 4 semaines sans baisse de volume
const decharge=volSem.length>=4&&volSem.slice(-4).every((v,i,a)=>i===0||v>=a[i-1]*0.92);
// par exercice : dernières performances
const parEx={};
w.forEach(x=>x.workout_sets.forEach(s=>{(parEx[s.exercise_id]=parEx[s.exercise_id]||[]).push({...s,done_at:x.done_at,style:x.style})}));
const sugg=Object.entries(parEx).map(([id,sets])=>{
sets.sort((a,b)=>new Date(a.done_at)-new Date(b.done_at));
const dates=[...new Set(sets.map(s=>s.done_at))],last=sets.filter(s=>s.done_at===dates[dates.length-1]),x={style:last[0].style};
const ok=last.every(s=>s.success),e=ex.find(e=>e.id==id);if(!e)return null;
let reps=last[0].reps,kg=+last[0].weight,note='';
const RANGES={strength:[6,10],conditioning:[10,15],hybrid:[10,15],calisthenics:[8,12]},PAS={bands:5,dumbbells:1,machines:2};
const rirs=last.map(s=>s.rir).filter(v=>v!=null),avgRir=rirs.length?rirs.reduce((a,b)=>a+b,0)/rirs.length:null;
if(e.unit==='seconds'){if(ok){reps+=5;const max=60;if(kg&&reps>max){reps=30;kg+=PAS[e.equipment]||1}}}
else{const style=x.style||'strength',[lo,hi]=RANGES[style]||[reps,reps+4],pas=PAS[e.equipment];
if(ok){if(avgRir!==null&&avgRir>=3&&pas){kg+=pas;reps=Math.round((lo+hi)/2);note=t('too_easy')}
else if(kg&&pas&&reps>=hi){reps=lo;kg+=pas}else reps+=1}}
return{id:+id,e,reps,kg,ok,note}}).filter(Boolean);
$('vue').insertAdjacentHTML('beforeend',`<div class="hero"><h2>${t('conclusion')}</h2><p>${regOk?t('keep_up'):t('irregular')} ${t(tendance(volSem))==='rising'?'📈':''}</p></div>`
+`<div class="carte"><b>${t('regularity')}</b><p>${w.length} ${t('sessions_done')}, ${semaines.length} ${lang==='fr'?'semaines':'weeks'}.</p></div>`
+`<div class="carte"><b>${t('volume')}</b><p>${t(tendance(volSem))}</p></div>`
+`<div class="carte"><b>${t('balance')}</b>${manque.length?`<p>${t('missing')} ${manque.map(c=>t(c)).join(', ')}</p>`:`<p>👍</p>`}</div>`
+`<div class="carte"><b>${t('muscle_vol')}</b>`+Object.entries(parMuscle).filter(([,n])=>n>0).sort((a,b)=>a[1]-b[1]).map(([g,n])=>`<div>${lang==='en'&&EN[g]||g} : ${n} <small>(${n<8?t('mev'):n>20?t('mrv'):t('mav')})</small></div>`).join('')+`</div>`
+`<div class="carte"><b>${t('progression')}</b>${progOpts.length?`<select id="progSel">${progOpts.map(id=>`<option value="${id}" ${id===progEx?'selected':''}>${esc(nom(id))}</option>`).join('')}</select><div id="progBody"></div>`:`<p>${t('no_hist_ex')}</p>`}</div>`
+(decharge?`<div class="carte"><b>⚠️ ${t('deload')}</b><p>${t('deload_txt')}</p></div>`:'')
+`<h3>${t('suggestions')}</h3>`+sugg.map(s=>`<div class="l"><b>${esc(s.e['name_'+lang])}</b><br>${s.reps}${s.e.unit==='seconds'?' s':' ×'}${s.kg?', '+s.kg+' kg':''}${s.note?` · <small>${s.note}</small>`:''}<button data-ok="${s.id}" data-r="${s.reps}" data-k="${s.kg}">${t('validate')}</button></div>`).join('')
+`<button id="clr">${t('clear_targets')}</button>`);
const renderProg=()=>{
if(!progOpts.length)return;
const e=ex.find(e=>e.id===progEx);
const list=byEx[progEx].slice().sort((a,b)=>new Date(a.done_at)-new Date(b.done_at));
const parJour={};list.forEach(s=>{const d=s.done_at.slice(0,10),v=+s.weight>0?+s.weight:s.reps;parJour[d]=Math.max(parJour[d]||0,v)});
const dates=Object.keys(parJour).sort(),vals=dates.map(d=>parJour[d]);
const record=Math.max(...vals),recordDate=dates[vals.lastIndexOf(record)];
const u=e.unit==='seconds'?' s':(e.equipment==='dumbbells'||e.equipment==='machines'||e.equipment==='bands')&&record>0?' kg':' ×';
const isNew=vals.length>1&&vals[vals.length-1]>Math.max(...vals.slice(0,-1));
let g='';
if(vals.length>1){const w=vals.slice(-15),bas=Math.min(...w),haut=Math.max(...w),ec=haut-bas||1;
g=`<svg viewBox="0 0 300 80" role="img" aria-label="${t('progression')}"><polyline fill="none" stroke="var(--a)" stroke-width="3" points="${w.map((y,i)=>`${10+i*280/(Math.max(w.length-1,1))},${70-(y-bas)*55/ec}`).join(' ')}"/></svg>`}
$('progBody').innerHTML=`${g}<p>🏆 ${t('record')} : <b>${record}${u}</b> <small>${t('on')} ${recordDate}</small></p>${isNew?`<p>${t('newrecord')}</p>`:''}`};
$('progSel')&&($('progSel').onchange=()=>{progEx=+$('progSel').value;renderProg()});
renderProg();
document.querySelectorAll('[data-ok]').forEach(b=>b.onclick=async()=>{
const{error}=await db.from('exercise_targets').upsert({exercise_id:+b.dataset.ok,reps:+b.dataset.r,kg:+b.dataset.k});
if(error)return msg(error.message);b.textContent=t('validated');b.disabled=true});
$('clr').onclick=async()=>{const{error}=await db.from('exercise_targets').delete().neq('exercise_id',0);if(error)return msg(error.message);msg();rapport()}}
