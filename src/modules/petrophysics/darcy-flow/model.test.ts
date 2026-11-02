import { describe, expect, it } from 'vitest'
import { isLevelSupported, maxSupportedLevel } from '../../../science/fidelity'
import { evaluateRules } from '../../../science/interpretation'
import { REFERENCES } from '../../../science/references'
import type { Checked } from '../../../science/validation'
import { SYNTHETIC_SCENARIOS, SYNTHETIC_UNITS } from './example'
import { DARCY_RULES } from './interpretation'
import { meta } from './meta'
import { PROFILE_SEGMENTS, computeDarcy, type DarcyInput, type DarcyResult } from './model'
import {
  AREA_FACTORS,
  DARCY_M2,
  DEFAULT_UNITS,
  LENGTH_FACTORS,
  PERMEABILITY_FACTORS,
  PRESSURE_FACTORS,
  SI_UNITS,
  VISCOSITY_FACTORS,
} from './units'

function must(result: Checked<DarcyResult>): DarcyResult {
  if (!result.ok) throw new Error('calcul refusé : ' + JSON.stringify(result.issues))
  return result.value
}

// Cas de référence calculé à la main en SI : Q = (1e-12 × 1e-2 / 1e-3) × (1e5 / 1) = 1e-6 m³/s.
const base: DarcyInput = { k: 1e-12, area: 1e-2, mu: 1e-3, length: 1, pUp: 2e5, pDown: 1e5 }

function relative(actual: number, expected: number): number {
  return Math.abs(actual - expected) / Math.abs(expected)
}

describe('conversions d’unités', () => {
  it('reproduit les valeurs usuelles (valeurs écrites à la main, tolérance relative 1e-7)', () => {
    expect(relative(PERMEABILITY_FACTORS.D, 9.869233e-13)).toBeLessThan(1e-7)
    expect(relative(PERMEABILITY_FACTORS.mD, 9.869233e-16)).toBeLessThan(1e-7)
    expect(relative(PRESSURE_FACTORS.psi, 6894.757)).toBeLessThan(1e-7)
  })

  it('applique les définitions exactes des autres unités', () => {
    expect(PRESSURE_FACTORS.bar).toBe(1e5)
    expect(PRESSURE_FACTORS.kPa).toBe(1e3)
    expect(PRESSURE_FACTORS.MPa).toBe(1e6)
    expect(VISCOSITY_FACTORS.cP).toBe(1e-3)
    expect(LENGTH_FACTORS.ft).toBe(0.3048)
    expect(LENGTH_FACTORS.cm).toBe(0.01)
    expect(AREA_FACTORS.cm2).toBe(1e-4)
    expect(PERMEABILITY_FACTORS.m2).toBe(1)
  })

  it('lie le millidarcy au darcy', () => {
    expect(PERMEABILITY_FACTORS.mD * 1000).toBeCloseTo(DARCY_M2, 25)
  })
})

