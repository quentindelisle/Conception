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
  color: '#0062C4',                  // couleur principale (barre du haut, boutons)
  accent: '#F59A1B',                 // liseré sous la barre, repères
  version: '1.2.0',                  // à augmenter à chaque mise en ligne (sw.js : CACHE)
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
    { id:'spr', label:'Sprint 5 s (plot atteint)', type:'dial', per:'try', min:0, max:11, step:1, agg:'best', better:'high', target:true,
      help:'Plot 1 = vitesse réglée par l\'enseignant, +1 km/h par plot.', ressource:{ l:'Vidéo : le départ', u:'https://www.reseau-canope.fr/' } },
    { id:'lan', label:'Lancer long (plot atteint)', type:'dial', per:'try', min:0, max:8, step:1, agg:'best', better:'high', target:true,
      help:'Plot 1 à 4 m, un plot tous les 2 m.' },
    { id:'tot', label:'Total des points', type:'calc', per:'try', formula:'{spr} + {lan}', agg:'best', dec:0 },
    { id:'vit', label:'Vitesse atteinte au sprint', type:'calc', per:'try', formula:'SI({spr} > 0 ; {vplot1} + {spr} - 1 ; 0)', unit:'km/h', agg:'best', dec:0 },
    { id:'rea', label:'Pilier : réactivité au départ', type:'criteres', per:'lesson',
      criteres:['Pieds décalés derrière la ligne', 'Départ au signal sans hésiter', 'Buste penché sur les premiers appuis'],
      conseils:['Pied fort devant, l\'autre un pied derrière.', 'Écoute le « Prêt… », pars sur le « Go ».', 'Pousse fort, regarde le sol sur les 3 premiers appuis.'] },   // conseil affiché quand le critère est ✗
    { id:'met', label:'Je m\'organise (méthode)', type:'choice', per:'lesson', double:true, help:'L\'observateur situe l\'organisation du coureur.',   // double : l'enseignant évalue aussi, écart visible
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
