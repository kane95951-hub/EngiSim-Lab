// Unités du simulateur de Darcy et facteurs de conversion vers le SI.
// Les facteurs sont DÉRIVÉS de définitions exactes (écrites ci-dessous), jamais recopiés comme valeurs numériques :
//   - atmosphère normale : 101 325 Pa ; centipoise : 10⁻³ Pa·s ; pied : 0,3048 m ; pouce : 0,0254 m
//   - livre (masse) : 0,45359237 kg ; accélération normale de la pesanteur : 9,80665 m/s² ; jour : 86 400 s
//   - darcy : perméabilité qui laisse passer 1 cm³/s d'un fluide de 1 cP sur 1 cm² avec un gradient de 1 atm/cm.
// Les sources de ces définitions restent à citer (REF-UNITS).

export type PermeabilityUnit = 'mD' | 'D' | 'm2'
export type AreaUnit = 'm2' | 'cm2'
export type ViscosityUnit = 'cP' | 'Pa.s'
export type LengthUnit = 'm' | 'cm' | 'ft'
export type PressureUnit = 'Pa' | 'kPa' | 'MPa' | 'bar' | 'psi'

export interface DarcyUnits {
  permeability: PermeabilityUnit
  area: AreaUnit
  viscosity: ViscosityUnit
  length: LengthUnit
  pressure: PressureUnit
}

const ATMOSPHERE_PA = 101325
const CENTIPOISE_PA_S = 1e-3
const FOOT_M = 0.3048
const INCH_M = 0.0254
const POUND_KG = 0.45359237
const STANDARD_GRAVITY = 9.80665

export const SECONDS_PER_DAY = 86400

// 1 darcy en m² : (1 cP × 1 cm³/s) / (1 cm² × 1 atm/cm).
export const DARCY_M2 = (CENTIPOISE_PA_S * 1e-6) / (1e-4 * (ATMOSPHERE_PA / 0.01))

export const PERMEABILITY_FACTORS: Record<PermeabilityUnit, number> = {
  mD: DARCY_M2 / 1000,
  D: DARCY_M2,
  m2: 1,
}

export const AREA_FACTORS: Record<AreaUnit, number> = { m2: 1, cm2: 1e-4 }

export const VISCOSITY_FACTORS: Record<ViscosityUnit, number> = { cP: CENTIPOISE_PA_S, 'Pa.s': 1 }

export const LENGTH_FACTORS: Record<LengthUnit, number> = { m: 1, cm: 0.01, ft: FOOT_M }

export const PRESSURE_FACTORS: Record<PressureUnit, number> = {
  Pa: 1,
  kPa: 1e3,
  MPa: 1e6,
  bar: 1e5,
  psi: (POUND_KG * STANDARD_GRAVITY) / (INCH_M * INCH_M),
}

// Unités proposées dans l'interface (la première est celle par défaut) et leur affichage.
export const UNIT_OPTIONS = {
  permeability: [
    { id: 'mD', label: 'mD' },
    { id: 'D', label: 'D' },
    { id: 'm2', label: 'm²' },
  ],
  area: [
    { id: 'cm2', label: 'cm²' },
    { id: 'm2', label: 'm²' },
  ],
  viscosity: [
    { id: 'cP', label: 'cP' },
    { id: 'Pa.s', label: 'Pa·s' },
  ],
  length: [
    { id: 'cm', label: 'cm' },
    { id: 'm', label: 'm' },
    { id: 'ft', label: 'ft' },
  ],
  pressure: [
    { id: 'bar', label: 'bar' },
    { id: 'psi', label: 'psi' },
    { id: 'kPa', label: 'kPa' },
    { id: 'MPa', label: 'MPa' },
    { id: 'Pa', label: 'Pa' },
  ],
} as const

export const DEFAULT_UNITS: DarcyUnits = {
  permeability: 'mD',
  area: 'cm2',
  viscosity: 'cP',
  length: 'cm',
  pressure: 'bar',
}

export const SI_UNITS: DarcyUnits = {
  permeability: 'm2',
  area: 'm2',
  viscosity: 'Pa.s',
  length: 'm',
  pressure: 'Pa',
}

export function unitLabel(kind: keyof DarcyUnits, id: string): string {
  return UNIT_OPTIONS[kind].find((option) => option.id === id)?.label ?? id
}
