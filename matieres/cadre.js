/* Cadre commun : accueil en carrés, page d'une matière, agenda, moteur des ateliers.
   Un atelier = AT(matière, {id, icon, name, sub, make(i)}). make(i) rend une tâche ; i = 0, 1, 2 : de plus en plus libre.
   Types de tâche : pick (toucher), order (mettre dans l'ordre), step (régler une quantité), type (écrire un nombre). */
const ATS={};
const AT=(m,a)=>{(ATS[m]=ATS[m]||[]).push(a)};
const mGet=id=>MAT.find(m=>m.id===id);
const rnd1=a=>a[Math.floor(Math.random()*a.length)],rint=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
// tire dans une réserve sans répéter avant de l'avoir épuisée
const DRAW={};
const draw=(k,pool)=>{const q=DRAW[k]&&DRAW[k].length?DRAW[k]:(DRAW[k]=shuffle(pool));return q.pop()};
// place les bonnes réponses au hasard : opts[0] est la bonne
const one=(o,opts,ok)=>{const s=shuffle(opts.map((h,i)=>({h,g:(ok||[0]).includes(i)})));return Object.assign({type:'pick',items:s.map(x=>x.h),ok:s.map((x,i)=>x.g?i:-1).filter(i=>i>=0)},o)};

/* ---------- adresses : #maths, #maths/pourcentage, #agenda ---------- */
function mPush(h){if(location.hash.slice(1)!==h)history.pushState(null,'',h?'#'+h:location.pathname+location.search)}
function mRoute(){
  const [a,b,dc]=decodeURIComponent(location.hash.slice(1)).split('/'),m=MAT.find(x=>x.slug===a);
  if(a==='agenda')mAgenda();else if(m&&dvRoute(b,dc));else if(m&&COS[m.id]&&b==='cours')coList(m.id);else if(m&&COS[m.id]&&COS[m.id].some(x=>'cours-'+x.id===b))coOpen(m.id,b.slice(6));else if(m&&COM.some(x=>x.m===m.id&&'module-'+x.id===b))coMod(b.slice(7));else if(m&&b&&(ATS[m.id]||[]).some(x=>x.id===b))mxStart(m.id,b);else if(m)mSubj(m.id);else mHome();
}
addEventListener('popstate',mRoute);

/* ---------- accueil ---------- */
const mNext=id=>pfEvals().map(e=>({k:'e',x:e})).concat(pfTasks().map(t=>({k:'t',x:t}))).filter(o=>pfSubj(o.x.subj).id===id).sort((a,b)=>pfDn(a.x.date)-pfDn(b.x.date));
function mHome(){
  mPush('');pfFrom=null;
  pfShow('home',`<h1 class="mh1">Je choisis</h1><div class="msq">${MAT.map(m=>{const n=mNext(m.id)[0],k=n&&pfDn(n.x.date)-dayNum();
    return `<button style="--c:${m.c}" onclick="mSubj('${m.id}')"><span class="i" aria-hidden="true">${m.icon}</span><b>${m.name}</b>${n&&k<=7?`<small>${n.k==='e'?'📅':'🎒'} ${k<0?'à finir':pfIn(pfDn(n.x.date))}</small>`:''}</button>`}).join('')}</div>`);
}

