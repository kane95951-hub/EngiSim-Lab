# BACKLOG — EngiSim Lab

Cocher une case seulement quand le critère est **observé** (test passé, page vérifiée), pas quand le code est écrit.
Calendrier de référence : `SPEC.md` §11. Ordre de coupe en cas de retard : `SPEC.md` §11.

## Jour 1 — Cadrage
- [x] Dépôt public autonome créé (indépendant du site Rock-Eval)
- [x] `SPEC.md` ajouté
- [x] `CLAUDE.md` ajouté
- [x] `docs/BACKLOG.md` et `docs/SOURCES.md` ajoutés
- [x] Périmètre P0 gelé ; aucune formule non sourcée implémentée

## Jour 2 — Squelette et Pages
- [x] Vite + React + TypeScript initialisés
- [x] Scripts `lint`, `test`, `build` fonctionnent
- [x] `HashRouter` ; `base` = `/EngiSim-Lab/`
- [x] Workflow GitHub Actions de déploiement
- [x] Page minimale visible sur l'URL GitHub Pages ; rechargement OK

## Jour 3 — Catalogue
- [x] Registre `src/catalog/simulators.ts` (source de vérité)
- [x] Navigation, cartes par domaine, recherche, filtres, état vide
- [x] Statuts « Disponible / Prototype / À venir » ; aucun lien cassé
- [x] Tests du registre et de la recherche au vert
- Dette du Jour 3 soldée au Jour 4 : libellés déplacés dans les dictionnaires FR/EN

## Jour 4 — FR/EN et thèmes
- [x] Dictionnaires `fr.ts` / `en.ts` (clés identiques) + test de complétude (ADR-10)
- [x] Tous les libellés du Jour 3 traduits ; changement de langue immédiat, langue mémorisée
- [x] Thème clair / sombre / système, couleur d'accent (ADR-11), préférences mémorisées
- [x] Page Paramètres ; sélecteur de langue dans l'en-tête
- [x] Clavier et mobile vérifiés sur les contrôles communs
- À faire plus tard : page « Mes travaux » (Jour 11), mesure des contrastes d'accent (Jour 13)

## Jour 5 — Gabarit scientifique
- [x] Types de métadonnées (`ModelMeta`), registre des références avec statut de vérification
- [x] Validation d'entrées commune (`checkNumber`, `parseDecimal`) et messages FR/EN
- [x] Règle de fidélité N1/N2/N3 automatisée (`maxSupportedLevel`) et test de cohérence du catalogue
- [x] Mécanisme d'interprétation : lecture prudente retenue tant que les références ne sont pas vérifiées
- [x] Enveloppe JSON versionnée avec validation à l'import (`parseEnvelope`)
- [x] Composants : badge de fidélité, fiche scientifique, panneau d'interprétation, liste d'erreurs
- [x] Dossier `src/modules/_template` et procédure `docs/NOUVEL-OUTIL.md`
- Remarque : badge et fiche ne sont visibles dans le navigateur qu'à partir du Jour 6 (premier outil implémenté)

## Jour 6 — Rock-Eval (calculs)
- [x] HI, OI, PI, S2/S3 optionnel (moteur pur `model.ts`)
- [x] Cas imposé : HI = 400, OI = 50, PI ≈ 0,0588235
- [x] Rejet des valeurs négatives, non numériques, infinies ; TOC nul → HI/OI non calculables ; S1+S2 = 0 → PI indéfini ; valeur manquante jamais remplacée par zéro
- [x] Interface de saisie d'un échantillon avec unités, formules et distinction saisi/calculé
- [x] Interprétation : hypothèses et mises en garde seulement, aucune lecture non sourcée
- [x] Outil au statut « Prototype », niveau N1 (références non vérifiées)
- [x] Suppression du test de fumée `src/smoke.test.ts`
- À faire en parallèle : consulter réellement Peters 1986 et Espitalié pour passer les références à « vérifiée » (puis N2)

## Jour 7 — Import CSV Rock-Eval
- [x] Lecture CSV : séparateurs `;` `,` tabulation, virgule décimale, BOM, UTF-8 ou windows-1252, guillemets
- [x] Aperçu des premières lignes, association automatique puis manuelle des colonnes
- [x] Confirmation obligatoire des unités (TOC en % ou en fraction) avant tout calcul
- [x] Cellules vides, valeurs invalides, doublons, colonnes irrégulières signalés ; données d'origine conservées
- [x] HI/OI du fichier traités comme valeurs importées et comparés au recalcul sans les écraser
- [x] Tableau filtrable, sélection d'un échantillon (détail et interprétation), export CSV des résultats
- [x] Exemple CSV synthétique clairement étiqueté
- Remarque : le partage des échantillons valides avec Van Krevelen se fait au Jour 8

## Jour 8 — Van Krevelen
- [x] Nuage de points HI–OI (SVG interne), axes et unités, échelles linéaires de 0 à un peu plus que le maximum
- [x] Points identifiés, sélection/désélection (souris, clavier, cases à cocher), tableau de comparaison
- [x] Échantillons valides repris de l'outil Rock-Eval (saisie manuelle et import CSV) ; HI/OI recalculés uniquement
- [x] Décision zones (ADR-08) : aucune source identifiée, donc aucune zone dessinée ; mention affichée
- [x] Export CSV des échantillons et export JSON du scénario (enveloppe versionnée)
- [x] Choix de la bibliothèque de graphiques : composant SVG interne (ADR-13) ; poids du build relevé
- [x] Outil au statut « Prototype », niveau N1
- À faire : trouver une source identifiable pour les domaines de types de matière organique (REF-VK)

