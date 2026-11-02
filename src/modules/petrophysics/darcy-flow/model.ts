import { checkNumber, gatherIssues, type Checked, type Issue } from '../../../science/validation'
import {
  AREA_FACTORS,
  LENGTH_FACTORS,
  PERMEABILITY_FACTORS,
  PRESSURE_FACTORS,
  SECONDS_PER_DAY,
  VISCOSITY_FACTORS,
  type DarcyUnits,
} from './units'

// Écoulement de Darcy 1D, monophasique, stationnaire (fonctions pures, calcul en unités SI).
//
//   Q = −(k × A / μ) × dP/dx      avec  dP/dx = (P_aval − P_amont) / L      (axe x de l'amont vers l'aval)
//   |Q| = (k × A / μ) × (ΔP / L)  avec  ΔP = P_amont − P_aval
//   u = Q / A                      (vitesse de Darcy)
//   P(x) = P_amont + (dP/dx) × x   (profil linéaire : k et μ constants)
//
// Hypothèses : fluide incompressible, milieu homogène, k et μ constants (isotherme), écoulement laminaire,
// sans effet de la gravité (écoulement horizontal), pressions absolues (≥ 0). Source : REF-DARCY.
// Ce n'est pas un simulateur de réservoir : modèle analytique réduit.

export interface DarcyInput {
  k?: unknown
  area?: unknown
  mu?: unknown
  length?: unknown
  pUp?: unknown
  pDown?: unknown
}

export interface ProfilePoint {
  // Position (m) et pression (Pa).
  x: number
  p: number
}

export type FlowDirection = 'forward' | 'none' | 'reverse'

export interface DarcyResult {
  // Entrées converties en SI.
  k: number
  area: number
  mu: number
  length: number
  pUp: number
  pDown: number
  // dP/dx en Pa/m (signé).
  pressureGradient: number
  // Débit volumique en m³/s : positif de l'amont vers l'aval.
  flowRate: number
  // Débit en m³/jour (même signe).
  flowRatePerDay: number
  // Vitesse de Darcy en m/s (même signe).
  darcyVelocity: number
  direction: FlowDirection
  profile: ProfilePoint[]
}

export const PROFILE_SEGMENTS = 20

export function computeDarcy(input: DarcyInput, units: DarcyUnits): Checked<DarcyResult> {
  const k = checkNumber('k', input.k, { min: 0, minExclusive: true })
  const area = checkNumber('A', input.area, { min: 0, minExclusive: true })
  const mu = checkNumber('μ', input.mu, { min: 0, minExclusive: true })
  const length = checkNumber('L', input.length, { min: 0, minExclusive: true })
  // Pressions absolues : elles ne peuvent pas être négatives.
  const pUp = checkNumber('P_amont', input.pUp, { min: 0 })
  const pDown = checkNumber('P_aval', input.pDown, { min: 0 })
  if (!k.ok || !area.ok || !mu.ok || !length.ok || !pUp.ok || !pDown.ok) {
    return { ok: false, issues: gatherIssues(k, area, mu, length, pUp, pDown) }
  }

  const si = {
    k: k.value * PERMEABILITY_FACTORS[units.permeability],
    area: area.value * AREA_FACTORS[units.area],
    mu: mu.value * VISCOSITY_FACTORS[units.viscosity],
    length: length.value * LENGTH_FACTORS[units.length],
    pUp: pUp.value * PRESSURE_FACTORS[units.pressure],
    pDown: pDown.value * PRESSURE_FACTORS[units.pressure],
  }

  // Une conversion qui déborde ou s'annule rendrait le calcul faux : elle est refusée.
  const conversionIssues: Issue[] = []
  const strictlyPositive: [string, number][] = [
    ['k', si.k],
    ['A', si.area],
    ['μ', si.mu],
    ['L', si.length],
  ]
  for (const [field, value] of strictlyPositive) {
    if (!Number.isFinite(value) || value <= 0) conversionIssues.push({ field, code: 'notFinite' })
  }
  for (const [field, value] of [
    ['P_amont', si.pUp],
    ['P_aval', si.pDown],
  ] as [string, number][]) {
    if (!Number.isFinite(value)) conversionIssues.push({ field, code: 'notFinite' })
  }
  if (conversionIssues.length > 0) return { ok: false, issues: conversionIssues }

  const pressureDrop = si.pUp - si.pDown
  const pressureGradient = (si.pDown - si.pUp) / si.length
  const flowRate = ((si.k * si.area) / si.mu) * (pressureDrop / si.length)
  if (!Number.isFinite(flowRate) || !Number.isFinite(pressureGradient)) {
    return { ok: false, issues: [{ field: 'Q', code: 'notFinite' }] }
  }

  const profile: ProfilePoint[] = Array.from({ length: PROFILE_SEGMENTS + 1 }, (_, index) => {
    const x = (si.length * index) / PROFILE_SEGMENTS
    // Les extrémités reprennent exactement les pressions saisies (pas de dérive d'arrondi).
    const p =
      index === 0 ? si.pUp : index === PROFILE_SEGMENTS ? si.pDown : si.pUp + pressureGradient * x
    return { x, p }
  })

  return {
    ok: true,
    value: {
      ...si,
      pressureGradient,
      flowRate,
      flowRatePerDay: flowRate * SECONDS_PER_DAY,
      darcyVelocity: flowRate / si.area,
      direction: pressureDrop > 0 ? 'forward' : pressureDrop < 0 ? 'reverse' : 'none',
      profile,
    },
  }
}
