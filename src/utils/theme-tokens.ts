// Couleurs des deux thèmes. Ces valeurs DOIVENT rester identiques aux variables de src/index.css
// (:root et :root[data-theme='dark']) : les tests de contraste s'appuient sur ce fichier.
export interface ThemeTokens {
  bg: string
  fg: string
  muted: string
  surface: string
  // Bordure décorative (séparateurs, cartes).
  border: string
  // Bordure des champs et des boutons : doit contraster au moins 3:1 avec le fond (WCAG 1.4.11).
  controlBorder: string
  danger: string
  accent: string
  onAccent: string
}

export const LIGHT_TOKENS: ThemeTokens = {
  bg: '#ffffff',
  fg: '#1b2430',
  muted: '#566273',
  surface: '#f5f7fa',
  border: '#c9d1db',
  controlBorder: '#738091',
  danger: '#b42318',
  accent: '#0b6bcb',
  onAccent: '#ffffff',
}

export const DARK_TOKENS: ThemeTokens = {
  bg: '#0f141b',
  fg: '#e6ebf2',
  muted: '#a2adbc',
  surface: '#171e28',
  border: '#2b3441',
  controlBorder: '#76828f',
  danger: '#ff8a80',
  accent: '#5aa9ff',
  onAccent: '#0f141b',
}
