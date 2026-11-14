import { describe, expect, it } from 'vitest'
import type { Sample } from '../rock-eval/samples'
import { MAX_SAMPLES, parseVanKrevelenParameters, toVanKrevelenParameters } from './scenario'

const samples: Sample[] = [
  { key: 'csv:2', label: 'SYN-01', origin: 'csv', line: 2, hi: 400, oi: 50, pi: 0.05, tmax: 440 },
  { key: 'manual:1', label: '', origin: 'manual', line: null, hi: 100, oi: 10, pi: null, tmax: null },
]

describe('paramètres enregistrés (Van Krevelen)', () => {
  it('relit à l’identique les échantillons et la sélection', () => {
    const saved = toVanKrevelenParameters({ samples, selectedKeys: ['csv:2'] })
    expect(parseVanKrevelenParameters(JSON.parse(JSON.stringify(saved)))).toEqual({
      samples,
      selectedKeys: ['csv:2'],
    })
  })

  it('ignore une sélection qui ne correspond à aucun échantillon', () => {
    const result = parseVanKrevelenParameters({ samples, selectedKeys: ['csv:2', 'inconnu'] })
    expect(result?.selectedKeys).toEqual(['csv:2'])
  })

  it('refuse un échantillon mal formé', () => {
    const bad = (change: Record<string, unknown>) =>
      parseVanKrevelenParameters({ samples: [{ ...samples[0], ...change }], selectedKeys: [] })
    expect(bad({ hi: '400' })).toBeNull()
    expect(bad({ oi: Infinity })).toBeNull()
    expect(bad({ origin: 'cloud' })).toBeNull()
    expect(bad({ key: '' })).toBeNull()
    expect(bad({ pi: 'x' })).toBeNull()
    expect(bad({ line: 'deux' })).toBeNull()
  })

  it('refuse des clés d’échantillon en double et des listes trop longues', () => {
    expect(parseVanKrevelenParameters({ samples: [samples[0], samples[0]], selectedKeys: [] })).toBeNull()
    const many = Array.from({ length: MAX_SAMPLES + 1 }, (_, i) => ({ ...samples[0], key: `k${i}` }))
    expect(parseVanKrevelenParameters({ samples: many, selectedKeys: [] })).toBeNull()
    expect(parseVanKrevelenParameters({ samples, selectedKeys: [3] })).toBeNull()
    expect(parseVanKrevelenParameters(null)).toBeNull()
  })
})
