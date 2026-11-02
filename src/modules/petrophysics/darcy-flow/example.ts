import type { DarcyUnits } from './units'

// Exemple SYNTHÉTIQUE d'essai d'écoulement sur une carotte (aucune mesure réelle), en unités de laboratoire.
// Scénario A : k = 100 mD, A = 10 cm², μ = 1 cP, L = 10 cm, P_amont = 2 bar, P_aval = 1 bar.
//   Q = k·A·ΔP / (μ·L) = (100 × 9,869233 × 10⁻¹⁶ m²)(10⁻³ m²)(10⁵ Pa) / (10⁻³ Pa·s × 0,1 m) ≈ 9,869 × 10⁻⁸ m³/s
// Scénario B : perméabilité doublée → Q doublé.   Scénario C : longueur doublée → Q divisé par deux.
export const SYNTHETIC_UNITS: DarcyUnits = {
  permeability: 'mD',
  area: 'cm2',
  viscosity: 'cP',
  length: 'cm',
  pressure: 'bar',
}

export const SYNTHETIC_SCENARIOS = [
  { k: '100', area: '10', mu: '1', length: '10', pUp: '2', pDown: '1' },
  { k: '200', area: '10', mu: '1', length: '10', pUp: '2', pDown: '1' },
  { k: '100', area: '10', mu: '1', length: '20', pUp: '2', pDown: '1' },
]
