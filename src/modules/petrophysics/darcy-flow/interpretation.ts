import type { Rule } from '../../../science/interpretation'

export interface DarcyContext {
  // Nombre de scénarios calculés, dont ceux sans écoulement et à écoulement inversé.
  count: number
  zeroFlow: number
  reverse: number
}

// Aucune « lecture » : seulement des hypothèses et des mises en garde sur le domaine de validité.
export const DARCY_RULES: Rule<DarcyContext>[] = [
  {
    id: 'assume-model',
    kind: 'assumption',
    referenceIds: [],
    applies: () => true,
    messageKey: 'darcy.assume.model',
  },
  {
    id: 'assume-pressures',
    kind: 'assumption',
    referenceIds: [],
    applies: () => true,
    messageKey: 'darcy.assume.pressures',
  },
  {
    id: 'warn-zero-flow',
    kind: 'warning',
    referenceIds: [],
    applies: (c) => c.zeroFlow > 0,
    messageKey: 'darcy.warn.zeroFlow',
  },
  {
    id: 'warn-reverse',
    kind: 'warning',
    referenceIds: [],
    applies: (c) => c.reverse > 0,
    messageKey: 'darcy.warn.reverse',
  },
  {
    id: 'warn-laminar',
    kind: 'warning',
    referenceIds: [],
    applies: () => true,
    messageKey: 'darcy.warn.laminar',
  },
  {
    id: 'warn-not-simulator',
    kind: 'warning',
    referenceIds: [],
    applies: () => true,
    messageKey: 'darcy.warn.notSimulator',
  },
  {
    id: 'warn-units',
    kind: 'warning',
    referenceIds: [],
    applies: () => true,
    messageKey: 'darcy.warn.units',
  },
]
