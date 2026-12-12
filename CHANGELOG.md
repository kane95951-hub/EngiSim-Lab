# Journal des changements

## 0.1.0 — alpha

Première version publique, issue du plan de 14 jours.

### Ajouté
- Catalogue de 20 outils sur 15 domaines, avec recherche, filtres et statuts « Disponible », « Prototype », « À venir ».
- **Écoulement de Darcy 1D** (disponible, N2) : débit, vitesse de Darcy, profil de pression, trois scénarios comparés, conversions d'unités testées.
- **Interpréteur Rock-Eval** (prototype, N1) : HI, OI, PI, S2/S3 ; saisie manuelle ; import CSV avec association des colonnes, confirmation des unités, détection des doublons, des valeurs invalides et des écarts avec HI/OI importés ; export CSV.
- **Diagramme de Van Krevelen** (prototype, N1) : nuage HI–OI interactif sans zones de classification ; export CSV et JSON.
- **Porosité et saturation en eau** (prototype, N1) : porosité par volumes ou par masses volumiques, saturation volumétrique.
- Interface bilingue FR/EN, thèmes clair et sombre, couleur d'accent, lien d'évitement, navigation au clavier, garde-fou contre l'écran blanc.
- Scénarios enregistrés localement, page « Mes travaux », export et import JSON versionnés validés, rapport imprimable.
- Gabarit scientifique : références avec statut de vérification, niveaux N1/N2/N3 calculés à partir des sources, interprétations réservées aux sources vérifiées.
- Tests automatiques des moteurs, des conversions, des exports, des contrastes et de la cohérence du catalogue ; contrôle du préfixe GitHub Pages après chaque fabrication.

### Non inclus (voir la feuille de route)
- Loi d'Archie, maturation d'Arrhenius, et les outils des autres domaines (marqués « À venir »).
- Zones du diagramme de Van Krevelen et seuils de classification Rock-Eval (sources à identifier).
- Niveau N3 : aucun cas de référence publié n'a encore été reproduit.
- Enregistrement de l'import CSV Rock-Eval dans les scénarios ; tests navigateur automatisés.
