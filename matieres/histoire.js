/* Histoire-Géo : situer dans le temps et sur la carte */
const HI_D=[['🏰 La Révolution française',1789],['⛓️ La fin de l’esclavage en France',1848],['⚖️ La loi sur la laïcité',1905],['🏖️ Les premiers congés payés',1936],['🗳️ Le droit de vote des femmes',1944],['💶 L’euro en pièces et billets',2002],['🏅 Les Jeux de Paris',2024]];
AT('his',{id:'frise',icon:'⏳',name:'Je construis la frise',sub:'Du plus ancien au plus récent',make(i){
  let L;do{L=shuffle(HI_D).slice(0,i===0?3:4).sort((a,b)=>a[1]-b[1])}while(L.some((x,k)=>k&&x[1]-L[k-1][1]<(i<2?40:20)));
  return {type:'order',items:L.map(x=>x[0]),after:L.map(x=>x[1]),q:'Je commence par le plus ancien.',hint:`Le plus ancien : « ${L[0][0].replace(/^\S+ /,'')} », en ${L[0][1]}.`,why:L.map(x=>x[1]).join(', puis ')+'.'}}});
const HI_P=[['Le Havre',.1,49.5,'au nord-ouest, sur la Manche'],['Marseille',5.4,43.3,'au sud, sur la Méditerranée'],['Dunkerque',2.4,51,'tout au nord'],['Bordeaux',-.9,44.9,'au sud-ouest, près de l’Atlantique'],['Nantes – Saint-Nazaire',-2.1,47.3,'à l’ouest, sur l’Atlantique']];
const HI_O=[[2.5,51.05],[1.6,50.8],[1.5,50.1],[.1,49.6],[-1.2,49.4],[-1.3,49.7],[-1.9,49.7],[-1.5,48.6],[-3,48.8],[-4.7,48.4],[-4.3,47.8],[-2.5,47.4],[-1.2,46.2],[-1.2,44.7],[-1.7,43.4],[.5,42.8],[3.1,42.45],[3.1,43.1],[4.2,43.5],[5.4,43.25],[6.2,43.05],[7.5,43.8],[7,45.2],[6.8,46.3],[6.1,46.4],[7.5,47.6],[8.2,48.95],[6.4,49.45],[4.9,49.9],[4.1,50.3]];
const hiX=l=>(l+5.4)/14*400,hiY=l=>(51.6-l)/9.6*400;
AT('his',{id:'ports',icon:'⚓',name:'Je place les ports',sub:'Les marchandises arrivent par la mer',make(i){
  const x=draw('port',HI_P.slice(0,3).concat(i?HI_P.slice(3):[]));
  return {type:'pick',items:HI_P.map((_,k)=>k+1),lab:HI_P.map((_,k)=>'point '+(k+1)),pos:HI_P.map(p=>`left:${hiX(p[1])/4}%;top:${hiY(p[2])/4}%`),ok:[HI_P.indexOf(x)],q:`Où est <b>${x[0]}</b> ?`,
    wrap:B=>`<div class="mxmap"><svg viewBox="0 0 400 400" aria-hidden="true"><rect width="400" height="400" rx="16" fill="#D3E6F2"/><polygon points="${HI_O.map(p=>hiX(p[0]).toFixed(0)+','+hiY(p[1]).toFixed(0)).join(' ')}" fill="#F5E3BF" stroke="#8A5A2B" stroke-width="3" stroke-linejoin="round"/></svg>${B.join('')}</div>`,
    hint:`${x[0]} est ${x[3]}.`,why:`${x[0]} est ${x[3]}.`}}});
AT('his',{id:'valeurs',icon:'🤝',name:'Quelle valeur ?',sub:'Liberté, égalité, fraternité, laïcité',make(){
  const V=['Liberté','Égalité','Fraternité','Laïcité'],D=['je peux penser, parler et choisir','les mêmes droits pour tous','on s’entraide','l’État est neutre, chacun croit ou non'];
  const x=draw('val',[['À l’entrepôt, un homme et une femme ont le même salaire pour le même travail.',1],['Je donne mon avis dans un journal.',0],['L’équipe récolte des repas pour des familles.',2],['À la mairie, l’agent ne montre pas sa religion.',3],['Chacun choisit son métier.',0],['La loi est la même pour tout le monde.',1],['Je donne mon sang.',2],['L’école publique accueille tout le monde, croyant ou non.',3]]);
  return {type:'pick',cls:'c2',items:V,ok:[x[1]],q:x[0],hint:V.map((v,k)=>v+' : '+D[k]).join('. ')+'.',why:`${V[x[1]]} : ${D[x[1]]}.`}}});
