import {
  ENVELOPE_KIND,
  ENVELOPE_SCHEMA_VERSION,
  parseEnvelopeData,
  serializeEnvelope,
  type EnvelopeIssue,
  type ScenarioEnvelope,
} from './envelope'
import { isRecord } from './params'

// Scénarios enregistrés localement : fonctions pures sur des listes, plus lecture/écriture du stockage.
// Les travaux restent sur l'appareil ; ils ne sont pas synchronisés et peuvent être perdus.

export interface StoredScenario extends ScenarioEnvelope {
  // Identifiant local, propre à cet appareil (jamais exporté).
  id: string
}

export const SCENARIOS_STORAGE_KEY = 'engisim.scenarios.v1'
export const BUNDLE_KIND = 'engisim-scenario-bundle'
export const MAX_SCENARIOS = 200
// Taille maximale d'un scénario sérialisé, en caractères (le stockage du navigateur est limité à quelques Mo).
export const MAX_SCENARIO_CHARS = 1_000_000

export type StorageLike = Pick<Storage, 'getItem' | 'setItem'>
export type KnownModels = Record<string, string>

export type SaveError = 'storage' | 'tooMany' | 'tooLarge'

function stripId(item: StoredScenario): ScenarioEnvelope {
  const { id: _id, ...envelope } = item
  void _id
  return envelope
}

// Relit les scénarios enregistrés ; tout élément invalide ou d'un simulateur inconnu est écarté et compté.
export function loadStored(
  storage: StorageLike | null,
  knownModels: KnownModels,
): { items: StoredScenario[]; skipped: number } {
  if (!storage) return { items: [], skipped: 0 }
  try {
    const raw = storage.getItem(SCENARIOS_STORAGE_KEY)
    if (!raw) return { items: [], skipped: 0 }
    const data: unknown = JSON.parse(raw)
    if (!isRecord(data) || !Array.isArray(data['items'])) return { items: [], skipped: 0 }

    const items: StoredScenario[] = []
    const seen = new Set<string>()
    let skipped = 0
    for (const entry of data['items'] as unknown[]) {
      const id = isRecord(entry) ? entry['id'] : undefined
      const parsed = parseEnvelopeData(entry, knownModels)
      if (!parsed.ok || typeof id !== 'string' || id === '' || seen.has(id)) {
        skipped++
        continue
      }
      seen.add(id)
      items.push({ ...parsed.envelope, id })
    }
    return { items, skipped }
  } catch {
    return { items: [], skipped: 0 }
  }
}

export function serializeStored(items: StoredScenario[]): string {
  return JSON.stringify({ schemaVersion: ENVELOPE_SCHEMA_VERSION, items })
}

export function writeStored(storage: StorageLike | null, items: StoredScenario[]): boolean {
  if (!storage) return false
  try {
    storage.setItem(SCENARIOS_STORAGE_KEY, serializeStored(items))
    return true
  } catch {
    return false
  }
}

export function addScenario(
  items: StoredScenario[],
  envelope: ScenarioEnvelope,
  id: string,
): { ok: true; items: StoredScenario[] } | { ok: false; error: SaveError } {
  if (items.length >= MAX_SCENARIOS) return { ok: false, error: 'tooMany' }
  if (serializeEnvelope(envelope).length > MAX_SCENARIO_CHARS) return { ok: false, error: 'tooLarge' }
  return { ok: true, items: [...items, { ...envelope, id }] }
}

export function renameScenario(
  items: StoredScenario[],
  id: string,
  name: string,
  now: Date,
): StoredScenario[] {
  return items.map((item) =>
    item.id === id ? { ...item, name, updatedAt: now.toISOString() } : item,
  )
}

export function duplicateScenario(
  items: StoredScenario[],
  id: string,
  newId: string,
  copySuffix: string,
  now: Date,
): StoredScenario[] | null {
  const original = items.find((item) => item.id === id)
  if (!original) return null
  const timestamp = now.toISOString()
  const copy: StoredScenario = {
    ...original,
    id: newId,
    name: `${original.name} ${copySuffix}`.slice(0, 200),
    createdAt: timestamp,
    updatedAt: timestamp,
    // Copie profonde des paramètres : modifier la copie ne doit jamais modifier l'original.
    parameters: JSON.parse(JSON.stringify(original.parameters)) as Record<string, unknown>,
  }
  return [...items, copy]
}

export function removeScenario(items: StoredScenario[], id: string): StoredScenario[] {
  return items.filter((item) => item.id !== id)
}

// Nom de fichier sûr déduit du nom d'un scénario (lettres et chiffres sans accent, séparés par des tirets).
export function scenarioFileName(name: string): string {
  const slug = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
  return `engisim-${slug === '' ? 'scenario' : slug}.json`
}

// Export ------------------------------------------------------------------------------------------------

export function exportOne(item: StoredScenario): string {
  return serializeEnvelope(stripId(item))
}

export function exportBundle(items: StoredScenario[]): string {
  return JSON.stringify(
    { kind: BUNDLE_KIND, schemaVersion: ENVELOPE_SCHEMA_VERSION, scenarios: items.map(stripId) },
    null,
    2,
  )
}

// Import ------------------------------------------------------------------------------------------------

export interface ImportRejection {
  // Position de l'élément dans le fichier (à partir de 1).
  position: number
  issues: EnvelopeIssue[]
}

export type ImportParse =
  | { ok: true; scenarios: ScenarioEnvelope[]; rejected: ImportRejection[]; versionMismatches: number }
  | { ok: false; issues: EnvelopeIssue[] }

// Lit un fichier contenant un scénario ou un lot de scénarios. Rien n'est exécuté : chaque élément est validé.
export function parseImport(text: string, knownModels: KnownModels): ImportParse {
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    return { ok: false, issues: [{ code: 'invalidJson' }] }
  }
  if (!isRecord(data)) return { ok: false, issues: [{ code: 'notAnObject' }] }

  let entries: unknown[]
  if (data['kind'] === BUNDLE_KIND) {
    if (data['schemaVersion'] !== ENVELOPE_SCHEMA_VERSION) {
      return { ok: false, issues: [{ code: 'unsupportedSchemaVersion', field: 'schemaVersion' }] }
    }
    if (!Array.isArray(data['scenarios'])) {
      return { ok: false, issues: [{ code: 'missingField', field: 'scenarios' }] }
    }
    entries = data['scenarios'] as unknown[]
  } else if (data['kind'] === ENVELOPE_KIND) {
    entries = [data]
  } else {
    return { ok: false, issues: [{ code: 'wrongKind', field: 'kind' }] }
  }

  const scenarios: ScenarioEnvelope[] = []
  const rejected: ImportRejection[] = []
  let versionMismatches = 0
  entries.forEach((entry, index) => {
    const parsed = parseEnvelopeData(entry, knownModels)
    if (!parsed.ok) {
      rejected.push({ position: index + 1, issues: parsed.issues })
      return
    }
    if (parsed.warnings.includes('modelVersionMismatch')) versionMismatches++
    scenarios.push(parsed.envelope)
  })
  return { ok: true, scenarios, rejected, versionMismatches }
}
