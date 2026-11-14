import { describe, expect, it } from 'vitest'
import { createEnvelope } from './envelope'
import { createScenarioStore } from './scenario-store'
import { MAX_SCENARIOS, exportBundle, type StorageLike } from './scenarios'

const known = { demo: '1.0.0' }
const now = new Date('2026-11-05T09:00:00Z')

function envelope(name = 'Essai') {
  return createEnvelope({ simulatorId: 'demo', modelVersion: '1.0.0', name, parameters: { a: 1 }, now })
}

function setup(storage?: StorageLike | null) {
  let counter = 0
  const memory: StorageLike & { value: string | null } = (() => {
    const box = { value: null as string | null }
    return {
      get value() {
        return box.value
      },
      getItem: () => box.value,
      setItem: (_key: string, value: string) => {
        box.value = value
      },
    }
  })()
  const chosen = storage === undefined ? memory : storage
  const store = createScenarioStore({
    storage: chosen,
    knownModels: known,
    makeId: () => `id-${++counter}`,
    now: () => now,
  })
  return { store, memory }
}

describe('createScenarioStore', () => {
  it('démarre vide', () => {
    expect(setup().store.getSnapshot()).toEqual({ items: [], skipped: 0 })
  })

  it('enregistre un scénario, le conserve dans le stockage et prévient les abonnés', () => {
    const { store, memory } = setup()
    let calls = 0
    store.subscribe(() => {
      calls++
    })
    const result = store.save(envelope('Un'))
    expect(result).toEqual({ ok: true, id: 'id-1' })
    expect(store.getSnapshot().items.map((i) => i.name)).toEqual(['Un'])
    expect(calls).toBe(1)
    expect(memory.value).toContain('"Un"')
  })

  it('retrouve les scénarios après un redémarrage (nouveau magasin sur le même stockage)', () => {
    const { store, memory } = setup()
    store.save(envelope('Persistant'))
    const again = createScenarioStore({
      storage: memory,
      knownModels: known,
      makeId: () => 'x',
      now: () => now,
    })
    expect(again.getSnapshot().items.map((i) => i.name)).toEqual(['Persistant'])
  })

  it('n’affiche rien qui ne soit réellement conservé : un stockage en échec laisse la liste inchangée', () => {
    const broken: StorageLike = {
      getItem: () => null,
      setItem: () => {
        throw new Error('quota dépassé')
      },
    }
    const { store } = setup(broken)
    expect(store.save(envelope())).toEqual({ ok: false, error: 'storage' })
    expect(store.getSnapshot().items).toEqual([])
  })

  it('refuse l’enregistrement sans stockage disponible', () => {
    expect(setup(null).store.save(envelope())).toEqual({ ok: false, error: 'storage' })
  })

  it('renomme avec un nom valide et refuse un nom vide, trop long ou un identifiant inconnu', () => {
    const { store } = setup()
    store.save(envelope('Ancien'))
    expect(store.rename('id-1', '  Nouveau  ')).toBe(true)
    expect(store.getSnapshot().items[0]?.name).toBe('Nouveau')
    expect(store.rename('id-1', '   ')).toBe(false)
    expect(store.rename('id-1', 'x'.repeat(201))).toBe(false)
    expect(store.rename('inconnu', 'Nom')).toBe(false)
    expect(store.getSnapshot().items[0]?.name).toBe('Nouveau')
  })

  it('duplique, puis supprime seulement la copie', () => {
    const { store } = setup()
    store.save(envelope('Original'))
    expect(store.duplicate('id-1', '(copie)')).toEqual({ ok: true, id: 'id-2' })
    expect(store.getSnapshot().items.map((i) => i.name)).toEqual(['Original', 'Original (copie)'])
    expect(store.remove('id-2')).toBe(true)
    expect(store.getSnapshot().items.map((i) => i.name)).toEqual(['Original'])
    expect(store.remove('id-2')).toBe(false)
  })

  it('refuse de dupliquer un identifiant inconnu', () => {
    expect(setup().store.duplicate('zzz', '(copie)').ok).toBe(false)
  })

  it('exporte un scénario sans identifiant local et tous les scénarios en lot', () => {
    const { store } = setup()
    store.save(envelope('Un'))
    expect(JSON.parse(store.exportScenario('id-1') ?? '{}')).toMatchObject({ name: 'Un' })
    expect(store.exportScenario('inconnu')).toBeNull()
    expect(JSON.parse(store.exportAll()).scenarios).toHaveLength(1)
  })

  it('importe un lot en lui donnant de nouveaux identifiants locaux', () => {
    const source = setup()
    source.store.save(envelope('A'))
    source.store.save(envelope('B'))
    const text = source.store.exportAll()

    const target = setup()
    const result = target.store.importText(text)
    expect(result).toMatchObject({ ok: true, imported: 2, error: null })
    expect(target.store.getSnapshot().items.map((i) => i.name)).toEqual(['A', 'B'])
    expect(new Set(target.store.getSnapshot().items.map((i) => i.id)).size).toBe(2)
  })

  it('rapporte les éléments rejetés d’un import sans bloquer les autres', () => {
    const bundle = JSON.stringify({
      kind: 'engisim-scenario-bundle',
      schemaVersion: 1,
      scenarios: [envelope('Bon'), { kind: 'engisim-scenario' }],
    })
    const { store } = setup()
    const result = store.importText(bundle)
    expect(result).toMatchObject({ ok: true, imported: 1 })
    expect(result.ok && result.rejected).toHaveLength(1)
  })

  it('refuse un fichier qui n’est pas un export EngiSim Lab', () => {
    expect(setup().store.importText('{"hello":1}')).toEqual({
      ok: false,
      issues: [{ code: 'wrongKind', field: 'kind' }],
    })
  })

  it('arrête l’import quand la limite de scénarios est atteinte', () => {
    const items = Array.from({ length: MAX_SCENARIOS - 1 }, (_, i) => ({ ...envelope(`s${i}`), id: `id-${i}` }))
    const seeded: StorageLike = {
      getItem: () => JSON.stringify({ schemaVersion: 1, items }),
      setItem: () => {},
    }
    const { store } = setup(seeded)
    const result = store.importText(exportBundle([{ ...envelope('n1'), id: 'a' }, { ...envelope('n2'), id: 'b' }]))
    expect(result).toMatchObject({ ok: true, imported: 1, error: 'tooMany' })
    expect(store.getSnapshot().items).toHaveLength(MAX_SCENARIOS)
  })
})
