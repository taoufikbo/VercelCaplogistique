/* Français : des textes courts et vrais, à lire, à construire, à dire */
const FR_M=[[['Bonjour,'],['Samir','Qui'],['décharge le camion','Quoi'],['au quai 3','Où'],['à 14 h.','Quand']],
 [['Demain matin,','Quand'],['Léa','Qui'],['prépare la commande urgente','Quoi'],['dans l’allée B.','Où']],
 [['Attention :'],['depuis ce matin,','Quand'],['le sol est mouillé','Quoi'],['devant le quai 2.','Où']],
 [['À 10 h,','Quand'],['toute l’équipe','Qui'],['se retrouve','Quoi'],['dans la salle de pause.','Où']],
 [['Karim','Qui'],['range les palettes vides','Quoi'],['derrière l’entrepôt','Où'],['avant midi.','Quand']]];
const FR_K={Qui:['👤','la personne'],Quoi:['❓','ce qui se passe'],Où:['📍','le lieu'],Quand:['⏰','le moment']};
AT('fra',{id:'message',icon:'💬',name:'Je lis le message du chef',sub:'Je trouve l’information',make(i){
  const m=draw('msg',FR_M),ks=m.map(x=>x[1]).filter(Boolean),k=i===0?rnd1(ks.filter(x=>x==='Où'||x==='Quand')):rnd1(ks),txt=m.map(x=>x[0]).join(' ');
  return {type:'pick',items:m.map(x=>x[0]),ok:[m.findIndex(x=>x[1]===k)],q:`${FR_K[k][0]} ${k} ?`,say:txt+' Question : '+k+' ?',wrap:B=>`<div class="mxcard mxmsg">${B.join(' ')}</div>`,
    hint:`« ${k} », c’est ${FR_K[k][1]}. J’écoute le message encore une fois.`,why:`${k} ? « ${m.find(x=>x[1]===k)[0].replace(/[.,]$/,'')} ». C’est ${FR_K[k][1]}.`}}});
AT('fra',{id:'phrase',icon:'🧩',name:'Je construis la phrase',sub:'Je touche les mots dans l’ordre',make(i){
  const s=draw('phr'+(i?1:0),i===0?['Je range|la palette|en haut.','Le camion|arrive|au quai.','Je mets|mes gants|de sécurité.']:['Le chauffeur|signe|le bon|de livraison.','Je préviens|mon responsable|avant|de partir.','Hier,|j’ai appris|à filmer|une palette.','Il manque|deux cartons|dans|cette livraison.']).split('|');
  return {type:'order',flow:true,num:false,items:s,q:'Je remets la phrase dans l’ordre.',empty:'…',hint:'La majuscule est au début. Le point est à la fin.',why:`« ${s.join(' ')} »`}}});
AT('fra',{id:'ecrire',icon:'📱',name:'J’écris au chef',sub:'Un message clair et poli',make(i){
  const x=draw('sms',[['Je serai en retard',['Bonjour, le bus est en panne. J’arrive à 8 h 20. Merci.','Bus en panne lol','Je viens plus tard.'],'Il dit bonjour, la raison et l’heure.'],
   ['Je suis malade',['Bonjour, je suis malade aujourd’hui. J’envoie le certificat ce soir. Merci.','Je viens pas.','Coucou, à demain peut-être !'],'Il dit bonjour, la raison et la suite.'],
   ['Il manque un colis',['Bonjour, il manque 1 colis sur la livraison de 9 h. Que dois-je faire ?','Y a un souci.','C’est pas ma faute.'],'Il dit ce qui manque, quand, et il demande quoi faire.'],
   ['Je veux un stage',['Bonjour, je suis en CAP logistique. Je cherche un stage en février. Merci.','Vous prenez des stagiaires ou pas ?','Salut, je veux un stage.'],'Il se présente, il dit ce qu’il cherche et quand.']]);
  return one({q:`${x[0]}. Quel message j’envoie ?`,hint:'Un bon message : bonjour, l’information précise, merci ou une question.',why:x[2]+' Maintenant, je le lis à voix haute.'},x[1])}});
AT('fra',{id:'petitsmots',icon:'✏️',name:'Les petits mots qui piègent',sub:'a ou à ? et ou est ?',make(){
  const x=draw('pm',[['Il ___ un gilet jaune.','a','à','avait','Il avait un gilet : ça marche, donc « a ».'],['Je vais ___ l’entrepôt.','à','a','avait','Je vais avait l’entrepôt : ça ne marche pas, donc « à ».'],['Le quai ___ libre.','est','et','était','Le quai était libre : ça marche, donc « est ».'],['Un carton ___ une palette.','et','est','était','Un carton était une palette : ça ne va pas, donc « et ».'],['Ils ___ fini.','ont','on','avaient','Ils avaient fini : ça marche, donc « ont ».'],['Les colis ___ lourds.','sont','son','étaient','Les colis étaient lourds : ça marche, donc « sont ».'],['Il met ___ casque.','son','sont','étaient','Il met étaient casque : ça ne marche pas, donc « son ».']]);
  return one({cls:'c2',q:x[0].replace('___','<u>&nbsp;?&nbsp;</u>'),say:x[0].replace('___','blanc'),hint:`J’essaie avec « ${x[3]} ». Si la phrase marche, c’est le verbe.`,why:x[4]},[x[1],x[2]])}});
