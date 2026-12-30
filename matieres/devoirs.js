/* Devoirs à rendre, découpés en trois séances, avec la feuille de réponses à imprimer.
   Un devoir = DV({m,id,icon,name,sub,tip,seances:[{name,sub,steps:[…]}],sheets:[…]}).
   Étapes : video, pick (toucher ; opts[0] est la bonne), multi (plusieurs bonnes, ou au choix si free), sort (ranger un par un),
   proofs (une preuve par groupe), order (remettre dans l'ordre), compare (deux photos), town (sa commune), write (relire et finir son texte).
   put(a, choix) range la réponse dans la feuille. Un « … » dans un texte = un trou que l'élève finit.
   Les réponses restent sur l'appareil : clé cap-devoirs-v1. */
const DVS=[],DVK='cap-devoirs-v1';
const DV=d=>DVS.push(d);
// La Défense d'abord : le plus urgent
const dvAll=()=>DVS.slice().sort((a,b)=>(a.rank||9)-(b.rank||9));
let DD={};try{DD=JSON.parse(localStorage.getItem(DVK)||'{}')||{}}catch(e){}
const dvSave=()=>{try{localStorage.setItem(DVK,JSON.stringify(DD))}catch(e){}};
const dvGet=id=>DVS.find(d=>d.id===id);
const dvD=id=>{const x=DD[id]||(DD[id]={});['a','ed','pos','done','x'].forEach(k=>x[k]=x[k]||{});return x};
const dvPlain=h=>String(h).replace(/<svg[\s\S]*?<\/svg>/g,' ').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
const dvList=L=>L.length<2?L.join(''):L.slice(0,-1).join(', ')+' et '+L[L.length-1];
const dvKey=(d,k)=>mGet(d.m).name+' : Devoir, '+d.name+(k==='own'?', mes phrases':', séance '+(k+1));
let DW=null;   // séance ouverte

/* ---------- cartes sur la page de la matière, adresses ---------- */
const dvCards=m=>{const L=dvAll().filter(d=>d.m===m);return L.length?`<h2 class="mh2">Mes devoirs à imprimer</h2><div class="mats" style="--c:${mGet(m).c}">${L.map(d=>{const n=d.seances.filter((_,k)=>dvD(d.id).done[k]).length;
  return `<button onclick="dvOpen('${d.id}')"><span class="i" aria-hidden="true">${d.icon}</span><span><b>${d.name}</b><small>${n===3&&!dvD(d.id).done.own?'✍️ Reste mes phrases':n===3?'✅ Prêt à imprimer':n?n+' séance'+(n>1?'s':'')+' sur 3':dvDue(d)||d.sub}</small></span></button>`}).join('')}</div>`:''};
