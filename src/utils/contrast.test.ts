import { describe, expect, it } from 'vitest'
import { ACCENTS, ACCENT_IDS } from '../services/preferences'
import { contrastRatio, relativeLuminance } from './contrast'
import { DARK_TOKENS, LIGHT_TOKENS, type ThemeTokens } from './theme-tokens'

const THEMES: [string, ThemeTokens, 'light' | 'dark'][] = [
  ['clair', LIGHT_TOKENS, 'light'],
  ['sombre', DARK_TOKENS, 'dark'],
]

// Seuils WCAG 2.x : 4,5 pour le texte courant, 3 pour les composants d'interface et les éléments graphiques.
const TEXT = 4.5
const COMPONENT = 3

describe('calcul du contraste (formule WCAG)', () => {
  it('donne 21 pour noir sur blanc et 1 pour deux couleurs identiques', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 10)
    expect(contrastRatio('#336699', '#336699')).toBeCloseTo(1, 10)
  })

  it('reproduit une valeur de référence connue : #767676 sur blanc ≈ 4,54', () => {
    expect(contrastRatio('#767676', '#ffffff')).toBeCloseTo(4.54, 2)
  })

  it('est symétrique et refuse une couleur invalide', () => {
    expect(contrastRatio('#123456', '#fedcba')).toBeCloseTo(contrastRatio('#fedcba', '#123456'), 12)
    expect(() => relativeLuminance('rouge')).toThrow()
  })
})

describe('contrastes des thèmes', () => {
  for (const [name, tokens] of THEMES) {
    it(`thème ${name} : le texte courant et le texte atténué sont lisibles sur le fond et sur les surfaces`, () => {
      expect(contrastRatio(tokens.fg, tokens.bg)).toBeGreaterThanOrEqual(TEXT)
      expect(contrastRatio(tokens.fg, tokens.surface)).toBeGreaterThanOrEqual(TEXT)
      expect(contrastRatio(tokens.muted, tokens.bg)).toBeGreaterThanOrEqual(TEXT)
      expect(contrastRatio(tokens.muted, tokens.surface)).toBeGreaterThanOrEqual(TEXT)
    })

    it(`thème ${name} : les bordures des champs et des boutons ressortent d'au moins 3:1`, () => {
      expect(contrastRatio(tokens.controlBorder, tokens.bg)).toBeGreaterThanOrEqual(COMPONENT)
      expect(contrastRatio(tokens.controlBorder, tokens.surface)).toBeGreaterThanOrEqual(COMPONENT)
    })

    it(`thème ${name} : la couleur d'erreur ressort sur les surfaces`, () => {
      expect(contrastRatio(tokens.danger, tokens.surface)).toBeGreaterThanOrEqual(COMPONENT)
    })
  }
})

describe('couleurs d’accent', () => {
  for (const [name, tokens, mode] of THEMES) {
    for (const id of ACCENT_IDS) {
      it(`thème ${name}, accent ${id} : liens lisibles et texte lisible sur un bouton d'accent`, () => {
        const accent = ACCENTS[id][mode]
        expect(contrastRatio(accent, tokens.bg)).toBeGreaterThanOrEqual(TEXT)
        expect(contrastRatio(accent, tokens.surface)).toBeGreaterThanOrEqual(TEXT)
        expect(contrastRatio(tokens.onAccent, accent)).toBeGreaterThanOrEqual(TEXT)
      })
    }
  }
})
