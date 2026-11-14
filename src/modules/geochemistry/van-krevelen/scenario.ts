import { finiteNumber, isRecord, oneOf, textField } from '../../../services/persistence/params'
import type { Sample } from '../rock-eval/samples'

// Nombre maximal d'échantillons conservés dans un scénario (limite de taille du stockage local).
export const MAX_SAMPLES = 3000

export interface VanKrevelenParams {
  samples: Sample[]
  selectedKeys: string[]
}

export function toVanKrevelenParameters(params: VanKrevelenParams): Record<string, unknown> {
  return {
    samples: params.samples.map((sample) => ({ ...sample })),
    selectedKeys: [...params.selectedKeys],
  }
}

function parseSample(raw: unknown): Sample | null {
  if (!isRecord(raw)) return null
  const key = textField(raw, 'key', 50)
  const label = textField(raw, 'label', 200)
  const origin = oneOf(raw['origin'], ['csv', 'manual'] as const)
  const hi = finiteNumber(raw['hi'])
  const oi = finiteNumber(raw['oi'])
  if (key === null || key === '' || label === null || origin === null || hi === null || oi === null) {
    return null
  }
  const rawLine = raw['line']
  const rawPi = raw['pi']
  const rawTmax = raw['tmax']
  const line = rawLine === null ? null : finiteNumber(rawLine)
  const pi = rawPi === null ? null : finiteNumber(rawPi)
  const tmax = rawTmax === null ? null : finiteNumber(rawTmax)
  if ((rawLine !== null && line === null) || (rawPi !== null && pi === null) || (rawTmax !== null && tmax === null)) {
    return null
  }
  return { key, label, origin, line, hi, oi, pi, tmax }
}

export function parseVanKrevelenParameters(raw: unknown): VanKrevelenParams | null {
  if (!isRecord(raw)) return null
  const rawSamples = raw['samples']
  const rawKeys = raw['selectedKeys']
  if (!Array.isArray(rawSamples) || !Array.isArray(rawKeys)) return null
  if (rawSamples.length > MAX_SAMPLES || rawKeys.length > MAX_SAMPLES) return null

  const samples: Sample[] = []
  const seen = new Set<string>()
  for (const entry of rawSamples as unknown[]) {
    const sample = parseSample(entry)
    if (sample === null || seen.has(sample.key)) return null
    seen.add(sample.key)
    samples.push(sample)
  }
  const selectedKeys: string[] = []
  for (const key of rawKeys as unknown[]) {
    if (typeof key !== 'string') return null
    // Une sélection qui ne correspond à aucun échantillon est ignorée.
    if (seen.has(key)) selectedKeys.push(key)
  }
  return { samples, selectedKeys }
}
