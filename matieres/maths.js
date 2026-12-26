/* Maths et sciences : voir et manipuler avant de calculer */
const fr=n=>String(Math.round(n*1000)/1000).replace('.',',');
AT('mat',{id:'pourcentage',icon:'🍫',name:'Je vois un pourcentage',sub:'Je colorie les bonnes parts',make(i){
  const four=i===1&&Math.random()<.6,n=four?4:10,N=rnd1(four?[40,80,120,200]:[50,60,80,200,300]),part=N/n,k=i===0?rnd1([2,3]):four?rnd1([1,3]):rnd1([4,6,7]),p=k*100/n;
  if(i===2)return {type:'type',ok:part*k,q:`Combien font ${p} % de ${N} ?`,unit:'',top:`<div class="mxbar" aria-hidden="true">${Array.from({length:n},(_,x)=>`<button tabindex="-1" disabled style="background:${x<k?'#F0B7B9':'#fff'}">10 %</button>`).join('')}</div><div class="mxsc"><span>0</span><span>${N}</span></div>`,
    hint:`Une part, c’est 10 % : ${N} ÷ 10 = ${fr(part)}. Il y a ${k} parts.`,why:`${fr(part)} × ${k} = ${fr(part*k)}.`};
  return {type:'pick',multi:true,q:`Je colorie ${p} % de ${N} colis.`,items:Array.from({length:n},()=>i===0?fr(part):''),lab:Array.from({length:n},(_,x)=>'part '+(x+1)),ok:Array.from({length:k},(_,x)=>x),just:s=>s.length===k,
    wrap:B=>`<div class="mxbar">${B.join('')}</div><div class="mxsc"><span>0 %</span><span>${n===4?'4 parts de 25 %':'10 parts de 10 %'}</span><span>100 %</span></div>`,
    hint:`Chaque part vaut ${100/n} %. Il en faut ${p} %.`,why:`${k} part${k>1?'s':''} de ${fr(part)} : ${p} % de ${N} = ${fr(part*k)} colis.`}}});
AT('mat',{id:'couches',icon:'🧱',name:'Je remplis une palette',sub:'Combien de couches ?',make(i){
  const w=rint(3,4),d=rint(2,3),c=w*d,k=i===0?2:rint(3,5);
  return {type:'step',min:0,max:7,ok:k,unit:'',q:`Je dois charger <b>${c*k} colis</b>. Combien de couches ?`,top:`<div class="mxcard">Une couche : ${w} × ${d} = <b>${c} colis</b></div>`,
    draw:v=>`<div class="mxlay" role="img" aria-label="${v} couches">${Array.from({length:v},()=>`<div>${'<i></i>'.repeat(w)}</div>`).join('')}</div>`,
    hint:`Je compte de ${c} en ${c} : ${c}, ${c*2}, ${c*3}… jusqu’à ${c*k}.`,why:`${c} × ${k} = ${c*k} colis. Donc ${k} couches.`}}});
AT('mat',{id:'convertir',icon:'⚖️',name:'Je change d’unité',sub:'Multiplier ou diviser ?',make(i){
  const x=draw('conv'+Math.min(i,1),i===0?[['2 kg','g','× 1 000','2 000 g','un gramme est plus petit qu’un kilo : il en faut plus'],['3 m','cm','× 100','300 cm','un centimètre est plus petit qu’un mètre : il en faut plus'],['4 h','min','× 60','240 min','une minute est plus petite qu’une heure : il en faut plus']]
   :[['5 000 g','kg','÷ 1 000','5 kg','un kilo est plus grand qu’un gramme : il en faut moins'],['250 cm','m','÷ 100','2,5 m','un mètre est plus grand qu’un centimètre : il en faut moins'],['1,5 t','kg','× 1 000','1 500 kg','un kilo est plus petit qu’une tonne : il en faut plus'],['120 min','h','÷ 60','2 h','une heure est plus grande qu’une minute : il en faut moins'],['0,5 L','mL','× 1 000','500 mL','un millilitre est plus petit qu’un litre : il en faut plus']]);
  const inv=(x[2][0]==='×'?'÷':'×')+x[2].slice(1),oth=x[2].includes('1 000')?'× 100':'× 1 000';
  return one({q:`${x[0]} = ? ${x[1]}<br>Je fais quoi ?`,say:`${x[0]}, en ${x[1]}. Je fais quoi ?`,hint:'La nouvelle unité est plus petite ? Il en faut plus : je multiplie. Plus grande ? Je divise.',why:`${x[0]} ${x[2]} = ${x[3]}, car ${x[4]}.`},[x[2],inv,oth])}});