// dans l'agenda : les devoirs à imprimer, sans date, tant que la feuille n'est pas prête
// due (facultatif) : date à rendre, affichée jusqu'au jour dit
const dvDue=d=>{const n=pfDn(d.due);return n!=null&&n>=dayNum()?'📅 '+pfShort(n)+', '+pfIn(n):''};
const dvLeft=d=>d.seances.filter((_,k)=>!dvD(d.id).done[k]).length+(dvD(d.id).done.own?0:1);
const dvAgenda=()=>`<h2 class="mh2">Mes devoirs à imprimer</h2>${dvAll().map(d=>{const n=dvLeft(d);return `<button class="pf-row" style="--c:${mGet(d.m).c}" onclick="dvOpen('${d.id}')"><span class="i">${d.icon}</span><span class="x"><b>${d.name}</b><small>${dvDue(d)||'🎒 '+mGet(d.m).name} · ${n?n===1?'reste 1 séance':'restent '+n+' séances':'prêt à imprimer'}</small></span><span class="pf-tag ${n?'':'near'}">${n?'Je fais':'🖨️'}</span></button>`}).join('')}`;
function dvRoute(b,c){
  const d=dvGet(String(b||'').replace(/^devoir-/,''));if(!d||!/^devoir-/.test(b))return false;
  if(c==='feuille')dvSheet(d.id);else if(c==='phrases')owStart(d.id);else if(/^[123]$/.test(c||''))dvStart(d.id,c-1);else dvOpen(d.id);return true;
}
function dvOpen(id){
  const d=dvGet(id),D=dvD(id),M=mGet(d.m),k=d.seances.findIndex((_,i)=>!D.done[i]);DW=null;
  mPush(M.slug+'/devoir-'+id);pfFrom=d.m;
  pfShow('mat',`<div class="mhd" style="--c:${M.c}"><button class="back" onclick="mSubj('${d.m}')" aria-label="Retour">⬅️</button><span class="i" aria-hidden="true">${d.icon}</span><h1>${d.name}</h1></div>
  ${dvDue(d)?`<p class="dvlb">À rendre : ${dvDue(d)}</p>`:''}<button class="pf-go" onclick="${k<0?(D.done.own?`dvSheet('${id}')`:`owStart('${id}')`):`dvStart('${id}',${k})`}">${k<0&&!D.done.own?`✍️ Mes phrases à moi${D.pos.own?' : je continue':''}`:k<0?'🖨️ Ma feuille à imprimer':`▶ Séance ${k+1}${D.pos[k]?' : je continue':''}`}</button>
  <div class="cms" style="--c:${M.c}">${d.seances.map((s,i)=>`<div class="${i===k?'now':''}"><span class="i" aria-hidden="true">${D.done[i]?'✅':s.icon}</span><div><b>${i+1}. ${s.name}</b><small>${s.sub}</small><button onclick="dvStart('${id}',${i})">${D.done[i]?'🔁 Je refais':D.pos[i]?'▶ Je continue':'▶ Je commence'}</button></div></div>`).join('')}
  <div class="${k<0&&!D.done.own?'now':''}"><span class="i" aria-hidden="true">${D.done.own?'✅':'✍️'}</span><div><b>4. Mes phrases à moi</b><small>Je les remets dans l’ordre, je les complète, je les écris</small>${k<0?`<button onclick="owStart('${id}')">${D.done.own?'🔁 Je refais':D.pos.own?'▶ Je continue':'▶ Je commence'}</button>`:'<small>Après les 3 séances</small>'}</div></div>
  <div class="${k<0&&D.done.own?'now':''}"><span class="i" aria-hidden="true">🖨️</span><div><b>Ma feuille</b><small>Mes réponses, comme sur la feuille du prof</small><button onclick="dvSheet('${id}')">👀 Je regarde ma feuille</button></div></div></div>
  <details class="pf-det"><summary>👪 Pour l’adulte à côté</summary><div class="pf-c cmt">${d.tip}<p>Les réponses restent sur cet appareil : il faut imprimer depuis le même.</p></div></details>`,{again:()=>dvOpen(id)});
}

