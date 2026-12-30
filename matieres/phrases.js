/* « Mes phrases à moi » : avant d'imprimer, l'élève s'approprie les réponses de sa feuille.
   Par tours de 3 questions : remettre la phrase dans l'ordre, compléter les mots clés, puis la réécrire de mémoire.
   C'est une séance de plus (clé 'own'), fabriquée à partir de SES réponses ; rien de ce qui est déjà fait n'est effacé :
   la phrase de départ reste dans D.x.mod, sa version va dans D.a (et D.ed, donc jamais écrasée).
   OW_K[question] = [idées attendues (variantes séparées par |), autres mots à trouver dans les trous]. */
const OW_K={
 h1:[['de Gaulle'],['création']],h2:[['La Défense'],['Europe']],h3:[['3 millions|trois millions|3000000'],['bureaux']],h4:[['1958'],['construction']],
 h5:[['tour Montparnasse|Montparnasse'],['économique']],h6:[['Mitterrand'],['Grande Arche']],h7:[['Jean Nouvel|Nouvel'],['architecte']],
 h8:[['300 mètres|300|301|trois cents','abandonné|pas été construite|pas construite|jamais'],['tour Signal']],h9:[['statue'],['soldats','1870']],
 f1:[['circulation maritime|maritime'],['contrôleurs']],f2:[['capteurs météo|capteur|météo'],['port']],f3:[['vent'],['contrôlent']],f4:[['30 000|30000|trente mille'],['personnes']],
 f5:[['gros bateaux|bateau|navire'],['manœuvrer','vent']],f6:[['porte-conteneurs|porte conteneur|porte-container|porte container'],['port']],f7:[['1517'],['Havre']],f8:[['2,5 millions|2.5 million|deux millions'],['année']],
 f9:[['déchargent|decharge'],['conteneurs','bateaux']],f10:[['cavaliers|cavalier'],['machines']],f11:[['72 km/h|72'],['vent']],f12:[['trains|train','camions|camion'],['destination']],
 e2:[['touristes|touriste|visite'],['monde entier','monuments','musées','églises','spectacle']],e3:[['politique','économique','macrocéphale'],['culturel','sportif','transports']],
 g1:[['est de Paris|a l\'est','Seine-et-Marne|77'],['Île-de-France']],g2:[['champs|champ','étalement urbain|etale'],['village']],g3:[['RER A|RER|train','autoroute A4|autoroute'],['champs','ville nouvelle']],
 g4:[['aménagement|amenage','concerté|ensemble|discut'],['logements','écoles']],g5:[[],['années 1960','plus de','moins de']],
 m1:[['Asie'],['Shanghai','Singapour']],m2:[['Asie de l’Est|asie','Europe du Nord|europe','Amérique du Nord|amerique'],[]],m3:[['pirates|pirate'],['bateaux']],m4:[['océan Indien|indien','Méditerranée','océan Atlantique|atlantique'],['mer Rouge','canal de Suez']]};
