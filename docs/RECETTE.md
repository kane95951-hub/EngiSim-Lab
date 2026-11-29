# Recette technique — EngiSim Lab

À rejouer avant chaque version publiée. Cocher chaque case seulement après l'avoir **observée** sur le site publié
(`https://kane95951-hub.github.io/EngiSim-Lab/`), pas dans le code.

## A. Contrôles automatiques
- [ ] `npm run lint` : aucune erreur
- [ ] `npm test` : tous les tests passent
- [ ] `npm run build` puis `node scripts/check-dist.mjs` : « adresses internes vérifiées »
- [ ] L'exécution GitHub Actions est verte et le site publié affiche la dernière version (Ctrl+F5)

## B. Adresses et rechargement (préfixe GitHub Pages)
Pour chaque adresse : l'ouvrir directement dans un nouvel onglet, puis recharger avec F5. La page doit rester affichée.
- [ ] `…/EngiSim-Lab/` (accueil)
- [ ] `…/EngiSim-Lab/#/explorer`
- [ ] `…/EngiSim-Lab/#/outil/darcy-flow`
- [ ] `…/EngiSim-Lab/#/outil/rock-eval`
- [ ] `…/EngiSim-Lab/#/travaux`, `#/parametres`, `#/a-propos`
- [ ] `…/EngiSim-Lab/#/adresse-inventee` : message « Page introuvable » avec un lien de retour
- [ ] `…/EngiSim-Lab/#/outil/inventé` : message « Outil introuvable »

## C. Données invalides (chaque outil doit refuser sans afficher de résultat inventé)
- [ ] Rock-Eval : S2 = `-1` → erreur ; TOC = `0` → HI et OI « non calculables » ; TOC vide → « donnée manquante », jamais 0
- [ ] Rock-Eval CSV : un fichier image ou texte quelconque → message clair ; unités non confirmées → aucun calcul
- [ ] Porosité : Vgrain > Vbulk → erreur ; ρbulk > ρgrain → erreur ; champs vides → aucun résultat
- [ ] Darcy : viscosité vide → « Valeur manquante » ; longueur `0` → erreur ; pression négative → erreur ; `abc` → erreur
- [ ] Import JSON dans Mes travaux : un fichier qui n'est pas un export → « Fichier refusé »

## D. Langues et thèmes
- [ ] FR puis EN : aucune phrase restée dans l'autre langue (accueil, explorer, 4 outils, Mes travaux, Paramètres, À propos)
- [ ] Thèmes clair, sombre et « suivre le système » ; les 6 couleurs d'accent restent lisibles (liens, boutons actifs)
- [ ] Le choix de langue, de thème et d'accent survit à un rechargement

## E. Mobile (téléphone, ou navigateur : F12 puis l'icône « appareil » pour simuler un écran étroit)
- [ ] Aucun défilement horizontal de la page (seuls les tableaux défilent dans leur cadre)
- [ ] L'en-tête passe sur plusieurs lignes sans rien masquer
- [ ] Les champs, boutons, cases à cocher et graphiques sont lisibles et utilisables au doigt
- [ ] Le tableau de comparaison Darcy et les tableaux Rock-Eval restent consultables

## F. Clavier (sans souris)
- [ ] Tab : le premier arrêt est « Aller au contenu » ; Entrée amène au contenu de la page
- [ ] Un contour visible suit le focus sur chaque lien, bouton, champ et point du graphique
- [ ] Van Krevelen : Tab jusqu'à un point puis Entrée ou Espace le sélectionne
- [ ] Les listes déroulantes et les cases à cocher se commandent au clavier
- [ ] Aucun piège de focus : on peut toujours sortir d'un élément avec Tab

## G. Console du navigateur
- [ ] F12, onglet Console : aucune erreur rouge au chargement de chaque page, ni en changeant de langue ou de thème
- [ ] Une erreur d'affichage volontaire n'est pas attendue ; si elle survient, la page affiche « Une erreur est survenue » au lieu d'un écran blanc

## H. Travaux sauvegardés
- [ ] Enregistrer, recharger, dupliquer, renommer, supprimer (avec confirmation), exporter, importer
- [ ] Après suppression des données du navigateur, la page Mes travaux est vide et rien ne plante
- [ ] « Imprimer le rapport » : l'aperçu montre l'outil et ses résultats sans menu ni boutons

## I. Contenu scientifique
- [ ] Chaque outil actif affiche équations, unités, sources et statut, hypothèses, limites, version, niveau et avertissement général
- [ ] Les données d'exemple sont partout étiquetées « synthétique »
- [ ] Aucun outil « À venir » ne propose de calcul
