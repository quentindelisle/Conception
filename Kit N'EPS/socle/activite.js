/* =====================================================================
   ACTIVITÉ — le SEUL fichier qui change d'une appli N'EPS à l'autre.
   Tout le reste (socle.js, outils.js, styles.css, lib/) est le socle commun.
   Exemple fourni : Biathlon 5 s (CA1), proche de l'appli de Quentin Delisle
   et Gwilherm Rocher, pour montrer toutes les possibilités du socle.
   ===================================================================== */
window.APP_CONFIG = {
  /* ---------- Identité ---------- */
  id: 'biathlon5s-exemple',          // NE JAMAIS CHANGER après diffusion : sépare les données et filtre les QR
  name: 'Biathlon 5 s',              // titre (barre du haut, écran d'accueil)
  short: 'Biathlon 5s',              // nom sous l'icône (14 caractères max.)
  sub: 'CA1 · Course de 5 s et lancer long',
  author: 'Quentin Delisle et Gwilherm Rocher',   // signature en bas à droite
  color: '#204DB9',                  // bleu du site EPS académique (barre du haut, boutons)
  accent: '#2C9468',                 // vert du site EPS académique (repères)
  version: '1.4.0',                  // à augmenter à chaque mise en ligne (sw.js : CACHE)
  url: '',                           // adresse en ligne si on la connaît déjà ; sinon l'enseignant la saisit une fois
                                     // (Espace enseignant → QR d'accès) et un QR est créé pour les tablettes élèves

  /* ---------- Organisation ---------- */
  mode: 'cycle',                     // 'cycle' (plusieurs leçons) ou 'seance' (une seule leçon, rejouable)
  lessons: 8,                        // nombre de leçons par défaut (modifiable dans l'appli)
  attempts: 3,                       // essais par élève et par leçon (pour les saisies per:'try')
  maxGroups: 8,                      // groupes de couleur = tablettes
  sexe: true,                        // colonne F / G (import Pronote) pour la mixité des groupes automatiques

  /* ---------- Saisies faites sur les tablettes ----------
     type : dial (molette) · counter (− / +) · scale (échelle colorée) · choice (choix colorés à points)
            number (clavier) · chrono · criteres (critères observés ✓ / ✗) · calc (formule)
     per  : 'try' (à chaque essai) ou 'lesson' (une fois par leçon)
     agg  : avec plusieurs essais on retient best | mean | last | first | sum
     better : 'high' (plus grand = mieux) ou 'low' (temps…)  ·  target : cible par élève
     Dans une formule, {id} désigne une autre saisie : '{spr} + {lan}', 'ARRONDI(500 / {tps} * 3,6 ; 1)'  */
  fields: [
    { id:'spr', label:'Sprint 5 s (plot atteint)', type:'dial', per:'try', min:0, max:11, step:1, agg:'best', better:'high', target:true },
    { id:'lan', label:'Lancer long (plot atteint)', type:'dial', per:'try', min:0, max:8, step:1, agg:'best', better:'high', target:true },
    { id:'tot', label:'Total des points', type:'calc', per:'try', formula:'{spr} + {lan}', agg:'best', dec:0 },
    { id:'vit', label:'Vitesse atteinte au sprint', type:'calc', per:'try', formula:'SI({spr} > 0 ; {vplot1} + {spr} - 1 ; 0)', unit:'km/h', agg:'best', dec:0 },
    { id:'rea', label:'Pilier : réactivité au départ', type:'criteres', per:'lesson',
      criteres:['Pieds décalés derrière la ligne', 'Départ au signal sans hésiter', 'Buste penché sur les premiers appuis'],
      conseils:['Pied fort devant, l\'autre un pied derrière.', 'Écoute le « Prêt… », pars sur le « Go ».', 'Pousse fort, regarde le sol sur les 3 premiers appuis.'],
      /* pilier : forme proposée au départ ('criteres' ✓✗ · 'echelle' 1 à 10 · 'niveaux' descriptif moteur) ; l'enseignant la change dans 🏛 Piliers */
      forme:'criteres', ou:'À côté de la ligne de départ, de profil',
      niveaux:['Part en retard, debout', 'Part au signal mais se redresse tout de suite', 'Départ rapide, buste penché sur 1 ou 2 appuis', 'Départ explosif, buste penché sur 3 appuis et plus'] },   // conseil affiché quand le critère est ✗
    { id:'met', label:'Je m\'organise (méthode)', type:'choice', per:'lesson', double:true,   // double : l'enseignant évalue aussi, écart visible
      opts:[ { l:'Insuffisant', v:1, c:'#D0161B' }, { l:'Fragile', v:2, c:'#F07000' }, { l:'Satisfaisant', v:3, c:'#86DC96' }, { l:'Très bon', v:4, c:'#0B4F1C' } ] },
  ],

  /* ---------- Réglages de l'activité modifiables par l'enseignant (Paramètres du cycle) ----------
     utilisables dans les calculs avec {id}, envoyés aux tablettes avec le QR de la leçon */
  parametres: [ { id:'vplot1', label:'Vitesse du plot 1', unit:'km/h', def:15, min:8, max:20, step:1 } ],

  /* ---------- Feedback élève : liens vers des ressources (bouton 📚 sur l'accueil élève) ---------- */
  ressources: [ { l:'Fiche : bien partir en sprint', u:'https://eduscol.education.fr/' } ],

  /* ---------- Évaluation de l'observateur par le pratiquant (fin de fiche ; partenaire habituel proposé ⭐) ---------- */
  evalObs: { label:'Mon observateur m\'a aidé à progresser' },

  /* ---------- Vidéo différée (facultatif) : bouton « 🎥 Filmer le passage » sur la fiche de saisie ----------
     la tablette filme le passage, le rejoue après « delai » secondes avec les critères observés incrustés et cochables ;
     ralenti = vitesse du bouton 🐢. Rien n'est enregistré ni envoyé (la vidéo disparaît en fermant). Supprimer la ligne = pas de vidéo. */
  video: { delai:5, ralenti:0.5 },

  /* ---------- Fiches d'exercices (📖) : consultables sur les tablettes, imprimables en PDF sans en-tête ni pied de page ----------
     lecons : leçons où la fiche est proposée (absent = toutes ; l'enseignant ajuste dans 🏗️ Structure de la leçon)
     champs : saisies « criteres » dont les critères et conseils sont ajoutés à la fiche (👀 Observer)
     schema : image (chemin) ou dessin <svg> */
  fiches: [
    { id:'sprint', titre:'Sprint 5 s', icone:'🏃', lecons:[1,2,3,4,5,6,7,8], duree:'15 min', effectif:'groupes de 3',
      but:'Aller le plus loin possible en 5 secondes, départ au signal.',
      materiel:['11 plots numérotés (1 à 11)', '1 chronomètre par groupe', 'la tablette du groupe'],
      organisation:'Ligne de départ, plot 1 à la distance réglée par l\'enseignant, puis un plot tous les mètres.',
      schema:'<svg viewBox="0 0 400 90" xmlns="http://www.w3.org/2000/svg"><rect width="400" height="90" fill="#F0F7F3"/><line x1="30" y1="20" x2="30" y2="75" stroke="#204DB9" stroke-width="5"/><text x="18" y="88" font-size="11" fill="#204DB9">départ</text>' + Array.from({ length:11 }, (_, i) => `<polygon points="${120 + i * 25},62 ${128 + i * 25},40 ${136 + i * 25},62" fill="#F59A1B"/><text x="${124 + i * 25}" y="78" font-size="10" fill="#13306B">${i + 1}</text>`).join('') + '<text x="50" y="35" font-size="20">🏃</text></svg>',
      deroulement:['Le starter dit « Prêt… », puis « Go » et lance le chrono.', 'Au bout de 5 s, il siffle : l\'observateur repère le dernier plot dépassé.', 'L\'observateur saisit le plot et coche les critères.', 'On tourne les rôles : 3 essais chacun.'],
      consignes:['Pieds décalés derrière la ligne', 'Pars sur le « Go », pas avant', 'Cours jusqu\'au coup de sifflet sans ralentir'],
      roles:[ { n:'Coureur', d:'court 5 s' }, { n:'Observateur', d:'repère le plot, coche les critères' }, { n:'Starter', d:'donne le départ, chronomètre 5 s' } ],
      reussite:['Atteindre ou dépasser sa cible', 'Les 3 critères du départ réussis'],
      champs:['rea'],
      variantes:{ moins:['Départ debout, sans signal', 'Plot 1 plus proche'], plus:['Départ dos à la course', 'Départ au signal visuel'] },
      securite:['Couloirs séparés de 2 m', 'Zone de décélération libre après le plot 11'] },
    { id:'lancer', titre:'Lancer long', icone:'🥏', lecons:[1,2,3,4,5,6,7,8], duree:'15 min', effectif:'groupes de 3',
      but:'Lancer l\'engin le plus loin possible dans la zone.',
      materiel:['8 plots (4 m, puis tous les 2 m)', '3 engins par groupe', 'la tablette du groupe'],
      organisation:'Zone de lancer derrière une ligne ; plot 1 à 4 m, un plot tous les 2 m. Ramassage au signal seulement.',
      deroulement:['Le lanceur lance ses 3 engins, l\'un après l\'autre.', 'L\'observateur repère le plot atteint pour chaque lancer et le saisit.', 'Ramassage au signal, puis on tourne les rôles.'],
      consignes:['Pied opposé au bras lanceur devant', 'Bras tendu loin derrière', 'Lâcher l\'engin vers le haut'],
      roles:[ { n:'Lanceur' }, { n:'Observateur', d:'repère et saisit le plot' }, { n:'Ramasseur', d:'ramène les engins au signal' } ],
      reussite:['Atteindre ou dépasser sa cible', 'Aucun lancer mordu'],
      variantes:{ moins:['Engin plus léger', 'Lancer à genoux pour travailler le bras'], plus:['Élan de 3 pas', 'Engin plus lourd'] },
      securite:['Personne dans la zone pendant les lancers', 'Ramassage au signal de l\'enseignant'] },
  ],

  /* ---------- Rôles (rotation automatique dans chaque groupe) ---------- */
  roles: [ { n:'Pratiquant', d:'Je cours et je lance' }, { n:'Observateur', d:'Je repère le plot et les critères' }, { n:'Starter', d:'Je donne le départ et je chronomètre 5 s' } ],
  rotate: true,

  /* ---------- Fil rouge et fil bleu (4 niveaux : Insuffisante → Très bonne) ----------
     actif : true = proposé dans l'appli, false = absent. L'enseignant peut aussi les activer / désactiver
     pour son cycle (Paramètres du cycle) ; le choix part vers les tablettes avec le QR de la leçon.
     regle.type :
       'cible'      : tous les essais faits + écart moyen à la cible (seuils en unités de la saisie)
       'criteres'   : % de critères réussis (seuils [25, 50, 75] par défaut)
       'echelle'    : une saisie notée de 1 à 4 (ou ramenée sur 4)
       'completude' : % des saisies faites (champs : [...] ou toutes)
       'prof'       : l'enseignant donne le niveau à chaque leçon
       'observateur': note reçue comme observateur (évaluation par les pratiquants, evalObs)
       'fonction'   : calcul libre : calcul(n, sid, API) → { lv:1..4, why:'…' }
     La proposition de l'appli = moyenne des leçons ; l'enseignant décide du niveau final. */
  filsRouges: [
    { id:'FR', nom:'Fil rouge · Investissement', actif:true, couleur:'#D0161B', regle:{ type:'cible', champ:'spr', seuils:[0.5, 1.5, 2.5], toutFait:true },
      explication:'Toutes les courses prévues sont faites, puis écart moyen sous la cible : 0,5 plot et moins → très bonne ; 1,5 → satisfaisante ; 2,5 → fragile ; au-delà → insuffisante.' },
    { id:'FM', nom:'Fil bleu · Méthodo', actif:true, couleur:'#1E5FD8', regle:{ type:'echelle', champ:'met' },
      explication:'Niveau d\'organisation donné par l\'observateur à chaque leçon (échauffement, matériel, respect des consignes de l\'atelier).' },
  ],

  /* ---------- Note (facultatif) : chaque élément = une valeur → points par table ---------- */
  grade: { on:true, total:20, items:[
    { field:'spr', from:'best', pts:6, table:[[0,0],[11,6]] },
    { field:'lan', from:'best', pts:6, table:[[0,0],[8,6]] },
    { field:'fr:FR', pts:4, table:[[1,0],[4,4]], label:'Fil rouge investissement' },
    { field:'fr:FM', pts:4, table:[[1,0],[4,4]], label:'Fil bleu méthodo' } ] },

  /* ---------- Outils de séance (el:true = aussi sur les tablettes élèves) ---------- */
  tools: {
    timer:{ on:true, el:true, presets:'5, 30, 60, 120' },
    tirage:{ on:true, el:false },
    equipes:{ on:false },
    rotation:{ on:false, ateliers:'Sprint\nLancer', duree:8, trans:30 },
    interval:{ on:false, work:30, rest:15, rounds:8 },
    chrono:{ on:false }, score:{ on:false }, tours:{ on:false, field:'' },
    miroir:{ on:true, el:true, delai:5 },   // miroir différé : l'écran montre l'image d'il y a N secondes (geste, placement)
  },
};
