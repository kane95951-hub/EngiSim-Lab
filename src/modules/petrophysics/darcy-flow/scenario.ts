import { isRecord, oneOf, textField } from '../../../services/persistence/params'
import { UNIT_OPTIONS, type DarcyUnits } from './units'

export const MAX_DARCY_SCENARIOS = 3

export interface DarcyScenarioForm {
  k: string
  area: string
  mu: string
  length: string
  pUp: string
  pDown: string
}

export interface DarcyParams {
  units: DarcyUnits
  scenarios: DarcyScenarioForm[]
}

export function toDarcyParameters(params: DarcyParams): Record<string, unknown> {
  return {
    units: { ...params.units },
    scenarios: params.scenarios.map((scenario) => ({ ...scenario })),
  }
}

export function parseDarcyParameters(raw: unknown): DarcyParams | null {
  if (!isRecord(raw)) return null
  const rawUnits = raw['units']
  const rawScenarios = raw['scenarios']
  if (!isRecord(rawUnits) || !Array.isArray(rawScenarios)) return null
  if (rawScenarios.length < 1 || rawScenarios.length > MAX_DARCY_SCENARIOS) return null

  const permeability = oneOf(rawUnits['permeability'], UNIT_OPTIONS.permeability.map((option) => option.id))
  const area = oneOf(rawUnits['area'], UNIT_OPTIONS.area.map((option) => option.id))
  const viscosity = oneOf(rawUnits['viscosity'], UNIT_OPTIONS.viscosity.map((option) => option.id))
  const length = oneOf(rawUnits['length'], UNIT_OPTIONS.length.map((option) => option.id))
  const pressure = oneOf(rawUnits['pressure'], UNIT_OPTIONS.pressure.map((option) => option.id))
  if (permeability === null || area === null || viscosity === null || length === null || pressure === null) {
    return null
  }

  const scenarios: DarcyScenarioForm[] = []
  for (const entry of rawScenarios as unknown[]) {
    if (!isRecord(entry)) return null
    const k = textField(entry, 'k')
    const a = textField(entry, 'area')
    const mu = textField(entry, 'mu')
    const l = textField(entry, 'length')
    const pUp = textField(entry, 'pUp')
    const pDown = textField(entry, 'pDown')
    if (k === null || a === null || mu === null || l === null || pUp === null || pDown === null) return null
    scenarios.push({ k, area: a, mu, length: l, pUp, pDown })
  }
  return { units: { permeability, area, viscosity, length, pressure }, scenarios }
}
