import { describe, expect, it } from 'vitest'
import { createEnvelope } from './envelope'
import {
  BUNDLE_KIND,
  MAX_SCENARIOS,
  MAX_SCENARIO_CHARS,
  SCENARIOS_STORAGE_KEY,
  addScenario,
  duplicateScenario,
  exportBundle,
  exportOne,
  loadStored,
  parseImport,
  removeScenario,
  renameScenario,
  scenarioFileName,
  serializeStored,
  writeStored,
  type StorageLike,
  type StoredScenario,
} from './scenarios'

const known = { demo: '1.0.0', other: '2.0.0' }
const now = new Date('2026-11-05T09:00:00Z')

function envelope(name = 'Essai', parameters: Record<string, unknown> = { a: 1 }, simulatorId = 'demo') {
  return createEnvelope({ simulatorId, modelVersion: known[simulatorId as 'demo'] ?? '1.0.0', name, parameters, now })
}

function stored(id: string, name = 'Essai'): StoredScenario {
  return { ...envelope(name), id }
}

function memoryStorage(initial?: string): StorageLike & { value: string | null } {
  const box = { value: initial ?? null }
  return {
    get value() {
      return box.value
    },
    getItem: () => box.value,
    setItem: (_key: string, value: string) => {
      box.value = value
    },
  }
}

describe('loadStored / writeStored', () => {
  it('relit à l’identique ce qui a été écrit', () => {
    const storage = memoryStorage()
    const items = [stored('a'), stored('b', 'Autre')]
    expect(writeStored(storage, items)).toBe(true)
    expect(loadStored(storage, known)).toEqual({ items, skipped: 0 })
  })

  it('renvoie une liste vide sans stockage, sans donnée ou avec un JSON illisible', () => {
    expect(loadStored(null, known)).toEqual({ items: [], skipped: 0 })
    expect(loadStored(memoryStorage(), known)).toEqual({ items: [], skipped: 0 })
    expect(loadStored(memoryStorage('{pas du json'), known)).toEqual({ items: [], skipped: 0 })
    expect(loadStored(memoryStorage('{"items": 3}'), known)).toEqual({ items: [], skipped: 0 })
  })

  it('écarte et compte les éléments invalides, d’un simulateur inconnu ou à identifiant en double', () => {
    const good = stored('a')
    const unknown = { ...envelope('x', { a: 1 }, 'demo'), simulatorId: 'inconnu', id: 'u' }
    const duplicate = { ...stored('a', 'Doublon') }
    const noId = { ...envelope('sans id') }
    const garbage = 42
    const raw = JSON.stringify({ items: [good, unknown, duplicate, noId, garbage] })
    const result = loadStored(memoryStorage(raw), known)
    expect(result.items).toEqual([good])
    expect(result.skipped).toBe(4)
  })

  it('signale un échec d’écriture', () => {
    const broken: StorageLike = {
      getItem: () => null,
      setItem: () => {
        throw new Error('quota dépassé')
      },
    }
    expect(writeStored(broken, [stored('a')])).toBe(false)
    expect(writeStored(null, [stored('a')])).toBe(false)
  })

  it('sérialise avec la version du format', () => {
    expect(JSON.parse(serializeStored([stored('a')]))).toMatchObject({ schemaVersion: 1 })
    expect(SCENARIOS_STORAGE_KEY).toContain('.v1')
  })
})

describe('modification de la liste', () => {
  it('ajoute un scénario avec son identifiant local', () => {
    const result = addScenario([], envelope(), 'id-1')
    expect(result.ok && result.items.map((i) => i.id)).toEqual(['id-1'])
  })

  it('refuse un ajout quand la limite est atteinte', () => {
    const full = Array.from({ length: MAX_SCENARIOS }, (_, i) => stored(`id-${i}`))
    expect(addScenario(full, envelope(), 'new')).toEqual({ ok: false, error: 'tooMany' })
  })

  it('refuse un scénario trop volumineux', () => {
    const huge = envelope('Gros', { data: 'x'.repeat(MAX_SCENARIO_CHARS) })
    expect(addScenario([], huge, 'id')).toEqual({ ok: false, error: 'tooLarge' })
  })

  it('renomme un scénario et met à jour sa date de modification, sans toucher aux autres', () => {
    const later = new Date('2026-11-06T10:00:00Z')
    const result = renameScenario([stored('a'), stored('b')], 'a', 'Nouveau', later)
    expect(result[0]).toMatchObject({ name: 'Nouveau', updatedAt: later.toISOString() })
    expect(result[1]?.name).toBe('Essai')
    expect(result[0]?.createdAt).toBe(now.toISOString())
  })

  it('duplique un scénario avec une copie indépendante des paramètres', () => {
    const original = { ...stored('a'), parameters: { list: [1, 2], nested: { x: 1 } } }
    const later = new Date('2026-11-06T10:00:00Z')
    const result = duplicateScenario([original], 'a', 'b', '(copie)', later)
    expect(result).not.toBeNull()
    const copy = result?.[1]
    expect(copy?.id).toBe('b')
    expect(copy?.name).toBe('Essai (copie)')
    expect(copy?.createdAt).toBe(later.toISOString())
    ;(copy?.parameters['list'] as number[]).push(3)
    expect(original.parameters.list).toEqual([1, 2])
  })

  it('ne duplique pas un identifiant inconnu', () => {
    expect(duplicateScenario([stored('a')], 'zzz', 'b', '(copie)', now)).toBeNull()
  })

  it('supprime un scénario', () => {
    expect(removeScenario([stored('a'), stored('b')], 'a').map((i) => i.id)).toEqual(['b'])
  })
})

