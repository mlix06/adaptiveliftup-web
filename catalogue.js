Object.assign(T.fr,{search:'Rechercher',muscle:'Muscle',work:'Type',movement:'Mouvement',all_f:'Tous',secondary:'Inclure les muscles secondaires',dynamic:'Répétitions',iso:'Isométrie',results:'exercices',addto:'Ajouter à ma séance',added:'Ajouté ✓',goto:'Voir ma séance',manage:'Gérer les exercices',reset:'Effacer les filtres',chest:'Pectoraux (cm)'});
Object.assign(T.en,{search:'Search',muscle:'Muscle',work:'Type',movement:'Movement',all_f:'All',secondary:'Include secondary muscles',dynamic:'Reps',iso:'Isometric',results:'exercises',addto:'Add to my workout',added:'Added ✓',goto:'View my workout',manage:'Manage exercises',reset:'Clear filters',chest:'Chest (cm)'});
const GROUPES={'Pectoraux':/pector/,'Dos':/dorsal|rhombo|(^|, )dos|trapèze|grand rond/,'Épaules':/épaule|deltoïde|coiffe/,'Biceps':/(^|, )(biceps|brachial)/,'Triceps':/triceps/,'Avant-bras':/avant-bras|doigts/,'Abdominaux':/abdo|oblique|transverse/,'Fessiers':/fessier/,'Quadriceps':/quadriceps/,'Ischio-jambiers':/ischio/,'Mollets':/mollet/};
const EN={'Pectoraux':'Chest','Dos':'Back','Épaules':'Shoulders','Avant-bras':'Forearms','Abdominaux':'Abs','Fessiers':'Glutes','Ischio-jambiers':'Hamstrings','Mollets':'Calves'};
let filtres={q:'',muscle:'',equipment:'',category:'',unit:'',sec:false};
const plat=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
async function catalogue(){
const{data,error}=await db.from('exercises').select('*').order('name_fr');
if(error)return msg(error.message);
if(page!=='catalog')return;
const nom=e=>e['name_'+lang];
const sel=(k,titre,opts)=>`<label>${titre}<select data-f="${k}"><option value="">${t('all_f')}</option>${opts.map(([v,l])=>`<option value="${v}" ${filtres[k]===v?'selected':''}>${l}</option>`).join('')}</select></label>`;
$('vue').innerHTML=`<h2>${t('catalog')}</h2><div class="carte"><label>${t('search')}<input id="rech" type="search"></label><div class="filtres">`
+sel('muscle',t('muscle'),Object.keys(GROUPES).map(g=>[g,lang==='en'&&EN[g]||g]))
+sel('equipment',t('equipment'),EQ.map(k=>[k,t(k)]))
+sel('category',t('movement'),['push','pull','legs','core','cardio'].map(k=>[k,t(k)]))
+sel('unit',t('work'),[['reps',t('dynamic')],['seconds',t('iso')+' / '+t('seconds').toLowerCase()]])
+`</div><label><input type="checkbox" id="second" ${filtres.sec?'checked':''}> ${t('secondary')}</label><button id="raz">${t('reset')}</button></div>`
+(admis?`<button id="gerer">${t('manage')}</button>`:'')+(seance.length?`<button class="go" id="voir">${t('goto')} (${seance.length})</button>`:'')+'<p id="nb"></p><div id="res"></div>';
const liste=()=>{
const r=data.filter(e=>{
const sec=filtres.sec?((e.description_fr||'').match(/Secondaires : (.*)/)||[])[1]||'':'';
const m=(e.muscles.join(', ')+(sec?', '+sec:'')).toLowerCase();
return(!filtres.muscle||GROUPES[filtres.muscle].test(m))&&['equipment','category','unit'].every(k=>!filtres[k]||e[k]===filtres[k])&&plat(nom(e)).includes(plat(filtres.q))});
$('nb').textContent=`${r.length} ${t('results')}`;
$('res').innerHTML=r.map(e=>`<div class="l"><b>${esc(nom(e))}</b><p><small>${[t(e.equipment),e.category&&t(e.category),e.unit==='seconds'&&t('seconds')].filter(Boolean).join(' · ')}<br>${esc(e.muscles.join(', '))}</small></p>${media(e)}<button data-add="${e.id}">${seance.some(l=>l.e.id===e.id)?t('added'):t('addto')}</button></div>`).join('');
$('res').querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{const e=data.find(x=>x.id==b.dataset.add);if(!seance.some(l=>l.e.id===e.id))seance.push({e,reps:e.unit==='seconds'?30:10,kg:0,bands:''});const y=scrollY;catalogue().then(()=>scrollTo(0,y))})};
$('rech').value=filtres.q;$('rech').oninput=()=>{filtres.q=$('rech').value;liste()};
document.querySelectorAll('[data-f]').forEach(s=>s.onchange=()=>{filtres[s.dataset.f]=s.value;liste()});
$('second').onchange=()=>{filtres.sec=$('second').checked;liste()};
$('raz').onclick=()=>{filtres={q:'',muscle:'',equipment:'',category:'',unit:'',sec:false};catalogue()};
if($('gerer'))$('gerer').onclick=()=>admin();
if($('voir'))$('voir').onclick=()=>$('nav').querySelector('[data-p="training"]').click();
liste()}