describe('Darcy 1D : cas nominal', () => {
  it('calcule Q = 1e-6 m³/s, u = 1e-4 m/s et dP/dx = −1e5 Pa/m', () => {
    const r = must(computeDarcy(base, SI_UNITS))
    expect(relative(r.flowRate, 1e-6)).toBeLessThan(1e-12)
    expect(relative(r.darcyVelocity, 1e-4)).toBeLessThan(1e-12)
    expect(r.pressureGradient).toBe(-1e5)
    expect(relative(r.flowRatePerDay, 0.0864)).toBeLessThan(1e-12)
    expect(r.direction).toBe('forward')
  })

  it('lie la vitesse de Darcy au débit : u = Q / A', () => {
    const r = must(computeDarcy(base, SI_UNITS))
    expect(r.darcyVelocity).toBe(r.flowRate / r.area)
  })

  it('accepte des textes avec virgule décimale', () => {
    const r = must(
      computeDarcy({ k: '1e-12', area: '0,01', mu: '0,001', length: '1', pUp: '200000', pDown: '100000' }, SI_UNITS),
    )
    expect(relative(r.flowRate, 1e-6)).toBeLessThan(1e-12)
  })

  it('reproduit l’exemple synthétique de l’interface (A ≈ 9,869e-8 m³/s, B = 2 A, C = A / 2)', () => {
    const [a, b, c] = SYNTHETIC_SCENARIOS.map((s) => must(computeDarcy(s, SYNTHETIC_UNITS)))
    expect(relative(a?.flowRate ?? 0, 9.869233e-8)).toBeLessThan(1e-6)
    expect(relative(b?.flowRate ?? 0, 2 * (a?.flowRate ?? 1))).toBeLessThan(1e-12)
    expect(relative(c?.flowRate ?? 0, (a?.flowRate ?? 1) / 2)).toBeLessThan(1e-12)
  })

  it('donne le même résultat physique quel que soit le jeu d’unités', () => {
    const si = must(computeDarcy(base, SI_UNITS))
    // Mêmes grandeurs exprimées en unités de laboratoire.
    const lab = must(
      computeDarcy(
        {
          k: 1e-12 / PERMEABILITY_FACTORS.mD,
          area: 1e-2 / AREA_FACTORS.cm2,
          mu: 1e-3 / VISCOSITY_FACTORS.cP,
          length: 1 / LENGTH_FACTORS.ft,
          pUp: 2e5 / PRESSURE_FACTORS.psi,
          pDown: 1e5 / PRESSURE_FACTORS.psi,
        },
        { permeability: 'mD', area: 'cm2', viscosity: 'cP', length: 'ft', pressure: 'psi' },
      ),
    )
    expect(relative(lab.flowRate, si.flowRate)).toBeLessThan(1e-9)
    expect(relative(lab.pressureGradient, si.pressureGradient)).toBeLessThan(1e-9)
  })
})

describe('Darcy 1D : effets des paramètres', () => {
  const flow = (changes: DarcyInput) => must(computeDarcy({ ...base, ...changes }, SI_UNITS)).flowRate

  it('augmente avec la perméabilité, proportionnellement', () => {
    expect(flow({ k: 2e-12 })).toBeGreaterThan(flow({}))
    expect(relative(flow({ k: 2e-12 }), 2 * flow({}))).toBeLessThan(1e-12)
  })

  it('diminue avec la viscosité', () => {
    expect(flow({ mu: 2e-3 })).toBeLessThan(flow({}))
    expect(relative(flow({ mu: 2e-3 }), flow({}) / 2)).toBeLessThan(1e-12)
  })

  it('diminue avec la longueur pour une différence de pression donnée', () => {
    expect(flow({ length: 2 })).toBeLessThan(flow({}))
    expect(relative(flow({ length: 2 }), flow({}) / 2)).toBeLessThan(1e-12)
  })

  it('est proportionnel à la section et à la différence de pression', () => {
    expect(relative(flow({ area: 2e-2 }), 2 * flow({}))).toBeLessThan(1e-12)
    expect(relative(flow({ pUp: 3e5 }), 2 * flow({}))).toBeLessThan(1e-12)
  })
})

describe('Darcy 1D : cas limites', () => {
  it('donne un débit nul et aucune direction quand les pressions sont égales', () => {
    const r = must(computeDarcy({ ...base, pUp: 1e5, pDown: 1e5 }, SI_UNITS))
    expect(r.flowRate).toBe(0)
    expect(Object.is(r.flowRate, -0)).toBe(false)
    expect(r.darcyVelocity).toBe(0)
    expect(r.pressureGradient).toBe(0)
    expect(r.direction).toBe('none')
  })

  it('change de signe quand la pression aval dépasse la pression amont', () => {
    const forward = must(computeDarcy(base, SI_UNITS))
    const reverse = must(computeDarcy({ ...base, pUp: 1e5, pDown: 2e5 }, SI_UNITS))
    expect(reverse.flowRate).toBe(-forward.flowRate)
    expect(reverse.pressureGradient).toBe(-forward.pressureGradient)
    expect(reverse.direction).toBe('reverse')
  })

  it('accepte une pression nulle (limite des pressions absolues)', () => {
    const r = must(computeDarcy({ ...base, pDown: 0 }, SI_UNITS))
    expect(r.profile[PROFILE_SEGMENTS]?.p).toBe(0)
  })

  it('construit un profil linéaire dont les extrémités sont exactes', () => {
    const r = must(computeDarcy(base, SI_UNITS))
    expect(r.profile).toHaveLength(PROFILE_SEGMENTS + 1)
    expect(r.profile[0]).toEqual({ x: 0, p: 2e5 })
    expect(r.profile[PROFILE_SEGMENTS]).toEqual({ x: 1, p: 1e5 })
    expect(r.profile[PROFILE_SEGMENTS / 2]?.p).toBeCloseTo(1.5e5, 6)
  })

  it('a un profil décroissant dans le sens de l’écoulement', () => {
    const pressures = must(computeDarcy(base, SI_UNITS)).profile.map((point) => point.p)
    for (let i = 1; i < pressures.length; i++) {
      expect(pressures[i] ?? 0).toBeLessThan(pressures[i - 1] ?? 0)
    }
  })
})

