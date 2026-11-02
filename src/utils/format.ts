const SUPERSCRIPTS: Record<string, string> = {
  '-': '⁻',
  '0': '⁰',
  '1': '¹',
  '2': '²',
  '3': '³',
  '4': '⁴',
  '5': '⁵',
  '6': '⁶',
  '7': '⁷',
  '8': '⁸',
  '9': '⁹',
}

// Affiche une grandeur avec 4 chiffres significatifs, en notation « × 10ⁿ » pour les très petites ou très grandes valeurs.
// Aucun chiffre n'est ajouté : la précision affichée ne dépasse pas celle des calculs.
export function formatQuantity(value: number, language: string): string {
  if (!Number.isFinite(value)) return '—'
  if (value === 0) return '0'
  const abs = Math.abs(value)
  if (abs < 1e-3 || abs >= 1e7) {
    const [mantissa = '', exponent = '0'] = value.toExponential(3).split('e')
    const decimal = language === 'fr' ? mantissa.replace('.', ',') : mantissa
    const power = String(Number(exponent))
      .split('')
      .map((character) => SUPERSCRIPTS[character] ?? character)
      .join('')
    return `${decimal} × 10${power}`
  }
  return new Intl.NumberFormat(language, { maximumSignificantDigits: 4 }).format(value)
}
