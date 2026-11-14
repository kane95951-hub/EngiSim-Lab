import { MODEL_METAS } from '../modules'
import { createScenarioStore } from '../services/persistence/scenario-store'

// Magasin partagé des scénarios enregistrés sur cet appareil (localStorage du navigateur).

function getStorage(): Storage | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

function makeId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

// Simulateurs dont le modèle est implémenté, avec la version actuelle de leur modèle.
export const KNOWN_MODELS: Record<string, string> = Object.fromEntries(
  MODEL_METAS.map((meta) => [meta.id, meta.modelVersion]),
)

export const scenarioStore = createScenarioStore({
  storage: getStorage(),
  knownModels: KNOWN_MODELS,
  makeId,
  now: () => new Date(),
})