/* ---------- page d'une matière ---------- */
// ce qui est fini dans cette matière : devoirs, évaluations passées, ateliers
function mDone(m){
  const mine=x=>pfSubj(x.subj).id===m.id;
  return pfList('t').filter(x=>x.fin!=null&&mine(x)).map(x=>({d:x.fin,i:'🎒',t:x.t,s:'Devoir fini'}))
   .concat(pfPast().filter(e=>e.res&&mine(e)).map(e=>({d:pfDn(e.date),i:'📅',t:e.t,id:e.id,s:[(PF_FEEL.find(f=>f[0]===e.res.feel)||[])[2],e.res.note,e.res.nx!=null&&'La prochaine fois : '+PF_NEXTT[e.res.nx]].filter(Boolean).join(' · ')})))
   .concat(PD.log.filter(x=>x.t.startsWith(m.name+' : ')).map(x=>({d:x.d,i:x.i,t:x.t.slice(m.name.length+3),s:'Atelier'})))
   .sort((a,b)=>b.d-a.d).slice(0,8);
}
function mSubj(id){
  const m=mGet(id),N=mNext(id),ask=pfPast().filter(e=>!e.res&&pfSubj(e.subj).id===id),D=mDone(m);mPush(m.slug);pfFrom=id;
  pfShow('mat',`<div class="mhd" style="--c:${m.c}"><button class="back" onclick="mHome()" aria-label="Retour aux matières">⬅️</button><span class="i" aria-hidden="true">${m.icon}</span><h1>${m.name}</h1></div>
  ${ask.map(e=>`<button class="pf-row" style="--c:${m.c}" onclick="pfResult('${e.id}')"><span class="i">💬</span><span class="x"><b>${esc(e.t)}</b><small>C’est passé. Ça a été comment ?</small></span></button>`).join('')}
  ${N.map(n=>{const k=pfDn(n.x.date)-dayNum(),e=n.k==='e';return `<button class="pf-row" style="--c:${m.c}" onclick="${e?'pfEval':'pfTask'}('${n.x.id}')"><span class="i">${e?'📅':'🎒'}</span><span class="x"><b>${esc(n.x.t)}</b><small>${e?pfType(n.x.type)[2]:'Devoir'} · ${k<0?'à finir':pfIn(pfDn(n.x.date))}</small></span><span class="pf-tag ${k<=2?'near':''}">${e?'Je prépare':'Je fais'}</span></button>`}).join('')}
  <div class="pf-ch madd"><button onclick="pfNew('t','${id}')">➕ 🎒 Un devoir</button><button onclick="pfNew('e','${id}')">➕ 📅 Une évaluation</button></div>
  ${dvCards(id)}
  ${COS[id]?`<div class="mats" style="--c:${m.c};grid-template-columns:1fr!important">${COM.filter(o=>o.m===id).map(o=>`<button onclick="coMod('${o.id}')"><span class="i" aria-hidden="true">${o.icon}</span><span><b>${o.name}</b><small>${o.sub}</small></span></button>`).join('')}<button onclick="coList('${id}')"><span class="i" aria-hidden="true">📖</span><span><b>Je comprends, à deux</b><small>${COS[id].filter(c=>!c.mod).length} cours courts, avec une vidéo</small></span></button></div>`:''}
  <h2 class="mh2">Je m’entraîne</h2>
  <div class="mats" style="--c:${m.c}">${(ATS[id]||[]).filter(a=>!a.mod).map(a=>`<button onclick="mxStart('${id}','${a.id}')"><span class="i" aria-hidden="true">${a.icon}</span><span><b>${a.name}</b><small>${a.sub}</small></span></button>`).join('')}</div>
  <details class="pf-det"><summary>📘 Mes cours et mes jeux</summary>${m.seqs.map(seqById).map(s=>`<button class="pf-row" style="--c:${m.c}" onclick="mSeq('${s.id}')"><span class="i">${s.icon}</span><span class="x"><b>${s.name}</b></span></button>`).join('')}</details>
  ${D.length?`<details class="pf-det"><summary>✅ Déjà fait</summary>${D.map(x=>{const h=`<span class="i">${esc(x.i)}</span><span class="x"><b>${esc(x.t)}</b><small>${pfShort(x.d)} · ${esc(x.s)}</small></span>`;return x.id?`<button class="pf-row" onclick="pfResult('${x.id}')">${h}</button>`:`<div class="pf-row">${h}</div>`}).join('')}</details>`:''}`,{again:()=>mSubj(id)});
  if(id==='ang')ctx.bid='ang';
}
const mSeq=sid=>openSeq(allSeqs().find(x=>x.sq.id===sid).b.id,sid);
let mLast=null;
const _openSeq=openSeq;openSeq=function(b,s){mLast=s;const m=MAT.find(x=>x.seqs.includes(s));if(m)mPush(m.slug);_openSeq(b,s)};
openBloc=function(bid){const m=MAT.find(x=>x.seqs.includes(mLast)&&findBloc(bid).seqs.some(q=>q.id===mLast))||MAT.find(x=>x.seqs.includes(findBloc(bid).seqs[0].id));mSubj(m.id)};

