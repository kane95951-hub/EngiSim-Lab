import type { ModelMeta } from '../../../science/types'

// Fiche scientifique : écoulement de Darcy 1D monophasique.
// Équation sourcée (REF-DARCY, vérifiée le 2026-10-31). Les conversions d'unités restent à sourcer (REF-UNITS).
export const meta: ModelMeta = {
  id: 'darcy-flow',
  modelVersion: '0.1.0',
  variables: [
    {
      symbol: 'k',
      name: { fr: 'Perméabilité intrinsèque', en: 'Intrinsic permeability' },
      unit: 'm² (saisie en mD, D ou m²)',
      role: 'input',
      admissible: { fr: 'k > 0', en: 'k > 0' },
    },
    {
      symbol: 'A',
      name: { fr: 'Section d’écoulement', en: 'Flow cross-section' },
      unit: 'm² (saisie en cm² ou m²)',
      role: 'input',
      admissible: { fr: 'A > 0', en: 'A > 0' },
    },
    {
      symbol: 'μ',
      name: { fr: 'Viscosité dynamique du fluide', en: 'Fluid dynamic viscosity' },
      unit: 'Pa·s (saisie en cP ou Pa·s)',
      role: 'input',
      admissible: { fr: 'μ > 0', en: 'μ > 0' },
    },
    {
      symbol: 'L',
      name: { fr: 'Longueur du milieu', en: 'Length of the medium' },
      unit: 'm (saisie en cm, m ou ft)',
      role: 'input',
      admissible: { fr: 'L > 0', en: 'L > 0' },
    },
    {
      symbol: 'P_amont',
      name: { fr: 'Pression amont (x = 0)', en: 'Upstream pressure (x = 0)' },
      unit: 'Pa (saisie en bar, psi, kPa, MPa ou Pa)',
      role: 'input',
      admissible: { fr: 'P ≥ 0 (pression absolue)', en: 'P ≥ 0 (absolute pressure)' },
    },
    {
      symbol: 'P_aval',
      name: { fr: 'Pression aval (x = L)', en: 'Downstream pressure (x = L)' },
      unit: 'Pa (saisie en bar, psi, kPa, MPa ou Pa)',
      role: 'input',
      admissible: { fr: 'P ≥ 0 (pression absolue)', en: 'P ≥ 0 (absolute pressure)' },
    },
    {
      symbol: 'dP/dx',
      name: { fr: 'Gradient de pression', en: 'Pressure gradient' },
      unit: 'Pa/m',
      role: 'computed',
    },
    {
      symbol: 'Q',
      name: { fr: 'Débit volumique', en: 'Volumetric flow rate' },
      unit: 'm³/s (et m³/jour)',
      role: 'computed',
    },
    {
      symbol: 'u',
      name: { fr: 'Vitesse de Darcy', en: 'Darcy velocity' },
      unit: 'm/s',
      role: 'computed',
    },
    {
      symbol: 'P(x)',
      name: { fr: 'Profil de pression', en: 'Pressure profile' },
      unit: 'Pa',
      role: 'computed',
    },
  ],
  formulas: [
    {
      id: 'darcy',
      expression: 'Q = −(k × A / μ) × dP/dx',
      unit: 'm³/s',
      referenceIds: ['REF-DARCY'],
    },
    {
      id: 'darcy-drop',
      expression: '|Q| = (k × A / μ) × (ΔP / L), ΔP = P_amont − P_aval',
      unit: 'm³/s',
      referenceIds: ['REF-DARCY'],
    },
    { id: 'velocity', expression: 'u = Q / A', unit: 'm/s', referenceIds: ['REF-DARCY'] },
    {
      id: 'profile',
      expression: 'P(x) = P_amont + (dP/dx) × x, 0 ≤ x ≤ L',
      unit: 'Pa',
      referenceIds: ['REF-DARCY'],
    },
  ],
  assumptions: [
    {
      fr: 'Écoulement monophasique, stationnaire, d’un fluide incompressible dans un milieu homogène, isotherme (k et μ constants).',
      en: 'Single-phase, steady flow of an incompressible fluid in a homogeneous, isothermal medium (constant k and μ).',
    },
    {
      fr: 'Écoulement horizontal : la gravité n’intervient pas ; la pression amont est en x = 0 et la pression aval en x = L ; les pressions sont absolues.',
      en: 'Horizontal flow: gravity plays no role; upstream pressure is at x = 0 and downstream pressure at x = L; pressures are absolute.',
    },
    {
      fr: 'Le profil de pression est linéaire parce que k et μ sont constants.',
      en: 'The pressure profile is linear because k and μ are constant.',
    },
  ],
  limitations: [
    {
      fr: 'La loi de Darcy suppose un écoulement laminaire : elle ne s’applique plus à vitesse élevée (par exemple près d’un puits). L’outil ne calcule pas le nombre de Reynolds.',
      en: 'Darcy’s law assumes laminar flow: it no longer applies at high velocity (for example near a well). The tool does not compute the Reynolds number.',
    },
    {
      fr: 'Modèle analytique réduit : ce n’est pas un simulateur de réservoir (pas de milieu hétérogène, de compressibilité ni de plusieurs phases).',
      en: 'Reduced analytical model: this is not a reservoir simulator (no heterogeneity, compressibility or multiple phases).',
    },
    {
      fr: 'Les conversions d’unités (mD, cP, psi, ft…) sont dérivées de définitions exactes, mais la source de ces définitions n’est pas encore citée (REF-UNITS).',
      en: 'Unit conversions (mD, cP, psi, ft…) are derived from exact definitions, but the source of these definitions is not cited yet (REF-UNITS).',
    },
    {
      fr: 'La source de l’équation est un support pédagogique de Polytechnique Montréal ; un manuel de référence reste préférable pour une validation plus poussée.',
      en: 'The source of the equation is a teaching document from Polytechnique Montréal; a reference textbook remains preferable for a deeper validation.',
    },
  ],
  validityDomain: {
    fr: 'Écoulement laminaire d’un fluide monophasique dans un milieu poreux homogène, à pression et température supposées constantes.',
    en: 'Laminar flow of a single-phase fluid in a homogeneous porous medium at assumed constant temperature.',
  },
  validationCases: [],
}
