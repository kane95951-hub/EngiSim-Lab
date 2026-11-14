import { describe, expect, it } from 'vitest'
import { SYNTHETIC_SCENARIOS, SYNTHETIC_UNITS } from './example'
import { computeDarcy } from './model'
import { MAX_DARCY_SCENARIOS, parseDarcyParameters, toDarcyParameters } from './scenario'

const params = { units: SYNTHETIC_UNITS, scenarios: SYNTHETIC_SCENARIOS.map((s) => ({ ...s })) }

describe('paramètres enregistrés (Darcy)', () => {
  it('relit à l’identique ce qui a été enregistré, et le calcul redonne les mêmes résultats', () => {
    const restored = parseDarcyParameters(JSON.parse(JSON.stringify(toDarcyParameters(params))))
    expect(restored).toEqual(params)
    const first = restored?.scenarios[0]
    const outcome = first && restored ? computeDarcy(first, restored.units) : null
    expect(outcome?.ok && outcome.value.flowRate).toBeCloseTo(9.869233e-8, 12)
  })

  it('refuse une unité inconnue', () => {
    const bad = toDarcyParameters(params) as { units: Record<string, unknown> }
    expect(parseDarcyParameters({ ...bad, units: { ...bad.units, pressure: 'atm' } })).toBeNull()
    expect(parseDarcyParameters({ ...bad, units: { ...bad.units, length: undefined } })).toBeNull()
  })

  it('refuse un nombre de scénarios hors limites', () => {
    const base = toDarcyParameters(params) as { scenarios: unknown[] }
    expect(parseDarcyParameters({ ...base, scenarios: [] })).toBeNull()
    const tooMany = Array.from({ length: MAX_DARCY_SCENARIOS + 1 }, () => base.scenarios[0])
    expect(parseDarcyParameters({ ...base, scenarios: tooMany })).toBeNull()
  })

  it('refuse un scénario mal formé', () => {
    const base = toDarcyParameters(params) as { scenarios: Record<string, unknown>[] }
    expect(parseDarcyParameters({ ...base, scenarios: [{ ...base.scenarios[0], k: 100 }] })).toBeNull()
    expect(parseDarcyParameters({ ...base, scenarios: ['texte'] })).toBeNull()
    expect(parseDarcyParameters(null)).toBeNull()
  })
})
