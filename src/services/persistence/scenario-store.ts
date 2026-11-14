import type { EnvelopeIssue, ScenarioEnvelope } from './envelope'
import {
  MAX_SCENARIOS,
  addScenario,
  duplicateScenario,
  exportBundle,
  exportOne,
  loadStored,
  parseImport,
  removeScenario,
  renameScenario,
  writeStored,
  type ImportRejection,
  type KnownModels,
  type SaveError,
  type StorageLike,
  type StoredScenario,
} from './scenarios'

// Magasin des scénarios enregistrés sur cet appareil. Chaque modification n'est prise en compte que si l'écriture
// dans le stockage du navigateur réussit : l'affichage ne montre jamais un travail qui n'est pas réellement conservé.

export interface ScenarioSnapshot {
  items: StoredScenario[]
  // Nombre d'éléments illisibles ou de simulateur inconnu écartés au chargement.
  skipped: number
}

export type SaveResult = { ok: true; id: string } | { ok: false; error: SaveError }

export type ImportResult =
  | { ok: false; issues: EnvelopeIssue[] }
  | {
      ok: true
      imported: number
      rejected: ImportRejection[]
      versionMismatches: number
      // Renseigné si l'import a été interrompu (stockage plein, trop de scénarios).
      error: SaveError | null
    }

export interface ScenarioStore {
  getSnapshot: () => ScenarioSnapshot
  subscribe: (listener: () => void) => () => void
  save: (envelope: ScenarioEnvelope) => SaveResult
  rename: (id: string, name: string) => boolean
  duplicate: (id: string, copySuffix: string) => SaveResult
  remove: (id: string) => boolean
  exportScenario: (id: string) => string | null
  exportAll: () => string
  importText: (text: string) => ImportResult
}

export interface ScenarioStoreDeps {
  storage: StorageLike | null
  knownModels: KnownModels
  makeId: () => string
  now: () => Date
}

const MAX_NAME_LENGTH = 200

export function createScenarioStore(deps: ScenarioStoreDeps): ScenarioStore {
  const loaded = loadStored(deps.storage, deps.knownModels)
  let items = loaded.items
  let snapshot: ScenarioSnapshot = { items, skipped: loaded.skipped }
  const listeners = new Set<() => void>()

  function commit(next: StoredScenario[]): boolean {
    if (!writeStored(deps.storage, next)) return false
    items = next
    snapshot = { items, skipped: loaded.skipped }
    listeners.forEach((listener) => listener())
    return true
  }

  return {
    getSnapshot: () => snapshot,
    subscribe: (listener) => {
      listeners.add(listener)
      return () => {
        listeners.delete(listener)
      }
    },

    save: (envelope) => {
      const id = deps.makeId()
      const added = addScenario(items, envelope, id)
      if (!added.ok) return added
      return commit(added.items) ? { ok: true, id } : { ok: false, error: 'storage' }
    },

    rename: (id, name) => {
      const trimmed = name.trim()
      if (trimmed === '' || trimmed.length > MAX_NAME_LENGTH) return false
      if (!items.some((item) => item.id === id)) return false
      return commit(renameScenario(items, id, trimmed, deps.now()))
    },

    duplicate: (id, copySuffix) => {
      if (items.length >= MAX_SCENARIOS) return { ok: false, error: 'tooMany' }
      const newId = deps.makeId()
      const next = duplicateScenario(items, id, newId, copySuffix, deps.now())
      if (next === null) return { ok: false, error: 'storage' }
      return commit(next) ? { ok: true, id: newId } : { ok: false, error: 'storage' }
    },

    remove: (id) => {
      if (!items.some((item) => item.id === id)) return false
      return commit(removeScenario(items, id))
    },

    exportScenario: (id) => {
      const item = items.find((candidate) => candidate.id === id)
      return item ? exportOne(item) : null
    },

    exportAll: () => exportBundle(items),

    importText: (text) => {
      const parsed = parseImport(text, deps.knownModels)
      if (!parsed.ok) return parsed

      let next = items
      let imported = 0
      let error: SaveError | null = null
      for (const envelope of parsed.scenarios) {
        const added = addScenario(next, envelope, deps.makeId())
        if (!added.ok) {
          error = added.error
          break
        }
        next = added.items
        imported++
      }
      if (imported > 0 && !commit(next)) {
        return {
          ok: true,
          imported: 0,
          rejected: parsed.rejected,
          versionMismatches: parsed.versionMismatches,
          error: 'storage',
        }
      }
      return {
        ok: true,
        imported,
        rejected: parsed.rejected,
        versionMismatches: parsed.versionMismatches,
        error,
      }
    },
  }
}
