const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const sur=u=>/^https:\/\//i.test(u||'')?esc(u):'';
const media=e=>(sur(e.image_url)?`<img src="${sur(e.image_url)}" alt="" style="max-width:100%;display:block">`:'')+(e['description_'+lang]?`<details><summary>${t('howto')}</summary><p style="white-space:pre-line">${esc(e['description_'+lang])}</p></details>`:'')+(sur(e.youtube_url)?`<a style="color:var(--a)" href="${sur(e.youtube_url)}" target="_blank" rel="noopener">▶ ${t('video')}</a><br>`:'');
const MU=['pectoraux','épaules','triceps','biceps','avant-bras','dos','abdominaux','quadriceps','fessiers','ischio-jambiers'];
const TX=['name_fr','name_en','description_fr','description_en','image_url','youtube_url'];
async function admin(){
const{data,error}=await db.from('exercises').select('*').order('name_fr');
if(error)return msg(error.message);
$('vue').innerHTML=`<h2>${t('admin')}</h2><button class="go" id="new">${t('neuf')}</button>`+data.map(e=>`<div class="l"><b>${esc(e['name_'+lang])}</b><br><small>${t(e.equipment)} · ${esc(e.muscles.join(', '))}</small><br><button data-e="${e.id}">${t('edit')}</button> <button data-d="${e.id}">${t('del')}</button></div>`).join('');
$('new').onclick=()=>fiche({muscles:[],equipment:'bodyweight'});
document.querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>fiche(data.find(e=>e.id==b.dataset.e)));
document.querySelectorAll('[data-d]').forEach(b=>b.onclick=async()=>{if(!confirm(t('sureex')))return;const{error}=await db.from('exercises').delete().eq('id',b.dataset.d);if(error)return msg(error.code==='23503'?t('used'):error.message);msg();admin()})}
function fiche(e){
msg();scrollTo(0,0);
$('vue').innerHTML=TX.map(k=>k.startsWith('desc')?`<label>${t(k)}<textarea id="${k}" rows="8"></textarea></label>`:champ(k,k.endsWith('url')?'url':'text')).join('')+choix('equipment',EQ)+choix('category',['push','pull','legs','core','cardio'])+choix('unit',['reps','seconds'])+`<p>${t('muscles')}</p>${MU.map(m=>`<label><input type="checkbox" style="width:auto;min-height:0" value="${m}" ${e.muscles.includes(m)?'checked':''}> ${m}</label>`).join('')}<button class="go" id="ok">${t('save')}</button><button id="no">${t('cancel')}</button>`;
TX.forEach(k=>$(k).value=e[k]||'');$('equipment').value=e.equipment;$('category').value=e.category||'';$('unit').value=e.unit||'reps';
$('no').onclick=()=>{msg();admin()};
$('ok').onclick=async()=>{const row={equipment:$('equipment').value||'bodyweight',category:$('category').value||null,unit:$('unit').value||'reps',muscles:[...document.querySelectorAll('input[type=checkbox]:checked')].map(c=>c.value)};
TX.forEach(k=>row[k]=$(k).value.trim()||null);
if(!row.name_fr||!row.name_en||!row.muscles.length)return msg(t('required'));
$('ok').disabled=true;
const q=e.id?db.from('exercises').update(row).eq('id',e.id):db.from('exercises').insert(row);
const{error}=await q.select('id').single();
if(error){$('ok').disabled=false;return msg(error.message)}msg(t('save')+' ✓');admin()}}
