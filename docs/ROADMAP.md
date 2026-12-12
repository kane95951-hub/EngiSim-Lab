# Feuille de route

Principe : peu d'outils, mais justes. Un outil n'avance d'un niveau que sur preuve (sources vérifiées, tests, cas de référence).

## Prochaines étapes (jours 15 à 21 du plan)
1. **Stabilisation** : corriger tout défaut relevé par la recette avant d'ajouter une fonction.
2. **Vérification des sources** (en parallèle) : consulter Peters (1986) et un article d'Espitalié pour Rock-Eval, Archie (1942), et un manuel de pétrophysique pour la porosité. Une source consultée permet de passer l'outil de N1 à N2.
3. **Loi d'Archie** : saturation déduite des résistivités, avec a, m et n saisis explicitement (Sw distincte de la saturation volumétrique).
4. **Maturation d'Arrhenius** (pédagogique, N1) : cinétique de premier ordre, température absolue, paramètres désignés comme hypothétiques tant qu'ils ne sont pas sourcés.
5. **Extension conditionnelle** : un premier cas de poutre en génie civil, seulement avec une référence technique et des cas de test indépendants ; sinon revue scientifique, accessibilité et performances.
6. **Bêta v0.2** : recette complète sur le site public, changelog, niveaux et limites à jour.

## Ensuite
- Graphiques de roche mère (S2–TOC, HI–Tmax, PI–Tmax), uniquement avec des seuils sourcés.
- Zones du diagramme de Van Krevelen, si une source identifiable est trouvée.
- Reynolds et Darcy–Weisbach ; équation de Peng–Robinson ; déclin d'Arps sur mesures importées.
- Outils liés à la sécurité (forage, production, structures) : seulement après validation spécialisée et avec des avertissements renforcés.
- Premier cas de validation chiffré (N3) pour un outil.
- Sauvegarde de l'import CSV, tests navigateur automatisés, éventuellement IndexedDB si le volume l'exige.

## Hors périmètre
Comptes et synchronisation en ligne, serveur, simulation lourde de réservoir, dimensionnement réglementaire, 3D sans valeur spatiale réelle.
