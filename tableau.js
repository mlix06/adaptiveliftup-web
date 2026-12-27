let admis=false,page='dash';
function menu(){
const L=[['dash','🏠',tableau],['training','🏋️',seances],['measures','📈',mesures],['profile','👤',profil]];
if(admis)L.push(['admin','⚙️',admin]);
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
const carte=(titre,v,u,s)=>{const e=s.length>1?+(s[0]-s[1]).toFixed(1):null;return`<div class="carte"><small>${titre}</small><b>${v??'-'} ${u}</b>${e===null?'':`<small>${e>0?'↑ +':e<0?'↓ ':''}${e} ${u} ${t('vs')}</small>`}</div>`};
const poids=serie('weight'),tour=serie('waist');
const min=new Date();min.setMonth(min.getMonth()-mois);
const pts=d.filter(x=>x.weight!=null&&new Date(x.measured_at)>=min).reverse();
let g=`<p>${t('none')}</p>`;
if(pts.length){const v=pts.map(x=>+x.weight),bas=Math.min(...v),haut=Math.max(...v),e=haut-bas||1;
const xy=v.map((y,i)=>[v.length>1?20+i*260/(v.length-1):150,95-(y-bas)*70/e]);
g=`<svg viewBox="0 0 300 120" role="img" aria-label="${t('weight')}"><polyline fill="none" stroke="var(--a)" stroke-width="3" points="${xy.join(' ')}"/>${xy.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="var(--a)"/>`).join('')}<g fill="var(--t)" font-size="10"><text x="6" y="12">${haut} kg</text><text x="6" y="115">${bas} kg</text></g></svg>`}
const l=d[0],K=['weight','height','waist','chest'];
$('vue').innerHTML=`<h2>${t('dash')}</h2><p><b>${t('hello')} ${esc(p.firstname)} !</b><br><small>${t('keep')}</small></p>${p.goal?`<div class="carte">🏆 ${t('goal')} : ${t(p.goal)}</div>`:''}<div class="cartes">${carte(t('weight').split(' (')[0],poids[0],'kg',poids)}${carte(t('bmi'),poids[0]&&taille?(poids[0]/(taille/100)**2).toFixed(1):null,'',[])}${carte(t('waist').split(' (')[0],tour[0],'cm',tour)}</div><div class="carte"><b>${t('evol')}</b><div class="periodes">${[1,3,6,12].map(n=>`<button data-m="${n}" class="${n===mois?'go':''}">${n} ${t('months')}</button>`).join('')}</div>${g}</div>${l?`<div class="carte"><b>${t('last')}</b>${K.filter(k=>l[k]!=null).map(k=>`<div>${t(k)} : ${l[k]}</div>`).join('')}<small>${l.measured_at}</small></div>`:''}<button class="go" id="plus">+ ${t('addm')}</button><div class="carte"><b>${t('history')}</b><table><tr><th>${t('measured_at')}</th><th>kg</th><th>${t('waist')}</th></tr>${d.slice(0,3).map(r=>`<tr><td>${r.measured_at}</td><td>${r.weight??'-'}</td><td>${r.waist??'-'}</td></tr>`).join('')}</table><button id="tout">${t('all')} →</button></div>`;
document.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>tableau(+b.dataset.m));
$('plus').onclick=$('tout').onclick=()=>$('nav').querySelector('[data-p="measures"]').click()}
