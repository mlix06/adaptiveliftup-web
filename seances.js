function vue(dos,actifs,sexe){
const f=sexe==='f',e=f?21:27,t=f?11:14,b=f?20:16;
const forme=(m,x,y,rx,ry)=>`<ellipse class="muscle${actifs.includes(m)?' actif':''}" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`;
const paire=(m,dx,y,rx,ry)=>forme(m,50-dx,y,rx,ry)+forme(m,50+dx,y,rx,ry);
let g=(f?'<path class="peau" d="M36 20Q36 2 50 3Q64 2 64 20L68 46L32 46Z"/>':'')+'<circle class="peau" cx="50" cy="18" r="11"/>';
g+=`<path class="peau" d="M${50-e} 38Q50 28 ${50+e} 38L${50+t} 90L${50+b} 112L${50-b} 112L${50-t} 90Z"/>`;
for(const c of[-1,1])g+=`<path class="peau" d="M${50+c*e} 36L${50+c*(e+12)} 112L${50+c*(e+5)} 114L${50+c*(e-6)} 46ZM${50+c*b} 108L${50+c*10} 210L${50+c*4} 210L${50+c} 112Z"/>`;
g+=paire('épaules',e-1,42,7,8)+paire(dos?'triceps':'biceps',e+2,61,4.5,12)+paire('avant-bras',e+7,93,3.5,15);
if(dos)g+=paire('dos',7,55,7,17)+forme('dos',50,80,7,11)+paire('fessiers',b/2,108,b/2,9)+paire('ischio-jambiers',9,139,6,19);
else{g+=paire('pectoraux',8,50,8,7);for(const y of[65,76,87])g+=paire('abdominaux',4,y,3.6,4.8);g+=paire('quadriceps',9,139,6.5,24)}
g+=paire('mollets',8,182,4,15);
return `<svg viewBox="0 0 100 228">${g}<text x="50" y="225">${dos?'Dos':'Face'}</text></svg>`}
const EQ=['bodyweight','dumbbells','bands','pullup_bar','machines'];
let seance=[],timer,ctx;
const lit=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
function bip(){if(!ctx)return;const o=ctx.createOscillator();o.frequency.value=900;o.connect(ctx.destination);o.start();o.stop(ctx.currentTime+.3)}
async function seances(){
document.body.classList.remove('joue');
const[E,P,W]=await Promise.all([db.from('exercises').select('*').order('id'),db.from('profiles').select('*').eq('id',user.id).maybeSingle(),db.from('workouts').select('id,done_at,workout_sets(id,exercise_id,reps,weight,success)').order('done_at',{ascending:false}).limit(30)]);
const err=E.error||P.error||W.error;if(err)return msg(err.message);
const ex=E.data,hist=W.data,p=P.data||{},nom=e=>e['name_'+lang];
let mat=lit('mat',['bodyweight']);
const age=p.birthdate?(Date.now()-new Date(p.birthdate))/31557600000:30;
const [reps,temps]={strength:[6,90],solid_powerful:[8,60],muscle_gain:[10,60],recomposition:[10,60],weight_loss:[15,45],endurance:[15,45]}[p.goal]||[12,60];
const ligne=e=>{
let r=reps,kg=0;
const w=hist.find(w=>w.workout_sets.some(s=>s.exercise_id===e.id));
if(w){const l=w.workout_sets.filter(s=>s.exercise_id===e.id);r=l[0].reps;kg=+l[0].weight;if(l.every(s=>s.success)){r++;if(kg&&r>reps+2){r=reps;kg+=1}}}
return{e,sets:p.level==='advanced'?4:3,reps:r,kg,secs:temps+(age>=50?15:0)}};
const dessine=()=>{
$('vue').innerHTML=`<h2>${t('mine')}</h2><p>${t('warm')}</p><h3>${t('equip')}</h3>${EQ.map(k=>`<label><input type="checkbox" style="width:auto;min-height:0" value="${k}" ${mat.includes(k)?'checked':''}> ${t(k)}</label>`).join('')}<button id="sug">${t('suggest')}</button>`+seance.map((l,i)=>`<div class="l"><b>${nom(l.e)}</b>${['sets','reps','kg','secs'].map(k=>`<label>${t(k)}<input type="number" min="0" data-i="${i}" data-k="${k}" value="${l[k]}"></label>`).join('')}<button data-x="${i}">${t('remove')}</button></div>`).join('')+(seance.length?`<button class="go" id="go">${t('start')}</button>`:'')+`<h3>${t('catalog')}</h3>`+ex.filter(e=>mat.includes(e.equipment)).map(e=>`<div class="l">${nom(e)}<br><small>${e.muscles.join(', ')}</small><br>${media(e)}<button data-add="${e.id}">${t('add1')}</button></div>`).join('')+`<h3>${t('history')}</h3>`+(hist.length?hist.map(w=>`<div class="l"><b>${new Date(w.done_at).toLocaleDateString(lang)}</b><br>${w.workout_sets.filter(s=>s.success).length} / ${w.workout_sets.length} ${t('sets').toLowerCase()}, ${w.workout_sets.reduce((a,s)=>a+(s.success?s.reps*s.weight:0),0)} kg</div>`).join(''):`<p>${t('nohist')}</p>`);
const q=s=>document.querySelectorAll(s);
q('input[type=checkbox]').forEach(c=>c.onchange=()=>{mat=[...q('input[type=checkbox]:checked')].map(x=>x.value);localStorage.setItem('mat',JSON.stringify(mat));dessine()});
$('sug').onclick=()=>{const d=ex.filter(e=>mat.includes(e.equipment));seance=[['pectoraux','épaules'],['dos','biceps'],['quadriceps','fessiers'],['abdominaux']].map(g=>{const l=d.filter(e=>g.includes(e.muscles[0]));return l.length&&ligne(l[hist.length%l.length])}).filter(Boolean);dessine()};
q('[data-add]').forEach(b=>b.onclick=()=>{seance.push(ligne(ex.find(e=>e.id==b.dataset.add)));dessine()});
q('[data-x]').forEach(b=>b.onclick=()=>{seance.splice(b.dataset.x,1);dessine()});
q('[data-k]').forEach(i=>i.onchange=()=>{const k=i.dataset.k,v=Math.max(k==='kg'?0:k==='secs'?10:1,+i.value||0);seance[i.dataset.i][k]=k==='kg'?v:Math.round(v);i.value=seance[i.dataset.i][k]});
if($('go'))$('go').onclick=()=>joue(p.sex==='female'?'f':'h')};
dessine()}
function joue(sexe){
document.body.classList.add('joue');
const plan=seance.flatMap(l=>Array.from({length:l.sets},(_,i)=>({...l,i}))),faites=[];
let k=0,fin,reussi=false;
const A=window.AudioContext||window.webkitAudioContext;if(A){ctx=ctx||new A();ctx.resume()}
const note=()=>faites.push({exercise_id:plan[k].e.id,reps:plan[k].reps,weight:plan[k].kg,success:reussi});
const montre=()=>{const x=plan[k],m=x.e.muscles;reussi=false;fin=Date.now()+x.secs*1000;
$('vue').innerHTML=`<h2>${x.reps} × ${x.e['name_'+lang]}</h2><p>${t('set')} ${x.i+1} / ${x.sets}${x.kg?', '+x.kg+' kg':''}</p><div id="chrono">${x.secs}</div><div class="corps">${vue(false,m,sexe)}${vue(true,m,sexe)}</div><button class="go" id="ok">${t('ok')}</button><button id="ko">${t('ko')}</button><button id="end">${t('stop')}</button>`;
$('ok').onclick=()=>{reussi=true;$('ok').disabled=$('ko').disabled=true};
$('ko').onclick=()=>{reussi=false;$('ok').disabled=$('ko').disabled=true};
$('end').onclick=()=>{if($('ok').disabled)note();fini()}};
const fini=()=>{clearInterval(timer);
if(!faites.length)return seances();
let wid;
$('vue').innerHTML=`<h2>${faites.filter(f=>f.success).length} / ${faites.length}</h2><button class="go" id="sv">${t('savew')}</button>`;
$('sv').onclick=async()=>{$('sv').disabled=true;
const echec=e=>{$('sv').disabled=false;msg(e.message)};
if(!wid){const{data,error}=await db.from('workouts').insert({}).select('id').single();if(error)return echec(error);wid=data.id}
const{error}=await db.from('workout_sets').insert(faites.map(f=>({...f,workout_id:wid})));if(error)return echec(error);
seance=[];msg();seances()}};
montre();
timer=setInterval(()=>{const r=Math.ceil((fin-Date.now())/1000);if(r>0){$('chrono').textContent=r;return}bip();note();if(++k<plan.length)montre();else fini()},200)}
