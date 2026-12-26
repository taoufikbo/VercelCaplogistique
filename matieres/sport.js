/* Sport : on bouge, l'écran guide */
const SP_M=[['🚶','Je marche sur place'],['🙆','Je fais des cercles avec les épaules'],['🦵','Je monte les genoux, doucement'],['🪑','Je m’assois et je me lève, lentement'],['🌬️','Je respire : j’inspire, je souffle']];
let SP=null;
AT('eps',{id:'bouger',icon:'🏃',name:'Je bouge 2 minutes',sub:'Un échauffement guidé, debout',open(){SP={i:0,s:20,on:false};spDraw()}});
function spDraw(){
  const m=SP_M[SP.i];
  pfShow('mx',`${pfHead(m[1],m[1],"mSubj('eps')")}<div class="mxbig" id="sp-b" style="--p:${SP.s*5}%">${m[0]}</div><p class="pf-s" style="text-align:center;margin-bottom:14px"><b id="sp-s">${SP.s} secondes</b><br>${SP.i+1} sur ${SP_M.length}. J’arrête si j’ai mal.</p>
  <button class="pf-go" onclick="spGo()">${SP.on?'⏸ Pause':SP.i||SP.s<20?'▶ Je continue':'▶ C’est parti'}</button><button class="pf-b soft" onclick="spSkip()">Mouvement suivant</button>`,{focus:true,again:()=>{SP.on=false;spDraw()}});
  if(SP.on)pfTimer=setInterval(()=>{if(--SP.s<=0){spSkip();return}const b=$('sp-b');if(b){b.style.setProperty('--p',SP.s*5+'%');$('sp-s').textContent=SP.s+' secondes'}},1000);
}
function spGo(){SP.on=!SP.on;spDraw();if(SP.on&&S.auto)say(SP_M[SP.i][1])}
function spSkip(){SP.s=20;if(++SP.i>=SP_M.length){MX.good=0;mxEnd();return}spDraw();if(S.auto)say(SP_M[SP.i][1])}
let PU=null;
AT('eps',{id:'pouls',icon:'❤️',name:'Je mesure mon pouls',sub:'15 secondes, puis un petit calcul',open(){PU={s:15,on:false,v:18,end:false};puDraw()}});
function puDraw(){
  pfShow('mx',`${pfHead(PU.end?'Combien de battements ?':'Deux doigts sur le poignet',PU.end?'Combien de battements as-tu comptés ?':'Je pose deux doigts sur le poignet. Je compte les battements pendant 15 secondes.',"mSubj('eps')")}
  ${PU.end?`<div class="mxst"><button onclick="PU.v=Math.max(5,PU.v-1);puDraw()" aria-label="Moins">−</button><b>${PU.v}</b><button onclick="PU.v=Math.min(60,PU.v+1);puDraw()" aria-label="Plus">+</button></div><div class="mxcard" style="text-align:center">${PU.v} × 4 = <b>${PU.v*4} battements par minute</b></div><p class="pf-s" style="margin-bottom:14px">Je refais la mesure après avoir bougé : ça monte, c’est normal.</p><button class="pf-go" onclick="MX.good=0;mxEnd()">✔ C’est noté</button>`
  :`<div class="mxbig" id="pu-b" style="--p:${PU.s/15*100}%">${PU.on?PU.s:'❤️'}</div>${PU.on?'<p class="pf-s" style="text-align:center">Je compte…</p>':'<button class="pf-go" onclick="PU.on=true;puDraw()">▶ Je compte</button>'}`}`,{focus:true,again:()=>{PU.on=false;PU.s=15;puDraw()}});
  if(PU.on&&!PU.end)pfTimer=setInterval(()=>{if(--PU.s<=0){PU.end=true;puDraw();return}const b=$('pu-b');if(b){b.textContent=PU.s;b.style.setProperty('--p',PU.s/15*100+'%')}},1000);
}
AT('eps',{id:'arbitre',icon:'🟨',name:'Je suis l’arbitre',sub:'Fair-play ou pas ?',make(){
  const x=draw('arb',[['Un joueur aide un adversaire à se relever.',0,'Il respecte l’adversaire.'],['Un joueur crie sur l’arbitre.',1,'On accepte la décision, même si on n’est pas d’accord.'],['Un joueur dit : « Non, c’est moi qui ai touché la balle. »',0,'Il est honnête, même si ça l’arrange pas.'],['Une équipe se moque des perdants.',1,'On respecte les adversaires, qu’on gagne ou qu’on perde.'],['Un remplaçant encourage son équipe.',0,'Encourager, c’est jouer aussi.'],['Un joueur fait semblant d’être blessé.',1,'C’est tricher.']]);
  return {type:'pick',cls:'c2',items:['<span class="em">🤝</span>Fair-play','<span class="em">🟨</span>Pas fair-play'],ok:[x[1]],q:x[0],hint:'Est-ce qu’il respecte les autres et les règles ?',why:x[2]}}});
