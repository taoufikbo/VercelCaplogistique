# HANDOFF – Mon CAP Logistique

Prompt de reprise pour une nouvelle session (Claude ou développeur). À coller en début de session.
Dernière mise à jour : 2026-12-02 (section « Depuis le 13 octobre » ajoutée ; le reste date du 13/10).

```
Tu reprends le projet « Mon CAP Logistique », un site de révision pour des élèves de CAP Opérateur logistique
(public : adolescents qui lisent peu, avec difficultés de lecture ou d'attention). Réponds en français, de façon
courte et concrète : une action à la fois, listes courtes.

## Dépôt et déploiement
- Dépôt : GitHub taoufikbo/VercelCaplogistique, branche main (cloné en local).
- Un seul fichier index.html (HTML+CSS+JS, ~265 Ko, sans dépendance : pas de lib ni de police externe).
- Un push sur main redéploie Vercel automatiquement.
- Sites : https://vercelcaplogistique.vercel.app et https://www.moncaplogistique.fr (domaine OVH, DNS OK).
- Ancienne version intacte sur /legacy/ (copie de index.backup.html) : ne pas la modifier.
- Le propriétaire veut qu'on pousse directement sur main, sans branche.
- HANDOFF.md est exclu du déploiement par .vercelignore ; il reste lisible sur GitHub (dépôt public) :
  n'y mettre ni secret, ni donnée personnelle.

## Pièges Git / réseau
- Le réseau de l'utilisateur impose parfois un proxy qui échoue (erreur 407). Utiliser :
  git -c http.proxy= -c https.proxy= fetch|pull|push
- Le propriétaire (compte taoufikbo) ou une autre session pousse aussi sur main : faire `git fetch`, lire
  `git log origin/main`, puis rebase/merge AVANT de coder et avant chaque push. Ne jamais forcer.
  Une branche refonte-pedago existe.
- Pas de Node ni de Playwright installés sur la machine : les tests du dossier tests/ ne s'y exécutent pas.

## Méthode de test (à recréer, le dossier temporaire de session est effacé)
Chrome headless : "C:\Program Files\Google\Chrome\Application\chrome.exe" --headless=new --disable-gpu
--virtual-time-budget=200000 --dump-dom. Principe : copier index.html, y injecter un script qui s'exécute 700 ms
après le chargement, écrire les résultats dans un <pre id=res>, lire le DOM. Les captures en 390 px se font en
plaçant la page dans une iframe de 390 px (Chrome refuse les fenêtres < 500 px).
Contrôle de base : jouer les 89 jeux en répondant juste (pick(q.ok) ; pour les questions tapées, q.type :
mettre q.answers[0] dans #ti puis checkTyped()), ouvrir les 124 fiches, zéro erreur console.

## Architecture (index.html)
- État S en localStorage, clé "mouad-cap-ol-v1" : NE PAS CHANGER (les étoiles des élèves en dépendent). save().
- Données : BLOCS (9 matières) > seqs (37 cours) > slides (fiches) et games > qs (questions).
  Question : icon, text, opts, ok, why (+ hint, story, hear…). Les ids de jeux doivent rester stables.
- Écrans : home, openBloc, openSeq, fiche, play/showQ/pick/feedback/finish, refView, glossaire,
  recompenses, carte.
- Menu rond générique : ringHtml(cfg) (accueil, matière, cours).
- Voix : say/spk. Rythme calme : calm(), pace(), hold().
- Travail du propriétaire (commits du 11/10) : mission du jour, mémoire par question (QIDX, recordQ, Leitner),
  tickets et récompenses réelles validées par un adulte (S.rw), bonus bowling/cinéma, régulation
  (reg, cur.lean/assist). Ne pas casser ; ses tests utilisent QIDX sans compteurs figés.
- Ajouts de la session précédente : indices limités à 3 par jeu (armHint, hintsLeft) ; jeu « J'écris » par cours
  (genEcrire : recopier, dictée, compléter, calculer ; questions q.type='type', showTyped/checkTyped) ;
  bonus tirs au but et mémo (miniPen, miniMemo, branchés dans S.rw.bonus) ; récap « Je retiens » en fin de jeu
  (recapHtml) ; 35 schémas SVG générés (SCH, buildSchema) ; vue « Carte » en graphe (carteHtml, gLayout,
  GT/GS ; interrupteur Cercle/Carte sur l'accueil, S.view) ; glossaire (26 termes) ; humeur/conseil/badges ;
  réglages d'affichage (bouton Aa).
- Leçon apprise : les collisions de noms de classes CSS ont déjà cassé deux écrans (.aim, .mb).
  Avant d'ajouter une classe, vérifier avec grep qu'elle n'existe pas.

## Contraintes de conception
Peu de texte, pictogrammes, voix 🔊 sur chaque texte, boutons ≥ 44 px, couleurs douces, pas de chronomètre ni
de classement (rythme calme), récompenses sobres. Le drapeau britannique est dessiné en SVG (constante UK)
car Windows n'affiche pas les emojis drapeaux ; éviter 🇫🇷 et 🇪🇺 en emoji.

## Depuis le 13 octobre (relevé dans git log, non retesté)
- 14/10 : calendrier réel (semaine sur l'accueil, vue mensuelle, jours d'étude) et alternance des formats dans les séances.
- 02/12 : espace parents avec une section Accompagnement et la fiche de cycle ; la fiche de cycle s'affiche en cartes sur téléphone. Le dossier `accompagnement/` est apparu à la racine.
- 16/12 : fiche de cycle multi-fiches (clé localStorage `fiche-cycle-fiches-v2`, reprise automatique de l'ancienne clé `fiche-cycle-parents-v1`, laissée intacte), « Mes fiches » (ouvrir, dupliquer, supprimer), « Nouveau cycle → » (jalon atteint : objectif vidé ; presque/pas encore : objectif repris), export/import en fichier .json. Prochaine étape envisagée : espace de suivi en ligne pour l'équipe enseignante.
- Les notes « Pas de Node ni de Playwright » et « Rien n'a été testé sur un vrai téléphone » ci-dessous datent du 13/10 : à revérifier.

## Espace de suivi en ligne (branche prototype-suivi, pas encore en production)
- api/suivi.js : une fonction Vercel. Un espace pour Mouad = lien secret (?e=…) + UN code partagé par la famille
  et les enseignants (choix du 16/12 : pas de rôles), envoyé dans l'en-tête X-Suivi-Code, jamais dans l'adresse.
  Chaque nouvel espace reçoit une fiche d'exemple inventée (bouton « Voir l'exemple rempli »).
  Pour aller plus loin (plusieurs élèves, vrais comptes) : base de données + création de compte par mail.
  Fiches modifiées champ par champ, sous verrou ; blocage 15 min après 20 codes faux.
- api/_store.js : Redis par REDIS_URL (base « Redis » du Marketplace Vercel, dépendance npm redis@4.7.1),
  ou Upstash par KV_REST_API_URL / KV_REST_API_TOKEN, sinon fichier .data/ (local).
  Sur Vercel sans Redis, l'API répond « Stockage non configuré » plutôt que de perdre des données.
- Création d'un espace (/suivi/) : demande la clé SUIVI_ADMIN_KEY ; sur Vercel sans clé, création désactivée.
- vercel.json : fonctions à Paris (cdg1), noindex et no-referrer sur /suivi, /accompagnement et /api.
- Tester en local : `node dev/server.js` (port 8766). Tests de l'API : `node dev/test-suivi.js`
  (variables BASE et ADMIN). Faux Redis (REST sur 8799, RESP sur 8798) : `node dev/mock-upstash.js`.
- Données : prénom, objectifs, critères, cases, point de la semaine. Rien de médical.

### Mise en production (à faire par le propriétaire)
1. Fait le 16/12 : base Redis du Marketplace reliée au projet (variable REDIS_URL, Production et Preview).
2. Variable d'environnement SUIVI_ADMIN_KEY (Production et Preview), saisie par le propriétaire.
3. Pousser la branche prototype-suivi → déploiement de preview ; y lancer dev/test-suivi.js puis essayer à l'écran.
4. Fusion dans main seulement après accord explicite du propriétaire.

## Plateforme d'étude (branche plateforme, 23/12, pas en production)
- plateforme.js + plateforme.css, chargés après index.html : ils remplacent l'accueil et enveloppent home, finish,
  finishMission, setView et updBar. Le moteur de jeu et tous les contenus restent dans index.html.
- Modules : Aujourd'hui (2 choses au plus), Évaluations (séances à J-10, J-6, J-3, J-1), Devoirs (3 étapes),
  M'entraîner, Je bloque, Réussites, Parents et profs. Études : accompagnement/etudes.html.
- lecture.js : bouton Aa (lettres espacées, syllabes en couleurs, fond, écran calme actif d'office). Les syllabes sont
  colorées par un MutationObserver sur #app ; anglais, sigles et textes clairs exclus.
- Données : clé cap-plateforme-v1. Chaque champ est daté (f) ; fusion champ par champ avec l'action agenda
  de api/suivi.js quand l'appareil a déjà ouvert l'espace de suivi (lien et code).
- L'ancien accueil complet reste accessible : M'entraîner > « Parcours, carte, calendrier et le reste ».
- Piège : index.html déclare beaucoup de noms globaux courts (P, S, T, R…) ; préfixer par pf.

## Limites connues, non testées
- Rien n'a été testé sur un vrai téléphone (clavier mobile, pincement, survol souris).
- Les textes (fiches, glossaire, schémas, objectifs) ont été rédigés avec l'aide d'une IA et n'ont pas été
  relus par un enseignant.
- Le domaine moncaplogistique.fr peut être bloqué par certains réseaux d'entreprise (domaine récent) ;
  l'adresse vercelcaplogistique.vercel.app sert de secours.

## Prochaine étape proposée (non commencée)
Prototyper « Remets les étapes dans l'ordre » en les touchant (données déjà présentes dans 9 jeux dont les
réponses sont « Étape n : X »), puis un jeu de construction de palette, puis un calculateur visuel.
Backlog plus lointain : exercices à manipuler, comptes élèves + synchronisation, pipeline e-mail → IA →
brouillon validé par l'enseignant (nécessite d'abord de sortir le contenu de index.html vers des fichiers JSON),
tableau de suivi enseignant.

Commence par : git fetch, lire git log, vérifier que le site répond, puis demande quelle étape faire.
```

