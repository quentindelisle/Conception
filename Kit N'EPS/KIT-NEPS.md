# Kit N'EPS — module pour construire une appli EPS « tablette enseignant ↔ tablettes élèves »

**Version du socle : 1.7.0 (décembre 2026)** — 1.1 : fil rouge / fil bleu activables, QR d'accès à l'appli · 1.2 : bascule Élève / Prof · 1.3 : cahier des charges du présentiel (voir section 1 bis) · 1.3.1 : fusion des saisies case par case (correctif) · 1.4 : vidéo différée d'un passage et miroir différé (repris de RelaisZ, section 1 ter) · 1.5 : navigation enseignant reprise de Musculation 1.9 (section 1 quater) · 1.6 : codes du site EPS académique, interface allégée, fiches PDF, mise en ligne GitHub → La Forge (section 1 quinquies) · 1.7 : formes plus arrondies, piliers réglables par l'enseignant (section 1 sexies) · Quentin Delisle · N'EPS numérique
Socle issu des applis **Biathlon 5 s** (v8.9.5, avec Gwilherm Rocher), **Musculation** (v1.5.2 ; navigation de la v1.11) et **Demi-fond** (v3.0).

> **Pour Claude.** Quand Quentin t'envoie ce kit (zip, dossier connecté ou pièce jointe) avec une demande du type
> « nouvelle appli pour… », suis **exactement** la procédure de la section 4 : lis ce fichier en entier, regarde
> `socle/activite.js` (exemple complet), puis pose le questionnaire de la section 3 **avec l'outil de questions à choix**
> (4 questions maximum par tour, en français, option recommandée en premier). Ne réécris jamais le socle : tu écris
> `activite.js` (et, seulement si nécessaire, `specifique.js`).

---

## 1. Ce que contient le kit

```
KIT-NEPS.md              ce mode d'emploi (architecture, contrat, questionnaire, procédure)
LISEZMOI.md              version courte pour Quentin
socle/                   une appli complète qui fonctionne telle quelle (exemple : Biathlon 5 s)
  index.html             page unique : barre du haut (logo dans le coin), signature, version
  activite.js            ← LE SEUL FICHIER PROPRE À CHAQUE APPLI (forme de pratique)
  socle.js               le socle commun (ne pas modifier)
  outils.js              outils de séance (minuteur, intervalles, rotation d'ateliers…)
  styles.css             thème N'EPS (fond clair, bordures épaisses, couleurs franches)
  sw.js, manifest.webmanifest, icons/, lib/ (QR, ZXing, jsQR, Excel)
  deploiement/             pages.yml (test sur GitHub Pages) · forge.yml (copie vers La Forge, groupe N'EPS) ;
                           recopiés dans .github/workflows/ par publier.cmd (Claude ne peut pas écrire dans .github)
  .gitlab-ci.yml           publication sur les Pages de La Forge
  publier.cmd, README.md   mise en ligne en un double-clic · réglages à faire une seule fois
outils-claude/test-appli.js   test automatique de bout en bout (Playwright)
```

### 1 bis. Ajouts de la version 1.3 (cahier des charges du présentiel)

