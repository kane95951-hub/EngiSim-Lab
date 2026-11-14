import { isRecord, oneOf, textField } from '../../../services/persistence/params'

export const VOLUME_UNITS = ['cm³', 'm³', 'mL', 'L'] as const
export const DENSITY_UNITS = ['kg/m³', 'g/cm³'] as const

export interface PorosityParams {
  mode: 'volumes' | 'densities'
  volumes: { vbulk: string; vgrain: string; vwater: string }
  densities: { rhoGrain: string; rhoBulk: string; rhoFluid: string }
  volumeUnit: (typeof VOLUME_UNITS)[number]
  densityUnit: (typeof DENSITY_UNITS)[number]
}

export function toPorosityParameters(params: PorosityParams): Record<string, unknown> {
  return {
    mode: params.mode,
    volumes: { ...params.volumes },
    densities: { ...params.densities },
    volumeUnit: params.volumeUnit,
    densityUnit: params.densityUnit,
  }
}

export function parsePorosityParameters(raw: unknown): PorosityParams | null {
  if (!isRecord(raw)) return null
  const mode = oneOf(raw['mode'], ['volumes', 'densities'] as const)
  const volumeUnit = oneOf(raw['volumeUnit'], VOLUME_UNITS)
  const densityUnit = oneOf(raw['densityUnit'], DENSITY_UNITS)
  const volumes = raw['volumes']
  const densities = raw['densities']
  if (mode === null || volumeUnit === null || densityUnit === null) return null
  if (!isRecord(volumes) || !isRecord(densities)) return null

  const vbulk = textField(volumes, 'vbulk')
  const vgrain = textField(volumes, 'vgrain')
  const vwater = textField(volumes, 'vwater')
  const rhoGrain = textField(densities, 'rhoGrain')
  const rhoBulk = textField(densities, 'rhoBulk')
  const rhoFluid = textField(densities, 'rhoFluid')
  if (
    vbulk === null || vgrain === null || vwater === null ||
    rhoGrain === null || rhoBulk === null || rhoFluid === null
  ) {
    return null
  }
  return {
    mode,
    volumes: { vbulk, vgrain, vwater },
    densities: { rhoGrain, rhoBulk, rhoFluid },
    volumeUnit,
    densityUnit,
  }
}
