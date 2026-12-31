let admis=false,page='dash';
const ico=d=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
function menu(){
const L=[['dash',ico('M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10'),tableau],['training',ico('M2 12h2M6 7v10M9 5v14M9 12h6M15 5v14M18 7v10M20 12h2'),seances],['measures',ico('M3 17l6-6 4 4 8-8M16 7h5v5'),mesures],['profile',ico('M12 4a4 4 0 100 8 4 4 0 100-8M4 21c0-4 4-6 8-6s8 2 8 6'),profil]];
L.splice(2,0,['catalog',ico('M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1'),catalogue]);L.splice(3,0,['report',ico('M3 17l6-6 4 4 8-8M16 7h5v5'),rapport]);
L.splice(4,0,['academy',ico('M12 6.3C10.8 5 8.8 4 6 4c-1 0-2 .2-3 .5v13c1-.3 2-.5 3-.5 2.8 0 4.8 1 6 2.3M12 6.3C13.2 5 15.2 4 18 4c1 0 2 .2 3 .5v13c-1-.3-2-.5-3-.5-2.8 0-4.8 1-6 2.3M12 6.3v13'),academie]);
$('nav').innerHTML=L.map(([k,i])=>`<button data-p="${k}" class="${k===page?'on':''}"><span>${i}</span>${t(k==='admin'?'catalog':k)}</button>`).join('');
L.forEach(([k,,f])=>$('nav').querySelector(`[data-p="${k}"]`).onclick=()=>{page=k;clearInterval(timer);msg();menu();f();scrollTo(0,0)})}
async function entre(){
const[p,a]=await Promise.all([db.from('profiles').select('language').eq('id',user.id).maybeSingle(),db.from('admins').select('user_id').maybeSingle()]);
if(p.data)langue(p.data.language);admis=!!a.data;page='dash';menu();tableau()}
async function tableau(mois=3){
const[P,R]=await Promise.all([db.from('profiles').select('firstname,goal').eq('id',user.id).maybeSingle(),db.from('measurements').select('*').order('measured_at',{ascending:false}).order('id',{ascending:false})]);
if(P.error||R.error)return msg((P.error||R.error).message);
if(page!=='dash')return;
const p=P.data||{},d=R.data,serie=k=>d.filter(x=>x[k]!=null).map(x=>+x[k]);
const taille=serie('height')[0];
const carte=(titre,v,u,h,k,d)=>{const e=h.length>1?+(h[0]-h[1]).toFixed(1):null,w=h.slice(0,10).reverse(),bas=Math.min(...w),ec=Math.max(...w)-bas||1;
const spark=w.length>1?`<svg class="spark" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><polyline points="${w.map((y,i)=>`${2+i*96/(w.length-1)},${27-(y-bas)*24/ec}`).join(' ')}"/></svg>`:'';
return`<div class="carte" style="--k:${k}"><span class="badge">${ico(d)}</span><small>${titre}</small><b>${v??'-'} ${u}</b>${e===null?'':`<small>${e>0?'↑ +':e<0?'↓ ':''}${e} ${u} ${t('vs')}</small>`}${spark}</div>`};
const poids=serie('weight'),tour=serie('waist');
const min=new Date();min.setMonth(min.getMonth()-mois);
const pts=d.filter(x=>x.weight!=null&&new Date(x.measured_at)>=min).reverse();
let g=`<p>${t('none')}</p>`;
if(pts.length){const v=pts.map(x=>+x.weight),bas=Math.min(...v),haut=Math.max(...v),e=haut-bas||1;
const xy=v.map((y,i)=>[v.length>1?20+i*260/(v.length-1):150,95-(y-bas)*70/e]);
g=`<svg viewBox="0 0 300 120" role="img" aria-label="${t('weight')}"><polyline fill="none" stroke="var(--a)" stroke-width="3" points="${xy.join(' ')}"/>${xy.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="var(--a)"/>`).join('')}<g fill="var(--t)" font-size="10"><text x="6" y="12">${haut} kg</text><text x="6" y="115">${bas} kg</text></g></svg>`}
const l=d[0],K=['weight','height','waist','chest'];
$('vue').innerHTML=`<div class="hero"><h2>${t('hello')} ${esc(p.firstname)} !</h2><p>${t('keep')}</p>${p.goal?`<span>${ico('M8 4h8v6a4 4 0 01-8 0zM8 6H4c0 3 2 5 4 5M16 6h4c0 3-2 5-4 5M12 14v5M8 20h8')} ${t(p.goal)}</span>`:''}</div><div class="cartes">${carte(t('weight').split(' (')[0],poids[0],'kg',poids,'#6a46f0','M6 8h12l2 12H4zM9 8a3 3 0 016 0')}${carte(t('bmi'),poids[0]&&taille?(poids[0]/(taille/100)**2).toFixed(1):null,'',[],'#e8455f','M12 20S4 15 4 9a4 4 0 018-1 4 4 0 018 1c0 6-8 11-8 11z')}${carte(t('waist').split(' (')[0],tour[0],'cm',tour,'#f08a24','M3 9h18v7H3zM7 9v3M11 9v3M15 9v3')}</div><div class="carte"><b>${t('evol')}</b><div class="periodes">${[1,3,6,12].map(n=>`<button data-m="${n}" class="${n===mois?'go':''}">${n} ${t('months')}</button>`).join('')}</div>${g}</div>${l?`<div class="carte"><b>${t('last')}</b>${K.filter(k=>l[k]!=null).map(k=>`<div>${t(k)} : ${l[k]}</div>`).join('')}<small>${l.measured_at}</small></div>`:''}<button class="go" id="plus">+ ${t('addm')}</button><div class="carte"><b>${t('history')}</b><table><tr><th>${t('measured_at')}</th><th>kg</th><th>${t('waist')}</th></tr>${d.slice(0,3).map(r=>`<tr><td>${r.measured_at}</td><td>${r.weight??'-'}</td><td>${r.waist??'-'}</td></tr>`).join('')}</table><button id="tout">${t('all')} →</button></div>`;
document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>tableau(+b.dataset.m));
$('plus').onclick=$('tout').onclick=()=>$('nav').querySelector('[data-p="measures"]').click()}