## Accueil par matière (branche `matieres`, 26/12/2026)

- Accueil : 8 carrés, un par matière. Barre du bas : Matières | Agenda. Pas de points ni de tickets.
- `matieres/cadre.js` : accueil, page d'une matière, agenda, adresses (`#maths`, `#maths/pourcentage`, `#agenda`), moteur des ateliers.
- Un fichier par matière (`matieres/maths.js`…). Un atelier = `AT('mat',{id,icon,name,sub,make(i)})`, 3 tâches de plus en plus libres. Une erreur : un indice. Deux erreurs : la réponse est montrée.
- La liste des matières et leurs cours est dans `MAT` (plateforme.js). `MAT_OLD` reprend les évaluations déjà notées avec les anciens identifiants.
- Transverse (plateforme.js) : agenda, séances de préparation, devoirs, « Je bloque », réussites, parents et profs. Ancien accueil complet : Agenda > Plus > Parents et profs.
- Page d'une matière : ses devoirs et évaluations en haut, ajout direct (`pfNew('t','mat')`), ateliers, cours, puis « Déjà fait ». `pfFrom` garde la matière d'où l'on vient pour y revenir. Mêmes données que l'agenda général.
- Fiches de cours à deux : `matieres/cours.js` (moteur) et `matieres/maths-cours.js` (10 notions). Ajouter une matière = `CO('fra',{…})` ; la page de la matière affiche alors « Je comprends, à deux ». Vidéos dans `CXV`, chargées seulement au toucher (youtube-nocookie), avec début et fin.
- Module « fonction linéaire » : `matieres/maths-lineaire.js`. Un module = `COM.push({m,id,steps,test,words,tip,more})` ; ses fiches et ateliers portent `mod:'id'` et n'apparaissent que dans la page du module (`#maths/module-lineaire`, moteur `coMod` dans `cours.js`). Atelier : `n` = nombre de questions, `hold:true` = on touche puis on vérifie.
- Scènes 3D : `matieres/trois-d.js` (moteur WebGL sans bibliothèque, une seule toile réutilisée) et `matieres/trois-d-lineaire.js` (`T3S.balance`, `partage`, `chariot`, `piles`). Une fiche avec `d3:'nom'` commence par « Je manipule » ; `see` reste le dessin de secours (sans WebGL) et d'impression. Dans un atelier : `t.d3=[nom, options]`. Rien ne bouge sans un toucher ; « animations réduites » du système va droit au résultat.
- Devoirs à imprimer : `matieres/devoirs.js` (moteur) et `matieres/histoire-devoirs.js` (Paris et Bussy, La Défense, port du Havre), `matieres/histoire-maritime.js` (mondialisation maritime, carte Natural Earth). Un devoir = `DV({m,id,seances:[3],sheets:[…]})`, adresses `#histoire/devoir-havre`, `/1` à `/3`, `/feuille`. Une impression par fiche (`dvPrint(n)`), A4, une page chacune. Réponses gardées sur l'appareil seulement (clé `cap-devoirs-v1`). Croquis redessiné ; photos IGN (licence ouverte) ; recherche de commune par geo.api.gouv.fr. Ne pas publier les scans du manuel.
- `matieres/phrases.js` : étape « Mes phrases à moi » entre les séances et l'impression (ordre, mots clés, écriture de mémoire), clé de séance `own`, adresse `/phrases`. Nouveau devoir : ajouter ses mots clés dans `OW_K`.