/* ---------- déroulé d'une séance ---------- */
function dvStart(id,k){
  const d=dvGet(id),D=dvD(id);let s=d.seances[k];
  if(k==='own'){s=owSeance(d,D);if(!s.steps.length){dvOpen(id);return}}
  if(D.done[k])D.pos[k]=0;
  mPush(mGet(d.m).slug+'/devoir-'+id+'/'+(k==='own'?'phrases':k+1));pfFrom=d.m;
  DW={d,D,k,s};dvGo(Math.min(D.pos[k]||0,DW.s.steps.length-1));
}
function dvGo(i){
  if(i>=DW.s.steps.length){dvEnd();return}
  const t=DW.t=Object.assign({},DW.s.steps[i]);
  DW.D.pos[DW.k]=i;dvSave();DW.i=i;DW.tries=0;DW.end=false;DW.msg='';DW.sel=[];DW.no=[];DW.play=null;DW.n=0;DW.bank=null;DW.peek=0;DW.cmp=0;
  if(t.opts)DW.mix=shuffle(t.opts.map((_,x)=>x));
  if(t.type==='sort')DW.ord=t.fix?t.items.map((_,x)=>x):shuffle(t.items.map((_,x)=>x));
  if(t.type==='order')DW.mix=shuffle(t.items.map((_,x)=>x));
  // un rangement commencé reprend où il en était
  if(t.type==='sort'){const w=DW.D.x.sort;if(w&&w.k===DW.k&&w.i===i&&w.ord.length===t.items.length&&w.n<w.ord.length){DW.ord=w.ord;DW.n=w.n}}
  dvDraw(true);
}
const dvNext=()=>DW.i<DW.s.steps.length-1?dvGo(DW.i+1):dvEnd();
// une réponse retouchée par l'élève n'est jamais écrasée
function dvPut(sel){const t=DW.t;if(!t.put)return;const r=t.put(DW.D.a,sel,DW.D.x)||{};for(const k in r)if(!DW.D.ed[k]||!DW.D.a[k])DW.D.a[k]=r[k];dvSave()}
const dvClip=(v,s,e,lab)=>DW.play===s?coFrame([v[0],v[1],v[2],v[3],'',s,e]):`<button class="cov" onclick="DW.play=${s};stopSay();dvDraw()"><span aria-hidden="true">▶</span><b>${lab}</b><small>${esc(v[1])} · ${esc(v[2])}</small></button>`;
function dvBody(t){
  const D=DW.D,E=DW.end;
  if(t.type==='video')return dvClip(t.v,t.from,t.to,'Je regarde')+`<a class="coy" href="https://www.youtube.com/watch?v=${t.v[0]}&t=${t.from}s" target="_blank" rel="noopener noreferrer">Ouvrir sur YouTube</a>`;
  if(t.type==='pick')return `<div class="mxp">${DW.mix.map(x=>`<button class="${E&&x===0?'good':DW.no.includes(x)?'no':''}" onclick="dvTap(${x})" ${E||DW.no.includes(x)?'disabled':''}>${t.opts[x]}</button>`).join('')}</div>`;
  if(t.type==='multi')return `<div class="mxp">${DW.mix.map(x=>`<button aria-pressed="${DW.sel.includes(x)}" class="${E&&!t.free&&t.ok.includes(x)?'good':''}" onclick="dvTog(${x})" ${E?'disabled':''}>${t.opts[x]}</button>`).join('')}</div>`;
  if(t.type==='proofs')return t.groups.map((g,gi)=>`<h2 class="dvg">${g[0]}</h2><div class="mxp c2">${g[1].map((o,x)=>`<button aria-pressed="${DW.sel[gi]===x}" onclick="DW.sel[${gi}]=${x};dvDraw()">${o}</button>`).join('')}</div>`).join('');
  if(t.type==='order'){const left=DW.mix.filter(x=>!DW.sel.includes(x));return `${t.draw?t.draw(DW.sel):''}<ol class="mxput">${DW.sel.map((x,n)=>`<li><button onclick="DW.sel.splice(${n},1);DW.msg='';dvDraw()" ${E?'disabled':''}><i>${n+1}</i>${t.items[x]}</button></li>`).join('')||'<li class="e">Je touche dans l’ordre.</li>'}</ol><div class="mxleft">${left.map(x=>`<button onclick="DW.sel.push(${x});DW.msg='';dvDraw()">${t.items[x]}</button>`).join('')}</div>`}
  if(t.type==='sort'){
    const it=E?null:t.items[DW.ord[DW.n]],col=t.cols.map((c,ci)=>`<button onclick="dvSort(${ci})" ${E||DW.no.includes(ci)?'disabled':''} class="${DW.no.includes(ci)?'no':''}">${c}</button>`).join('');
    return `${t.draw?t.draw(it,DW.ord.slice(0,DW.n).map(x=>t.items[x])):''}${it?`<p class="dvit" aria-live="polite">${it[0]} ${spk(dvPlain(it[0]))}</p><div class="mxp c2 dvco">${col}</div><p class="pf-s dvn">${DW.n+1} sur ${t.items.length}</p>`:''}
    ${DW.n?`<div class="dvt" style="--n:${t.cols.length}">${t.cols.map((c,ci)=>`<div><b>${dvPlain(c)}</b>${DW.ord.slice(0,DW.n).filter(x=>t.items[x][1]===ci).map(x=>`<span>${t.items[x][0]}</span>`).join('')}</div>`).join('')}</div>`:''}`}
  if(t.type==='compare')return dvCmp(t.before,t.after,t.lab,t.src);
  if(t.type==='town'){const T=D.x.town;return `<div class="dvtw"><input class="pf-in" id="dv-town" autocomplete="off" aria-label="Le nom de ma commune" placeholder="Ma commune" onkeydown="if(event.key==='Enter')dvTown()"><button class="pf-b" onclick="dvTown()">🔎 Je cherche</button></div><div id="dv-tl" role="status"></div>${T?`<p class="dvit">${esc(T.n)} (${esc(T.d)})</p>`+dvCmp(dvWms('ORTHOIMAGERY.ORTHOPHOTOS.1950-1965',T),dvWms('ORTHOIMAGERY.ORTHOPHOTOS',T),['Vers 1960','Aujourd’hui'],'Photos aériennes : IGN'):''}`}
  if(t.type==='gaps')return owGaps(t);if(t.type==='recall')return owRecall(t);
  if(t.type==='stop')return '<div class="pf-c ok"><span class="pf-ic">☕</span><b class="t">Mes phrases sont gardées.</b><p class="pf-s">Je peux m’arrêter ici, ou continuer.</p></div>';
  if(t.type==='write'){const v=D.a[t.key]||'';return `<textarea class="pf-in dvta" id="dv-ta" rows="7" aria-label="Ma réponse" oninput="dvType(this.value)">${esc(v)}</textarea><div id="dv-w">${dvWatch(v)}</div>`}
  return '';
}
function dvWatch(v){
  const t=DW.t,l=v.toLowerCase();
  return `${v.includes('…')?'<p class="mxm">✏️ Il reste un trou : <b>…</b> Je l’efface et j’écris la fin avec mes mots.</p>':''}${t.words?`<p class="dvwo">${t.words.map(w=>{const ok=l.includes(w[1]||w[0]);return `<span class="${ok?'ok':''}">${ok?'✔ ':''}${w[0]}</span>`}).join('')}</p>`:''}`;
}
function dvType(v){DW.D.a[DW.t.key]=v;DW.D.ed[DW.t.key]=1;dvSave();$('dv-w').innerHTML=dvWatch(v)}
const dvReady=t=>t.type==='gaps'?owFull(t):t.type==='multi'?DW.sel.length>0:t.type==='order'?DW.sel.length===t.items.length:t.type==='proofs'?t.groups.every((_,g)=>DW.sel[g]!=null):true;
function dvDraw(first){
  const {t,s,i,k,d}=DW,N=s.steps.length,R=t.r||[0,N],M=mGet(d.m),chk=!DW.end&&['multi','order','proofs','gaps'].includes(t.type),nxt=DW.end||['video','compare','write','town','stop'].includes(t.type),q=t.q;
  const wait=t.type==='town'&&!DW.D.x.town;
  pfShow('mx',`<div class="mxh"><button class="back" onclick="${i?`dvGo(${i-1})`:`dvOpen('${d.id}')`}" aria-label="Retour">⬅️</button><div class="mxd dvd" role="img" aria-label="Étape ${i-R[0]+1} sur ${R[1]}">${s.steps.map((_,x)=>x<R[0]||x>=R[0]+R[1]?'':`<i class="${x<i||x===i&&DW.end?'on':x===i?'now':''}" style="--c:${M.c}"></i>`).join('')}</div></div>
  ${t.lb?`<p class="dvlb">${t.lb}</p>`:''}<div class="pf-h"><h1 class="mxq">${coNb(q)}</h1>${spk(dvPlain(q)+(t.opts?'. '+DW.mix.map(x=>dvPlain(t.opts[x])).join('. '):''))}</div>
  ${t.see||''}<div id="mx-z">${dvBody(t)}</div>
  <div role="status">${DW.msg?coNb(DW.msg):''}</div>
  ${t.clip&&!DW.end?`<div class="dvcl">${dvClip(t.clip[0],t.clip[1],t.clip[2],'Je revois le passage')}</div>`:''}
  ${chk?`<button class="pf-go" onclick="dvCheck()" ${dvReady(t)?'':'disabled'}>${t.free||t.type==='proofs'?'C’est mon choix':'Je vérifie'}</button>`:''}
  ${nxt?`<button class="pf-go" onclick="dvNext()" ${wait?'disabled':''}>${i<N-1?'Suite ➡':'✔ Terminer'}</button>`:''}
  ${wait?`<button class="pf-b soft" onclick="dvGo(${i+(t.skip||1)})">Je le ferai plus tard</button>`:''}
  <button class="pf-b soft" onclick="dvOpen('${d.id}')">⏸️ Pause : c’est gardé</button>`,{focus:true,again:()=>dvDraw(),keep:!first});
  if(first&&S.auto)say(dvPlain(q));
  if(DW.end){const n=app.querySelector('.pf-go');n&&n.scrollIntoView({block:'nearest'})}
}
function dvOk(why){DW.end=true;beepOkS();DW.msg=`<div class="mxm ok"><b>✅ Oui.</b> ${why||''}</div>`}
function dvNo(hint,why,show){
  if(++DW.tries<2){DW.msg=`<div class="mxm"><b>🔎 Pas encore.</b> ${hint}</div>`;return false}
  show();DW.end=true;DW.msg=`<div class="mxm"><b>👀 On regarde ensemble.</b> ${why}</div>`;return true;
}
const dvNote=()=>{const t=DW.t;if(t.key)DW.msg+=`<div class="dvfe"><small>Sur ma feuille :</small>${esc(DW.D.a[t.key]||'')}</div>`};
function dvTap(x){
  const t=DW.t;if(DW.end)return;let e=true;
  if(x===0)dvOk(t.why);else{DW.no.push(x);e=dvNo(t.hint,t.why,()=>{})}
  if(e){dvPut();dvNote()}dvDraw();
}
function dvTog(x){const k=DW.sel.indexOf(x);if(k>=0)DW.sel.splice(k,1);else DW.sel.push(x);DW.msg='';dvDraw()}
function dvCheck(){
  const t=DW.t;let e=true;
  if(t.type==='gaps'){owCheck();return}
  if(t.type==='proofs'||t.free){dvPut(DW.sel.slice());dvNext();return}
  const good=t.type==='order'?DW.sel.every((x,i)=>t.items[x]===t.items[i]):DW.sel.length===t.ok.length&&DW.sel.every(x=>t.ok.includes(x));
  if(good)dvOk(t.why);else e=dvNo(t.hint,t.why,()=>{DW.sel=t.type==='order'?t.items.map((_,i)=>i):t.ok.slice()});
  if(e){dvPut(DW.sel.slice());dvNote()}dvDraw();
}
function dvSort(ci){
  const t=DW.t,it=t.items[DW.ord[DW.n]];
  if(it[1]!==ci&&!DW.no.length){DW.no.push(ci);DW.msg=`<div class="mxm"><b>🔎 Pas encore.</b> ${it[2]||t.hint}</div>`;dvDraw();return}
  DW.msg=it[1]===ci?'':`<div class="mxm"><b>👀</b> ${dvPlain(it[0])} : ${dvPlain(t.cols[it[1]])}.</div>`;
  DW.no=[];DW.n++;
  DW.D.x.sort=DW.n<t.items.length?{k:DW.k,i:DW.i,n:DW.n,ord:DW.ord}:null;dvSave();
  if(DW.n>=t.items.length){dvOk(t.why);dvPut()}
  dvDraw();
}
function dvEnd(){
  const {d,D,k}=DW,was=D.done[k];D.done[k]=1;D.pos[k]=0;dvSave();if(!was||!pfDay().done.includes(dvKey(d,k)))pfDone(dvKey(d,k),d.icon);
  const all=d.seances.every((_,i)=>D.done[i]),own=k==='own';
  pfShow('mx',`${pfHead('Séance finie ✔','Séance finie.')}
  <div class="pf-c ok"><span class="pf-ic" aria-hidden="true">${d.icon}</span><b class="t">${DW.s.name}</b><p class="pf-s">${own?'Ma feuille est écrite avec mes phrases.':all?'Il reste à écrire mes phrases à moi.':'Mes réponses sont gardées pour la feuille.'}</p></div>
  <button class="pf-go" onclick="${own?`dvSheet('${d.id}')`:`dvOpen('${d.id}')`}">${own?'🖨️ Ma feuille à imprimer':'J’arrête là'}</button>
  ${own?'':`<button class="pf-b" onclick="dvSheet('${d.id}')">👀 Je regarde ma feuille</button>`}`,{focus:true,again:()=>dvOpen(d.id)});
}