## Jour 9 — Porosité / saturation
- [x] Mode volumes : Vpore = 20, φ = 0,20 et Sw = 0,25 sur le cas de test
- [x] Mode densités : φ ≈ 0,212121 sur le cas de test
- [x] Bornes physiques vérifiées (Vgrain ≤ Vbulk, Vwater ≤ Vpore, ρfluid < ρgrain, ρbulk entre ρfluid et ρgrain) ; unités affichées
- [x] Sw volumétrique clairement distinguée de la saturation d'Archie (ADR-03) ; valeurs manquantes jamais remplacées par zéro
- [x] Graphiques : composition du volume total, droite φ(ρbulk) avec le point de calcul
- [x] Outil au statut « Prototype », niveau N1 (référence REF-PETROPHYSICS à sourcer)
- Reporté : loi d'Archie (Jour 16+, ADR-02)
- Échelles et graduations déplacées vers `src/utils/scale.ts` (partagées entre outils)
- À faire : identifier un manuel de pétrophysique pour les formules de porosité et de saturation

## Jour 10 — Darcy 1D
- [x] Q = 1e-6 m³/s sur le cas de test en SI (k = 1e-12 m², A = 1e-2 m², μ = 1e-3 Pa·s, L = 1 m, ΔP = 1e5 Pa)
- [x] Profil de pression linéaire ; comparaison de trois scénarios sur un même graphique
- [x] ΔP = 0 → Q = 0 ; sens inversé → Q négatif ; entrées invalides, manquantes ou qui débordent rejetées
- [x] Conversions testées (mD, D, m², cm², cP, cm, ft, kPa, MPa, bar, psi) ; même résultat quel que soit le jeu d'unités
- [x] Hypothèses et limites affichées (laminaire, homogène, horizontal, pas un simulateur de réservoir)
- [x] Référence REF-DARCY vérifiée (Laforest et Jalliffier-Verne, Polytechnique Montréal) ; outil « Disponible », niveau N2
- À faire : citer une source pour les définitions d'unités (REF-UNITS) et, de préférence, un manuel de référence pour Darcy

## Jour 11 — Sauvegarde / export
- [x] Enregistrer un scénario nommé depuis chaque outil (Rock-Eval en saisie manuelle, Van Krevelen, porosité, Darcy) et le recharger
- [x] Page « Mes travaux » : ouvrir, renommer, dupliquer, exporter, supprimer (avec confirmation)
- [x] Export JSON versionné (un scénario ou tous) et import validé : format, version, simulateur connu, paramètres
- [x] Version du modèle différente : avertissement affiché, jamais de chargement silencieux ; paramètres invalides refusés
- [x] Avertissement : les travaux restent sur l'appareil (pas de synchronisation)
- [x] Rapport imprimable (bouton « Imprimer le rapport » et feuille de style d'impression)
- Limite connue : l'import CSV Rock-Eval n'est pas enregistré (fichier potentiellement volumineux) ; ses résultats s'exportent en CSV
- Vérifier : l'impression sur navigateur (Ctrl+P) et l'aller-retour export puis réimport sur un autre navigateur

## Jour 12 — Fiches et interprétations
- [x] Chaque outil actif affiche sa fiche : équations, unités, sources et leur statut, hypothèses, domaine de validité, limites, version et niveau
- [x] Section « Validation externe » : absence de validation indépendante dite honnêtement (niveau N3 non atteint)
- [x] Avertissement général visible sur la page de chaque outil, et avertissement de sécurité sur les outils concernés (forage, production, structures)
- [x] Tableau de résultats commun à Rock-Eval et à la porosité ; Darcy garde son tableau multi-scénarios
- [x] Accueil : recherche et filtre par domaine, outils disponibles et prototypes, travaux récents, outils en préparation distingués
- [x] Tests de cohérence : règles d'interprétation, fiches, niveaux, outils liés à la sécurité jamais publiés sans validation
- À faire : mesurer les contrastes d'accent (Jour 13)

## Jour 13 — Recette technique
- [x] Contrastes mesurés et testés : texte, texte atténué, bordures des champs (3:1), couleur d'erreur, 6 accents dans les 2 thèmes
- [x] Lien « Aller au contenu », cibles tactiles d'au moins 24 px, garde-fou contre l'écran blanc en cas d'erreur d'affichage
- [x] Contrôle automatique du préfixe `/EngiSim-Lab/` dans le site fabriqué (`scripts/check-dist.mjs`, exécuté par le workflow)
- [x] Recette manuelle complète : `docs/RECETTE.md` (adresses, données invalides, langues, thèmes, mobile, clavier, console, travaux, contenu)
- [x] Licences des dépendances renseignées dans `docs/SOURCES.md` (nécessite le contenu de `package.json`)
- Limite connue : la recette mobile, clavier et console se fait à la main ; aucun test navigateur automatisé

## Jour 14 — Alpha v0.1
- [ ] Recette complète rejouée sur le site publié (`docs/RECETTE.md`) et contrôle `docs/PUBLICATION.md`
- [ ] README avec fonctionnalités terminées, limites et déploiement ; `CHANGELOG.md` ; `docs/ROADMAP.md`
- [ ] Licences des dépendances renseignées dans `docs/SOURCES.md`
- [ ] Licence du dépôt choisie et fichier `LICENSE` ajouté (décision du porteur du projet, ADR-09)
- [ ] Version `0.1.0` dans `package.json` et étiquette Git `v0.1.0`

## Jours 15 à 21 (conditionnels)
- [ ] J15 Stabilisation des P0
- [ ] J16–17 Archie (si P0 verts) puis Arrhenius
- [ ] J18–19 Poutre (si critères) ou revue scientifique, accessibilité, performances
- [ ] J20 Recette complète sur site public
- [ ] J21 Bêta v0.2 : changelog, limites, niveaux, backlog suivant
