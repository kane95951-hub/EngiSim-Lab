import { useSyncExternalStore } from 'react'
import type { ScenarioSnapshot } from '../services/persistence/scenario-store'
import { scenarioStore } from './scenarios'

// Abonnement d'un composant à la liste des scénarios enregistrés.
export function useScenarios(): ScenarioSnapshot {
  return useSyncExternalStore(scenarioStore.subscribe, scenarioStore.getSnapshot)
}