describe('export et import', () => {
  it('n’exporte jamais l’identifiant local', () => {
    expect(JSON.parse(exportOne(stored('secret-id')))).not.toHaveProperty('id')
    const bundle = JSON.parse(exportBundle([stored('a')]))
    expect(bundle.kind).toBe(BUNDLE_KIND)
    expect(bundle.scenarios[0]).not.toHaveProperty('id')
  })

  it('relit un scénario unique exporté', () => {
    const result = parseImport(exportOne(stored('a', 'Unique')), known)
    expect(result.ok && result.scenarios.map((s) => s.name)).toEqual(['Unique'])
  })

  it('relit un lot de scénarios exporté', () => {
    const result = parseImport(exportBundle([stored('a', 'Un'), stored('b', 'Deux')]), known)
    expect(result.ok && result.scenarios.map((s) => s.name)).toEqual(['Un', 'Deux'])
  })

  it('refuse un texte invalide, un objet d’un autre type ou une version de format inconnue', () => {
    expect(parseImport('pas du json', known)).toEqual({ ok: false, issues: [{ code: 'invalidJson' }] })
    expect(parseImport('[]', known)).toEqual({ ok: false, issues: [{ code: 'notAnObject' }] })
    expect(parseImport('{"kind":"autre"}', known)).toEqual({
      ok: false,
      issues: [{ code: 'wrongKind', field: 'kind' }],
    })
    expect(parseImport(JSON.stringify({ kind: BUNDLE_KIND, schemaVersion: 9, scenarios: [] }), known).ok).toBe(false)
    expect(parseImport(JSON.stringify({ kind: BUNDLE_KIND, schemaVersion: 1 }), known).ok).toBe(false)
  })

  it('rejette individuellement les éléments invalides d’un lot, avec leur position', () => {
    const bundle = JSON.stringify({
      kind: BUNDLE_KIND,
      schemaVersion: 1,
      scenarios: [envelope('Bon'), { kind: 'engisim-scenario' }, 'texte'],
    })
    const result = parseImport(bundle, known)
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.scenarios.map((s) => s.name)).toEqual(['Bon'])
      expect(result.rejected.map((r) => r.position)).toEqual([2, 3])
    }
  })

  it('compte les scénarios d’une autre version de modèle sans les charger en silence', () => {
    const older = { ...envelope('Ancien'), modelVersion: '0.5.0' }
    const result = parseImport(JSON.stringify(older), known)
    expect(result.ok && result.versionMismatches).toBe(1)
    expect(result.ok && result.scenarios).toHaveLength(1)
  })

  it('rejette un scénario d’un simulateur inconnu', () => {
    const result = parseImport(JSON.stringify({ ...envelope(), simulatorId: 'inconnu' }), known)
    expect(result.ok && result.scenarios).toEqual([])
    expect(result.ok && result.rejected[0]?.issues).toEqual([{ code: 'unknownSimulator', field: 'simulatorId' }])
  })
})

describe('scenarioFileName', () => {
  it('produit un nom de fichier sans accent ni caractère spécial', () => {
    expect(scenarioFileName('Essai n°1 : carotte été')).toBe('engisim-essai-n-1-carotte-ete.json')
    expect(scenarioFileName('../../etc/passwd')).toBe('engisim-etc-passwd.json')
  })

  it('retombe sur un nom par défaut quand rien d’exploitable ne reste', () => {
    expect(scenarioFileName('???')).toBe('engisim-scenario.json')
    expect(scenarioFileName('')).toBe('engisim-scenario.json')
  })

  it('limite la longueur du nom', () => {
    expect(scenarioFileName('a'.repeat(200)).length).toBeLessThanOrEqual(75)
  })
})
