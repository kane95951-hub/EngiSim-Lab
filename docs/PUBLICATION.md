# Contrôle avant publication d'une version

Revue indépendante (SPEC.md §22). Chaque ligne indique comment la vérifier. Ne publier (étiquette Git) que si tout est coché.

| Contrôle | Comment |
|---|---|
| Le site fonctionne sans serveur | Site statique : aucune requête vers un service externe (vérifier dans l'onglet Réseau du navigateur) |
| Le build passe | `npm run build` puis `node scripts/check-dist.mjs` |
| Les tests passent | `npm test` |
| Le lint passe | `npm run lint` |
| Le préfixe GitHub Pages est respecté | Contrôle automatique + recette section B |
| Les outils actifs calculent réellement et réagissent aux paramètres | Recette section C et vérification de chaque outil sur le site |
| Les données invalides sont détectées | Recette section C |
| Unités, sources, hypothèses et limites visibles | Recette section I |
| Données synthétiques distinguées des mesures | Recette section I |
| Imports, exports et sauvegardes fonctionnels | Recette section H |
| Français et anglais complets | Recette section D (un test automatique contrôle les clés) |
| Thèmes clair et sombre ; mobile ; clavier | Recette sections D, E, F |
| Outils non achevés clairement « À venir » | Recette section I |
| Le README indique les limites | Relire la section « Limites connues » |
| Dépôt indépendant du projet Rock-Eval existant | Aucun fichier de l'ancien dépôt n'est copié ou modifié |
| Aucune clé ni secret dans le dépôt | Rechercher « key », « token », « secret » dans le dépôt |
| Licence choisie et fichier `LICENSE` présent | Décision du porteur du projet (ADR-09) |