const owN=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/œ/g,'oe').replace(/[’ʼ]/g,"'").replace(/[\s\u00a0\u202f]+/g,' ').replace(/(\d) (?=\d{3}\b)/g,'$1');
const owMiss=(k,v)=>(OW_K[k]?OW_K[k][0]:[]).filter(w=>!w.split('|').some(x=>owN(v).includes(owN(x)))).map(w=>w.split('|')[0]);
const owQs=d=>d.sheets.flatMap(s=>s.qs.filter(q=>!q.table));
const owSent=t=>t.split(/(?<=[.!?])\s+(?=[A-ZÀ-Ý«])/).filter(Boolean);
// la phrase de départ, sans le trou resté vide
const owClean=t=>owSent(String(t||'').trim()).filter(x=>!x.includes('…')).join(' ');
const owModels=(d,D)=>{const m=D.x.mod||(D.x.mod={});owQs(d).forEach(q=>{if(!m[q.key]){const c=owClean(D.a[q.key]);if(c.split(' ').length>2)m[q.key]=c}});return m};
// découpe en morceaux à remettre dans l'ordre ; jamais de coupure après un petit mot
const OW_S=/^(de|du|des|d|la|le|les|l|à|a|au|aux|et|en|un|une|par|pour|qui|que|dans|avec|sur|ne|n|se|s|y|est|sont|a|plus|ce|il|elle|on|été|environ|deux|trois|quatre|gros|grands?|petit|général|tour|d’une?|qu’on|c’est|n’a|s’est|«|:|\(?\d[\d,]*)$/i;
function owCut(t){
  const s=owSent(t);if(s.length>2)return s;
  const w=t.replace(/« /g,'«\u00a0').replace(/ ([»:;?!])/g,'\u00a0$1').split(' '),n=Math.max(2,Math.min(6,Math.round(w.length/3))),out=[];let c=[];
  w.forEach((x,i)=>{c.push(x);if(c.length>=w.length/n&&!OW_S.test(x)&&!(/^[A-ZÀ-Ý][^’]*$/.test(x)&&/^[A-ZÀ-Ý]/.test(w[i+1]||''))&&w.length-i-1>=2){out.push(c.join(' '));c=[]}});
  if(c.length)out.push(c.join(' '));return out;
}
// les trous : positions des mots clés dans la phrase
function owHoles(k,t){
  const H=[],K=OW_K[k]||[[],[]];
  K[0].concat(K[1]).map(w=>w.split('|')[0]).forEach(w=>{const i=t.indexOf(w);if(H.length<5&&i>=0&&!H.some(h=>i<h[0]+h[1].length&&h[0]<i+w.length))H.push([i,w])});
  return H.sort((a,b)=>a[0]-b[0]);
}
function owSeance(d,D){
  const m=owModels(d,D),Q=owQs(d).filter(q=>m[q.key]),steps=[],R=[];for(let i=0;i<Q.length;i+=3)R.push(Q.slice(i,i+3));
  if(R.length>1&&R[R.length-1].length===1)R[R.length-2].push(R.pop()[0]);
  R.forEach((g,r)=>{
    const st=[];
    g.forEach(q=>{const it=owCut(m[q.key]);if(it.length>1)st.push({type:'order',lb:'1. Je remets dans l’ordre',q:q.q,items:it,hint:'La majuscule est au début. Le point est à la fin.',why:m[q.key]})});
    g.forEach(q=>{const h=owHoles(q.key,m[q.key]);if(h.length)st.push({type:'gaps',lb:'2. Je trouve les mots clés',q:q.q,key:q.key,text:m[q.key],holes:h,why:m[q.key]})});
    g.forEach(q=>st.push({type:'recall',lb:'3. J’écris ma phrase',q:q.q,key:q.key,model:m[q.key]}));
    if(r<R.length-1)st.push({type:'stop',lb:'Pause possible',q:`Tour ${r+1} sur ${R.length} fini ✔`});
    const a=steps.length;st.forEach(x=>{x.r=[a,st.length];steps.push(x)});
  });
  return {icon:'✍️',name:'Mes phrases à moi',steps};
}
const owBank=t=>{   // les bons mots, plus deux intrus pris dans les autres questions
  const good=t.holes.map(h=>h[1]),oth=shuffle(DW.s.steps.filter(x=>x.type==='gaps'&&x.key!==t.key).flatMap(x=>x.holes.map(h=>h[1])).filter(w=>!good.includes(w)&&!owN(t.text).includes(owN(w))));
  return shuffle(good.concat([...new Set(oth)].slice(0,2)));
};
function owGaps(t){
  const B=DW.bank||(DW.bank=owBank(t)),E=DW.end;let h='',p=0;
  t.holes.forEach((x,i)=>{const s=DW.sel[i];h+=esc(t.text.slice(p,x[0]))+`<button class="owh ${E?'ok':''}" onclick="owOut(${i})" ${E||s==null?'disabled':''} aria-label="${s==null?'trou':esc(B[s])}">${E?esc(x[1]):s==null?'&nbsp;':esc(B[s])}</button>`;p=x[0]+x[1].length});
  return `<p class="owt">${h+esc(t.text.slice(p))}</p>${E?'':`<div class="mxp c2">${B.map((w,i)=>`<button onclick="owIn(${i})" ${DW.sel.includes(i)?'disabled class="no"':''}>${esc(w)}</button>`).join('')}</div>`}`;
}
function owIn(i){const n=DW.t.holes.findIndex((_,k)=>DW.sel[k]==null);if(n<0)return;DW.sel[n]=i;DW.msg='';dvDraw()}
function owOut(k){DW.sel[k]=null;DW.msg='';dvDraw()}
const owFull=t=>t.holes.every((_,k)=>DW.sel[k]!=null);
function owCheck(){
  const t=DW.t,bad=t.holes.map((h,k)=>DW.bank[DW.sel[k]]===h[1]?-1:k).filter(k=>k>=0);
  if(!bad.length)dvOk('');else if(!dvNo('Les mots bien placés restent. Je cherche les autres.','La phrase complète est en haut.',()=>{}))bad.forEach(k=>DW.sel[k]=null);
  dvDraw();
}
/* écrire de mémoire : la phrase se cache pendant qu'on écrit */
const owDr=()=>DW.D.x.dr||(DW.D.x.dr={});
function owRecall(t){
  const v=owDr()[t.key]||'';
  if(DW.peek)return `<div class="dvfe">${esc(t.model)}</div><button class="pf-go" onclick="DW.peek=0;dvDraw()">🙈 Je cache et j’écris</button>`;
  if(DW.cmp){const M=owMiss(t.key,v);return `<div class="dvfe owm"><small>✍️ Ma phrase</small>${esc(v)}</div><div class="dvfe"><small>La phrase de départ</small>${esc(t.model)}</div>
    ${M.length?`<p class="mxm">🔎 Dans ma phrase, je ne vois pas : <b>${M.map(esc).join(', ')}</b>.</p>`:'<p class="mxm ok"><b>✅ Toutes les idées y sont.</b></p>'}
    ${M.length?'<button class="pf-go" onclick="DW.cmp=0;dvDraw()">✏️ Je complète ma phrase</button>':''}<button class="${M.length?'pf-b':'pf-go'}" onclick="owKeep(1)">🖨️ Je mets MA phrase sur la feuille</button>${M.length?'':'<button class="pf-b" onclick="DW.cmp=0;dvDraw()">✏️ Je corrige ma phrase</button>'}<button class="pf-b soft" onclick="owKeep(0)">Je garde la phrase de départ</button>`}
  const w=t.model.split(' '),hl=t.model.length>170?owHoles(t.key,t.model).map(h=>h[1]):[];
  return `${hl.length?`<p class="dvwo">${hl.map(x=>`<span>${esc(x)}</span>`).join('')}</p>`:''}<textarea class="pf-in dvta owa" id="ow-ta" rows="4" lang="fr" spellcheck="true" aria-label="Ma phrase" placeholder="${esc(w.slice(0,2).join(' '))}…" oninput="owDr()[DW.t.key]=this.value;dvSave();$('ow-go').disabled=owShort(this.value)">${esc(v)}</textarea>
  <button class="pf-go" id="ow-go" onclick="DW.cmp=1;dvDraw(true)" ${owShort(v)?'disabled':''}>Je compare</button><button class="pf-b" onclick="DW.peek=1;dvDraw()">👀 Je revois la phrase</button>`;
}
const owShort=v=>v.trim().split(/\s+/).filter(Boolean).length<2;
function owKeep(mine){const {D,t}=DW;if(mine){D.a[t.key]=owDr()[t.key].trim();D.ed[t.key]=1}else D.a[t.key]=t.model;dvSave();dvNext()}
const owStart=id=>dvStart(id,'own');
