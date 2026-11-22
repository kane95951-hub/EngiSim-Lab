import { usePreferences } from '../../app/preferences-context'

export interface ResultRow {
  id: string
  label: string
  // Valeur déjà formatée (ou mention « non calculable » avec sa raison).
  value: string
  unit: string
  formula: string
}

// Tableau de résultats commun aux outils : grandeur, valeur, unité, formule.
export default function ResultTable({
  quantityLabel,
  rows,
}: {
  quantityLabel: string
  rows: ResultRow[]
}) {
  const { t } = usePreferences()
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th scope="col">{quantityLabel}</th>
            <th scope="col">{t('results.col.value')}</th>
            <th scope="col">{t('results.col.unit')}</th>
            <th scope="col">{t('results.col.formula')}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <th scope="row">{row.label}</th>
              <td>{row.value}</td>
              <td>{row.unit}</td>
              <td>
                <code>{row.formula}</code>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