AT('mat',{id:'produits',icon:'🧪',name:'Je lis un produit dangereux',sub:'Le pictogramme et le bon geste',make(){
  const x=draw('prod',[['🔥','inflammable','Je l’éloigne des flammes'],['☠️','toxique','Je ne respire pas, je ne touche pas'],['🧪','corrosif','Je mets des gants : il attaque la peau'],['🐟','dangereux pour l’environnement','Je ne le jette pas dans la nature'],['💥','explosif','J’évite les chocs et la chaleur']]);
  const all=['Je l’éloigne des flammes','Je ne le jette pas dans la nature','Je mets des gants : il attaque la peau','J’évite les chocs et la chaleur'].filter(a=>a!==x[2]&&!(x[0]==='💥'&&a.includes('flammes'))&&!(x[0]==='🔥'&&a.includes('chaleur'))&&!(x[0]==='☠️'&&a.includes('gants')));
  return one({q:'Quel est le bon geste ?',top:`<div class="mxcard" style="text-align:center"><span style="font-size:64px;line-height:1.2">${x[0]}</span></div>`,hint:`Ce pictogramme veut dire : ${x[1]}.`,why:`Produit ${x[1]}. ${x[2]}. Les consignes sont sur l’étiquette et la fiche de sécurité.`},[x[2]].concat(shuffle(all).slice(0,2)))}});
AT('mat',{id:'proportion',icon:'📦',name:'Je cherche pour 1',sub:'Combien pèsent 7 cartons ?',make(i){
  const u=rnd1([2,3,4,5,6]),a=rint(2,5),b=a+rint(1,4),x=rnd1([['cartons','kg','pèsent'],['rouleaux','€','coûtent']]);
  if(i===0)return {type:'type',ok:u,unit:x[1],q:`${a} ${x[0]} ${x[2]} ${a*u} ${x[1]}. Et 1 seul ?`,hint:`Je partage ${a*u} en ${a} : ${a*u} ÷ ${a}.`,why:`${a*u} ÷ ${a} = ${u} ${x[1]} pour 1.`};
  return {type:'type',ok:b*u,unit:x[1],q:`${a} ${x[0]} ${x[2]} ${a*u} ${x[1]}. Et ${b} ${x[0]} ?`,top:i===1?`<div class="mxcard">Pour 1 : ${a*u} ÷ ${a} = <b>${u} ${x[1]}</b></div>`:'',hint:`D’abord pour 1 : ${u} ${x[1]}. Ensuite, × ${b}.`,why:`${u} × ${b} = ${b*u} ${x[1]}.`}}});
AT('mat',{id:'surface',icon:'📐',name:'Surface et volume',sub:'Je compte les carrés, puis les couches',make(i){
  const w=rint(3,6),h=rint(2,4),k=rint(2,3),g=`<div class="cxg"><div style="grid-template-columns:repeat(${w},1fr);max-width:${w*46}px">${'<i></i>'.repeat(w*h)}</div><p>${w} m × ${h} m</p></div>`;
  if(i<2)return {type:'type',ok:w*h,unit:'m²',q:i?`Une zone de ${w} m sur ${h} m. Quelle surface ?`:'Combien de carrés de 1 m² ?',top:i?'':g,hint:`${h} lignes de ${w} carrés : ${w} × ${h}.`,why:`${w} × ${h} = ${w*h} m².`};
  return {type:'type',ok:w*h*k,unit:'m³',q:`Un bloc de ${w} m × ${h} m × ${k} m. Quel volume ?`,top:`<div class="mxcard">Une couche : ${w} × ${h} = <b>${w*h}</b></div>`,hint:`${w*h} par couche, et ${k} couches.`,why:`${w*h} × ${k} = ${w*h*k} m³.`}}});
AT('mat',{id:'duree',icon:'⏱️',name:'Je finis à quelle heure ?',sub:'Heures et minutes',make(i){
  const H=rint(7,15),m=rnd1([20,30,40,50]),r=60-m,d=i===0?r:r+rnd1([10,20,30]),f=n=>Math.floor(n/60)+' h'+(n%60?' '+String(n%60).padStart(2,'0'):''),e=H*60+m+d;
  return one({q:`Il est ${H} h ${m}. J’ai ${d} minutes de travail. Je finis à…`,hint:`Jusqu’à ${H+1} h, il y a ${r} minutes.`,why:`${r} minutes pour arriver à ${H+1} h${d>r?`, puis encore ${d-r} minutes`:''} : ${f(e)}.`},[f(e),f(e+10),f(e+60)])}});
