/* Affichage : aides à la lecture (espacement, syllabes en couleurs, fond) et à l'attention (écran calme).
   Chargé après plateforme.js. Réglages dans PD.rd, sur cet appareil seulement. */
const pfRd=()=>PD.rd||(PD.rd={});
const pfCalmScr=()=>pfRd().calm!==false;   // écran calme : actif d'office

/* ---------- syllabes ---------- */
const SY_V='aàâäeéèêëiîïoôöuùûüyœæ',SY_PAIR=/^(?:[bcfgp]l|[bcdfgptv]r|ch|ph|th|gn|qu|gu)$/;
function syCut(word){
  const w=word.toLowerCase(),n=w.length,isV=i=>SY_V.includes(w[i])&&!(w[i]==='y'&&i>0&&i<n-1&&SY_V.includes(w[i-1])&&SY_V.includes(w[i+1]))
    &&!(w[i]==='u'&&/[qg]/.test(w[i-1]||'')&&SY_V.includes(w[i+1]||'-'));
  // noyaux : suites de voyelles, coupées sur un hiatus (ré-aliser, ma-ïs)
  const nu=[];
  for(let i=0;i<n;i++){
    if(!isV(i))continue;
    const last=nu[nu.length-1],hia=/[éïë]/.test(w[i])&&w[i-1]!=='i'&&w[i-1]!=='u'||(w[i-1]==='é'&&!(w[i]==='e'));
    if(last&&last[1]===i-1&&!hia)last[1]=i;else nu.push([i,i]);
  }
  if(nu.length<2)return [word];
  const cut=[];
  for(let k=1;k<nu.length;k++){
    const a=nu[k-1][1]+1,b=nu[k][0],c=b-a;
    if(c<=1)cut.push(a);
    else cut.push(SY_PAIR.test(w.slice(b-2,b))?b-2:b-1);
  }
  // e muet final : pa-lette, mar-chan-dises
  const l=nu[nu.length-1];
  if(l[0]===l[1]&&w[l[0]]==='e'&&/^e?s?$/.test(w.slice(l[0]))&&l[0]>nu[nu.length-2][1]+1)cut.pop();
  const out=[];let p=0;cut.forEach(x=>{out.push(word.slice(p,x));p=x});out.push(word.slice(p));
  return out;
}
const SY_W=/((?:\p{L}{1,3}['’])?)(\p{L}+)/gu;
function syHtml(t){
  let out='',p=0;
  for(const m of t.matchAll(SY_W)){
    out+=esc(t.slice(p,m.index));p=m.index+m[0].length;
    if(m[2].length>1&&m[2]===m[2].toUpperCase()){out+=esc(m[0]);continue}      // sigles : BL, FIFO, EPI
    const s=syCut(m[2]);s[0]=m[1]+s[0];
    out+=s.map((x,i)=>`<pf-${i%2?'b':'a'}>${esc(x)}</pf-${i%2?'b':'a'}>`).join('');
  }
  return out+esc(t.slice(p));
}
// couleurs seulement sur un fond clair, où elles restent bien lisibles
const syLum=c=>{const m=c.match(/[\d.]+/g);return m&&(m.length<4||+m[3]>.5)?m[0]*.3+m[1]*.59+m[2]*.11:null};
function syOk(el){
  for(let e=el;e;e=e.parentElement){const l=syLum(getComputedStyle(e).backgroundColor);if(l!=null)return l>195&&syLum(getComputedStyle(el).color)<130}
  return true;
}
const syEn=()=>ctx.bid==='ang'||!!(cur&&!ctx.pf&&cur.qs&&cur.qs[cur.i]&&QIDX.has(cur.qs[cur.i].id)&&QIDX.get(cur.qs[cur.i].id).b.id==='ang');
function syColor(root,force){
  if(!force&&(!pfRd().syl||syEn()))return;
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),L=[];
  while(w.nextNode()){const n=w.currentNode,e=n.parentElement;if(e&&/\p{L}{2}/u.test(n.data)&&!e.closest('pf-w,svg,textarea,select,script,.dvsheet'))L.push(n)}
  L.forEach(n=>{if(!syOk(n.parentElement))return;const s=document.createElement('pf-w');s.innerHTML=syHtml(n.data);n.replaceWith(s)});
}
function syClear(root){root.querySelectorAll('pf-w').forEach(s=>{const p=s.parentNode;s.replaceWith(document.createTextNode(s.textContent));p.normalize()})}
new MutationObserver(ms=>{if(!pfRd().syl)return;ms.forEach(m=>m.addedNodes.forEach(n=>{
  if(!n.isConnected)return;
  if(n.nodeType===3){if(n.parentElement&&!n.parentElement.closest('pf-w'))syColor(n.parentElement)}
  else if(n.nodeType===1&&!n.closest('pf-w'))syColor(n);
}))}).observe(app,{childList:true,subtree:true});

/* ---------- application ---------- */
const PF_BGS=[['','Crème','#F3EFE6'],['w','Blanc','#FFFFFF'],['b','Bleu pâle','#E6EFF7'],['g','Vert pâle','#E8F1E6']];
const _applyDisplay=applyDisplay;applyDisplay=function(){
  _applyDisplay();const r=pfRd(),c=document.body.classList;
  c.toggle('pf-sp',!!r.sp);c.toggle('pf-calm',pfCalmScr());
  PF_BGS.forEach(b=>{if(b[0])c.toggle('pf-bg-'+b[0],r.bg===b[0])});
};
const _confetti=confetti;confetti=function(x,y,n){if(!pfCalmScr())_confetti(x,y,n)};
function pfRdSet(k,v){pfRd()[k]=v;pfSave();if(k==='syl'){if(v)syColor(app);else syClear(app)}applyDisplay();renderAa()}

renderAa=function(){
  const a=$('aa'),y=a.scrollTop,open=!!a.querySelector('details[open]'),z=S.size||0,r=pfRd();
  const B=(on,js,t)=>`<button class="ab" aria-pressed="${!!on}" onclick="${js}">${t}</button>`,R=(...x)=>`<div class="row">${B(...x)}</div>`;
  a.innerHTML=`<h3><span>👓 Mon affichage</span>${spk('Mon affichage. J’essaie, et je garde ce qui m’aide à lire.')}<button class="x" onclick="closeAa()" aria-label="Fermer">✖</button></h3>
  <p class="pf-prev" id="pf-prev">Le cariste décharge les marchandises avec son transpalette.</p>
  <div class="al">Pour mieux lire</div>
  <div class="seg">${B(z===0,'setSize(0)','<span style="font-size:15px">Normal</span>')}${B(z===1,'setSize(1)','<span style="font-size:18px">Grand</span>')}${B(z===2,'setSize(2)','<span style="font-size:20px">Très grand</span>')}</div>
  ${R(r.sp,`pfRdSet('sp',${!r.sp})`,'<span>↔️</span><span>Lettres espacées</span>')}
  ${R(r.syl,`pfRdSet('syl',${!r.syl})`,'<span>🎨</span><span>Syllabes en couleurs</span>')}
  <div class="al">La couleur du fond</div>
  <div class="pf-bgs">${PF_BGS.map(b=>`<button aria-pressed="${(r.bg||'')===b[0]}" aria-label="${b[1]}" style="background:${b[2]}" onclick="pfRdSet('bg','${b[0]}')"></button>`).join('')}</div>
  <div class="al">Pour rester concentré</div>
  ${R(pfCalmScr(),`pfRdSet('calm',${!pfCalmScr()})`,'<span>🧘</span><span>Écran calme</span>')}
  ${R(calm(),'toggleCalm()','<span>🐢</span><span>Rythme calme</span>')}
  <details ${open?'open':''}><summary>Autres réglages</summary>
  ${R(S.slow,"tog('slow');renderAa()",'<span>🗣️</span><span>Voix lente</span>')}
  ${R(S.fx,"tog('fx');renderAa()",'<span>🎵</span><span>Sons du jeu</span>')}
  ${R(S.hc,"toggleDisp('hc')",'<span>◐</span><span>Contraste fort</span>')}
  ${R(pace()==='self','togglePace()','<span>⏱️</span><span>Je réponds dès que je suis prêt</span>')}
  ${R(false,'resetDisp()','<span>↩️</span><span>Remettre comme avant</span>')}
  ${resetHtml()}</details>`;
  const pv=$('pf-prev');pv.classList.toggle('sp',!!r.sp);if(r.syl)syColor(pv,true);
  a.scrollTop=y;
};
const _resetDisp=resetDisp;resetDisp=function(){PD.rd={};pfSave();syClear(app);_resetDisp()};
applyDisplay();syColor(app);
