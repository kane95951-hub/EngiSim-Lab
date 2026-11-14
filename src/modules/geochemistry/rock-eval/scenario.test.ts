import { describe, expect, it } from 'vitest'
import { SYNTHETIC_EXAMPLE } from './example'
import { computeRockEval } from './model'
import { parseManualParameters, toManualParameters } from './scenario'

describe('paramètres enregistrés (Rock-Eval, saisie manuelle)', () => {
  it('relit à l’identique ce qui a été enregistré, et le calcul redonne les mêmes résultats', () => {
    const saved = toManualParameters(SYNTHETIC_EXAMPLE)
    const restored = parseManualParameters(JSON.parse(JSON.stringify(saved)))
    expect(restored).toEqual(SYNTHETIC_EXAMPLE)
    const outcome = restored ? computeRockEval(restored) : null
    expect(outcome?.ok && outcome.value.hi).toBe(400)
  })

  it('refuse ce qui n’est pas un objet', () => {
    for (const bad of [null, undefined, 42, 'texte', [], true]) {
      expect(parseManualParameters(bad)).toBeNull()
    }
  })

  it('refuse un champ manquant, non textuel ou trop long', () => {
    expect(parseManualParameters({ ...SYNTHETIC_EXAMPLE, s1: undefined })).toBeNull()
    expect(parseManualParameters({ ...SYNTHETIC_EXAMPLE, s2: 8 })).toBeNull()
    expect(parseManualParameters({ ...SYNTHETIC_EXAMPLE, toc: 'x'.repeat(101) })).toBeNull()
  })

  it('ignore les champs inattendus', () => {
    const restored = parseManualParameters({ ...SYNTHETIC_EXAMPLE, intrus: '<script>' })
    expect(restored).toEqual(SYNTHETIC_EXAMPLE)
    expect(restored).not.toHaveProperty('intrus')
  })
})
