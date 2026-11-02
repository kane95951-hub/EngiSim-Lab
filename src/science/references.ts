import type { Reference } from './types'

// Registre des références (miroir de docs/SOURCES.md).
// Règle : passer un statut à « verified » seulement après consultation réelle du document,
// avec la date dans `verifiedOn` et la citation complète.
export const REFERENCES: Reference[] = [
  {
    id: 'REF-PETERS-1986',
    citation:
      'Peters, 1986, Guidelines for Evaluating Petroleum Source Rock Using Programmed Pyrolysis',
    status: 'unverified',
  },
  {
    id: 'REF-ESPITALIE',
    citation: 'Espitalié et collaborateurs, travaux sur la pyrolyse Rock-Eval (article à identifier)',
    status: 'unverified',
  },
  {
    id: 'REF-ARCHIE-1942',
    citation:
      'Archie, 1942, The Electrical Resistivity Log as an Aid in Determining Some Reservoir Characteristics',
    status: 'unverified',
  },
  {
    id: 'REF-DARCY',
    citation:
      'M. Laforest et I. Jalliffier-Verne, « La loi de Darcy », Applications des mathématiques, Mathématiques appliquées et génie industriel (MAGI), Polytechnique Montréal (année de publication non indiquée sur le document)',
    status: 'verified',
    verifiedOn: '2026-10-31',
  },
  {
    id: 'REF-DARCY-COURS',
    citation:
      'Supports de cours en français « Loi de Darcy » et « Validité et limites d’application de la loi de Darcy » (auteurs et dates non indiqués sur les documents fournis)',
    status: 'unverified',
  },
  {
    id: 'REF-UNITS',
    citation:
      'Définitions des unités utilisées (darcy, atmosphère, psi, pied, bar, centipoise) : source à citer',
    status: 'to-source',
  },
  {
    id: 'REF-PETROPHYSICS',
    citation:
      'Définitions de la porosité, de la saturation et de la porosité par densités (manuel de pétrophysique à identifier)',
    status: 'to-source',
  },
  {
    id: 'REF-VK',
    citation: 'Source des domaines de types de matière organique du diagramme HI–OI (à identifier)',
    status: 'to-source',
  },
  {
    id: 'REF-ARRH',
    citation: 'Cinétique d’Arrhenius et paramètres A et Ea (source à identifier)',
    status: 'to-source',
  },
]

export function findReference(id: string): Reference | undefined {
  return REFERENCES.find((reference) => reference.id === id)
}
