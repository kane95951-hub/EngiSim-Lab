import { describe, expect, it } from 'vitest'
import { en } from '../i18n/en'
import { fr } from '../i18n/fr'
import { ROCK_EVAL_RULES } from '../modules/geochemistry/rock-eval/interpretation'
import { VAN_KREVELEN_RULES } from '../modules/geochemistry/van-krevelen/interpretation'
import { DARCY_RULES } from '../modules/petrophysics/darcy-flow/interpretation'
import { POROSITY_RULES } from '../modules/petrophysics/porosity-saturation/interpretation'
import { REFERENCES } from './references'

// Règles d'interprétation de tous les outils : contrôle de cohérence commun (SPEC.md §17).
const ALL_RULES = [
  { tool: 'rock-eval', rules: ROCK_EVAL_RULES },
  { tool: 'van-krevelen', rules: VAN_KREVELEN_RULES },
  { tool: 'porosity-saturation', rules: POROSITY_RULES },
  { tool: 'darcy-flow', rules: DARCY_RULES },
]

describe('règles d’interprétation de tous les outils', () => {
  it('ont des identifiants uniques dans chaque outil', () => {
    for (const { tool, rules } of ALL_RULES) {
      const ids = rules.map((rule) => rule.id)
      expect(new Set(ids).size, tool).toBe(ids.length)
    }
  })

  it('ne citent que des références connues du registre', () => {
    const known = new Set(REFERENCES.map((reference) => reference.id))
    for (const { tool, rules } of ALL_RULES) {
      for (const rule of rules) {
        for (const id of rule.referenceIds) expect(known.has(id), `${tool}/${rule.id}/${id}`).toBe(true)
      }
    }
  })

  it('exigent au moins une référence pour toute lecture prudente', () => {
    for (const { tool, rules } of ALL_RULES) {
      for (const rule of rules.filter((r) => r.kind === 'reading')) {
        expect(rule.referenceIds.length, `${tool}/${rule.id}`).toBeGreaterThan(0)
      }
    }
  })

  it('renvoient à des messages présents et non vides en français et en anglais', () => {
    for (const { tool, rules } of ALL_RULES) {
      for (const rule of rules) {
        expect(fr[rule.messageKey].trim(), `${tool}/${rule.id}/fr`).not.toBe('')
        expect(en[rule.messageKey].trim(), `${tool}/${rule.id}/en`).not.toBe('')
      }
    }
  })

  it('ne contiennent encore aucune lecture : aucun seuil ni classification n’est sourcé', () => {
    for (const { tool, rules } of ALL_RULES) {
      expect(rules.filter((r) => r.kind === 'reading').map((r) => `${tool}/${r.id}`)).toEqual([])
    }
  })
})
