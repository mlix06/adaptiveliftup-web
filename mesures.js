const M=['weight','height','waist','hips','chest','arm_right','arm_left','thigh_right','thigh_left','calf_right','calf_left'];
async function mesures(){
const{data,error}=await db.from('measurements').select('*').order('measured_at',{ascending:false}).order('id',{ascending:false});
if(error)return msg(error.message);
const der=k=>{const r=data.find(x=>x[k]!=null);return r?r[k]:null},p=der('weight'),ta=der('height');
const pts=data.filter(x=>x.weight!=null).slice(0,30).reverse();
let g='';
if(pts.length>1){const v=pts.map(x=>+x.weight),min=Math.min(...v),max=Math.max(...v),e=max-min||1;
g=`<svg viewBox="0 0 300 120" role="img" aria-label="${t('weight')}"><polyline fill="none" stroke="var(--a)" stroke-width="3" points="${v.map((y,i)=>`${10+i*280/(v.length-1)},${95-(y-min)*70/e}`).join(' ')}"/><g fill="var(--t)" font-size="11"><text x="8" y="14">${max} kg</text><text x="8" y="114">${min} kg</text></g></svg>`}
const jour=new Date().toLocaleDateString('sv-SE');
$('vue').innerHTML=`<h2>${t('measures')}</h2>`+(p&&ta?`<p><b>${p} kg, ${t('bmi')} ${(p/(ta/100)**2).toFixed(1)}</b><br><small>${t('bmi_note')}</small></p>`:'')+g+champ('measured_at','date')+M.map(k=>champ(k,'number')).join('')+`<button class="go" id="add">${t('save')}</button><h3>${t('history')}</h3>`+(data.length?data.map(r=>`<div class="l"><b>${r.measured_at}</b><br>${M.filter(k=>r[k]!=null).map(k=>`${t(k)} : ${r[k]}`).join('<br>')}<br><button data-id="${r.id}">${t('del')}</button></div>`).join(''):`<p>${t('none')}</p>`);
$('measured_at').value=jour;M.forEach(k=>{$(k).step='0.1';$(k).min='0';$(k).inputMode='decimal'});if(ta)$('height').value=ta;
$('add').onclick=async()=>{const row={measured_at:$('measured_at').value||jour};M.forEach(k=>{if(+$(k).value>0)row[k]=+$(k).value});
if(!M.some(k=>k!=='height'&&row[k]))return msg(t('need'));
$('add').disabled=true;const{error}=await db.from('measurements').insert(row);if(error){$('add').disabled=false;return msg(error.message)}msg();mesures()};
document.querySelectorAll('[data-id]').forEach(b=>b.onclick=async()=>{if(!confirm(t('sure')))return;const{error}=await db.from('measurements').delete().eq('id',b.dataset.id);if(error)return msg(error.message);mesures()})}