/* ---------- agenda : le transverse ---------- */
function mAgenda(){
  mPush('agenda');pfFrom=null;
  const t=dayNum(),due=pfEvals().filter(pfDue),L=pfEvals().map(x=>({k:'e',x})).concat(pfTasks().map(x=>({k:'t',x}))).sort((a,b)=>pfDn(a.x.date)-pfDn(b.x.date)),old=pfPast(),ask=old.filter(e=>!e.res);
  pfShow('agenda',`${pfHead('Mon agenda',L.length?'Le prochain : '+L[0].x.t+', '+pfIn(pfDn(L[0].x.date)):'Rien de noté.')}
  <div class="pf-ch"><button onclick="pfNew('e')">➕ 📅 Une évaluation</button><button onclick="pfNew('t')">➕ 🎒 Un devoir</button></div>
  ${due.length?`<div class="pf-c now"><span class="pf-lb">Aujourd’hui, 10 minutes</span><b class="t">${pfSubj(due[0].subj).icon} ${esc(due[0].t)}</b></div><button class="pf-go" onclick="pfReady('e','${due[0].id}')">▶ Je prépare</button>`:''}
  ${ask.map(e=>`<button class="pf-row" onclick="pfResult('${e.id}')"><span class="i">💬</span><span class="x"><b>${esc(e.t)}</b><small>C’est passé. Ça a été comment ?</small></span></button>`).join('')}
  ${L.map(o=>{const k=pfDn(o.x.date)-t,s=pfSubj(o.x.subj);return `<button class="pf-row" style="--c:${s.c}" onclick="${o.k==='e'?'pfEval':'pfTask'}('${o.x.id}')"><span class="i">${s.icon}</span><span class="x"><b>${esc(o.x.t)}</b><small>${o.k==='e'?'📅 '+pfType(o.x.type)[2]:'🎒 Devoir'} · ${pfShort(pfDn(o.x.date))}</small></span><span class="pf-tag ${k<=2?'near':''}">${k<0?'à finir':pfIn(pfDn(o.x.date))}</span></button>`}).join('')||'<p class="pf-s" style="text-align:center;margin:18px 0">Rien de noté pour l’instant.</p>'}
  <details class="pf-det"><summary>Plus</summary>
  <button class="pf-b soft" onclick="mWeek()">📆 Ma semaine</button>
  <button class="pf-b soft" onclick="startMission()">🔀 Révisions mélangées</button>
  <button class="pf-b soft" onclick="pfWins()">🏅 Mes réussites</button>
  <button class="pf-b soft" onclick="pfAdults()">👪 Parents et profs</button>
  ${old.filter(e=>e.res).map(e=>`<button class="pf-row" onclick="pfResult('${e.id}')"><span class="i">${pfSubj(e.subj).icon}</span><span class="x"><b>${esc(e.t)}</b><small>${esc((PF_FEEL.find(f=>f[0]===e.res.feel)||['','',''])[2]+(e.res.note?' · '+e.res.note:''))}</small></span></button>`).join('')}</details>`);
}
function mWeek(){pfShow('agenda',pfHead('Ma semaine','Ma semaine','mAgenda()')+pfWeek(),{again:mWeek})}

