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

À remplir au Jour 2 : nom, version, licence, usage. Vérifier la licence de chaque dépendance avant publication.
