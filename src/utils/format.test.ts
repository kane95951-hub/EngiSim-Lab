import { describe, expect, it } from 'vitest'
import { formatQuantity } from './format'

describe('formatQuantity', () => {
  it('affiche les valeurs courantes avec 4 chiffres significatifs', () => {
    expect(formatQuantity(0.5, 'en')).toBe('0.5')
    expect(formatQuantity(1234.5678, 'en')).toBe('1,235')
    expect(formatQuantity(-2.5, 'en')).toBe('-2.5')
  })

  it('utilise la notation × 10ⁿ pour les très petites valeurs', () => {
    expect(formatQuantity(1e-6, 'en')).toBe('1.000 × 10⁻⁶')
    expect(formatQuantity(9.869233e-8, 'fr')).toBe('9,869 × 10⁻⁸')
    expect(formatQuantity(-4.5e-5, 'en')).toBe('-4.500 × 10⁻⁵')
  })

  it('utilise la notation × 10ⁿ pour les très grandes valeurs', () => {
    expect(formatQuantity(12345678, 'en')).toBe('1.235 × 10⁷')
  })

  it('affiche 0 pour zéro et un tiret pour une valeur non finie', () => {
    expect(formatQuantity(0, 'fr')).toBe('0')
    expect(formatQuantity(Number.NaN, 'fr')).toBe('—')
    expect(formatQuantity(Infinity, 'en')).toBe('—')
  })
})
