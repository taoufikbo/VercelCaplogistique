/* Fiches de cours à faire à deux. Une fiche = CO(matière, {id, icon, name, use, idea, see, ex, err, duo, you, keep, tip, go, vid}).
   Une idée par étape ; chaque étape s'ajoute sous la précédente, la page finie est la fiche complète.
   d3 (facultatif) = nom d'une scène 3D (trois-d-lineaire.js) qui remplace « Je vois » ; see reste le dessin de secours.
   vid = [identifiant YouTube, titre, chaîne, durée, ce qu'on regarde, début, fin en secondes]. La vidéo ne se charge qu'au toucher. */
const COS={},COM=[];   // COM : modules = plusieurs fiches (c.mod) et leurs ateliers (a.mod), dans l'ordre
const CO=(m,c)=>{(COS[m]=COS[m]||[]).push(c)};
let CX=null;
const coKey=(m,c)=>mGet(m).name+' : Cours, '+c.name;
function coList(m){
  const M=mGet(m);mPush(M.slug+'/cours');pfFrom=m;
  pfShow('mat',`<div class="mhd" style="--c:${M.c}"><button class="back" onclick="mSubj('${m}')" aria-label="Retour">⬅️</button><span class="i" aria-hidden="true">📖</span><h1>Je comprends</h1></div>
  <div class="mats" style="--c:${M.c}">${COS[m].filter(c=>!c.mod).map(c=>`<button onclick="coOpen('${m}','${c.id}')"><span class="i" aria-hidden="true">${c.icon}</span><span><b>${c.name}</b><small>${PD.log.some(x=>x.t===coKey(m,c))?'✅ Déjà vu':c.sub}</small></span></button>`).join('')}</div>`,{again:()=>coList(m)});
}
function coOpen(m,id){const c=COS[m].find(x=>x.id===id);mPush(mGet(m).slug+'/cours-'+id);pfFrom=m;CX={m,c,n:1,ans:0};if(c.d3)T3.forget();coDraw()}
const coTxt=h=>h.replace(/<[^>]+>/g,' ').replace(/×/g,' fois ').replace(/÷/g,' divisé par ').replace(/−/g,' moins ').replace(/=/g,' égale ').replace(/\s+/g,' ');
// un nombre reste collé à son unité, et la ponctuation à son mot (hors balises des dessins)
const coNb=o=>typeof o==='string'?o.replace(/(<[^>]*>)|(\d) (?=\d{3}(?!\d)|€|%|kg|g\b|t\b|m[²³]?(?![a-zà-ÿ])|cm|L\b|mL|h\b|min)|([×÷+−=]|\bh) (?=\d)|(;) (?=[\d ]+\))| (?=[;:?!»])|(«) /g,(m,tag,d,op,pv,q)=>tag||(d||op||pv||q||'')+'\u00a0'):Array.isArray(o)?o.map(coNb):o&&typeof o==='object'?Object.fromEntries(Object.entries(o).map(([k,v])=>[k,coNb(v)])):o;
function coParts(){
  const {ans}=CX,c=coNb(CX.c),sec=(i,t,h,s)=>`<section class="co"><div class="pf-h"><h2>${i} ${t}</h2>${spk(coTxt(s||h))}</div>${h}</section>`,v=c.vid;
  // avec une scène 3D, on manipule d'abord ; l'explication vient après
  const use=sec('🎯','À quoi ça sert',`<p>${c.use}</p>`);
  return [
    ...(c.d3?[]:[use]),
    sec(c.d3?'🕹️':'👀',c.d3?'Je manipule':'Je vois',`${c.d3?t3Box(c.see):c.see}<p class="coi">${c.idea}</p>`,c.idea),
    ...(c.d3?[use]:[]),
    sec('▶️','Je regarde la vidéo',`<p>${v[4]}</p><div id="co-v">${CX.play?coFrame(v):`<button class="cov" onclick="coPlay()"><span aria-hidden="true">▶</span><b>${esc(v[1])}</b><small>${esc(v[2])} · ${v[3]}</small></button>`}</div><a class="coy" href="https://www.youtube.com/watch?v=${v[0]}${v[5]?'&t='+v[5]+'s':''}" target="_blank" rel="noopener noreferrer">Ouvrir sur YouTube</a>`,v[4]),
    sec('✏️','On le fait ensemble',`<p><b>${c.ex[0]}</b></p><ol>${c.ex.slice(1).map(x=>`<li>${x}</li>`).join('')}</ol>`,c.ex.join('. ')),
    sec('🕵️','Je trouve l’erreur',`<p class="coe">« ${c.err[0]} »</p>${ans&1?`<p class="coi">${c.err[1]}</p>`:`<button class="pf-b" onclick="coAns(1)">👀 Voir la réponse</button>`}`,c.err[0]+(ans&1?' '+c.err[1]:' Où est l’erreur ?')),
    sec('🤝','En vrai, à deux',`<p>${c.duo}</p>`),
    sec('💪','À toi de finir',`<p><b>${c.you[0]}</b></p><ol>${c.you.slice(1,-1).map(x=>`<li>${x}</li>`).join('')}</ol>${ans&2?`<p class="coi">${c.you[c.you.length-1]}</p>`:`<button class="pf-b" onclick="coAns(2)">👀 Voir la réponse</button>`}`,c.you.slice(0,-1).join('. ')+(ans&2?' '+c.you[c.you.length-1]:'')),
    sec('⭐','Je retiens',`<p class="coi">${c.keep}</p>`)
  ];
}
function coDraw(keep){
  const {m,c,n}=CX,M=mGet(m),L=coParts(),end=n>=L.length,out=c.mod?`coMod('${c.mod}')`:`coList('${m}')`;
  pfShow('mx',`<div class="mxh"><button class="back" onclick="${out}" aria-label="Retour">⬅️</button><div class="mxd" role="img" aria-label="Étape ${n} sur ${L.length}">${L.map((_,k)=>`<i class="${k<n?'on':''}" style="--c:${M.c}"></i>`).join('')}</div></div>
  <h1 class="cot">${c.icon} ${c.name}</h1>
  <details class="pf-det coa"><summary>👪 Pour l’adulte à côté</summary><div class="pf-c">${c.tip}</div></details>
  <div style="--c:${M.c}">${L.slice(0,n).join('')}</div>
  ${end?`<button class="pf-go" onclick="mxStart('${m}','${c.go}')">✏️ Je m’entraîne</button><button class="pf-b" onclick="${out}">J’arrête là</button><button class="pf-b soft" onclick="window.print()">🖨️ Imprimer la fiche</button>`:`<button class="pf-go" onclick="coNext()">Suite ➡</button>`}`,{focus:true,again:()=>coDraw(true),keep});
  if(c.d3)t3In(c.d3,'co-'+c.id);
}
function coNext(){
  CX.n++;const last=CX.n>=8;CX.play=false;coDraw(true);
  if(last&&!pfDay().done.includes(coKey(CX.m,CX.c)))pfDone(coKey(CX.m,CX.c),'📖');
  const s=[...app.querySelectorAll('.co')].pop();s.scrollIntoView({block:'start',behavior:calm()?'auto':'smooth'});
}
function coAns(b){CX.ans|=b;coDraw(true)}
/* ---------- un module : des marches dans l'ordre, et un seul gros bouton pour la suivante ---------- */
function coMod(id){
  const o=COM.find(x=>x.id===id),{m}=o,M=mGet(m),seen=k=>PD.log.some(x=>x.t===k),A=i=>ATS[m].find(a=>a.id===i),ak=a=>M.name+' : '+a.name;
  mPush(M.slug+'/module-'+id);pfFrom=m;
  const S4=o.steps.map(s=>{const c=COS[m].find(x=>x.id===s),a=A(c.go);return {c,a,c1:seen(coKey(m,c)),a1:seen(ak(a))}}),T=A(o.test),tst=seen(ak(T));
  const k=S4.findIndex(s=>!s.c1||!s.a1),s=S4[k],go=s?(s.c1?`mxStart('${m}','${s.a.id}')`:`coOpen('${m}','${s.c.id}')`):`mxStart('${m}','${T.id}')`;
  pfShow('mat',`<div class="mhd" style="--c:${M.c}"><button class="back" onclick="mSubj('${m}')" aria-label="Retour">⬅️</button><span class="i" aria-hidden="true">${o.icon}</span><h1>${o.name}</h1></div>
  <button class="pf-go" onclick="${go}">▶ ${s?`Marche ${k+1} : ${s.c1?'je m’entraîne':'je comprends'}`:tst?'Je me teste encore':'Je me teste'}</button>
  <div class="cms" style="--c:${M.c}">${S4.map((s,i)=>`<div class="${i===k?'now':''}"><span class="i" aria-hidden="true">${s.c.icon}</span><div><b>${i+1}. ${s.c.name}</b><small>${s.c.sub}</small><button onclick="coOpen('${m}','${s.c.id}')">${s.c1?'✅':'📖'} Le cours</button><button onclick="mxStart('${m}','${s.a.id}')">${s.a1?'✅':'✏️'} L’exercice</button></div></div>`).join('')}
  <div><span class="i" aria-hidden="true">${T.icon}</span><div><b>${T.name}</b><small>${T.sub}</small><button onclick="mxStart('${m}','${T.id}')">${tst?'✅':'▶'} Je me teste</button></div></div></div>
  <details class="pf-det"><summary>💬 Les mots du prof</summary><dl class="cmw">${o.words.map(w=>`<dt>${w[0]} ${spk(w[0]+'. '+coTxt(w[1]))}</dt><dd>${coNb(w[1])}</dd>`).join('')}</dl></details>
  <details class="pf-det"><summary>👪 Pour l’adulte à côté</summary><div class="pf-c cmt">${o.tip}</div></details>${o.more||''}`,{again:()=>coMod(id)});
}
const coFrame=v=>`<iframe class="cof" src="https://www.youtube-nocookie.com/embed/${v[0]}?rel=0&autoplay=1&cc_load_policy=1&hl=fr${v[5]?'&start='+v[5]:''}${v[6]?'&end='+v[6]:''}" title="${esc(v[1])}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
function coPlay(){stopSay();CX.play=true;$('co-v').innerHTML=coFrame(CX.c.vid)}
