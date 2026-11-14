// Petits outils de validation des paramètres d'un scénario (données externes : jamais prises pour argent comptant).

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

// Texte de longueur limitée (les champs de formulaire sont conservés sous forme de texte, comme saisis).
export function textField(source: Record<string, unknown>, key: string, maxLength = 100): string | null {
  const value = source[key]
  return typeof value === 'string' && value.length <= maxLength ? value : null
}

export function oneOf<T extends string>(value: unknown, options: readonly T[]): T | null {
  return options.find((option) => option === value) ?? null
}

// Nombre fini, ou null si la valeur n'en est pas un.
export function finiteNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null
}
