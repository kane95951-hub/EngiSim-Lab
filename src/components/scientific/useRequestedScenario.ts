import { useMemo } from 'react'
import { useLocation } from 'react-router-dom'
import { useScenarios } from '../../app/useScenarios'
import type { StoredScenario } from '../../services/persistence/scenarios'

export interface RequestedScenario<T> {
  // Scénario demandé depuis « Mes travaux » (via l'état de navigation), s'il existe pour cet outil.
  scenario: StoredScenario | null
  // Paramètres relus et validés ; null si absents ou invalides.
  state: T | null
  valid: boolean
}

export function useRequestedScenario<T>(
  simulatorId: string,
  parse: (raw: unknown) => T | null,
): RequestedScenario<T> {
  const location = useLocation()
  const { items } = useScenarios()
  const state = location.state as { scenarioId?: unknown } | null
  const requestedId = typeof state?.scenarioId === 'string' ? state.scenarioId : null
  const scenario = requestedId
    ? (items.find((item) => item.id === requestedId && item.simulatorId === simulatorId) ?? null)
    : null
  const parsed = useMemo(() => (scenario ? parse(scenario.parameters) : null), [scenario, parse])
  return { scenario, state: parsed, valid: scenario === null || parsed !== null }
}
