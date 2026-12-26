/* Anglais : écouter d'abord, parler ensuite */
const EN_W=[['📦','box','le carton'],['🚛','truck','le camion'],['🚜','forklift','le chariot élévateur'],['🏭','warehouse','l’entrepôt'],['🔥','fire','le feu'],['🚪','exit','la sortie'],['⚠️','danger','danger'],['🚭','no smoking','interdit de fumer'],['📄','delivery note','le bon de livraison'],['💦','wet floor','sol mouillé']];
AT('ang',{id:'ecoute',icon:'👂',name:'J’écoute et je touche',sub:'Un mot, une image',make(i){
  const w=draw('enw',EN_W),o=shuffle(EN_W.filter(x=>x!==w)).slice(0,i===0?1:3),L=[w].concat(o);
  return one({cls:'c2',hear:w[1],hl:'en',q:'Quelle image ?',hint:'J’écoute encore. Maintenant, je vois aussi le mot.',why:`${w[1]} = ${w[2]}. Je le répète à voix haute.`},L.map(x=>`<span class="em">${x[0]}</span>`))}});
const EN_D=[['Hello! I have a delivery for you.','Bonjour ! J’ai une livraison pour vous.',['Hello! Can I see the delivery note, please?','No smoking.','I am a student.'],'je demande le bon de livraison'],
 ['Where is the loading dock?','Où est le quai ?',['It’s dock number 3, over there.','My name is Sam.','Nice to meet you!'],'je montre le quai 3'],
 ['Where do I sign?','Où est-ce que je signe ?',['Please sign here.','Be careful!','The delivery is late.'],'signez ici, s’il vous plaît'],
 ['One box is damaged.','Un carton est abîmé.',['Thank you. I will write it on the delivery note.','Good night.','I like football.'],'je l’écris sur le bon de livraison'],
 ['Can you help me?','Pouvez-vous m’aider ?',['Yes, of course.','Exit.','It is Monday.'],'oui, bien sûr'],
 ['Sorry, I am late.','Désolé, je suis en retard.',['No problem.','Fire!','I am a truck.'],'pas de problème']];
AT('ang',{id:'chauffeur',icon:'🚛',name:'Je parle avec le chauffeur',sub:'Il parle anglais. Je réponds.',make(){
  const d=draw('end',EN_D);
  return one({hear:d[0],hl:'en',show:true,q:'Je réponds quoi ?',hint:`Il dit : « ${d[1]} »`,why:`« ${d[2][0]} » : ${d[3]}. Je le dis à voix haute.`},d[2])}});
AT('ang',{id:'dire',icon:'🗣️',name:'Je répète',sub:'Pas de faute possible ici',make(){
  const d=draw('ens',[['Hello! My name is…','Bonjour, je m’appelle…'],['I work in a warehouse.','Je travaille dans un entrepôt.'],['Nice to meet you!','Enchanté !'],['Be careful!','Attention !'],['Please sign here.','Signez ici, s’il vous plaît.']]);
  return {type:'pick',hear:d[0],hl:'en',show:true,items:['✔ Je l’ai dit à voix haute'],ok:[0],q:`« ${d[1]} »`,say:d[1],hint:'',why:'C’est en parlant qu’on apprend à parler.'}}});
