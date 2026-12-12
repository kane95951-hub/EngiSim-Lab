# SOURCES — Registre des références d'EngiSim Lab

Règle : une référence n'est « Vérifiée » qu'après consultation du document lui-même. Ne jamais compléter de mémoire un DOI, un volume ou des numéros de page. Tant que le statut n'est pas « Vérifiée », l'outil concerné ne dépasse pas le niveau N1 et la fiche affiche la mention `[À SOURCER]`.

## Références

| Id | Référence (telle que citée dans le cadrage) | Utilisée pour | Statut | Notes |
|---|---|---|---|---|
| REF-PETERS-1986 | Peters, 1986, *Guidelines for Evaluating Petroleum Source Rock Using Programmed Pyrolysis* | Rock-Eval : formules, repères d'interprétation | À vérifier | Compléter la référence bibliographique après consultation |
| REF-ESPITALIE | Espitalié et collaborateurs, travaux sur la pyrolyse Rock-Eval | Rock-Eval | À vérifier | Article précis à identifier |
| REF-ARCHIE-1942 | Archie, 1942, *The Electrical Resistivity Log as an Aid in Determining Some Reservoir Characteristics* | Loi d'Archie | À vérifier | Compléter après consultation |
| REF-DARCY | M. Laforest et I. Jalliffier-Verne, « La loi de Darcy », Applications des mathématiques, Mathématiques appliquées et génie industriel (MAGI), Polytechnique Montréal (année de publication non indiquée sur le document) | Darcy 1D : u = −(K/μ)∇p, écoulement stationnaire d'un fluide incompressible en milieu homogène isotherme | **Vérifiée le 2026-10-31** | Document fourni par le porteur du projet (fichier `ex7.pdf`) et lu ; support pédagogique, un manuel reste préférable |
| REF-DARCY-COURS | Supports de cours en français « Loi de Darcy » et « Validité et limites d'application de la loi de Darcy » (auteurs et dates non indiqués) | Conditions de validité (écoulement laminaire, milieu homogène et isotrope), dimension de la perméabilité intrinsèque (L²), viscosité en centipoises | À vérifier | Citation incomplète : non utilisée pour justifier un niveau de fidélité |
| REF-UNITS | Définitions du darcy, de l'atmosphère, du psi, du pied, du bar et du centipoise | Conversions d'unités du simulateur de Darcy | `[À SOURCER]` | Les facteurs sont dérivés de définitions exactes dans le code ; la source de ces définitions reste à citer |
| REF-PETROPHYSICS | Définitions de la porosité, de la saturation et de la porosité par densités (manuel de pétrophysique à identifier) | Porosité et saturation volumétrique | `[À SOURCER]` | Sans source : niveau N1 |
| REF-VK | Source des domaines de types de matière organique (HI–OI) | Zones Van Krevelen | `[À SOURCER]` | Sans source : pas de zones (ADR-08) |
| REF-ARRH | Cinétique d'Arrhenius ; paramètres A et Ea | Arrhenius | `[À SOURCER]` | Sinon paramètres « hypothétiques » |

## Points `[À SOURCER]` à ne pas coder avant vérification

- TOC minimal au-dessous duquel HI/OI sont peu fiables
- S2 minimal pour un Tmax exploitable
- Bornes de Tmax associées aux stades de maturité
- Limites des types de kérogène sur le diagramme HI–OI
- Source des définitions d'unités (darcy, atmosphère, psi, pied, bar, centipoise) : REF-UNITS
- Source des formules de porosité (volumes et densités) et de la saturation volumétrique
- Valeur de R et ordres de grandeur de A et Ea pour Arrhenius

## Jeux de données

| Id | Description | Origine | Licence | Statut |
|---|---|---|---|---|
| DATA-SYNTH-RE-01 | Échantillon Rock-Eval de test (S1=0,50 ; S2=8,00 ; S3=1,00 ; TOC=2,00 ; Tmax=440) | **Synthétique**, créé pour tester les formules | Libre (projet) | Étiqueté synthétique |

## Dépendances logicielles (licences)

Relevé effectué dans l'environnement de développement du porteur du projet (version 0.1.0). Toutes les licences sont permissives.

| Dépendance | Version | Licence | Usage |
|---|---|---|---|
| react | 19.3.1 | MIT | Interface |
| react-dom | 19.3.1 | MIT | Affichage dans le navigateur |
| react-router-dom | 7.18.4 | MIT | Navigation entre les pages |
| vite | 8.3.4 | MIT | Outil de fabrication du site |
| @vitejs/plugin-react | 6.1.2 | MIT | Prise en charge de React par Vite |
| vitest | 5.0.5 | MIT | Tests automatiques |
| typescript | 6.0.3 | Apache-2.0 | Langage et vérification des types |
| eslint | 10.13.0 | MIT | Contrôle de la qualité du code |
| @eslint/js | 10.0.1 | MIT | Règles ESLint de base |
| typescript-eslint | 8.71.2 | MIT | Règles ESLint pour TypeScript |
| eslint-plugin-react-hooks | 7.1.1 | MIT | Règles ESLint pour les hooks React |
| eslint-plugin-react-refresh | 0.5.7 | MIT | Règles ESLint pour le rechargement à chaud |
| globals | 17.13.0 | MIT | Noms globaux connus d'ESLint |
| @types/node | 24.19.2 | MIT | Types pour Node.js |
| @types/react | 19.3.0 | MIT | Types pour React |
| @types/react-dom | 19.3.0 | MIT | Types pour React DOM |

Aucune bibliothèque de graphiques ni de traduction n'est utilisée : les graphiques sont des SVG internes et la traduction est un module interne (ADR-10 et ADR-13).
Les dépendances indirectes (installées automatiquement) n'ont pas été relevées individuellement.