/* ---------- deux photos, un curseur ---------- */
const dvCmp=(b,a,lab,src)=>`<div class="dvcp" style="--x:50%"><img src="${esc(a)}" alt="${lab[1]}" onerror="this.closest('.dvcp').classList.add('ko')"><img class="b" src="${esc(b)}" alt="${lab[0]}" onerror="this.closest('.dvcp').classList.add('ko')"><i></i><span class="l">${lab[0]}</span><span class="r">${lab[1]}</span><p>Les photos ne s’affichent pas. Il faut Internet.</p></div>
  <input class="dvrg" type="range" min="0" max="100" value="50" aria-label="Je glisse pour comparer" oninput="this.previousElementSibling.style.setProperty('--x',this.value+'%')"><p class="pf-s dvn">⬅️ Je glisse le bouton ➡️ · ${src}</p>`;
const dvWms=(l,T)=>{const h=.017,w=h/Math.cos(T.y*Math.PI/180)*1.6;return `https://data.geopf.fr/wms-r/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&STYLES=&CRS=EPSG:4326&FORMAT=image/${/1950/.test(l)?'png':'jpeg'}&WIDTH=1000&HEIGHT=625&LAYERS=${l}&BBOX=${[T.y-h,T.x-w,T.y+h,T.x+w].map(v=>v.toFixed(5)).join(',')}`};
let dvTL=[];
async function dvTown(){
  const n=$('dv-town').value.trim(),z=$('dv-tl');if(n.length<2)return;z.innerHTML='<p>Je cherche…</p>';
  try{
    const r=await fetch('https://geo.api.gouv.fr/communes?fields=nom,centre,codeDepartement&boost=population&limit=5&nom='+encodeURIComponent(n));if(!r.ok)throw 0;
    dvTL=(await r.json()).filter(c=>c.centre).map(c=>({n:c.nom,d:c.codeDepartement,x:c.centre.coordinates[0],y:c.centre.coordinates[1]}));
    z.innerHTML=dvTL.length?`<div class="mxp">${dvTL.map((c,i)=>`<button onclick="dvTownSet(${i})">${esc(c.n)} (${esc(c.d)})</button>`).join('')}</div>`:'<p class="mxm">Je ne trouve pas. Je vérifie l’orthographe.</p>';
  }catch(e){z.innerHTML='<p class="mxm">Pas de réponse. Je vérifie Internet et je recommence.</p>'}
}
function dvTownSet(i){DW.D.x.town=dvTL[i];dvSave();dvDraw()}

