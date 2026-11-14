import { describe, expect, it } from 'vitest'
import { SYNTHETIC_DENSITIES, SYNTHETIC_VOLUMES } from './example'
import { computeFromVolumes } from './model'
import {
  parsePorosityParameters,
  toPorosityParameters,
  type PorosityParams,
} from './scenario'

const sample: PorosityParams = {
  mode: 'densities',
  volumes: { ...SYNTHETIC_VOLUMES },
  densities: { ...SYNTHETIC_DENSITIES },
  volumeUnit: 'cm³',
  densityUnit: 'kg/m³',
}

describe('paramètres enregistrés (porosité et saturation)', () => {
  it('relit à l’identique ce qui a été enregistré, et le calcul redonne les mêmes résultats', () => {
    const restored = parsePorosityParameters(JSON.parse(JSON.stringify(toPorosityParameters(sample))))
    expect(restored).toEqual(sample)
    const outcome = restored ? computeFromVolumes(restored.volumes) : null
    expect(outcome?.ok && outcome.value.phi).toBeCloseTo(0.2, 12)
  })

  it('refuse un mode ou une unité inconnus', () => {
    expect(parsePorosityParameters({ ...toPorosityParameters(sample), mode: 'archie' })).toBeNull()
    expect(parsePorosityParameters({ ...toPorosityParameters(sample), volumeUnit: 'gallon' })).toBeNull()
    expect(parsePorosityParameters({ ...toPorosityParameters(sample), densityUnit: 5 })).toBeNull()
  })

  it('refuse des champs manquants ou non textuels', () => {
    expect(parsePorosityParameters({ ...toPorosityParameters(sample), volumes: 'x' })).toBeNull()
    expect(
      parsePorosityParameters({ ...toPorosityParameters(sample), densities: { rhoGrain: 1 } }),
    ).toBeNull()
    expect(parsePorosityParameters(null)).toBeNull()
    expect(parsePorosityParameters([])).toBeNull()
  })
})
