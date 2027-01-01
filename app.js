const db=supabase.createClient('https://ljmcptotesiojwdihovq.supabase.co','sb_publishable_B_19u_5JCiCGNKiUBHQjgA_MUkR9aYo');
let lang=localStorage.getItem('lang')||(navigator.language.startsWith('en')?'en':'fr'),user=null,recup=false;
const $=id=>document.getElementById(id),t=k=>T[lang][k],msg=m=>$('msg').textContent=m||'',here=location.origin+location.pathname;
const champ=(k,type,v='')=>`<label>${t(k)}<input id="${k}" type="${type}"></label>`;
const choix=(k,opts)=>`<label>${t(k)}<select id="${k}"><option value="">-</option>${opts.map(o=>`<option value="${o}">${t(o)}</option>`).join('')}</select></label>`;
function langue(l){lang=l;localStorage.setItem('lang',l);document.documentElement.lang=l}
function connexion(){
$('vue').innerHTML=champ('email','email')+champ('password','password')+`<button class="go" id="in">${t('signin')}</button><button id="up">${t('signup')}</button><button id="lost">${t('forgot')}</button><button id="lg">${lang==='fr'?'English':'Français'}</button>`;
const lire=()=>({email:$('email').value.trim(),password:$('password').value});
const ok=()=>{const v=lire();if(v.email&&v.password.length>=8)return v;msg(t('fill'))};
$('in').onclick=async()=>{const v=lire(),{error}=await db.auth.signInWithPassword(v);if(error)msg(error.message)};
$('up').onclick=async()=>{const v=ok();if(!v)return;const{error}=await db.auth.signUp({...v,options:{emailRedirectTo:here}});msg(error?error.message:t('check'))};
$('lost').onclick=async()=>{const{error}=await db.auth.resetPasswordForEmail(lire().email,{redirectTo:here});msg(error?error.message:t('check'))};
$('lg').onclick=()=>{langue(lang==='fr'?'en':'fr');msg();connexion()}}
function nouveau(){
$('vue').innerHTML=champ('newpass','password')+`<button class="go" id="ok">${t('save')}</button>`;
$('ok').onclick=async()=>{const{error}=await db.auth.updateUser({password:$('newpass').value});if(error)return msg(error.message);recup=false;profil()}}
const CH=['firstname','lastname','birthdate','sex','level','goal','language'];
async function profil(){
const{data,error}=await db.from('profiles').select('*').eq('id',user.id).maybeSingle();
if(error)return msg(error.message);
if(data)langue(data.language);
$('vue').innerHTML=`<h2>${t('profile')}</h2>`+champ('firstname','text')+champ('lastname','text')+champ('birthdate','date')+choix('sex',['male','female'])+choix('level',['beginner','intermediate','advanced'])+choix('goal',['solid_powerful','weight_loss','muscle_gain','strength','endurance','recomposition','maintenance'])+`<label>${t('language')}<select id="language"><option value="fr">Français</option><option value="en">English</option></select></label><button class="go" id="save">${t('save')}</button><button id="exp">${t('export')}</button><button id="out">${t('signout')}</button>`;
CH.forEach(k=>$(k).value=(data&&data[k])||(k==='language'?lang:''));
$('save').onclick=async()=>{const row={id:user.id};CH.forEach(k=>row[k]=$(k).value||null);
const{error}=await db.from('profiles').upsert(row);if(error)return msg(error.message);langue(row.language);menu();await profil();msg(t('saved'))};
$('exp').onclick=async()=>{$('exp').disabled=true;msg(t('exporting'));
const[p,m,w,c]=await Promise.all([
 db.from('profiles').select('*').eq('id',user.id).maybeSingle(),
 db.from('measurements').select('*').order('measured_at'),
 db.from('workouts').select('*,workout_sets(*)').order('done_at'),
 db.from('exercise_targets').select('*,exercises(name_fr,name_en)')]);
$('exp').disabled=false;
const err=p.error||m.error||w.error||c.error;if(err)return msg(err.message);
const paquet={exporte_le:new Date().toISOString(),profil:p.data,mensurations:m.data,seances:w.data,objectifs:c.data};
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(paquet,null,2)],{type:'application/json'}));
a.download=`adaptiveliftup-${new Date().toISOString().slice(0,10)}.json`;a.click();URL.revokeObjectURL(a.href);msg(t('exported'))};
$('out').onclick=()=>db.auth.signOut()}
let vu;
db.auth.onAuthStateChange((ev,session)=>setTimeout(()=>{
user=session&&session.user;if(ev==='PASSWORD_RECOVERY')recup=true;
const cle=recup?'r':user?user.id:'out';if(cle===vu)return;vu=cle;clearInterval(timer);seance=[];msg();document.body.classList.remove('joue');
recup?nouveau():user?entre():connexion();if(!user||recup)$('nav').innerHTML=''},0));