describe('Darcy 1D : entrées invalides', () => {
  it('refuse les paramètres nuls ou négatifs', () => {
    expect(computeDarcy({ ...base, k: 0 }, SI_UNITS)).toEqual({
      ok: false,
      issues: [{ field: 'k', code: 'notAboveMin', bound: 0 }],
    })
    for (const changes of [{ area: -1 }, { mu: 0 }, { length: 0 }, { length: -2 }]) {
      expect(computeDarcy({ ...base, ...changes }, SI_UNITS).ok).toBe(false)
    }
  })

  it('refuse une pression négative', () => {
    expect(computeDarcy({ ...base, pDown: -1 }, SI_UNITS)).toEqual({
      ok: false,
      issues: [{ field: 'P_aval', code: 'belowMin', bound: 0 }],
    })
  })

  it('signale les valeurs manquantes sans les remplacer par zéro', () => {
    const result = computeDarcy({ k: 1e-12 }, SI_UNITS)
    expect(result.ok).toBe(false)
    if (!result.ok) {
      expect(result.issues.map((i) => i.field)).toEqual(['A', 'μ', 'L', 'P_amont', 'P_aval'])
      expect(result.issues.every((i) => i.code === 'missing')).toBe(true)
    }
  })

  it('refuse les valeurs non numériques ou infinies', () => {
    for (const bad of ['abc', Number.NaN, Infinity]) {
      expect(computeDarcy({ ...base, mu: bad }, SI_UNITS)).toEqual({
        ok: false,
        issues: [{ field: 'μ', code: 'notFinite' }],
      })
    }
  })

  it('refuse un résultat qui déborde au lieu de l’afficher', () => {
    expect(computeDarcy({ ...base, k: 1e300, area: 1e300 }, SI_UNITS)).toEqual({
      ok: false,
      issues: [{ field: 'Q', code: 'notFinite' }],
    })
  })

  it('refuse une conversion qui s’annule (valeur trop petite pour le calcul)', () => {
    expect(computeDarcy({ ...base, k: 1e-320 }, DEFAULT_UNITS).ok).toBe(false)
  })
})

describe('interprétation et fiche scientifique', () => {
  it('pose les hypothèses et les mises en garde permanentes, sans lecture', () => {
    const report = evaluateRules(DARCY_RULES, { count: 1, zeroFlow: 0, reverse: 0 }, REFERENCES)
    expect(report.assumptions.map((f) => f.ruleId)).toEqual(['assume-model', 'assume-pressures'])
    expect(report.warnings.map((f) => f.ruleId)).toEqual(['warn-laminar', 'warn-not-simulator', 'warn-units'])
    expect(report.readings).toEqual([])
  })

  it('signale un écoulement nul et un écoulement inversé', () => {
    const report = evaluateRules(DARCY_RULES, { count: 3, zeroFlow: 1, reverse: 1 }, REFERENCES)
    const ids = report.warnings.map((f) => f.ruleId)
    expect(ids).toContain('warn-zero-flow')
    expect(ids).toContain('warn-reverse')
  })

  it('peut atteindre N2 grâce à la référence vérifiée, pas davantage', () => {
    expect(meta.id).toBe('darcy-flow')
    expect(maxSupportedLevel(meta, REFERENCES)).toBe('N2')
    expect(isLevelSupported('N2', meta, REFERENCES)).toBe(true)
    expect(isLevelSupported('N3', meta, REFERENCES)).toBe(false)
  })

  it('décrit chaque grandeur avec une unité, sans symbole en double', () => {
    const symbols = meta.variables.map((v) => v.symbol)
    expect(new Set(symbols).size).toBe(symbols.length)
    for (const variable of meta.variables) expect(variable.unit.trim()).not.toBe('')
  })
})
