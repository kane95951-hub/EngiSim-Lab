import { describe, expect, it } from 'vitest'
import { SIMULATORS } from '../catalog/simulators'
import { MODEL_METAS } from '../modules'
import { levelRank, maxSupportedLevel } from './fidelity'
import { REFERENCES } from './references'

// Invariants du produit (SPEC.md §10, §18 et §19) : un outil actif doit avoir une fiche complète et honnête.
describe('cohérence des fiches scientifiques', () => {
  it('donne à chaque fiche une version de modèle de la forme x.y.z', () => {
    for (const meta of MODEL_METAS) expect(meta.modelVersion, meta.id).toMatch(/^\d+\.\d+\.\d+$/)
  })

  it('décrit chaque grandeur en français et en anglais, avec son unité et son rôle', () => {
    for (const meta of MODEL_METAS) {
      expect(meta.variables.length, meta.id).toBeGreaterThan(0)
      for (const variable of meta.variables) {
        expect(variable.symbol.trim(), meta.id).not.toBe('')
        expect(variable.name.fr.trim(), `${meta.id}/${variable.symbol}`).not.toBe('')
        expect(variable.name.en.trim(), `${meta.id}/${variable.symbol}`).not.toBe('')
        expect(variable.unit.trim(), `${meta.id}/${variable.symbol}`).not.toBe('')
        expect(['input', 'computed'], `${meta.id}/${variable.symbol}`).toContain(variable.role)
      }
      // Un outil de représentation (Van Krevelen) peut n'avoir que des grandeurs reprises d'un autre outil.
      expect(meta.variables.some((v) => v.role === 'input'), meta.id).toBe(true)
    }
  })

  it('présente au moins une équation avec son unité et des références connues', () => {
    const known = new Set(REFERENCES.map((reference) => reference.id))
    for (const meta of MODEL_METAS) {
      expect(meta.formulas.length, meta.id).toBeGreaterThan(0)
      for (const formula of meta.formulas) {
        expect(formula.expression.trim(), `${meta.id}/${formula.id}`).not.toBe('')
        expect(formula.unit.trim(), `${meta.id}/${formula.id}`).not.toBe('')
        for (const id of formula.referenceIds) expect(known.has(id), `${meta.id}/${id}`).toBe(true)
      }
    }
  })

  it('affiche hypothèses, limites et domaine de validité dans les deux langues', () => {
    for (const meta of MODEL_METAS) {
      expect(meta.assumptions.length, meta.id).toBeGreaterThan(0)
      expect(meta.limitations.length, meta.id).toBeGreaterThan(0)
      for (const item of [...meta.assumptions, ...meta.limitations, meta.validityDomain]) {
        expect(item.fr.trim(), meta.id).not.toBe('')
        expect(item.en.trim(), meta.id).not.toBe('')
      }
    }
  })
})

describe('cohérence du catalogue et des niveaux', () => {
  it('ne publie comme « disponible » que des outils au moins au niveau N2', () => {
    for (const simulator of SIMULATORS.filter((s) => s.status === 'available')) {
      const meta = MODEL_METAS.find((m) => m.id === simulator.id)
      expect(meta, simulator.id).toBeDefined()
      if (meta) {
        expect(levelRank(maxSupportedLevel(meta, REFERENCES)), simulator.id).toBeGreaterThanOrEqual(2)
        expect(simulator.fidelityLevel, simulator.id).toBeDefined()
      }
    }
  })

  it('laisse en prototype tout outil dont les sources ne justifient que N1', () => {
    for (const simulator of SIMULATORS.filter((s) => s.status === 'prototype')) {
      const meta = MODEL_METAS.find((m) => m.id === simulator.id)
      if (meta) expect(simulator.fidelityLevel, simulator.id).toBe('N1')
    }
  })

  it('n’ouvre aucun outil lié à la sécurité sans validation spécialisée', () => {
    const safety = SIMULATORS.filter((s) => s.safety)
    expect(safety.length).toBeGreaterThan(0)
    for (const simulator of safety) expect(simulator.status, simulator.id).toBe('planned')
  })

  it('signale comme liés à la sécurité les outils de forage, de production et de structures', () => {
    const flagged = new Set(SIMULATORS.filter((s) => s.safety).map((s) => s.domain))
    expect(flagged.has('drilling-production')).toBe(true)
    expect(flagged.has('civil-structures')).toBe(true)
  })
})