| Besoin | Dans le socle |
|---|---|
| Prénom seul, initiale si doublon | `computeNames` : « Léa », « Léa M. » si deux Léa, nom complet si l'initiale ne suffit pas |
| Classe de démonstration | Préparer le cycle → onglet 🧪 (v1.6) (18 élèves fictifs, F/G, résultats, cibles, notes d'observateur) |
| Masquer / afficher des fonctions | Paramètres du cycle → « Fonctions affichées » : piliers, cibles, rôles, outils élèves, graphiques, évaluation de l'observateur (+ fils rouge / bleu) ; transmis aux tablettes |
| Réutiliser le cycle | Paramètres du cycle → « 🔄 Nouveau cycle avec les mêmes réglages » (liste vide ou mêmes élèves) |
| Sauvegarde | fichier **.neps** compressé et brouillé (lisible seulement par l'appli, ce n'est pas un chiffrement) ; ancien .json accepté ; **rappel** dans le menu si jamais sauvegardé ou plus de 7 jours |
| Coquille paramétrable | `parametres` : valeurs réglées par l'enseignant (longueur de piste, charge, vitesse du plot 1…), utilisables dans les calculs `{id}`, transmises aux tablettes |
| Feedback immédiat | histogramme des leçons avec la ligne de cible sur chaque saisie, camembert des critères, **conseil** affiché quand un critère est ✗ (`conseils`), lien **📚 ressource** par saisie (`ressource`) et liste de ressources sur l'accueil élève (`ressources`) |
| Évaluation élève ET enseignant | `double:true` sur une saisie : l'enseignant (saisie directe) donne sa propre évaluation, l'écart s'affiche (fiche, Résultats, Excel) |
| Évaluation de l'observateur | `evalObs` : en fin de fiche, le pratiquant choisit son observateur (⭐ partenaire habituel proposé en premier) et note son aide ; note reçue visible dans Résultats / Excel ; règle de fil `observateur` |
| Varier les groupes | groupes auto : « Varier » évite de reformer les groupes des 2 dernières répartitions |
| Leçon antérieure pour un absent | QR de la leçon → « 🔁 Rattrapage » : leçon et élève(s) choisis, QR dédié ; la tablette ne reçoit que cet élève ; au retour, l'absence est levée |

### 1 ter. Vidéo différée (version 1.4, reprise de RelaisZ)

| Besoin | Dans le socle |
|---|---|
| Filmer un passage et le revoir | clé `video:{ delai, ralenti }` : bouton **🎥 Filmer le passage** sur la fiche de saisie (tablette élève et saisie prof). ● Filmer → ■ Fin du passage → « Relecture dans N s » → la vidéo se rejoue ; ↺ Revoir, 🐢 Ralenti, ⏯ Pause, ● Nouveau passage. Délai réglable sur place (2 à 15 s, mémorisé sur la tablette). |
| Observer sur la vidéo | les saisies `criteres` sont **incrustées sur la vidéo** et cochables ✓ / ✗ pendant la relecture (essai en cours repéré automatiquement) ; bouton 👁 pour masquer les critères ; les coches vont dans la fiche comme une saisie normale (repartent au QR). |
| Se voir en continu | outil **🪞 Miroir différé** (`tools.miroir`) : la tablette filme sans arrêt et montre l'image d'il y a N s (2 à 15 s) ; l'élève fait son geste puis vient se voir ; ⏸ Figer, 🔄 caméra avant / arrière. |
| Droit à l'image (RGPD) | **rien n'est enregistré ni envoyé** : la vidéo reste en mémoire le temps de l'observation et disparaît en fermant ; le miroir ne garde que les dernières secondes. Masquable par l'enseignant (Paramètres du cycle → Fonctions affichées → « Vidéo différée des passages »). |

Compatibilité : iPad (Safari 14.5+), Android (Chrome) ; caméra arrière par défaut. Si l'appareil ne sait pas filmer, un message le dit et le reste de l'appli fonctionne.

### 1 quater. Navigation enseignant (version 1.5, reprise de Musculation 1.9)

Le menu enseignant n'a plus que **trois entrées**, pensées pour travailler le jour J :

| Entrée | Contenu |
|---|---|
| 🛠 **Préparer le cycle** (ou la séance) | Classe & élèves · Groupes · Paramètres du cycle (réglages de l'activité, fonctions affichées, fils rouges, nouveau cycle) · Cibles |
| 📅 **Mes leçons** | une tuile par leçon : 📝 à préparer · ▶️ en cours (nombre de fiches reçues) · ✅ terminée · 📍 leçon choisie. Toucher une tuile ouvre **🧰 Ma leçon**. En mode séance : un seul gros bouton « Ma séance ». |
| 📊 **Suivi et bilans** | Résultats · Bilan par leçon · Classement · Fils rouges · Notes · Export & sauvegarde |

**🧰 Ma leçon** : en-tête avec la leçon, son état et un sélecteur 1…N (on change de leçon sans quitter l'outil ouvert), puis les outils
**dans l'ordre du déroulement** : ✏️ Réglages de la leçon (titre, essais, évaluation) → ✅ Appel → 🎭 Rôles du jour → 📲 Envoyer la leçon (QR)
→ ✍️ Saisie (dépannage) · ⏱ Outils de séance → 📥 Récupérer les saisies → 🏁 Bilan de la leçon. Chaque écran se termine par un bouton
**« Suivant : … → »** ; le bilan propose « ▶ Préparer la leçon suivante ». Des onglets en haut permettent de sauter directement à un outil ;
« ← Menu enseignant » et « 🧰 Outils de la leçon » ramènent en arrière (depuis la saisie de dépannage et les outils : bouton « 🧰 Leçon n » en haut).

« 🏁 Marquer la leçon terminée » sert de **repère** (✅ dans Mes leçons, compteur « x/N leçons terminées ») : **rien n'est figé**, les saisies
restent modifiables et les QR des retardataires sont acceptés ; « ↺ Remettre en cours » annule. Une leçon passe « en cours » dès l'appel, le QR ou une saisie reçue.

Code : `PSECT` (rubriques), `PTABS` (outils), `lessonStatus`, `profHub`, `profFin`, `flowNext` dans `d_views.js` ; actions `openLesson`, `endLesson`.
Ajouter un outil dans un `specifique.js` : une entrée dans `PTABS`, son nom dans la liste `tabs` de la bonne rubrique de `PSECT`, sa vue dans `viewProf`.

### 1 quinquies. Version 1.6 : allure académique, interface allégée, fiches, mise en ligne (Musculation 1.11 · Demi-fond 3.0)

| Besoin | Dans le socle |
|---|---|
| Codes du site EPS académique | bleu `#204DB9` (`color`), vert `#2C9468` (`accent`), dégradé vert `#5EBA92 → #DCF1E6`, **fond vert très léger** `#F0F7F3` ; bandeau de rubrique en dégradé vert, titre blanc en capitales, **équerres blanches** (comme les bandeaux « Éducation physique et sportive ») ; fiches façon « Tutoriel Web'EPS » (cadre bleu, étiquette noire, titre dans un cadre blanc) ; signature « *by* Auteur » en surépaisseur |
| Bascule élève ⇄ prof | **un seul bouton toujours visible** en haut à droite, sur tous les écrans : visage actuel ➜ visage cible (🧑‍🏫 ➜ 🧒 / 🧒 ➜ 🧑‍🏫) ; vers le prof avec le code enseignant |
| Pas de texte sur les boutons | règle automatique `iconify` : tout bouton qui commence par une icône ne garde que l'icône, le texte devient son nom (`aria-label`, `title`). Vaut aussi pour `outils.js` et `specifique.js`. Exceptions : `class="keep-txt"`, boutons sans icône (Annuler, prénoms), valeurs courtes. Seuls les gros boutons de rubrique et d'outils gardent icône + nom court, **sans sous-titre** |
| Pas de texte explicatif | aucune phrase d'aide, d'astuce ou de légende « à quoi ça sert » ; les nombres et états passent par des icônes (👥 18 · 📥 16/18 · 📝 ▶️ ✅) |
| Structure légère | **menu** : 🏫 classe · 🛠 Préparer le cycle (bloc d'administration) · 📅 Mes leçons · 📥 Récupérer les saisies · 📊 Suivi et bilans · QR d'accès. **🧰 Ma leçon** (bloc de gestion) : 🏗️ Structure de la leçon → ✅ Appel → 🎭 Rôles → 📲 Envoyer → ✍️ Saisie manuelle → 📥 Récupérer → 🏁 Bilan ; ⏱ outils et 📖 fiches dans le bandeau ; onglets en icônes ; bouton suivant « icône ➜ ». Préparer : 👥 ⚙️ 🎨 🎯 📖 🧪 (la classe de démonstration est un onglet) |
| Fiches d'exercices | clé `fiches` : 📖 sur l'accueil élève et dans le bandeau de la leçon, onglet 📖 dans Préparer ; 🖨 une fiche ou toutes → **PDF sans rien dans les en-têtes et pieds de page** (`@page { margin:0 }`, marges faites par l'appli). Leçons concernées : `lecons` ou choix de l'enseignant dans 🏗️ Structure de la leçon (transmis aux tablettes) |
| Mise en ligne | GitHub → La Forge : `publier.cmd` (commit + push) → `.github/workflows/pages.yml` (version de test GitHub Pages) + `forge.yml` (copie sur `forge.apps.education.fr/n-eps/<projet>`) → `.gitlab-ci.yml` (en ligne sur `n-eps.forge.apps.education.fr/<projet>/`). Réglages une seule fois : voir `README.md` |

### 1 sexies. Version 1.7 : piliers réglables, formes arrondies

| Besoin | Dans le socle |
|---|---|
| Choisir la forme d'un pilier | Préparer le cycle → **🏛 Piliers** : pour chaque saisie `criteres`, trois formes au choix : **✓ ✗** critères oui / non · **1 → 10** échelle · **1 2 3 4** niveaux (descriptif moteur). Valable pour les observateurs, la saisie manuelle et la vidéo différée |
| Reformuler les piliers | ✎ sur le nom, « 📍 où se placer », chaque critère et chaque niveau ; ↺ textes d'origine. Stocké dans `S.params.pil`, **envoyé aux tablettes avec le QR de la leçon** |
| Bilans inchangés | échelle et niveaux sont enregistrés en % (niveau 1 = 0 %, niveau 4 = 100 % ; échelle 1 = 0 %, 10 = 100 %) : fils rouges, notes, bilans, Excel fonctionnent quelle que soit la forme, même si elle change en cours de cycle. Le détail critère par critère (bilan collectif, groupes « par besoin ») n'existe qu'en forme ✓ ✗ |
| Formes arrondies | rayons agrandis partout ; boutons-icônes, onglets, numéros de leçon et choix en pastilles rondes ; cadres et tuiles très arrondis |

**Fixe (socle)** — repris des applis existantes, identique d'une appli à l'autre :

| Élément | Où | Résumé |
|---|---|---|
| Système de QR automatique | `socle.js` (bloc « Base45 ») | JSON → compression deflate → Base45 (mode alphanumérique) → découpé en morceaux `NE:type:id:i:n:données` (440 car. pour la leçon, 300 pour les saisies) → série de QR qui **défile seule** (1 QR/s, touche d'un numéro manquant). Lecture : détecteur natif, sinon ZXing (WASM), sinon jsQR multi-échelles ; secours « Photo du QR » et partage en fichier (AirDrop). La caméra reste allumée pour enchaîner les tablettes. |
| Aller-retour prof ↔ élèves | `buildSeance`, `applySeance`, `buildMine`, `mergeRes`, `applyPacket` | **S** (prof → tablettes) : classe, leçon, élèves + groupes + présence, cibles, rôles, historique des leçons précédentes, niveaux des fils rouges, bilan collectif de la leçon précédente, code prof. **R** (tablette → prof) : fiches saisies sur cette tablette ; fusion par horodatage (la plus récente gagne). Chaque paquet porte l'identifiant de l'appli : le QR d'une autre appli est refusé. **Fusion case par case** (v1.3.1) : chaque saisie / chaque essai garde l'heure de sa dernière modification (`r.b`, `r.t`) et la case la plus récente gagne : un élève peut saisir sur plusieurs tablettes et l'enseignant en dépannage sans rien perdre ; une tablette renvoie aussi les fiches d'une leçon précédente pas encore envoyées. |
| QR d'accès à l'appli | `appQRCard`, `setAppUrl`, `appQR` | L'adresse en ligne n'est pas connue à la construction : l'enseignant la **saisit une fois** (carte « QR d'accès » du menu, ou Export & sauvegarde). Un QR est créé (bouton « Agrandir » plein écran) ; l'adresse part aux tablettes élèves avec le QR de la leçon, qui peuvent à leur tour l'afficher pour installer l'appli sur une autre tablette. Si l'adresse est connue, la mettre dans `url`. |
| Rôles des tablettes | `render`, `pinPad`, `roleSwitch` | Premier lancement : « tablette enseignant » ou « tablette élève ». Ensuite, **bascule 🧒 Élève / 🧑‍🏫 Prof** toujours visible en haut à droite : vers l'interface élève directement, vers l'interface prof avec le code enseignant (0000 par défaut, transmis aux tablettes). |
| Paramètres du cycle | onglet « Paramètres du cycle » | nombre de leçons, leçon en cours, titre, essais par leçon, leçons d'évaluation ; mode **séance unique** avec « Nouvelle séance ». Appel : présent, absent, dispensé, inapte partiel, sans tenue. |
| Retour des infos à la tablette | paquet S | historique (`hist`), cibles, fils rouges (`frs`), bilan collectif (`bc`) → la tablette élève affiche « Leçon précédente », la cible, la pelote et « 📊 Bilan de la classe ». |
| Sauvegarde | `save`, `downloadBackup`, `importSyncFile` | `localStorage` (une clé par appli : `neps_app_<id>`), plusieurs classes, sauvegarde/restauration `.json`, export Excel (synthèse, détail par leçon, notes, fils rouges). |
| Groupes automatiques | `proposeGroups`, `profGroupes` | **Hétérogènes** / **par besoin** (même critère à retravailler) / **aléatoire**, **mixité F/G** (colonne Sexe lue à l'import Pronote), niveau = critères réussis (dernière leçon) ou rang de performance ; proposition → relancer → appliquer ; déplacement manuel (toucher l'élève puis le groupe). |
| Bilans | `profBilanL`, `classCrit`, `showProj`, `profResultats`, `profClassement`, `stuDetail` | Bilan par leçon : **📈 ils progressent / ⚠️ manque d'investissement / 💬 à encourager** ; bilan collectif des critères (% de la classe, élèves en difficulté, « à retravailler ») ; **📺 mode projection** sans noms ; résultats, évolution, classement, fiche élève imprimable, notes. |
| Fil rouge / fil bleu | `frLesson`, `yarnSVG`, `profFilRouge`, `frDetailView`, `frChoiceCard` | **Chaque fil est facultatif** : `actif` dans `activite.js` (présent ou non dans l'appli) + bouton « Utilisé / Non utilisé » dans *Paramètres du cycle* (choix transmis aux tablettes ; les éléments de note liés à un fil désactivé sont retirés). Fil rouge (investissement) + fil bleu (méthodo) par défaut : niveau 1–4 par leçon (Insuffisante, Fragile, Satisfaisante, Très bonne), **pelote** avec un nœud par leçon, proposition = moyenne, **décision finale de l'enseignant**, visible sur la tablette de l'élève, utilisable dans la note. |
| Esthétique | `styles.css`, `index.html` | barre du haut couleur principale + liseré d'accent, **logo de l'appli dans le coin** (retour accueil), **signature** en bas à droite (`author` · N'EPS), version en bas à gauche, gros boutons pour l'extérieur. |

---

## 2. Contrat de `activite.js` (ce que Claude écrit)

`window.APP_CONFIG = { … }` — toutes les clés sont commentées dans l'exemple `socle/activite.js`.

| Clé | Valeurs | Rôle |
|---|---|---|
| `id` | `nom-court-xxxx` | **Ne change jamais** après diffusion (données + filtre des QR). |
| `name`, `short`, `sub`, `author` | texte | titre, nom sous l'icône (≤ 14 car.), sous-titre (CA, APSA, niveau), signature. |
| `color`, `accent`, `version` | `#hex`, `1.0.0` | thème ; version affichée et reprise dans `sw.js`. |
| `url` | `https://…` ou `''` | adresse en ligne si déjà connue ; sinon saisie dans l'appli (QR d'accès). |
| `mode` | `'cycle'` · `'seance'` | plusieurs leçons ou une séance rejouable. |
| `lessons`, `attempts`, `maxGroups`, `sexe` | nombres, booléen | valeurs de départ (modifiables dans l'appli). |
| `fields[]` | voir ci-dessous | **la forme de pratique** : ce qui est saisi sur les tablettes. |
| `roles[]`, `rotate` | `{ n, d }` | rôles tournants dans chaque groupe. |
| `filsRouges[]` | `{ id, nom, actif, couleur, regle, explication, eleve }` | fil rouge, fil bleu… `actif:false` = absent de l'appli ; tableau vide = aucun fil. |
| `parametres[]` | `{ id, label, unit, def, min, max, step }` | réglages de l'enseignant, `{id}` dans les formules. |
| `ressources[]` | `{ l, u }` | liens montrés aux élèves (bouton 📚). |
| `evalObs` | `{ label, opts? }` ou absent | évaluation de l'observateur par le pratiquant. |
| `grade` | `{ on, total, items[] }` | note : `{ field, from, pts, table:[[valeur, points]…] }` ; `field:'fr:ID'` = niveau final d'un fil rouge. `from` : `best`, `mean`, `last`, `prog`, `cible`. |
| `video` | `{ delai:5, ralenti:0.5 }` ou absent | vidéo différée d'un passage (v1.4) : délai avant relecture (s), vitesse du ralenti. Absent = pas de vidéo. |
| `fiches[]` | `{ id, titre, icone, lecons, duree, effectif, but, materiel[], organisation, schema, deroulement[], consignes[], roles[], reussite[], champs[], variantes:{ moins[], plus[] }, securite[] }` | fiches d'exercices (v1.6) ; `champs` = saisies `criteres` dont les critères et conseils sont ajoutés (👀 Observer) ; `schema` = image ou `<svg>` |
| `tools` | `timer, chrono, interval, rotation, tirage, equipes, score, tours, miroir` | outils de séance (`on`, `el` = aussi tablettes élèves, paramètres ; `miroir:{ delai }`). |

**Saisies (`fields[]`)** — `{ id, label, type, per, agg, better, target, min, max, step, unit, dec, help }`

| `type` | Pour | Options |
|---|---|---|
| `dial` | molette (plots, points) | `min`, `max`, `step` (≤ 40 crans) |
| `counter` | − / + | `min`, `max`, `step` |
| `scale` | échelle colorée (ressenti 0–10…) | `min`, `max`, `labels[]` |
| `choice` | choix colorés à points | `opts:[{ l, v, c }]` |
| `number` | valeur au clavier | `step`, `unit`, `dec` |
| `chrono` | chronomètre intégré | `better:'low'` |
| `criteres` | **pilier / critères observés ✓ ✗** | `criteres:['…']` → % de critères réussis ; alimente le bilan collectif, les groupes « par besoin », la projection |
| `calc` | calcul automatique | `formula:'{a} + {b}'`, fonctions `MIN MAX MOY ARRONDI(x;1) SI(c;a;b)`, décimales avec virgule |

Pilier (`type:'criteres'`, v1.7) : `forme:'criteres'|'echelle'|'niveaux'` (forme proposée au départ), `ou:'…'` (où se placer pour observer), `niveaux:['…','…','…','…']` (descriptif moteur, du plus faible au meilleur). Options de saisie v1.3 : `double:true` (évaluation aussi par l'enseignant : choice, scale, dial, counter, number) · `ressource:{ l, u }` · `conseils:['…']` (un par critère, montré quand il est ✗).

`per` : `'try'` (à chaque essai) / `'lesson'` · `agg` : `best mean last first sum` · `better` : `high` / `low` · `target:true` = cible par élève (écart coloré sur 7 niveaux, cibles calculables depuis une leçon).

**Règles de fil rouge (`regle.type`)**

| type | Calcul du niveau de la leçon | Paramètres |
|---|---|---|
| `cible` | tous les essais faits, sinon Insuffisante ; puis écart moyen sous la cible | `champ`, `seuils:[a,b,c]` (unités de la saisie), `toutFait` |
| `criteres` | % de critères réussis | `champ`, `seuils` (défaut `[25,50,75]`) |
| `echelle` | une saisie notée 1→4 (ou ramenée sur 4) | `champ` |
| `completude` | % des saisies faites | `champs:[…]`, `seuils` (défaut `[50,75,100]`) |
| `prof` | l'enseignant donne le niveau à chaque leçon | — |
| `observateur` | note moyenne reçue comme observateur (`evalObs`) | — |
| `fonction` | calcul libre | `calcul:(n, sid, API) => ({ lv, why })` |

---

## 3. Questionnaire à poser (en découle de l'activité décrite)

Principes : **déduire avant de demander** (si la description de Quentin répond déjà, ne pas reposer la question) ;
4 questions maximum par tour ; option recommandée en premier ; « Autre » permet toujours une réponse libre ;
après chaque tour, résumer en une ligne ce qui a été retenu. Les formulations des **AFL1, AFL2, AFL3 sont toujours citées
mot pour mot depuis les textes officiels**, jamais reformulées.

| Tour | Questions (→ clé de `activite.js`) |
|---|---|
| **1. Le projet** | APSA / champ d'apprentissage / niveau (→ `name`, `sub`) · une seule leçon ou un cycle, combien de leçons (→ `mode`, `lessons`) · auteurs pour la signature (→ `author`) · adresse en ligne déjà connue ? sinon elle sera saisie dans l'appli (→ `url`) |
| **2. La forme de pratique** | Que fait l'élève et que mesure-t-on ? (une saisie par mesure → `fields`) · quelles valeurs l'enseignant doit-il pouvoir régler lui-même (longueur de piste, charge, durée…) (→ `parametres`) · pour chaque mesure : molette / compteur / chrono / nombre / choix (→ `type`, `min`, `max`, `unit`) · combien d'essais et que retient-on (→ `attempts`, `per`, `agg`) · un calcul automatique ? total, vitesse, % (→ `calc`) |
| **3. L'observation et le feedback** | Des critères observés par un élève ? (→ `criteres`) · lesquels, rattachés à quel pilier / AFL (textes cités tels quels) · qui observe, par essai ou par leçon · **forme des piliers** : critères ✓ ✗, échelle 1 à 10 ou niveaux décrits (rédiger les 4 niveaux et « où se placer ») (→ `forme`, `niveaux`, `ou`) · un conseil par critère non réussi ? des liens vers des ressources (diaporama, vidéo, situation de remédiation) (→ `conseils`, `ressource`, `ressources`) · des saisies évaluées aussi par l'enseignant pour voir l'écart (→ `double`) · **vidéo différée** : filmer le passage et le revoir quelques secondes après avec les critères incrustés ? délai (→ `video`) ; miroir différé en continu (→ `tools.miroir`) · **fiches d'exercices** : Claude **propose toujours** une fiche par exercice (but, matériel, organisation + schéma, déroulement, consignes, rôles, critères de réussite, variantes, sécurité), à valider (→ `fiches`) |
| **4. Cibles et projet** | Une cible par élève ? sur quelle saisie (→ `target`) · comment la fixer : meilleure perf. de la leçon 1, moyenne, à la main · que montre-t-on à l'élève sur sa tablette (cible, leçon précédente, pelote) |
| **5. La classe** | Nombre de groupes / tablettes (→ `maxGroups`) · groupes auto : hétérogènes, par besoin, aléatoire ; niveau d'après quelle saisie ; mixité F/G (→ `sexe`) · rôles tournants (→ `roles`, `rotate`) · le pratiquant évalue-t-il son observateur ? (→ `evalObs`) |
| **6. Fil rouge et fil bleu** | **Utilise-t-on le fil rouge ? le fil bleu ?** (choix multiple : les deux / fil rouge seul / fil bleu seul / aucun → `actif`) · si fil rouge (investissement) : quelle règle (cible, critères, complétude, prof) et sur quelle saisie · si fil bleu (méthodo : organisation, échauffement, carnet, rôle d'observateur…) : saisie notée par l'observateur, critères méthodo, ou niveau donné par le prof · visibles par l'élève ? · comptent-ils dans la note ? |
| **7. Bilans et note** | Note ? sur combien, éléments et barèmes (→ `grade`) · leçons d'évaluation · bilan projeté à la classe en début de leçon (critères) |
| **8. Outils, affichage et allure** | Quelles fonctions masquer par défaut (l'enseignant peut ensuite les réafficher) · outils de séance (minuteur, intervalles, rotation d'ateliers, tirage, équipes, score, compteur de tours, miroir différé) et lesquels sur les tablettes élèves (→ `tools`) · couleurs (par défaut celles du site EPS académique) · icône : banque APSA (`Repository Conception/banque/apsa`), picto, logo fourni |

Si une réponse fait apparaître un besoin **hors du socle** (ex. plan de terrain interactif, tableau de match, carnet de
musculation avec charges calculées), le dire tout de suite et proposer un `specifique.js` (section 5).

---

## 4. Procédure de construction (Claude)

1. **Lire** ce fichier, `socle/activite.js` ; vérifier la version du socle.
2. **Questionnaire** (section 3) ; récapituler la configuration en une liste courte et faire valider.
3. **Copier** `socle/` dans un nouveau dossier (dossier connecté de Quentin, ex. `C:\Applis\Repository <Nom>\`), sans toucher au kit.
4. **Écrire `activite.js`** (nouvel `id` = nom-court + 4 caractères, version `1.0.0`).
5. **Adapter** : `<title>`, `description`, `theme-color`, `apple-mobile-web-app-title` dans `index.html` ; `manifest.webmanifest` ;
   `CACHE` dans `sw.js` (`<id>-v<version>`) ; icônes `icons/icon-180.png`, `icon-192.png`, `icon-512.png` (picto APSA sur
   fond couleur principale + cadre d'accent, ou logo fourni) ; `README.md` de l'appli (nom du projet La Forge dans le tableau des réglages).
6. **Tester** : servir le dossier (`python3 -m http.server 8770`) puis `node outils-claude/test-appli.js http://localhost:8770/index.html`
   (doit finir par « ✅ Aucune erreur JavaScript ») ; regarder les captures (menu, saisie élève, bilans, fils rouges).
7. **Livrer** dans le dossier de Quentin **prêt à pousser sur GitHub** (`deploiement/` : jamais directement dans `.github`, dossier protégé, `.gitlab-ci.yml`, `publier.cmd`, `.gitattributes`,
   `.nojekyll`, `README.md`), + les fiches en PDF si demandé ; résumer en quelques lignes. Toutes les applis vont sur **La Forge, groupe N'EPS**,
   via GitHub. **Toute mise à jour = `version` et `CACHE` augmentés**, puis `publier.cmd`.

---

## 5. Aller plus loin sans casser le socle

Créer `specifique.js`, chargé **après** `socle.js` et `outils.js` dans `index.html` :

```js
/* Ajouter un onglet dans l'espace enseignant */
PTABS.carnet = { n:'Carnet d\'entraînement', ico:'📒' };
PSECT.bilans.tabs.splice(1, 0, 'carnet');           // rubrique « Suivi et bilans » (prep · jour · bilans), 2e position
const _viewProf = viewProf;
viewProf = () => UI.profTab === 'carnet' ? `<div class="card">…</div>` : _viewProf();
/* Ajouter des actions (boutons data-action="…") */
Object.assign(ACT, { monAction: d => { /* … */ save(); rerender(); } });
/* Fil rouge calculé librement : dans activite.js, regle:{ type:'fonction', calcul:(n, sid, API) => ({ lv:3, why:'…' }) } */
```

Fonctions utiles du socle : `res(n, sid)`, `rawVal(n, sid, champ, essai)`, `setVal(…)`, `lessonVal(n, sid, champ)`, `calcAll(n, sid)`,
`targetOf(sid, champ)`, `attOf(n, sid)`, `sortedStudents()`, `nameOf(sid)`, `curLesson()`, `tries(n)`, `save()`, `rerender()`,
`modal(html)`, `toast(msg)`, `confirmBox(titre, texte)`, `fieldById(id)`, `critPerCrit(n, sid, champ)`.
Si un besoin revient dans plusieurs applis, il doit entrer dans le socle (nouvelle version du kit), pas rester en `specifique.js`.

---

## 6. Règles permanentes

- Interface entièrement en français, vocabulaire EPS ; gros boutons (usage en extérieur, sur tablette).
- AFL1, AFL2, AFL3 : **citer les textes officiels mot pour mot**, jamais de reformulation.
- Garder la signature, le logo dans le coin, la version visible.
- Aucune donnée ne quitte les tablettes (pas de serveur) : rappeler la sauvegarde `.json` en fin de cycle.
- Ne jamais changer `id` d'une appli déjà utilisée ; toute mise en ligne = `version` et `CACHE` augmentés.
- **Allure** : reprendre au maximum les codes du site EPS académique (bleu, dégradé vert, équerres, fond vert très léger plutôt que blanc).
- **Bascule élève ⇄ prof toujours visible**, avec une flèche, sur toutes les tablettes et tous les écrans.
- **Pas de texte sur les boutons** (icônes ; le nom va dans `aria-label` / `title`) et **pas de texte explicatif** pour dire à quoi servent les choses.
- **Structure initiale légère** : bloc d'administration du cycle + bloc de gestion de la leçon (section 1 quinquies), rien de plus au départ.
- **Proposer des fiches d'exercices** exportables en PDF, **sans rien dans les en-têtes et pieds de page**.
- **Mise en ligne** : GitHub (test) → La Forge, groupe N'EPS ; livrer les fichiers prêts (workflows, `publier.cmd`, README).