/* ---------- moteur des ateliers ---------- */
let MX=null;
const MX_N=3,mxN=()=>MX.a.n||MX_N,mxOut=()=>MX.a.mod?`coMod('${MX.a.mod}')`:`mSubj('${MX.m}')`;
function mxStart(m,id){
  const a=ATS[m].find(x=>x.id===id);mPush(mGet(m).slug+'/'+id);
  if(a.open){MX={m,a};a.open();return}
  MX={m,a,i:-1,good:0};mxNext();
}
function mxNext(){
  if(++MX.i>=mxN()){mxEnd();return}
  const t=MX.t=MX.a.make(MX.i);
  MX.tries=0;MX.end=false;MX.msg='';
  t.sel=[];if(t.type==='step')t.v=t.start||t.min||0;if(t.type==='order')t.mix=shuffle(t.items.map((_,i)=>i));
  mxDraw(true);
}
function mxView(t){
  if(t.type==='step')return `${t.draw?`<div class="mxdraw">${t.draw(t.v)}</div>`:''}<div class="mxst"><button onclick="mxStep(-1)" aria-label="Moins" ${MX.end?'disabled':''}>−</button><b aria-live="polite">${t.v}${t.unit?' '+t.unit:''}</b><button onclick="mxStep(1)" aria-label="Plus" ${MX.end?'disabled':''}>+</button></div>`;
  if(t.type==='type')return `<div class="mxst"><input class="pf-in" id="mx-in" inputmode="decimal" autocomplete="off" aria-label="Ma réponse" value="${esc(t.val||'')}" oninput="MX.t.val=this.value" onkeydown="if(event.key==='Enter')mxCheck()" ${MX.end?'disabled':''}>${t.unit?`<b>${t.unit}</b>`:''}</div>`;
  if(t.type==='order'){
    const put=t.sel.map((x,k)=>`<li><button onclick="mxUn(${k})" ${MX.end?'disabled':''}>${t.num===false?'':`<i>${k+1}</i>`}${t.items[x]}${MX.end&&t.after?`<em>${t.after[x]}</em>`:''}</button></li>`).join('');
    const left=t.mix.filter(x=>!t.sel.includes(x));
    return `<ol class="mxput ${t.stack?'stack':''} ${t.flow?'flow':''}">${put||`<li class="e">${t.empty||'Je touche dans l’ordre.'}</li>`}</ol>${left.length?`<div class="mxleft ${t.flow?'flow':''}">${left.map(x=>`<button onclick="mxPut(${x})">${t.items[x]}</button>`).join('')}</div>`:''}`;
  }
  const b=(h,i)=>`<button class="${MX.end&&t.ok.includes(i)?'good':MX.end&&t.sel.includes(i)?'bad':(t.no||[]).includes(i)?'no':''}" aria-pressed="${t.sel.includes(i)}" onclick="mxTap(${i})" ${MX.end||(t.no||[]).includes(i)?'disabled':''} ${t.pos?`style="${t.pos[i]}"`:''} ${t.lab?`aria-label="${esc(t.lab[i])}"`:''}>${h}</button>`;
  return t.wrap?t.wrap(t.items.map(b)):`<div class="mxp ${t.cls||''}">${t.items.map(b).join('')}</div>`;
}
function mxDraw(first){
  const t=MX.t,m=mGet(MX.m),btn=MX.end?`<button class="pf-go" onclick="mxNext()">${MX.i<mxN()-1?'Suivant ➡':'✔ Terminer'}</button>`
    :t.type==='pick'&&!t.multi&&!t.hold?'':`<button class="pf-go" onclick="mxCheck()" ${t.type==='order'&&t.sel.length<t.items.length||t.hold&&!t.sel.length?'disabled':''}>${t.type==='pick'&&!t.sel.length&&t.none?t.none:'Je vérifie'}</button>`;
  pfShow('mx',`<div class="mxh"><button class="back" onclick="${mxOut()}" aria-label="Retour">⬅️</button><div class="mxd" role="img" aria-label="Tâche ${MX.i+1} sur ${mxN()}">${Array.from({length:mxN()},(_,k)=>k).map(k=>`<i class="${k<MX.i||(k===MX.i&&MX.end)?'on':k===MX.i?'now':''}" style="--c:${m.c}"></i>`).join('')}</div></div>
  ${t.top||''}${t.hear?`<div class="mxhear"><button class="spk huge" onclick="say(MX.t.hear,'${t.hl||'fr'}')" aria-label="Écouter">🔊</button>${MX.tries||MX.end||t.show?`<b>${t.hear}</b>`:''}</div>`:''}
  <div class="pf-h"><h1 class="mxq">${coNb(t.q)}</h1>${spk(t.say||t.q.replace(/<[^>]+>/g,' '))}</div>
  <div id="mx-z">${mxView(t)}</div>
  <div role="status">${coNb(MX.msg)}</div>${btn}`,{focus:true,again:()=>mxDraw(),keep:!first});
  if(t.d3){t3In(t.d3[0],t.d3k=t.d3k||'mx'+Math.random(),t.d3[1]);if(MX.end&&$('t3s').firstChild)T3.sc.show()}
  if(MX.m==='ang')ctx.bid='ang';
  if(first&&S.auto){if(t.hear)say(t.hear,t.hl);else say(t.say||t.q.replace(/<[^>]+>/g,' '))}
  if(MX.end){const n=app.querySelector('.pf-go');n.scrollIntoView({block:'nearest'})}
}
function mxStep(d){const t=MX.t,by=t.by||1;t.v=Math.max(t.min||0,Math.min(t.max,t.v+d*by));mxDraw()}
function mxPut(x){MX.t.sel.push(x);MX.msg='';mxDraw()}
function mxUn(k){MX.t.sel.splice(k,1);MX.msg='';mxDraw()}
function mxTap(i){
  const t=MX.t;if(MX.end)return;
  if(t.multi){const k=t.sel.indexOf(i);if(k>=0)t.sel.splice(k,1);else t.sel.push(i);MX.msg='';mxDraw();return}
  // hold : on touche, on peut changer d'avis, puis on vérifie
  t.sel=[i];if(t.hold){MX.msg='';mxDraw()}else mxCheck();
}
const mxNum=v=>parseFloat(String(v||'').replace(/\s/g,'').replace(',','.'));
function mxRight(t){
  if(t.type==='step')return t.v===t.ok;
  if(t.type==='type')return Math.abs(mxNum(t.val)-t.ok)<1e-6;
  if(t.type==='order')return t.same?t.same(t.sel):t.sel.every((x,i)=>x===i);
  return t.sel.length===t.ok.length&&t.sel.every(x=>t.ok.includes(x))||(!!t.just&&t.just(t.sel));
}
// une erreur : un indice et on réessaie. Deux erreurs : on montre, et on continue.
function mxCheck(){
  const t=MX.t;if(MX.end)return;
  if(t.type==='type'&&isNaN(mxNum(t.val))){$('mx-in').focus();return}
  const ok=mxRight(t);let sp;
  if(ok){MX.end=true;if(t.just)t.ok=t.sel.slice();if(!MX.tries)MX.good++;beepOkS();MX.msg=`<div class="mxm ok"><b>✅ Oui.</b> ${t.why}</div>`;sp='Oui. '+t.why}
  else if(++MX.tries<2){
    if(t.type==='pick'&&!t.multi){t.no=(t.no||[]).concat(t.sel);t.sel=[]}
    MX.msg=`<div class="mxm"><b>🔎 Pas encore.</b> ${t.hint}</div>`;sp='Pas encore. '+t.hint;
  }else{
    MX.end=true;if(t.type==='step')t.v=t.ok;if(t.type==='order')t.sel=t.items.map((_,i)=>i);if(t.type==='type')t.val=String(t.ok).replace('.',',');
    MX.msg=`<div class="mxm"><b>👀 On regarde ensemble.</b> ${t.why}</div>`;sp='On regarde ensemble. '+t.why;
  }
  mxDraw();if(S.auto)say(sp.replace(/<[^>]+>/g,' '));
}
const beepOkS=()=>{if(S.fx!==false&&!(PD.rd&&PD.rd.calm!==false&&S.fx===undefined))beepOk()};
function mxLog(){pfDone(mGet(MX.m).name+' : '+MX.a.name,MX.a.icon)}
function mxEnd(){
  mxLog();const g=bonusHtml().replace(/<p><b>.*?<\/b><\/p>/,'');
  pfShow('mx',`${pfHead('C’est fait ✔','C’est fait. '+MX.a.name)}
  <div class="pf-c ok"><span class="pf-ic" aria-hidden="true">${MX.a.icon}</span><b class="t">${MX.a.name}</b>${MX.good?`<p class="pf-s">${MX.good} sur ${mxN()} du premier coup</p>`:''}</div>
  <button class="pf-go" onclick="${mxOut()}">${MX.a.mod?'Continuer':'J’arrête là'}</button>
  <button class="pf-b" onclick="mxStart('${MX.m}','${MX.a.id}')">🔁 Encore ${mxN()}</button>
  ${g?`<details class="pf-det"><summary>🎮 Mon jeu</summary>${g}</details>`:''}`,{focus:true,again:()=>MX.a.mod?coMod(MX.a.mod):mSubj(MX.m)});
}