/* ---------- la feuille : même ordre et mêmes lignes que celle du prof ---------- */
const dvLines=(t,n,tip)=>`<div class="dvl" style="--l:${n}">${tip?`<aside><b>👍 Point méthode</b>${tip}</aside>`:''}${coNb(esc(t||'')).replace(/…/g,'<u></u>')}</div>`;
function dvSheet(id){
  const d=dvGet(id),D=dvD(id),A=D.a,miss=d.seances.findIndex((_,i)=>!D.done[i]);DW=null;
  mPush(mGet(d.m).slug+'/devoir-'+id+'/feuille');pfFrom=d.m;
  const hole=x=>x.qs.some(q=>typeof A[q.key]==='string'&&A[q.key].includes('…'));
  pfShow('mx',`<div class="dvtop"><div class="mxh"><button class="back" onclick="dvOpen('${id}')" aria-label="Retour">⬅️</button><h1 class="cot">${d.sheets.length>1?'Mes feuilles':'Ma feuille'}</h1></div>
  ${miss>=0?`<p class="mxm">Il reste la séance ${miss+1}. Les lignes vides se remplissent aussi au stylo.</p>`:D.done.own?'':`<p class="mxm">✍️ Avant d’imprimer, j’écris mes phrases à moi.</p><button class="pf-go" onclick="owStart('${id}')">✍️ Mes phrases à moi</button>`}</div>
  ${d.sheets.map((s,n)=>`<div class="dvtop"><button class="${miss<0&&!D.done.own?'pf-b soft':'pf-go'}" onclick="dvPrint(${n})">🖨️ J’imprime : ${s.by}</button>
   ${hole(s)?'<p class="mxm">✏️ Il reste un trou à finir, ici ou au stylo.</p>':''}
   <details class="pf-det dvch"><summary>✏️ Je change une réponse</summary>${s.qs.filter(q=>!q.table).map(q=>`<label class="dvla"><b>Question ${q.n}</b><textarea class="pf-in" rows="3" onchange="dvEdit('${id}','${q.key}',this.value)">${esc(A[q.key]||'')}</textarea></label>`).join('')}<button class="pf-b" onclick="dvSheet('${id}')">✔ Je mets à jour la feuille</button></details></div>
   <div class="dvsheets"><article class="dvsheet" style="--k:${s.c};--h:${s.h||'7.6mm'}">
   <header><div class="dvfl"><b>${s.ch}</b><span>${s.cht}</span></div>${dvArc(s)}<div class="no">Nom :<u></u>Date :<u></u></div></header>
   ${s.doc?s.doc(D):''}
   <div class="rb"><svg viewBox="0 0 300 34" aria-hidden="true"><path d="M0 10h40v24H0l14-12zM300 10h-40v24h40l-14-12z" fill="${s.c}" opacity=".7"/><rect x="24" width="252" height="27" fill="${s.c}"/><text x="150" y="19">JE RÉPONDS AUX QUESTIONS</text></svg></div>
   <div class="bx2">${s.qs.map(q=>`<section><i>${q.n}</i><p>${q.q}</p>${q.table?dvTable(q,A[q.key]):dvLines(A[q.key],q.l,q.tip)}</section>`).join('')}</div></article></div>`).join('')}
  <div class="dvtop"><p class="pf-s dvn">Après : je vérifie avec la correction, puis je fais valider par le prof.</p></div>`,{focus:true,again:()=>dvSheet(id)});
}
// une impression par fiche : les autres sont masquées
function dvPrint(n){stopSay();app.querySelectorAll('.dvsheets').forEach((x,i)=>x.classList.toggle('off',i!==n));window.print()}
let dvAn=0;
const dvArc=s=>{const k='dva'+(++dvAn);return `<svg class="ti" viewBox="0 0 420 122" role="img" aria-label="${esc(s.title.join(' '))}, ${s.at}"><path d="M2 66l64-8 18 34-20 24-46 4 14-28zM418 66l-64-8-18 34 20 24 46 4-14-28z" fill="${s.c}" opacity=".7"/><path d="M36 48Q210-20 384 48L362 98Q210 42 58 98Z" fill="${s.c}"/><path id="${k}" d="M44 63Q210 -2 376 63" fill="none"/><path id="${k}b" d="M50 82Q210 20 370 82" fill="none"/><text><textPath href="#${k}" startOffset="50%">${s.title[0]}</textPath></text><text><textPath href="#${k}b" startOffset="50%">${s.title[1]}</textPath></text><text class="at" x="210" y="98">${s.at}</text></svg>`};
function dvEdit(id,k,v){const D=dvD(id);D.a[k]=v;D.ed[k]=1;dvSave()}
const dvTable=(q,v)=>{const R=Math.max(9,...(v||[]).map(c=>c.length));return `<table><thead><tr>${q.table.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>${Array.from({length:R},(_,r)=>`<tr>${q.table.map((_,c)=>`<td><span>${esc(v&&v[c]&&v[c][r]||'')}</span></td>`).join('')}</tr>`).join('')}</tbody></table>`};
