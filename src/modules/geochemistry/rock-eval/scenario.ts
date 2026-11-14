import { isRecord, textField } from '../../../services/persistence/params'

// Paramètres enregistrés d'une saisie manuelle Rock-Eval : les champs tels que saisis (texte).
export interface RockEvalManualParams {
  sampleId: string
  s1: string
  s2: string
  s3: string
  toc: string
  tmax: string
}

export function toManualParameters(form: RockEvalManualParams): Record<string, unknown> {
  return {
    sampleId: form.sampleId,
    s1: form.s1,
    s2: form.s2,
    s3: form.s3,
    toc: form.toc,
    tmax: form.tmax,
  }
}

// Relit des paramètres venus d'un stockage ou d'un fichier : tout ce qui n'est pas du texte court est refusé.
export function parseManualParameters(raw: unknown): RockEvalManualParams | null {
  if (!isRecord(raw)) return null
  const sampleId = textField(raw, 'sampleId')
  const s1 = textField(raw, 's1')
  const s2 = textField(raw, 's2')
  const s3 = textField(raw, 's3')
  const toc = textField(raw, 'toc')
  const tmax = textField(raw, 'tmax')
  if (sampleId === null || s1 === null || s2 === null || s3 === null || toc === null || tmax === null) {
    return null
  }
  return { sampleId, s1, s2, s3, toc, tmax }
}
