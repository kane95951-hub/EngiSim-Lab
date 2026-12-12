# EngiSim Lab

Atelier web de simulateurs de calcul pour l'ingénierie (géochimie pétrolière, pétrophysique, écoulements en milieu poreux…).
Ce n'est **pas** un site de cours : chaque outil permet de saisir ou d'importer des données, de lancer un modèle,
de lire des résultats avec leurs unités, de comparer des scénarios et de consulter les équations, les sources et les limites.

- Site publié : https://kane95951-hub.github.io/EngiSim-Lab/
- Version : **0.1.0 (alpha)** — voir [`CHANGELOG.md`](CHANGELOG.md) et la [feuille de route](docs/ROADMAP.md)
- Projet **indépendant** du simulateur Rock-Eval existant (https://kane95951-hub.github.io/Rock-Eval-Simulator/) : ce dernier n'est pas modifié.

> EngiSim Lab est un atelier de simulation et de calcul à vocation pédagogique et exploratoire. Les résultats dépendent des
> hypothèses, des données et du domaine de validité de chaque modèle. Ils ne remplacent ni une mesure expérimentale, ni une
> validation indépendante, ni un logiciel certifié, ni l'avis d'un ingénieur qualifié.

## État des outils

Le catalogue contient 20 outils répartis sur 15 domaines. À la version 0.1.0, **un seul est « Disponible »**, trois sont
des **prototypes** et seize sont **à venir** (ils ne calculent rien).

| Outil | Statut | Niveau | Ce qu'il fait |
|---|---|---|---|
| Écoulement de Darcy 1D | Disponible | N2 | Débit, vitesse de Darcy, profil de pression ; jusqu'à 3 scénarios ; conversions mD, cP, bar, psi, ft |
| Interpréteur Rock-Eval | Prototype | N1 | HI, OI, PI, S2/S3 ; saisie manuelle ou import CSV (colonnes, unités, doublons, export) |
| Diagramme de Van Krevelen | Prototype | N1 | Nuage HI–OI interactif, sélection, comparaison, export CSV et JSON — **sans zones** |
| Porosité et saturation en eau | Prototype | N1 | Porosité par volumes ou par masses volumiques, saturation volumétrique |

**Niveaux de fidélité** : N1 = modèle pédagogique ; N2 = équation publiée implémentée, avec unités, hypothèses et tests ;
N3 = cas de référence publié reproduit avec un écart chiffré. **Aucun outil n'est au niveau N3.** Le niveau affiché ne peut pas
dépasser ce que les sources vérifiées justifient (un test automatique le contrôle).

## Fonctionnalités communes

- Interface en français et en anglais ; thèmes clair, sombre ou suivant le système ; six couleurs d'accent (contrastes mesurés).
- Recherche et filtres par domaine et par disponibilité.
- Scénarios enregistrés dans le navigateur (page « Mes travaux »), export et import JSON versionnés, export CSV, rapport imprimable.
- Chaque outil affiche ses équations, unités, hypothèses, limites, sources et leur statut de vérification.
- Les valeurs manquantes restent manquantes : aucune n'est remplacée par zéro. Les entrées invalides sont refusées avec un message.
- Tout fonctionne dans le navigateur : pas de serveur, pas de compte, aucune donnée envoyée.

## Limites connues de cette version

- **Sources** : une seule référence est vérifiée (la loi de Darcy, support de cours de Polytechnique Montréal). Celles de
  Rock-Eval (Peters 1986, Espitalié) et d'Archie ne sont pas encore consultées : les outils concernés restent au niveau N1.
  Voir [`docs/SOURCES.md`](docs/SOURCES.md).
- **Aucun seuil de classification** (maturité, type de kérogène, qualité de roche mère) n'est appliqué : aucune source n'est
  vérifiée. L'interprétation se limite à des hypothèses et des mises en garde. Le diagramme de Van Krevelen n'a pas de zones.
- **Unités** : les conversions (darcy, psi, pied…) sont dérivées de définitions exactes dans le code, mais la source de ces
  définitions n'est pas encore citée.
- **Darcy** : écoulement laminaire supposé, sans calcul du nombre de Reynolds ; modèle analytique réduit, pas un simulateur de réservoir.
- **Sauvegarde** : les travaux restent sur l'appareil, sans synchronisation ; ils peuvent être perdus. L'import CSV Rock-Eval n'est
  pas enregistré dans les scénarios.
- **Tests** : les moteurs de calcul sont testés automatiquement ; l'affichage, le clavier, le mobile et la console du
  navigateur sont vérifiés à la main ([`docs/RECETTE.md`](docs/RECETTE.md)). Il n'y a pas de test navigateur automatisé.
- Les exemples fournis sont **synthétiques** : ils servent à vérifier les formules, pas à représenter des mesures.

## Développement

Prérequis : Node.js 22 ou plus récent.

```
npm install
npm run lint        # qualité du code
npm test            # tests des moteurs de calcul et de la cohérence du produit
npm run build       # fabrication du site dans dist/
node scripts/check-dist.mjs   # contrôle du préfixe /EngiSim-Lab/ dans le site fabriqué
npm run dev         # aperçu local
```

Technologies : React, TypeScript, Vite, Vitest, ESLint. Routage par adresse à dièse (compatible GitHub Pages).

Organisation : `src/modules/<domaine>/<outil>/` contient pour chaque outil le moteur de calcul pur (`model.ts`), ses tests, les
règles d'interprétation, la fiche scientifique (`meta.ts`) et l'interface. Le catalogue (`src/catalog/simulators.ts`) est la
source de vérité de la liste des outils. Pour ajouter un outil : [`docs/NOUVEL-OUTIL.md`](docs/NOUVEL-OUTIL.md).
Spécifications et décisions : [`SPEC.md`](SPEC.md). Consignes pour un agent de développement : [`CLAUDE.md`](CLAUDE.md).

## Publication sur GitHub Pages

Le déploiement est automatique à chaque envoi sur la branche `main` (lint, tests, build, contrôle du préfixe, publication).
À faire **une seule fois à la main** : sur GitHub, *Settings → Pages → Build and deployment → Source : GitHub Actions*.
Le dépôt doit être public pour utiliser GitHub Pages gratuitement. Le nom du dépôt (`EngiSim-Lab`) est repris dans
`vite.config.ts` (`base`) et dans `scripts/check-dist.mjs` : s'il change, modifier ces deux fichiers.

## Licence

Aucune licence n'est encore choisie. En l'absence de fichier `LICENSE`, le code reste protégé par le droit d'auteur :
sa réutilisation n'est pas autorisée sans accord de l'auteur. Les dépendances utilisées sont sous licences MIT ou Apache-2.0
(voir `docs/SOURCES.md`).
