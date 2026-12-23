/* Plateforme d'étude, posée au-dessus du moteur de révision d'index.html.
   Modules : Aujourd'hui, Évaluations, Devoirs, M'entraîner, Je bloque, Réussites, Parents et profs.
   Une seule consigne par écran. Rien n'est jamais perdu ni compté en négatif.
   Données : clé cap-plateforme-v1 (les étoiles et la mémoire des questions restent dans mouad-cap-ol-v2). */
const PFK='cap-plateforme-v1';
let PD={e:{},t:{},log:[],day:null,solo:0};
try{PD=Object.assign(PD,JSON.parse(localStorage.getItem(PFK)||'{}'))}catch(e){}
const pfSave=()=>{try{localStorage.setItem(PFK,JSON.stringify(PD))}catch(e){}};
const pfId=()=>Array.from({length:10},()=>'abcdefghijkmnpqrstuvwxyz23456789'[Math.floor(Math.random()*32)]).join('');

/* ---------- dates ---------- */
const pfDn=iso=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(iso||'');return m?Math.floor(Date.UTC(+m[1],m[2]-1,+m[3])/864e5):null};
const pfIso=n=>new Date(n*864e5).toISOString().slice(0,10);
const pfDate=n=>new Date(n*864e5).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'});
const pfShort=n=>new Date(n*864e5).toLocaleDateString('fr-FR',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'});
const pfIn=n=>{const k=n-dayNum();return k===0?'aujourd’hui':k===1?'demain':k>1?'dans '+k+' jours':k===-1?'hier':'il y a '+(-k)+' jours'};

/* ---------- éléments : chaque champ porte sa date de modification (f), pour fusionner sans écraser ---------- */
const PF_FIELDS={e:['t','subj','type','date','seqs','cards','cb','done','conf','res','made','del'],t:['t','subj','date','steps','when','fin','made','del']};
function pfSet(k,id,vals){
  const it=PD[k][id]||(PD[k][id]={id,f:{}}),now=Date.now();
  for(const x in vals){it[x]=vals[x];it.f[x]=Math.max(now,(it.f[x]||0)+1)}
  pfSave();pfPush();return it;
}
const pfList=k=>Object.values(PD[k]).filter(x=>!x.del&&pfDn(x.date)!=null).sort((a,b)=>pfDn(a.date)-pfDn(b.date)||(a.made||0)-(b.made||0));
const pfEvals=()=>pfList('e').filter(e=>pfDn(e.date)>=dayNum());
const pfPast=()=>pfList('e').filter(e=>pfDn(e.date)<dayNum()).reverse();
const pfTasks=()=>pfList('t').filter(t=>t.fin==null);
const PF_SUBJ=()=>BLOCS.map(b=>({id:b.id,icon:b.icon,name:b.name,c:b.c})).concat([{id:'aut',icon:'📚',name:'Autre',c:'#7A8190'}]);
const pfSubj=id=>PF_SUBJ().find(s=>s.id===id)||{id:'aut',icon:'📚',name:'Autre',c:'#7A8190'};
const PF_TYPES=[['ctrl','📝','Contrôle'],['ccf','🎓','CCF (examen)'],['oral','🗣️','Oral'],['prat','📦','Pratique']];
const pfType=id=>PF_TYPES.find(t=>t[0]===id)||PF_TYPES[0];
const pfArr=a=>Array.isArray(a)?a:[];

/* ---------- plan d'une évaluation : séances courtes et espacées, à rebours de la date ---------- */
const PF_OFF=[10,6,3,1];
function pfPlan(e){
  const d=pfDn(e.date),m=Math.min(e.made==null?dayNum():e.made,d);
  const days=PF_OFF.map(o=>d-o).filter(x=>x>=m);
  if(d-m<10&&!days.includes(m))days.unshift(m);
  return days;
}
// une séance est à faire si un jour prévu est arrivé sans séance depuis : un retard ne s'accumule jamais
function pfDue(e){
  const t=dayNum(),done=pfArr(e.done);
  if(pfDn(e.date)<t||done.includes(t))return false;
  const p=pfPlan(e).filter(x=>x<=t).pop();
  return p!=null&&!done.some(x=>x>=p);
}
const pfNext=e=>pfDue(e)?dayNum():pfPlan(e).find(x=>x>dayNum());

/* ---------- file du jour : 2 choses au maximum ---------- */
function pfDay(){const t=dayNum();if(!PD.day||PD.day.d!==t)PD.day={d:t,done:[]};return PD.day}
function pfQueue(){
  const t=dayNum(),day=pfDay(),q=[];
  const ev=pfEvals().find(pfDue);if(ev)q.push({k:'e',it:ev});
  pfTasks().filter(x=>pfDn(x.date)<=t+2).forEach(x=>q.push({k:'t',it:x}));
  let left=2-day.done.length;
  if(!q.length&&!day.done.length){
    const next=pfTasks()[0],mis=!(S.mission&&S.mission.day===t)&&buildMission().length;
    if(next)q.push({k:'t',it:next});else if(mis)q.push({k:'m'});
  }
  // un devoir pour aujourd'hui ou demain reste affiché même après deux choses faites
  return q.filter(x=>left-->0||(x.k==='t'&&pfDn(x.it.date)<=t+1));
}
function pfDone(label,icon){
  const t=dayNum();pfDay().done.push(label);
  PD.log.push({d:t,i:icon,t:label});if(PD.log.length>200)PD.log.shift();
  S.act=S.act||[];if(!S.act.includes(t)){S.act.push(t);if(S.act.length>90)S.act.shift()}
  if(!S.rw.bonus||S.rw.bonus.d!==t)S.rw.bonus={d:t,bowl:false,film:false,pen:false,memo:false,fid:S.rw.films[0]||FILMS[t%FILMS.length].id};
  save();pfSave();
}

/* ---------- cadre commun ---------- */
const PF_TABS=[['today','☀️','Aujourd’hui'],['evals','📅','Évaluations'],['tasks','🎒','Devoirs'],['train','🎯','M’entraîner'],['wins','🏅','Réussites']];
let pfBack=null,pfTimer=null;
(function(){
  const n=document.createElement('nav');n.id='pf-tabs';n.setAttribute('aria-label','Menu');document.body.appendChild(n);
  const h=document.createElement('button');h.id='pf-help';h.textContent='🖐️ Je bloque';h.onclick=()=>pfHelp(0);$('bar').appendChild(h);
})();
const pfGo=v=>({today:pfToday,evals:pfEvalsView,tasks:pfTasksView,train:pfTrain,wins:pfWins})[v]();
function pfChrome(){
  const v=ctx.pf,foc=!!(ctx.focus||(!v&&cur&&$('fb'))),b=document.body.classList;
  b.toggle('pf',!!v);b.toggle('pf-focus',foc);
  const tabs=!foc;b.toggle('pf-tabs',tabs);
  const n=$('pf-tabs');n.hidden=!tabs;
  if(tabs)n.innerHTML=PF_TABS.map(t=>`<button onclick="pfGo('${t[0]}')" ${(v||'train')===t[0]?'aria-current="page"':''}><span aria-hidden="true">${t[1]}</span>${t[2]}</button>`).join('');
  $('pf-help').hidden=ctx.pf==='help';
}
function pfShow(v,html,o){
  o=o||{};MT=null;mtTick();stopSay();stopAnim();if(!o.keep)window.scrollTo(0,0);
  if(!o.timer)pfStopTimer();
  cur=null;PARCCTX=null;ctx={bid:null,sid:null,pf:v,focus:!!o.focus};
  if(!o.help)pfBack=o.again||(()=>pfGo(PF_TABS.some(t=>t[0]===v)?v:'today'));
  app.innerHTML=html;updBar();
}
const pfHead=(t,sp,back)=>`<div class="pf-h">${back?`<button class="back" onclick="${back}" aria-label="Retour">⬅️</button>`:''}<h1>${t}</h1>${spk(sp||t)}</div>`;
const _updBar=updBar;updBar=function(){_updBar();pfChrome()};

/* ---------- 1. Aujourd'hui ---------- */
let pfSaid=false;
function pfItemCard(x){
  if(x.k==='m')return {i:'📦',t:'Ma mission du jour',s:buildMission().length+' questions, environ 3 minutes',go:'startMission()'};
  if(x.k==='e')return {i:pfSubj(x.it.subj).icon,t:'Je prépare : '+x.it.t,s:'10 minutes. L’évaluation est '+pfIn(pfDn(x.it.date))+'.',go:`pfReady('e','${x.it.id}')`};
  const n=pfArr(x.it.steps).findIndex(s=>!s.d),st=x.it.steps[n];
  return {i:'🎒',t:x.it.t,s:(st?'Je commence par : '+st.t+'. ':'')+'À rendre '+pfIn(pfDn(x.it.date))+'.',go:`pfReady('t','${x.it.id}')`};
}
function pfToday(){
  const q=pfQueue(),done=pfDay().done.length||(S.mission&&S.mission.day===dayNum()?1:0),bn=S.rw.bonus,open=done&&!q.length&&bn&&bn.d===dayNum();
  const c=q.length?pfItemCard(q[0]):null;
  const msg=c?'D’abord : '+c.t+'. '+c.s:done?'Bravo, c’est fait pour aujourd’hui.':'Rien de prévu aujourd’hui.';
  const res=pfPast().find(e=>!e.res);
  const g=open?bonusHtml().replace(/<p><b>.*?<\/b><\/p>/,''):'';
  pfShow('today',`
  ${pfHead(new Date().toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}).replace(/^./,x=>x.toUpperCase()),msg)}
  ${c?`<div class="pf-c now"><span class="pf-lb">D’abord</span><span class="pf-ic" aria-hidden="true">${c.i}</span><b class="t">${esc(c.t)}</b><p class="pf-s">${esc(c.s)}</p></div>
  <button class="pf-go" onclick="${c.go}">▶ Commencer</button>
  ${q.length>1?`<p class="pf-s" style="text-align:center;margin:0 0 14px">Encore ${q.length-1} après celle-ci.</p>`:''}`
  :`<div class="pf-c ok"><span class="pf-ic" aria-hidden="true">${done?'✅':'🌿'}</span><b class="t">${done?'C’est fait pour aujourd’hui':'Rien de prévu aujourd’hui'}</b>${done?`<p class="pf-s">${esc(pfDay().done.join(' · ')||'Mission du jour')}</p>`:''}</div>`}
  <div class="pf-c ${open?'':'lock'}" ${open?'style="text-align:center"':''}><span class="pf-lb">Ensuite</span><b class="t">🎮 ${open?'Je choisis mon jeu':'Un jeu au choix'}</b>${open?(g||'<p class="pf-s">Tous les jeux sont faits. À demain !</p>'):''}</div>
  ${res?`<button class="pf-row" onclick="pfResult('${res.id}')"><span class="i">💬</span><span class="x"><b>${esc(res.t)}</b><small>C’est passé. Ça a été comment ?</small></span></button>`:''}
  <details class="pf-det"><summary>📆 Ma semaine</summary>${pfWeek()}</details>`);
  if(S.auto&&!pfSaid){pfSaid=true;setTimeout(()=>say(msg),400)}
}
function pfWeek(){
  const t=dayNum(),L=[];
  for(let n=t;n<t+7;n++){
    const a=[];
    pfEvals().forEach(e=>{if(pfDn(e.date)===n)a.push('📅 '+esc(e.t));else if(n===t?pfDue(e):pfPlan(e).includes(n))a.push('🔁 Je prépare : '+esc(e.t))});
    pfTasks().forEach(x=>{if(pfDn(x.date)===n)a.push('🎒 '+esc(x.t))});
    if(a.length)L.push(`<div class="pf-c"><b>${n===t?'Aujourd’hui':pfDate(n).replace(/^./,x=>x.toUpperCase())}</b>${a.map(x=>`<p class="pf-s">${x}</p>`).join('')}</div>`);
  }
  return L.join('')||'<p class="pf-s" style="text-align:center">Rien de noté pour les 7 prochains jours.</p>';
}

/* ---------- 2. Évaluations ---------- */
function pfEvalsView(){
  const L=pfEvals(),old=pfPast();
  pfShow('evals',`${pfHead('Mes évaluations',L.length?L.length+' évaluation'+(L.length>1?'s':'')+' à venir. La prochaine : '+L[0].t+', '+pfIn(pfDn(L[0].date)):'Aucune évaluation notée.')}
  <button class="pf-go" onclick="pfNew('e')">➕ J’ajoute une évaluation</button>
  ${L.map(e=>{const k=pfDn(e.date)-dayNum();return `<button class="pf-row" style="--c:${pfSubj(e.subj).c}" onclick="pfEval('${e.id}')"><span class="i">${pfSubj(e.subj).icon}</span><span class="x"><b>${esc(e.t)}</b><small>${pfDate(pfDn(e.date))}<br>${pfArr(e.done).length} séance${pfArr(e.done).length>1?'s':''} faite${pfArr(e.done).length>1?'s':''}</small></span><span class="pf-tag ${k<=3?'near':''}">${pfIn(pfDn(e.date))}</span></button>`}).join('')||'<div class="pf-c"><p style="margin:0">Dès que le prof annonce une date, je la note ici. Les séances de préparation se placent toutes seules.</p></div>'}
  ${old.length?`<details class="pf-det"><summary>Évaluations passées (${old.length})</summary>${old.map(e=>`<button class="pf-row" onclick="pfResult('${e.id}')"><span class="i">${pfSubj(e.subj).icon}</span><span class="x"><b>${esc(e.t)}</b><small>${e.res?esc((PF_FEEL.find(f=>f[0]===e.res.feel)||['','',''])[2]+(e.res.note?' · '+e.res.note:'')):'À compléter'}</small></span></button>`).join('')}</details>`:''}`);
}
function pfEval(id){
  const e=PD.e[id];if(!e||e.del){pfEvalsView();return}
  if(pfDn(e.date)<dayNum()){pfResult(id);return}
  const done=pfArr(e.done),nx=pfNext(e),days=[...new Set(done.concat(pfPlan(e).filter(x=>x>dayNum()),pfDue(e)?[dayNum()]:[]))].sort((a,b)=>a-b);
  const sq=pfArr(e.seqs).map(seqById).filter(Boolean),cards=pfArr(e.cards);
  pfShow('evals',`${pfHead(esc(e.t),e.t+'. '+pfIn(pfDn(e.date)),'pfEvalsView()')}
  <div class="pf-c"><b>${pfType(e.type)[1]} ${pfType(e.type)[2]} · ${pfIn(pfDn(e.date))}</b><p class="pf-s">${pfDate(pfDn(e.date))}</p>
   <ul class="pf-dots">${days.map(d=>`<li class="${done.includes(d)?'d':d===nx?'n':''}"><b>${done.includes(d)?'✔':d===nx?'▶':'○'}</b>${pfShort(d)}</li>`).join('')}<li><b>📅</b>le jour J</li></ul></div>
  <button class="pf-go" onclick="pfReady('e','${id}')">▶ ${pfDue(e)?'Je fais ma séance':'Je m’avance'}</button>
  <button class="pf-row" onclick="pfCards('${id}')"><span class="i">🗂️</span><span class="x"><b>Mes cartes</b><small>${cards.length?cards.length+' question'+(cards.length>1?'s':'')+' à moi':'Ce que le prof a dit d’apprendre'}</small></span></button>
  <button class="pf-row" onclick="pfEdit('${id}','seqs')"><span class="i">📘</span><span class="x"><b>Cours du site</b><small>${sq.map(s=>esc(s.name)).join(' · ')||'Aucun pour l’instant'}</small></span></button>
  <button class="pf-b soft" onclick="pfEdit('${id}','date')">✏️ La date a changé</button>
  <button class="pf-b soft" onclick="pfDel('e','${id}')">🗑️ Supprimer</button>`,{again:()=>pfEval(id)});
}
function pfDel(k,id){
  const it=PD[k][id];
  pfShow(k==='e'?'evals':'tasks',`${pfHead('Supprimer ?')}<div class="pf-c"><b>${esc(it.t)}</b></div>
  <button class="pf-go" onclick="${k==='e'?`pfEval('${id}')`:`pfTask('${id}')`}">Non, je garde</button>
  <button class="pf-b soft" onclick="pfSet('${k}','${id}',{del:true});pfGo('${k==='e'?'evals':'tasks'}')">Oui, supprimer</button>`);
}
// cartes personnelles : la matière de n'importe quel cours, même absent du site
function pfCards(id){
  const e=PD.e[id],c=pfArr(e.cards);
  pfShow('evals',`${pfHead('Mes cartes','Mes cartes. Une question, une réponse.',`pfEval('${id}')`)}
  <label class="pf-lb" for="pf-a">La question</label><input class="pf-in" id="pf-a" maxlength="160" autocomplete="off" placeholder="Ex. : que veut dire FIFO ?">
  <label class="pf-lb" for="pf-z">La réponse</label><input class="pf-in" id="pf-z" maxlength="240" autocomplete="off" placeholder="Ex. : premier entré, premier sorti">
  <button class="pf-go" onclick="pfAddCard('${id}')">➕ J’ajoute la carte</button>
  ${c.map(x=>`<div class="pf-row"><span class="x"><b>${esc(x.q)}</b><small>${esc(x.a)}</small></span><button class="mini" onclick="pfSet('e','${id}',{cards:PD.e['${id}'].cards.filter(c=>c.id!=='${x.id}')});pfCards('${id}')" aria-label="Enlever cette carte">🗑️</button></div>`).join('')}`,{again:()=>pfCards(id)});
}
function pfAddCard(id){
  const q=$('pf-a').value.trim(),a=$('pf-z').value.trim();
  if(!q||!a){$(q?'pf-z':'pf-a').focus();return}
  pfSet('e',id,{cards:pfArr(PD.e[id].cards).concat({id:pfId(),q,a}).slice(0,60)});pfCards(id);$('pf-a').focus();
}
const PF_FEEL=[['bien','😀','Bien'],['moyen','😐','Moyen'],['dur','😣','Difficile']];
const PF_NEXTT=['Je garde la même méthode','Je commence plus tôt','Je fais plus de cartes','Je demande de l’aide plus tôt'];
function pfResult(id){
  const e=PD.e[id],r=e.res||{};
  pfShow('evals',`${pfHead('Comment ça a été ?',e.t+'. Comment ça a été ?','pfEvalsView()')}
  <div class="pf-c"><b>${esc(e.t)}</b><p class="pf-s">${pfDate(pfDn(e.date))} · ${pfArr(e.done).length} séance(s) de préparation</p></div>
  <div class="pf-ch">${PF_FEEL.map(f=>`<button aria-pressed="${r.feel===f[0]}" onclick="pfRes('${id}',{feel:'${f[0]}'})">${f[1]} ${f[2]}</button>`).join('')}</div>
  ${r.feel?`<p class="pf-lb">La prochaine fois</p><div class="pf-ch one">${PF_NEXTT.map((n,i)=>`<button aria-pressed="${r.nx===i}" onclick="pfRes('${id}',{nx:${i}})">${n}</button>`).join('')}</div>
  <label class="pf-lb" for="pf-n">La note, si je veux</label><input class="pf-in" id="pf-n" maxlength="20" value="${esc(r.note||'')}" onchange="pfRes('${id}',{note:this.value.trim()},1)">
  <button class="pf-go" onclick="pfEvalsView()">✔ C’est noté</button>`:''}`,{again:()=>pfResult(id),keep:!!r.feel});
}
function pfRes(id,v,quiet){pfSet('e',id,{res:Object.assign({},PD.e[id].res,v)});if(!quiet)pfResult(id)}

/* ---------- ajout : une question par écran ---------- */
let W=null;
function pfNew(k){W={k,step:0,v:{subj:null,t:'',date:null,type:'ctrl',seqs:[],kind:null}};pfWiz()}
function pfEdit(id,field){const e=PD.e[id];W={k:'e',edit:id,only:field,step:0,v:{subj:e.subj,date:e.date,seqs:pfArr(e.seqs).slice(),t:e.t,type:e.type}};pfWiz()}
const PF_KINDS=[
 ['exo','✏️','Un exercice',['Je lis la consigne','Je fais la première question','Je fais la suite']],
 ['lecon','🧠','Une leçon à apprendre',['Je lis une fois','Je ferme et je redis à voix haute','Je vérifie ce que j’ai oublié']],
 ['ecrit','📝','Un texte à écrire',['Je note 3 idées','J’écris une phrase par idée','Je relis à voix haute']],
 ['papier','📎','Un papier à rendre',['Je trouve le papier','Je le remplis ou je le fais signer','Je le mets dans mon sac']]];
function pfSteps(){
  if(W.only)return [W.only];
  if(W.k==='t')return ['subj','kind','t','date'];
  return ['subj','type','t','date'].concat(W.v.subj&&W.v.subj!=='aut'?['seqs']:[]);
}
function pfWiz(){
  const st=pfSteps(),f=st[W.step],v=W.v,t=dayNum(),ev=W.k==='e';
  let q,h;
  const nx=`<button class="pf-go" onclick="pfWizNext()">Suivant ➡</button>`;
  if(f==='subj'){q='Quelle matière ?';h=`<div class="pf-ch">${PF_SUBJ().map(s=>`<button style="--c:${s.c}" aria-pressed="${v.subj===s.id}" onclick="W.v.subj='${s.id}';W.v.seqs=[];pfWizNext()">${s.icon} ${s.name}</button>`).join('')}</div>`}
  if(f==='type'){q='C’est quoi ?';h=`<div class="pf-ch">${PF_TYPES.map(x=>`<button onclick="W.v.type='${x[0]}';pfWizNext()">${x[1]} ${x[2]}</button>`).join('')}</div>`}
  if(f==='kind'){q='C’est quoi ?';h=`<div class="pf-ch one">${PF_KINDS.map(x=>`<button onclick="W.v.kind='${x[0]}';pfWizNext()">${x[1]} ${x[2]}</button>`).join('')}</div>`}
  if(f==='t'){q=ev?'Sur quoi ?':'Quel travail ?';h=`<input class="pf-in" id="pf-t" maxlength="80" autocomplete="off" aria-label="${q}" placeholder="${ev?'Ex. : les pourcentages':'Ex. : exercice 3 page 12'}" value="${esc(v.t)}" onkeydown="if(event.key==='Enter')pfWizNext()">${nx}`}
  if(f==='date'){q=ev?'C’est quel jour ?':'C’est pour quel jour ?';
    const c=ev?[7,14,21]:[0,1,2,3];
    h=`<div class="pf-ch">${c.map(n=>`<button onclick="W.v.date='${pfIso(t+n)}';pfWizNext(1)">${n===0?'Aujourd’hui':n===1?'Demain':n===7?'Dans 1 semaine':n===14?'Dans 2 semaines':n===21?'Dans 3 semaines':pfDate(t+n).split(' ').slice(0,2).join(' ')}</button>`).join('')}</div>
    <label class="pf-lb" for="pf-d">Ou je choisis la date</label><input class="pf-in" type="date" id="pf-d" min="${pfIso(t)}" value="${v.date||''}">${nx}`}
  if(f==='seqs'){const b=findBloc(v.subj);q='Quels cours du site ?';h=(b?`<div class="pf-ch one">${b.seqs.map(s=>`<button aria-pressed="${v.seqs.includes(s.id)}" onclick="pfTogSeq('${s.id}')">${s.icon} ${esc(s.name)}</button>`).join('')}</div>`:'<div class="pf-c">Cette matière n’a pas de cours sur le site. Mes cartes font le travail.</div>')+`<button class="pf-go" onclick="pfWizNext()">✔ ${v.seqs.length?'C’est bon':'Aucun, je ferai mes cartes'}</button>`}
  pfShow(ev?'evals':'tasks',`${pfHead(q,q,'pfWizBack()')}<div class="pf-pr" aria-hidden="true"><i style="width:${(W.step+1)/st.length*100}%"></i></div>${h}<p class="pf-s" id="pf-err" role="alert"></p>`,{focus:true,again:pfWiz,keep:f==='seqs'});
  if(f==='t')$('pf-t').focus();
}
function pfTogSeq(id){const a=W.v.seqs,i=a.indexOf(id);if(i>=0)a.splice(i,1);else a.push(id);pfWiz()}
function pfWizBack(){if(W.step===0){if(W.edit)pfEval(W.edit);else pfGo(W.k==='e'?'evals':'tasks');return}W.step--;pfWiz()}
function pfWizNext(chip){
  const f=pfSteps()[W.step],v=W.v;
  if(f==='t'){v.t=$('pf-t').value.trim();if(!v.t)v.t=pfSubj(v.subj).name}
  if(f==='date'){const i=$('pf-d').value;if(!chip)v.date=i;
    if(pfDn(v.date)==null||pfDn(v.date)<dayNum()){$('pf-err').textContent='Je choisis une date à partir d’aujourd’hui.';v.date=null;return}}
  if(++W.step<pfSteps().length){pfWiz();return}
  if(W.edit){pfSet('e',W.edit,{[W.only]:v[W.only]});pfEval(W.edit);return}
  const id=pfId();
  if(W.k==='e'){pfSet('e',id,{t:v.t,subj:v.subj,type:v.type,date:v.date,seqs:v.seqs,cards:[],cb:{},done:[],made:dayNum()});pfEval(id)}
  else{pfSet('t',id,{t:v.t,subj:v.subj,date:v.date,steps:PF_KINDS.find(k=>k[0]===v.kind)[3].map(t=>({t,d:0})),when:'',made:dayNum()});pfWhen(id)}
}

/* ---------- 3. Devoirs ---------- */
function pfTasksView(){
  const L=pfTasks();
  pfShow('tasks',`${pfHead('Mes devoirs',L.length?L.length+' à faire. Le premier : '+L[0].t:'Aucun devoir noté.')}
  <button class="pf-go" onclick="pfNew('t')">➕ J’ajoute un devoir</button>
  ${L.map(x=>{const s=pfArr(x.steps),n=s.filter(y=>y.d).length,k=pfDn(x.date)-dayNum();return `<button class="pf-row" style="--c:${pfSubj(x.subj).c}" onclick="pfTask('${x.id}')"><span class="i">${pfSubj(x.subj).icon}</span><span class="x"><b>${esc(x.t)}</b><small>${n} étape${n>1?'s':''} sur ${s.length}</small></span><span class="pf-tag ${k<=1?'near':''}">${k<0?'à finir':pfIn(pfDn(x.date))}</span></button>`}).join('')||'<div class="pf-c"><p style="margin:0">Je note le devoir. Il est découpé en 3 petites étapes, et j’en vois une à la fois.</p></div>'}`);
}
function pfTask(id){
  const x=PD.t[id];if(!x||x.del||x.fin!=null){pfTasksView();return}
  pfShow('tasks',`${pfHead(esc(x.t),x.t+'. '+pfIn(pfDn(x.date)),'pfTasksView()')}
  <div class="pf-c">${pfArr(x.steps).map((s,i)=>`<p style="margin:0 0 6px">${s.d?'✅':(i+1)+'.'} ${esc(s.t)}</p>`).join('')}<p class="pf-s">À rendre ${pfIn(pfDn(x.date))}</p></div>
  <button class="pf-go" onclick="pfReady('t','${id}')">▶ Je commence</button>
  <button class="pf-b" onclick="pfWhen('${id}')">⏰ ${x.when?'Je m’y mets '+esc(x.when):'Je choisis mon moment'}</button>
  <button class="pf-b soft" onclick="pfDel('t','${id}')">🗑️ Supprimer</button>`,{again:()=>pfTask(id)});
}
// intention « quand… alors… » : le moment et le premier geste sont fixés d'avance
function pfWhen(id){
  const x=PD.t[id],s=pfArr(x.steps).find(y=>!y.d)||{t:''};
  pfShow('tasks',`${pfHead('Quand je m’y mets ?','Quand je m’y mets ? Je choisis un moment.')}
  <div class="pf-ch">${MOMENTS.map((m,i)=>`<button aria-pressed="${x.when===m}" onclick="pfSet('t','${id}',{when:MOMENTS[${i}]});pfWhen('${id}')">${m}</button>`).join('')}</div>
  ${x.when?`<div class="pf-say">Quand ce sera <b>${esc(x.when)}</b>, alors <b>${esc(s.t.replace(/^J/,'j'))}</b>.</div><button class="pf-go" onclick="pfTasksView()">✔ C’est décidé</button>`:''}
  <button class="pf-b soft" onclick="pfReady('t','${id}')">▶ Je commence maintenant</button>`,{focus:true,again:()=>pfWhen(id),keep:!!x.when});
}

/* ---------- séance : je m'installe, une étape à la fois, temps visible, je vérifie ---------- */
let R0=null;
const PF_SETUP=['📵 Mon téléphone est loin','✏️ Mon matériel est sorti','🪑 Je suis bien installé'];
function pfReady(k,id){
  R0={k,id};if(PD.setup===dayNum()){pfStart();return}
  pfShow('ready',`${pfHead('Je m’installe','Je m’installe. '+PF_SETUP.join('. '),'home()')}
  <div class="pf-ch one">${PF_SETUP.map(s=>`<button aria-pressed="false" onclick="this.setAttribute('aria-pressed',this.getAttribute('aria-pressed')!=='true')">${s}</button>`).join('')}</div>
  <button class="pf-go" onclick="PD.setup=dayNum();pfSave();pfStart()">▶ C’est parti</button>`,{focus:true,again:()=>pfReady(k,id)});
}
function pfStart(){
  pfStartTimer(10);
  if(R0.k==='t'){pfStep();return}
  const e=PD.e[R0.id];
  R0.sq=pfArr(e.seqs).map(seqById).filter(Boolean);
  R0.cards=pfArr(e.cards).slice().sort((a,b)=>((e.cb||{})[a.id]||0)-((e.cb||{})[b.id]||0)).slice(0,6);
  R0.ci=0;R0.ok=0;R0.tot=0;
  if(!R0.sq.length&&!R0.cards.length){
    pfShow('ready',`${pfHead('Il me faut de quoi m’entraîner')}<div class="pf-c">Je regarde mon cahier et j’écris 3 questions que le prof pourrait poser.</div><button class="pf-go" onclick="pfCards('${R0.id}')">🗂️ Je fais mes cartes</button><button class="pf-b soft" onclick="pfEdit('${R0.id}','seqs')">📘 Je choisis un cours du site</button>`,{focus:true});return}
  // première séance : la fiche d'abord (exemple guidé). Ensuite : on se teste directement.
  const nw=R0.sq.filter(s=>!(S.seen&&S.seen[s.id])&&s.slides&&s.slides.length);
  if(nw.length){R0.sheet=nw[0];R0.si=0;pfSheet();return}
  pfCard();
}
function pfSheet(){
  const s=R0.sheet,sl=s.slides[R0.si],last=R0.si===s.slides.length-1;
  pfShow('ready',`${pfHead(sl.title,sl.say,'pfStop()')}${pfTm()}
  ${sl.svg?`<div class="art ${sl.cls||''}">${sl.svg}</div>`:`<div class="cards">${sl.cards.map((c,k)=>(k&&sl.flow?'<div class="arw">⬇️</div>':'')+card(c,s.lang)).join('')}</div>`}
  <button class="pf-go" style="margin-top:16px" onclick="pfSheetNext()">${last?'🎯 Je me teste':'Suivant ➡'}</button>`,{focus:true,timer:true,again:pfSheet});
  if(S.auto)say(sl.say);
}
function pfSheetNext(){
  if(++R0.si<R0.sheet.slides.length){pfSheet();return}
  S.seen=S.seen||{};S.seen[R0.sheet.id]=true;save();pfCard();
}
function pfCard(show){
  const c=R0.cards[R0.ci];if(!c){pfQuiz();return}
  pfShow('ready',`${pfHead('Carte '+(R0.ci+1)+' sur '+R0.cards.length,c.q,'pfStop()')}${pfTm()}
  <div class="pf-c now"><p class="pf-q">${esc(c.q)}</p>${show?`<hr><p class="pf-q" style="color:var(--grn)">${esc(c.a)}</p>`:'<p class="pf-s">Je réponds d’abord dans ma tête ou à voix haute.</p>'}</div>
  ${show?`<div class="pf-ch"><button onclick="pfCardOk(1)">✅ Je savais</button><button onclick="pfCardOk(0)">🔁 Pas encore</button></div>`:`<button class="pf-go" onclick="pfCard(1)">👀 Je vérifie</button>`}`,{focus:true,timer:true,again:()=>pfCard(show)});
  if(S.auto)say(show?c.a:c.q);
}
function pfCardOk(ok){
  const e=PD.e[R0.id],c=R0.cards[R0.ci],cb=Object.assign({},e.cb);cb[c.id]=ok?Math.min(4,(cb[c.id]||0)+1):0;
  pfSet('e',R0.id,{cb});R0.tot++;if(ok)R0.ok++;R0.ci++;pfCard();
}
function pfQuiz(){
  const all=R0.sq.flatMap(s=>seqQs(s)).filter(q=>QIDX.has(q.id));
  if(!all.length){pfEnd();return}
  // d'abord ce qui est à revoir, puis le nouveau, puis le reste ; cours et formats mélangés
  const t=dayNum(),rk=q=>{const m=S.qm[q.id];return !m?1:m.due<=t?0:2};
  const pick6=shuffle(all).sort((a,b)=>rk(a)-rk(b)).slice(0,R0.cards.length>3?4:6).map(q=>QIDX.get(q.id));
  stopSay();ctx={bid:null,sid:null};
  cur={g:{id:'_pf',icon:'📅',name:'Je me teste',mix:true},s:null,qs:altQs(mixFormats(pick6).map(e=>e.q)),i:0,pts:0,first:0,tries:0,locked:false,streak:0,missed:new Set(),review:false,mission:true,pf:true,cf:0,cs:0,hintsLeft:3};
  pfBack=()=>{ctx={bid:null,sid:null};cur=R0.cur;showQ()};R0.cur=cur;
  showQ();
}
const _finish=finish;finish=function(){if(cur&&cur.pf){R0.ok+=cur.first;R0.tot+=cur.qs.length;pfEnd();return}_finish()};
function pfEnd(){
  const e=PD.e[R0.id];pfStopTimer();
  if(!pfArr(e.done).includes(dayNum())){pfSet('e',R0.id,{done:pfArr(e.done).concat(dayNum())});pfDone('J’ai préparé : '+e.t,'📅')}
  const nx=pfNext(e),msg='Séance faite. '+R0.ok+' bonnes réponses du premier coup sur '+R0.tot+'.';
  pfShow('ready',`${pfHead('Séance faite ✔',msg)}
  <div class="pf-c ok"><span class="pf-n">${R0.ok} sur ${R0.tot}</span><p class="pf-s">du premier coup.${R0.ok<R0.tot?' Le reste reviendra.':''}${nx&&nx>dayNum()?' Prochaine séance : '+pfDate(nx)+'.':''}</p></div>
  <p class="pf-lb">Je me sens prêt ?</p><div class="pf-ch">${[['non','Pas encore'],['presque','Presque'],['oui','Oui']].map(c=>`<button onclick="pfSet('e','${R0.id}',{conf:'${c[0]}'});home()">${c[1]}</button>`).join('')}</div>`,{focus:true,again:()=>home()});
  beepOk();if(S.auto)say(msg);
}
function pfStep(){
  const x=PD.t[R0.id],L=pfArr(x.steps),i=L.findIndex(s=>!s.d);
  if(i<0){pfCheck();return}
  pfShow('ready',`${pfHead(esc(x.t),L[i].t,'pfStop()')}<div class="pf-pr" aria-hidden="true"><i style="width:${i/L.length*100}%"></i></div>${pfTm()}
  <div class="pf-c now"><span class="pf-lb">Étape ${i+1} sur ${L.length}</span><p class="pf-q">${esc(L[i].t)}</p></div>
  <button class="pf-go" onclick="pfStepOk(${i})">✔ C’est fait</button>`,{focus:true,timer:true,again:pfStep});
  if(S.auto)say(L[i].t);
}
function pfStepOk(i){beepOk();pfSet('t',R0.id,{steps:PD.t[R0.id].steps.map((s,k)=>k===i?{t:s.t,d:1}:s)});pfStep()}
// l'élève contrôle lui-même son travail avant de le montrer
const PF_CHECK=['J’ai relu la consigne','J’ai tout fait','C’est rangé dans mon sac'];
function pfCheck(){
  pfShow('ready',`${pfHead('Je vérifie moi-même','Je vérifie moi-même. '+PF_CHECK.join('. '))}
  <div class="pf-ch one">${PF_CHECK.map(s=>`<button aria-pressed="false" onclick="this.setAttribute('aria-pressed',this.getAttribute('aria-pressed')!=='true');$('pf-fin').disabled=!!document.querySelector('.pf-ch [aria-pressed=false]')">${s}</button>`).join('')}</div>
  <button class="pf-go" id="pf-fin" disabled onclick="pfFin()">✔ Mon devoir est fini</button>`,{focus:true,timer:true,again:pfCheck});
}
function pfFin(){const x=PD.t[R0.id];pfStopTimer();if(x.fin==null){pfSet('t',R0.id,{fin:dayNum()});pfDone(x.t,'🎒')}fanfare();home()}
function pfStop(){
  pfShow('ready',`${pfHead('On s’arrête là ?')}<div class="pf-c">Ce qui est fait reste fait.</div><button class="pf-go" onclick="pfResume()">▶ Je continue</button><button class="pf-b" onclick="home()">Je reprends plus tard</button>`,{focus:true,timer:true});
}
function pfResume(){if(R0.k==='t')pfStep();else if(R0.sheet&&R0.si<R0.sheet.slides.length)pfSheet();else pfCard()}
// temps visible, sans alarme
let TM=null;
function pfStartTimer(min){pfStopTimer();TM={t0:Date.now(),min};pfTimer=setInterval(pfTick,5000)}
function pfStopTimer(){clearInterval(pfTimer);TM=null}
const pfTmV=()=>{const s=Math.max(0,TM.min*60-(Date.now()-TM.t0)/1000);return {p:Math.round(s/(TM.min*60)*100),t:s>0?'Encore '+Math.ceil(s/60)+' min':'10 minutes faites. Je peux finir ou faire une pause.'}};
const pfTm=()=>{if(!TM)pfStartTimer(10);const v=pfTmV();return `<div class="pf-tm"><span class="pf-pie" id="pf-pie" style="--p:${v.p}%" aria-hidden="true"></span><span id="pf-tmx">${v.t}</span></div>`};
function pfTick(){const a=$('pf-pie');if(!TM||!a)return;const v=pfTmV();a.style.setProperty('--p',v.p+'%');$('pf-tmx').textContent=v.t}

/* ---------- 4. M'entraîner : tout le contenu existant ---------- */
function pfTrain(){
  const n=buildMission().length,done=S.mission&&S.mission.day===dayNum();
  pfShow('train',`${pfHead('M’entraîner','M’entraîner. Je choisis une matière.')}
  ${!done&&n?`<button class="pf-go" onclick="startMission()">▶ Ma mission : ${n} questions</button>`:''}
  <div class="pf-ch">${BLOCS.map(b=>`<button style="--c:${b.c}" onclick="openBloc('${b.id}')">${b.icon} ${b.name}</button>`).join('')}</div>
  <button class="pf-b soft" onclick="glossaire()">📖 Mots du métier</button>
  <button class="pf-b soft" onclick="showFull()">➕ Parcours, carte, calendrier et le reste</button>`);
}

/* ---------- 5. Je bloque : une aide à la fois, demander en dernier ---------- */
const PF_HELP=[
 ['🔎','Je relis la consigne','Je la lis à voix haute, lentement. Je cherche le verbe : c’est ce qu’on me demande.'],
 ['📘','Je regarde un exemple','Dans mon cahier ou dans la fiche du cours, je cherche un exercice qui ressemble.'],
 ['🐾','Je fais juste le début','Une ligne, un calcul, un mot. Même si je ne suis pas sûr.'],
 ['🙋','Je demande, avec une phrase précise','J’ai compris… Je bloque sur… Est-ce que tu peux me montrer un exemple ?']];
function pfHelp(n){
  if(n===0&&ctx.pf!=='help'&&cur&&$('fb')&&!cur.pf){const c=cur,x=ctx;pfBack=()=>{cur=c;ctx=x;showQ()}}
  else if(n===0&&ctx.pf!=='help'&&!ctx.pf&&!$('fb')){const x=ctx;pfBack=()=>{ctx=x;if(x.sid)openSeq(x.bid,x.sid);else if(x.bid)openBloc(x.bid);else pfTrain()}}
  const h=PF_HELP[n],last=n===PF_HELP.length-1;
  pfShow('help',`${pfHead('Je bloque : c’est normal',h[1]+'. '+h[2])}
  <div class="pf-c now"><span class="pf-lb">Essai ${n+1} sur ${PF_HELP.length}</span><span class="pf-ic" aria-hidden="true">${h[0]}</span><b class="t">${h[1]}</b><p style="margin:8px 0 0">${h[2]}</p></div>
  <button class="pf-go" onclick="pfUnstuck(${n})">${last?'✔ J’ai demandé':'✔ Ça repart'}</button>
  ${last?'':`<button class="pf-b" onclick="pfHelp(${n+1})">Je bloque encore</button>`}`,{focus:true,timer:true,help:true});
  if(S.auto)say(h[1]+'. '+h[2]);
}
function pfUnstuck(n){if(n<3)PD.solo=(PD.solo||0)+1;pfSave();const b=pfBack;ctx={bid:null,sid:null};(b||pfToday)()}

/* ---------- 6. Réussites ---------- */
function pfWins(){
  const t=dayNum(),mon=t-dowOf(t),wk=PD.log.filter(x=>x.d>=mon),L=PD.log.slice(-8).reverse();
  pfShow('wins',`${pfHead('Mes réussites','Cette semaine, j’ai fini '+wk.length+' chose'+(wk.length>1?'s':'')+'.')}
  <div class="pf-c ok"><span class="pf-n">${wk.length}</span><p class="pf-s">chose${wk.length>1?'s':''} finie${wk.length>1?'s':''} cette semaine</p></div>
  ${PD.solo?`<div class="pf-c"><b>💪 ${PD.solo} fois, j’étais bloqué et je suis reparti seul.</b></div>`:''}
  <label class="pf-lb" for="pf-w">Ce que j’ai réussi, avec mes mots</label><input class="pf-in" id="pf-w" maxlength="120" autocomplete="off" placeholder="Ex. : j’ai répondu en classe">
  <button class="pf-b" onclick="pfAddWin()">➕ Je le garde</button>
  ${L.map(x=>`<div class="pf-row"><span class="i">${esc(x.i)}</span><span class="x"><b>${esc(x.t)}</b><small>${pfShort(x.d)}</small></span></div>`).join('')}
  <button class="pf-b soft" onclick="recompenses()">🎁 Mes récompenses</button>
  <button class="pf-b soft" onclick="pfAdults()">👪 Parents et profs</button>`);
}
function pfAddWin(){const v=$('pf-w').value.trim();if(!v){$('pf-w').focus();return}PD.log.push({d:dayNum(),i:'⭐',t:v});pfSave();pfWins()}

/* ---------- 7. Parents et profs ---------- */
function pfAdults(){
  const c=pfSpace(),t=dayNum(),mon=t-dowOf(t),E=pfEvals();
  pfShow('adults',`${pfHead('Parents et profs','Parents et profs',"pfGo('wins')")}
  <div class="pf-c"><b>${c?(SY.err?'⚠️ '+esc(SY.err):'🔗 Relié à l’espace de suivi'):'📱 Données sur cet appareil seulement'}</b><p class="pf-s">${c?'Une évaluation ou un devoir ajouté ici apparaît sur les autres appareils reliés.':'Pour noter une évaluation depuis votre téléphone : ouvrez une fois la fiche de suivi (lien et code) sur chaque appareil.'}</p></div>
  <button class="pf-go" onclick="pfNew('e')">➕ Ajouter une évaluation</button>
  <button class="pf-b" onclick="pfNew('t')">➕ Ajouter un devoir</button>
  <a class="pf-b" href="${ficheUrl()}">📋 Fiche de suivi</a>
  <p class="pf-lb">Où en est la préparation</p>
  ${E.map(e=>`<div class="pf-row"><span class="x"><b>${esc(e.t)}</b><small>${pfDate(pfDn(e.date))} · ${pfArr(e.done).length} séance(s) faite(s)${e.conf?' · se sent prêt : '+({non:'pas encore',presque:'presque',oui:'oui'}[e.conf]||''):''}</small></span></div>`).join('')||'<p class="pf-s">Aucune évaluation à venir.</p>'}
  <p class="pf-s">Devoirs finis cette semaine : ${pfList('t').filter(x=>x.fin!=null&&x.fin>=mon).length}. En cours : ${pfTasks().length}.</p>
  <a class="pf-b soft" href="accompagnement/etudes.html">📚 Les études derrière chaque choix</a>`);
}

/* ---------- synchronisation avec l'espace de suivi (facultative) ---------- */
const SY={err:'',busy:false,again:false,to:null};
function pfSpace(){try{const id=localStorage.getItem('suivi-dernier-espace')||'',code=localStorage.getItem('suivi-code-'+id)||'';return /^[a-z0-9]{16}$/.test(id)&&code?{id,code}:null}catch(e){return null}}
function pfMerge(r){
  let ch=false;
  ['e','t'].forEach(k=>Object.values((r&&r[k])||{}).forEach(x=>{
    if(!x||!/^[a-z0-9]{10}$/.test(x.id)||!x.f)return;
    const it=PD[k][x.id]||(PD[k][x.id]={id:x.id,f:{}});
    PF_FIELDS[k].forEach(f=>{if((x.f[f]||0)>(it.f[f]||0)){it[f]=x[f];it.f[f]=x.f[f];ch=true}});
  }));
  if(ch)pfSave();return ch;
}
function pfPush(){clearTimeout(SY.to);SY.to=setTimeout(pfSync,800)}
async function pfSync(){
  const s=pfSpace();if(!s)return;
  if(SY.busy){SY.again=true;return}
  SY.busy=true;let ch=false;
  try{
    const r=await fetch('/api/suivi?a=agenda&id='+s.id,{method:'POST',headers:{'Content-Type':'application/json','X-Suivi-Code':s.code},body:JSON.stringify({e:PD.e,t:PD.t})});
    const j=await r.json();if(!r.ok)throw new Error(j.error||'Erreur');
    ch=pfMerge(j);SY.err='';
  }catch(e){SY.err='Pas de liaison pour l’instant. Tout reste enregistré ici.'}
  SY.busy=false;if(SY.again){SY.again=false;pfPush()}
  // on ne redessine que les listes, jamais un écran de travail ou de saisie
  if(ch&&!ctx.focus&&['today','evals','tasks'].includes(ctx.pf)&&!(document.activeElement&&document.activeElement.tagName==='INPUT')&&pfBack)pfBack();
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)pfSync()});

/* ---------- branchement sur le moteur existant ---------- */
home=function(){FULL=false;pfToday()};homeSimple=home;
setView=function(v){S.view=v;save();showFull()};
const _finishMission=finishMission;finishMission=function(){
  const n=cur.qs.length,ok=cur.first,first=!(S.mission&&S.mission.day===dayNum()),a=S.auto;
  S.auto=false;_finishMission();S.auto=a;save();
  if(first)pfDone('Mission du jour','📦');
  const msg='Mission faite. '+ok+' bonnes réponses du premier coup sur '+n+'.';
  pfShow('ready',`${pfHead('Mission faite ✔',msg)}<div class="pf-c ok"><span class="pf-n">${ok} sur ${n}</span><p class="pf-s">du premier coup.${ok<n?' Le reste reviendra dans une prochaine mission.':''}</p>${first?'<p class="pf-s">🎟️ +1 ticket</p>':''}</div><button class="pf-go" onclick="home()">Continuer ➡</button>`,{focus:true,again:()=>home()});
  if(S.auto)say(msg);
};
home();pfSync();
